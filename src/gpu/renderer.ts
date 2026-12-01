/// <reference types="@webgpu/types" />
import * as T from 'three';
import { GameGeometry } from './geometry';
import { GameTextures } from './textures';

type UniformField = { name: string; type: string; count: number; array: boolean; offset: number };
type TextureField = { name: string; id: string; index: number | null; type: string };
type Program = {
  vertex: string;
  fragment: string;
  inputs: { name: string; size: number }[];
  uniforms: UniformField[];
  textures: TextureField[];
  floats: number;
  points: boolean;
};
declare const __GPU_PROGRAMS__: Record<string, Program>;
type Compiled = {
  source: Program;
  vertex: GPUShaderModule;
  fragment: GPUShaderModule;
  layout: GPUPipelineLayout;
  frameLayout: GPUBindGroupLayout;
};
type MaterialState = {
  buffer: GPUBuffer;
  data: Float32Array;
  bindings: GPUBindingResource[];
  group?: GPUBindGroup;
};
type Drawable = T.Mesh<T.BufferGeometry, T.Material> | T.Points<T.BufferGeometry, T.Material>;
type AttachmentFormat = { format: GPUTextureFormat; depth: boolean; flipped: boolean };
const both = () => GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT;
const drawBytes = 3 * 16 * 4;
const clearCode = `
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {
  let p=array(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));
  return vec4f(p[i],1,1);
}
@group(0) @binding(0) var<uniform> color:vec4f;
@fragment fn fs()->@location(0) vec4f {return color;}`;

export class WebGPUView {
  readonly textures: GameTextures;
  readonly capabilities: { maxTextureSize: number; getMaxAnisotropy: () => number };
  readonly info = {
    render: { calls: 0 },
    programs: [],
    autoReset: false,
    reset: () => {
      this.info.render.calls = 0;
    }
  };
  outputColorSpace = T.SRGBColorSpace;
  private target: T.WebGLRenderTarget | null = null;
  private ratio = 1;
  private color = new T.Color();
  private alpha = 1;
  private canvasDepth?: GPUTexture;
  private readonly programs = new Map<string, Compiled>();
  private readonly pipelines = new Map<string, GPURenderPipeline>();
  private readonly materials = new WeakMap<T.Material, MaterialState>();
  private readonly geometries = new WeakMap<T.BufferGeometry, GameGeometry>();
  private readonly matrix = new T.Matrix4();
  private readonly normal = new T.Matrix3();
  private readonly eye = new T.Vector3();
  private readonly frustum = new T.Frustum();
  private readonly viewport = new T.Vector4();
  private readonly rgb = new T.Color();
  private readonly drawLayout: GPUBindGroupLayout;
  private readonly drawStride: number;
  private drawBuffer?: GPUBuffer;
  private drawGroup?: GPUBindGroup;
  private drawData = new Float32Array(0);
  private clearBuffer: GPUBuffer;
  private clearModule: GPUShaderModule;
  private clearPipelines = new Map<string, { pipeline: GPURenderPipeline; group: GPUBindGroup }>();

  private constructor(
    readonly domElement: HTMLCanvasElement,
    private device: GPUDevice,
    private context: GPUCanvasContext,
    private format: GPUTextureFormat
  ) {
    this.textures = new GameTextures(device);
    this.capabilities = { maxTextureSize: device.limits.maxTextureDimension2D, getMaxAnisotropy: () => 16 };
    this.drawStride =
      Math.ceil(drawBytes / device.limits.minUniformBufferOffsetAlignment) *
      device.limits.minUniformBufferOffsetAlignment;
    this.drawLayout = device.createBindGroupLayout({
      entries: [{ binding: 0, visibility: both(), buffer: { hasDynamicOffset: true, minBindingSize: drawBytes } }]
    });
    this.clearModule = device.createShaderModule({ code: clearCode });
    this.clearBuffer = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  }

  static async create(canvas: HTMLCanvasElement) {
    const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
    if (!adapter) return null;
    const device = await adapter.requestDevice();
    try {
      const context = canvas.getContext('webgpu');
      if (!context) throw new Error('WebGPU canvas is unavailable');
      const format = navigator.gpu.getPreferredCanvasFormat();
      device.pushErrorScope('validation');
      context.configure({ device, format, alphaMode: 'opaque' });
      const renderer = new WebGPUView(canvas, device, context, format);
      await renderer.preparePrograms();
      const error = await device.popErrorScope();
      if (error) throw new Error(error.message);
      return renderer;
    } catch (error) {
      device.destroy();
      throw error;
    }
  }

  onFailure(recover: () => void) {
    this.device.lost.then((info) => {
      if (info.reason !== 'destroyed') recover();
    });
    this.device.addEventListener(
      'uncapturederror',
      (event) => {
        console.error(event.error.message);
        recover();
      },
      { once: true }
    );
  }

