import * as T from 'three';

type Sample = { view: GPUTextureView; sampler: GPUSampler };
type Attachment = Sample & { image: GPUTexture };
export type Surface = { color: Attachment; depth?: Attachment; format: GPUTextureFormat };

const mipShader = `
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {
  let p=array(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));
  return vec4f(p[i],0,1);
}
@group(0) @binding(0) var source:texture_2d<f32>;
@group(0) @binding(1) var linearSampler:sampler;
@fragment fn fs(@builtin(position) p:vec4f)->@location(0) vec4f {
  let size=max(vec2u(1),textureDimensions(source)/2u);
  return textureSampleLevel(source,linearSampler,p.xy/vec2f(size),0);
}`;

export class GameTextures {
  private samples = new WeakMap<T.Texture, Attachment>();
  private surfaces = new WeakMap<T.WebGLRenderTarget, Surface>();
  private samplers = new Map<string, GPUSampler>();
  private mipPipeline?: GPURenderPipeline;
  private blank = new T.DataTexture(new Uint8Array(4), 1, 1);
  private blankVolume = new T.Data3DTexture(new Uint8Array(4), 1, 1, 1);
  private emptyDepth?: GPUTextureView;

  constructor(private device: GPUDevice) {}

  private sampler(t: T.Texture) {
    const wrap = (mode: T.Wrapping): GPUAddressMode =>
      mode === T.RepeatWrapping ? 'repeat' : mode === T.MirroredRepeatWrapping ? 'mirror-repeat' : 'clamp-to-edge';
    const linear = t.magFilter === T.LinearFilter;
    const mip = t.minFilter === T.LinearMipmapLinearFilter || t.minFilter === T.NearestMipmapLinearFilter;
    const min =
      t.minFilter === T.LinearFilter ||
      t.minFilter === T.LinearMipmapNearestFilter ||
      t.minFilter === T.LinearMipmapLinearFilter;
    const compare = t instanceof T.DepthTexture && t.compareFunction != null;
    const options: GPUSamplerDescriptor = {
      addressModeU: wrap(t.wrapS),
      addressModeV: wrap(t.wrapT),
      magFilter: linear ? 'linear' : 'nearest',
      minFilter: min ? 'linear' : 'nearest',
      mipmapFilter: mip ? 'linear' : 'nearest',
      maxAnisotropy: linear && min && mip ? Math.max(1, Math.min(16, t.anisotropy)) : 1,
      ...(compare ? { compare: 'less-equal' as const } : {})
    };
    const key = JSON.stringify(options);
    if (!this.samplers.has(key)) this.samplers.set(key, this.device.createSampler(options));
    return this.samplers.get(key)!;
  }

  private generateMips(image: GPUTexture) {
    if (!this.mipPipeline) {
      const module = this.device.createShaderModule({ code: mipShader });
      this.mipPipeline = this.device.createRenderPipeline({
        layout: 'auto',
        vertex: { module, entryPoint: 'vs' },
        fragment: { module, entryPoint: 'fs', targets: [{ format: 'rgba8unorm' }] }
      });
    }
    const pipeline = this.mipPipeline,
      sampler = this.device.createSampler({ minFilter: 'linear', magFilter: 'linear' });
    const commands = this.device.createCommandEncoder();
    let previous = image.createView({ baseMipLevel: 0, mipLevelCount: 1 });
    for (let level = 1; level < image.mipLevelCount; level++) {
      const next = image.createView({ baseMipLevel: level, mipLevelCount: 1 });
      const group = this.device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: previous },
          { binding: 1, resource: sampler }
        ]
      });
      const pass = commands.beginRenderPass({
        colorAttachments: [{ view: next, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] }]
      });
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, group);
      pass.draw(3);
      pass.end();
      previous = next;
    }
    this.device.queue.submit([commands.finish()]);
  }

  sample(source: T.Texture | null, volume = false): Sample {
    const t = source ?? (volume ? this.blankVolume : this.blank);
    const known = this.samples.get(t);
    if (known) return known;
    if (t instanceof T.DepthTexture) {
      if (!this.emptyDepth) {
        const depth = this.device.createTexture({
          size: [1, 1],
          format: 'depth32float',
          usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING
        });
        this.emptyDepth = depth.createView();
        const encoder = this.device.createCommandEncoder();
        encoder
          .beginRenderPass({
            colorAttachments: [],
            depthStencilAttachment: {
              view: this.emptyDepth,
              depthLoadOp: 'clear',
              depthClearValue: 1,
              depthStoreOp: 'store'
            }
          })
          .end();
        this.device.queue.submit([encoder.finish()]);
      }
      return { view: this.emptyDepth, sampler: this.sampler(t) };
    }
    // A window or fog atlas can be bound before the first visible region has been drawn.
    if (t.isRenderTargetTexture) return this.sample(this.blank);
    const data = t.image;
    const is3d = t instanceof T.Data3DTexture;
    const size = { width: data.width, height: data.height, depthOrArrayLayers: is3d ? data.depth : 1 };
    const levels = t.generateMipmaps && !is3d ? 1 + Math.floor(Math.log2(Math.max(size.width, size.height))) : 1;
    const image = this.device.createTexture({
      label: t.name || 'Room Shift texture',
      size,
      dimension: is3d ? '3d' : '2d',
      format: 'rgba8unorm',
      mipLevelCount: levels,
      usage:
        GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | (is3d ? 0 : GPUTextureUsage.RENDER_ATTACHMENT)
    });
    if (data.data) {
      this.device.queue.writeTexture(
        { texture: image },
        data.data,
        { bytesPerRow: 4 * size.width, rowsPerImage: size.height },
        size
      );
    } else {
      this.device.queue.copyExternalImageToTexture(
        { source: data, flipY: t.flipY },
        { texture: image, premultipliedAlpha: t.premultiplyAlpha },
        size
      );
    }
    if (levels > 1) this.generateMips(image);
    const entry = { image, view: image.createView(), sampler: this.sampler(t) };
    this.samples.set(t, entry);
    const dispose = () => {
      image.destroy();
      this.samples.delete(t);
      t.removeEventListener('dispose', dispose);
    };
    t.addEventListener('dispose', dispose);
    return entry;
  }

  surface(target: T.WebGLRenderTarget): Surface {
    const known = this.surfaces.get(target);
    if (known) return known;
    const attachment = (format: GPUTextureFormat, texture: T.Texture) => {
      const image = this.device.createTexture({
        label: format,
        size: [target.width, target.height],
        format,
        usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING
      });
      const entry = { image, view: image.createView(), sampler: this.sampler(texture) };
      this.samples.set(texture, entry);
      return entry;
    };
    const depthTexture = target.depthTexture;
    const format = target.texture.format === T.RedFormat ? 'r8unorm' : 'rgba8unorm';
    const surface: Surface = { format, color: attachment(format, target.texture) };
    if (target.depthBuffer)
      surface.depth = attachment('depth32float', depthTexture ?? new T.DepthTexture(target.width, target.height));
    this.surfaces.set(target, surface);
    const dispose = () => {
      this.samples.delete(target.texture);
      if (depthTexture) this.samples.delete(depthTexture);
      surface.color.image.destroy();
      surface.depth?.image.destroy();
      this.surfaces.delete(target);
      target.removeEventListener('dispose', dispose);
    };
    target.addEventListener('dispose', dispose);
    return surface;
  }
}