  private async preparePrograms() {
    await Promise.all(
      Object.entries(__GPU_PROGRAMS__).map(async ([name, source]) => {
        const vertex = this.device.createShaderModule({ label: name + ' vertex', code: source.vertex });
        const fragment = this.device.createShaderModule({ label: name + ' fragment', code: source.fragment });
        const entries: GPUBindGroupLayoutEntry[] = [
          { binding: 0, visibility: both(), buffer: { minBindingSize: source.floats * 4 } }
        ];
        source.textures.forEach((t, i) => {
          const depth = t.type === 'sampler2DShadow' || t.id === 'roomDepth' || t.id === 'adjacentDepth';
          entries.push(
            {
              binding: 1 + 2 * i,
              visibility: both(),
              texture: {
                viewDimension: t.type === 'sampler3D' ? '3d' : '2d',
                sampleType: depth ? 'depth' : 'float'
              }
            },
            {
              binding: 2 + 2 * i,
              visibility: both(),
              sampler: { type: t.type === 'sampler2DShadow' ? 'comparison' : 'filtering' }
            }
          );
        });
        const frameLayout = this.device.createBindGroupLayout({ entries });
        const layout = this.device.createPipelineLayout({ bindGroupLayouts: [frameLayout, this.drawLayout] });
        this.programs.set(name, { source, vertex, fragment, frameLayout, layout });
        // Validate the real geometry, texture and depth layouts before choosing this canvas.
        const depth = name !== 'resolve' && name !== 'scatter';
        const surfaces: AttachmentFormat[] = [
          { format: name === 'shadow' ? 'r8unorm' : 'rgba8unorm', flipped: true, depth }
        ];
        if (['room', 'dust', 'stars', 'resolve'].includes(name))
          surfaces.push({ format: this.format, flipped: false, depth: name !== 'resolve' });
        await Promise.all(
          surfaces.map(async (surface) => {
            const pipeline = await this.device.createRenderPipelineAsync(this.descriptor(name, surface, false));
            this.pipelines.set(this.pipelineKey(name, surface, false), pipeline);
          })
        );
      })
    );
  }

  private pipelineKey(name: string, surface: AttachmentFormat, mirrored: boolean) {
    return [name, surface.format, surface.depth, surface.flipped !== mirrored].join('/');
  }
  private descriptor(name: string, surface: AttachmentFormat, mirrored: boolean): GPURenderPipelineDescriptor {
    const program = this.programs.get(name)!;
    const { source } = program;
    const buffers: GPUVertexBufferLayout[] = source.inputs.map(({ size }, location) => ({
      arrayStride: 4 * size,
      stepMode: source.points ? 'instance' : 'vertex',
      attributes: [
        {
          shaderLocation: location,
          offset: 0,
          format: (size === 1 ? 'float32' : 'float32x' + size) as GPUVertexFormat
        }
      ]
    }));
    const blend: GPUBlendState | undefined = source.points
      ? {
          color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' },
          alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' }
        }
      : undefined;
    const fullscreen = name === 'resolve' || name === 'scatter';
    return {
      label: name,
      layout: program.layout,
      vertex: { module: program.vertex, entryPoint: 'main', buffers },
      fragment: {
        module: program.fragment,
        entryPoint: 'main',
        targets: [{ format: surface.format, blend, writeMask: name === 'shadow' ? 0 : GPUColorWrite.ALL }]
      },
      primitive: {
        topology: source.points ? 'triangle-strip' : 'triangle-list',
        frontFace: surface.flipped !== mirrored ? 'cw' : 'ccw'
      },
      depthStencil: surface.depth
        ? {
            format: 'depth32float',
            depthCompare: fullscreen ? 'always' : 'less-equal',
            depthWriteEnabled: !fullscreen && name !== 'dust'
          }
        : undefined
    };
  }

  setPixelRatio(ratio: number) {
    this.ratio = ratio;
  }
  setSize(width: number, height: number, style: boolean) {
    const w = Math.max(1, Math.floor(width * this.ratio)),
      h = Math.max(1, Math.floor(height * this.ratio));
    if (w !== this.domElement.width || h !== this.domElement.height) {
      this.domElement.width = w;
      this.domElement.height = h;
      this.canvasDepth?.destroy();
      this.canvasDepth = undefined;
    }
    if (style) {
      this.domElement.style.width = width + 'px';
      this.domElement.style.height = height + 'px';
    }
  }
  setClearColor(color: T.ColorRepresentation, alpha = 1) {
    this.color.set(color);
    this.alpha = alpha;
  }
  getClearColor(target: T.Color) {
    return target.copy(this.color);
  }
  getClearAlpha() {
    return this.alpha;
  }
  setRenderTarget(target: T.WebGLRenderTarget | null) {
    this.target = target;
  }
  initTexture(texture: T.Texture) {
    this.textures.sample(texture);
  }

  private reserveDraws(count: number) {
    if (this.drawGroup && count * this.drawStride <= this.drawData.byteLength) return;
    this.drawBuffer?.destroy();
    this.drawData = new Float32Array((Math.max(32, count) * this.drawStride) / 4);
    this.drawBuffer = this.device.createBuffer({
      size: this.drawData.byteLength,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
    });
    this.drawGroup = this.device.createBindGroup({
      layout: this.drawLayout,
      entries: [{ binding: 0, resource: { buffer: this.drawBuffer, size: drawBytes } }]
    });
  }

  private frame(program: Compiled, material: T.Material, camera: T.Camera, viewport: T.Vector4, flipped: boolean) {
    const { source } = program;
    let state = this.materials.get(material);
    if (!state) {
      const buffer = this.device.createBuffer({
        size: source.floats * 4,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
      });
      state = { buffer, data: new Float32Array(source.floats), bindings: [] };
      this.materials.set(material, state);
      const dispose = () => {
        buffer.destroy();
        this.materials.delete(material);
        material.removeEventListener('dispose', dispose);
      };
      material.addEventListener('dispose', dispose);
    }
    const values = (material as T.ShaderMaterial).uniforms ?? {};
    for (const field of source.uniforms) {
      const { name, offset } = field;
      if (name === 'gpuViewport') {
        state.data.set([viewport.z, viewport.w, flipped ? -1 : 1, 0], offset);
        continue;
      }
      let value = values[name]?.value;
      if (name === 'projectionMatrix') value = camera.projectionMatrix;
      if (name === 'viewMatrix') value = camera.matrixWorldInverse;
      if (name === 'cameraPosition') value = this.eye.setFromMatrixPosition(camera.matrixWorld);
      if (value == null) continue;
      if (field.array) {
        const stride = field.type === 'mat4' ? 16 : 4;
        for (let i = 0; i < value.length && i < field.count; i++)
          value[i].toArray(state.data, offset + i * stride);
      } else if (typeof value === 'number' || typeof value === 'boolean') state.data[offset] = Number(value);
      else value.toArray(state.data, offset);
    }
    this.device.queue.writeBuffer(state.buffer, 0, state.data);
    const resources: GPUBindingResource[] = [];
    for (const t of source.textures) {
      const value = values[t.name]?.value;
      const sample = this.textures.sample(t.index === null ? value : value?.[t.index], t.type === 'sampler3D');
      resources.push(sample.view, sample.sampler);
    }
    if (!state.group || resources.some((value, i) => value !== state.bindings[i])) {
      state.bindings = resources;
      state.group = this.device.createBindGroup({
        layout: program.frameLayout,
        entries: [
          { binding: 0, resource: { buffer: state.buffer } },
          ...resources.map((resource, i) => ({ binding: i + 1, resource }))
        ]
      });
    }
    return state.group;
  }

  private clearRegion(pass: GPURenderPassEncoder, surface: AttachmentFormat, color: GPUColorDict) {
    const key = surface.format + surface.depth;
    let clear = this.clearPipelines.get(key);
    if (!clear) {
      const module = this.clearModule;
      const pipeline = this.device.createRenderPipeline({
        layout: 'auto',
        vertex: { module, entryPoint: 'vs' },
        fragment: { module, entryPoint: 'fs', targets: [{ format: surface.format }] },
        depthStencil: surface.depth
          ? { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'always' }
          : undefined
      });
      const group = this.device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [{ binding: 0, resource: { buffer: this.clearBuffer } }]
      });
      clear = { pipeline, group };
      this.clearPipelines.set(key, clear);
    }
    this.device.queue.writeBuffer(this.clearBuffer, 0, new Float32Array([color.r, color.g, color.b, color.a]));
    pass.setPipeline(clear.pipeline);
    pass.setBindGroup(0, clear.group);
    pass.draw(3);
  }

  render(scene: T.Scene, camera: T.Camera, depth = this.target?.depthBuffer ?? true) {
    const target = this.target;
    const width = target?.width ?? this.domElement.width,
      height = target?.height ?? this.domElement.height;
    const attachments = target ? this.textures.surface(target) : null;
    const surface = {
      format: attachments?.format ?? this.format,
      flipped: !!target,
      depth
    };
    const colorView = attachments?.color.view ?? this.context.getCurrentTexture().createView();
    if (!target && depth && !this.canvasDepth)
      this.canvasDepth = this.device.createTexture({
        size: [width, height],
        format: 'depth32float',
        usage: GPUTextureUsage.RENDER_ATTACHMENT
      });
    const depthView = depth ? (target ? attachments?.depth?.view : this.canvasDepth!.createView()) : undefined;
    const viewport = target?.viewport ?? this.viewport.set(0, 0, width, height);
    const scissor = target?.scissorTest ? target.scissor : null;
    const partial =
      !!scissor && (scissor.x !== 0 || scissor.y !== 0 || scissor.z !== width || scissor.w !== height);
    this.color.getRGB(this.rgb, target ? T.LinearSRGBColorSpace : T.SRGBColorSpace);
    const clearValue = { r: this.rgb.r, g: this.rgb.g, b: this.rgb.b, a: this.alpha };
    const commands = this.device.createCommandEncoder();
    const pass = commands.beginRenderPass({
      colorAttachments: [{ view: colorView, loadOp: partial ? 'load' : 'clear', clearValue, storeOp: 'store' }],
      depthStencilAttachment: depthView
        ? {
            view: depthView,
            depthLoadOp: partial && target?.depthTexture ? 'load' : 'clear',
            depthClearValue: 1,
            depthStoreOp: target?.depthTexture ? 'store' : 'discard'
          }
        : undefined
    });
    pass.setViewport(viewport.x, viewport.y, viewport.z, viewport.w, 0, 1);
    if (scissor) pass.setScissorRect(scissor.x, scissor.y, scissor.z, scissor.w);
    if (partial) this.clearRegion(pass, surface, clearValue);

    scene.updateMatrixWorld();
    if (!camera.parent) camera.updateMatrixWorld();
    this.frustum.setFromProjectionMatrix(
      this.matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    );
    const objects: Drawable[] = [];
    scene.traverseVisible((node) => {
      if (
        !(node instanceof T.Mesh || node instanceof T.Points) ||
        !node.material.visible ||
        !node.layers.test(camera.layers)
      )
        return;
      if (!node.frustumCulled || this.frustum.intersectsObject(node)) objects.push(node as Drawable);
    });
    objects.sort(
      (a, b) => Number(a.material.transparent) - Number(b.material.transparent) || a.renderOrder - b.renderOrder
    );
    this.reserveDraws(objects.length);
    const groups = new Map<T.Material, GPUBindGroup>();
    for (const [index, object] of objects.entries()) {
      const { geometry, material } = object;
      const name = material instanceof T.PointsMaterial ? 'stars' : material.name;
      const program = this.programs.get(name)!;
      const mirrored = object.matrixWorld.determinant() < 0;
      const key = this.pipelineKey(name, surface, mirrored);
      let pipeline = this.pipelines.get(key);
      if (!pipeline) {
        pipeline = this.device.createRenderPipeline(this.descriptor(name, surface, mirrored));
        this.pipelines.set(key, pipeline);
      }
      pass.setPipeline(pipeline);
      if (!groups.has(material)) groups.set(material, this.frame(program, material, camera, viewport, !!target));
      pass.setBindGroup(0, groups.get(material)!);
      const offset = index * this.drawStride,
        word = offset / 4;
      object.matrixWorld.toArray(this.drawData, word);
      this.matrix
        .multiplyMatrices(camera.matrixWorldInverse, object.matrixWorld)
        .toArray(this.drawData, word + 16);
      this.normal.getNormalMatrix(this.matrix);
      this.matrix.setFromMatrix3(this.normal).toArray(this.drawData, word + 32);
      pass.setBindGroup(1, this.drawGroup!, [offset]);
      let mesh = this.geometries.get(geometry);
      if (!mesh) {
        mesh = new GameGeometry(this.device, geometry);
        this.geometries.set(geometry, mesh);
      }
      program.source.inputs.forEach(({ name }, slot) =>
        pass.setVertexBuffer(slot, mesh.buffer(geometry.getAttribute(name) as T.BufferAttribute))
      );
      const indices = geometry.index,
        start = geometry.drawRange.start;
      const count = Math.min(
        geometry.drawRange.count,
        (indices?.count ?? geometry.attributes.position.count) - start
      );
      if (program.source.points) pass.draw(4, count, 0, start);
      else if (indices) {
        pass.setIndexBuffer(
          mesh.buffer(indices, true),
          indices.array instanceof Uint32Array ? 'uint32' : 'uint16'
        );
        pass.drawIndexed(count, 1, start);
      } else pass.draw(count, 1, start);
      this.info.render.calls++;
    }
    pass.end();
    if (objects.length)
      this.device.queue.writeBuffer(this.drawBuffer!, 0, this.drawData, 0, (objects.length * this.drawStride) / 4);
    this.device.queue.submit([commands.finish()]);
  }
}

export type GameGPU = WebGPUView | T.WebGLRenderer;
