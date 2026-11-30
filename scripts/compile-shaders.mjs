import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const compiler = fileURLToPath(new URL('../node_modules/naga-wasi-cli/bin/naga.mjs', import.meta.url));
const declaration = /\b(attribute|uniform|varying)\s+(\w+)\s+([\w\d\s,\[\]]+);/g;
const transforms = {
  modelMatrix: 'draw.model',
  modelViewMatrix: 'draw.modelView',
  normalMatrix: 'mat3(draw.normalTransform)'
};
const builtins = { position: 'vec3', normal: 'vec3', uv: 'vec2', color: 'vec3' };

function declarations(code, kind) {
  const fields = new Map();
  for (const [, qualifier, type, names] of code.matchAll(declaration)) {
    if (qualifier !== kind) continue;
    for (const variable of names.split(',')) {
      const [, name, count] = /^(\w+)(?:\[(\d+)\])?$/.exec(variable.trim());
      fields.set(name, { name, type, count: Number(count ?? 1), array: count !== undefined });
    }
  }
  return [...fields.values()];
}

function compileProgram(directory, name, { vertex, fragment }) {
  const both = vertex + '\n' + fragment;
  const uses = (word) => new RegExp('\\b' + word + '\\b').test(both);
  const fields = declarations(both, 'uniform');
  for (const [key, type] of Object.entries({
    projectionMatrix: 'mat4',
    viewMatrix: 'mat4',
    cameraPosition: 'vec3',
    gpuViewport: 'vec4'
  })) {
    if (key === 'gpuViewport' || uses(key)) fields.push({ name: key, type, count: 1, array: false });
  }
  const uniforms = fields.filter((field) => !field.type.startsWith('sampler'));
  const textures = [];
  for (const field of fields.filter((field) => field.type.startsWith('sampler'))) {
    for (let i = 0; i < field.count; i++) {
      const id = field.array ? field.name + i : field.name;
      textures.push({ name: field.name, id, index: field.array ? i : null, type: field.type });
    }
  }
  const builtinNames =
    name === 'room' ? ['position', 'normal', 'uv'] : name === 'courtyard' ? Object.keys(builtins) : ['position'];
  const inputs = [
    ...Object.entries(builtins)
      .filter(([key]) => builtinNames.includes(key))
      .map(([name, type]) => ({ name, type })),
    ...declarations(vertex, 'attribute')
  ];
  const varyings = declarations(both, 'varying');
  const points = vertex.includes('gl_PointSize');
  if (points) varyings.push({ name: 'gpuPointUV', type: 'vec2' });

  // Both stages share this layout. Four-float slots also match std140 array strides.
  let floats = 0;
  for (const field of uniforms) {
    field.offset = floats;
    floats += (field.type === 'mat4' ? 16 : 4) * field.count;
  }
  const header = ['#version 450', 'layout(set=0,binding=0,std140) uniform Frame {'];
  for (const { name, type, array, count } of uniforms) {
    header.push(
      '  ' + (array || type === 'mat4' ? type : 'vec4') + ' u_' + name + (array ? '[' + count + ']' : '') + ';'
    );
  }
  header.push(
    '} frame;',
    'layout(set=1,binding=0,std140) uniform Draw {mat4 model; mat4 modelView; mat4 normalTransform;} draw;'
  );
  const swizzle = { float: '.x', int: '.x', bool: '.x', vec2: '.xy', vec3: '.xyz', vec4: '', mat4: '' };
  for (const { name, type, array } of uniforms) {
    let value = 'frame.u_' + name + (array ? '' : swizzle[type]);
    if (type === 'int') value = 'int(' + value + ')';
    if (type === 'bool') value = '(' + value + ' != 0.)';
    header.push('#define ' + name + ' ' + value);
  }
  for (const [key, value] of Object.entries(transforms)) header.push('#define ' + key + ' ' + value);
  for (const [i, { id, type }] of textures.entries()) {
    const shadow = type === 'sampler2DShadow',
      image = type === 'sampler3D' ? 'texture3D' : 'texture2D';
    header.push(
      'layout(set=0,binding=' + (1 + 2 * i) + ') uniform ' + image + ' img_' + id + ';',
      'layout(set=0,binding=' +
        (2 + 2 * i) +
        ') uniform ' +
        (shadow ? 'samplerShadow' : 'sampler') +
        ' smp_' +
        id +
        ';',
      '#define ' + id + ' ' + type + '(img_' + id + ',smp_' + id + ')'
    );
  }
  function translate(stage, original) {
    let body = original
      .replace(declaration, '')
      .replace(/\bprecision\s+\w+\s+\w+;/g, '')
      .replace(/\btexture2D\(/g, 'texture(');
    for (const { name, id, index } of textures)
      if (index !== null) body = body.replaceAll(name + '[' + index + ']', id);
    const code = [...header];
    const isVertex = stage === 'vert';
    for (const [i, field] of varyings.entries())
      code.push(
        'layout(location=' + i + ') ' + (isVertex ? 'out' : 'in') + ' ' + field.type + ' ' + field.name + ';'
      );
    if (isVertex) {
      for (const [i, field] of inputs.entries())
        code.push('layout(location=' + i + ') in ' + field.type + ' ' + field.name + ';');
      // Comparison sampling at explicit LOD zero works in both shader stages.
      code.push('#define SAMPLE_SHADOW(atlas, coords) textureLod(atlas, coords, 0.)');
      if (points) code.push('float stampSize;');
      code.push(
        body.replace(/void\s+main\s*\(/, 'void gameVertex(').replaceAll('gl_PointSize', 'stampSize'),
        'void main(){gameVertex();'
      );
      if (points)
        code.push(
          'gpuPointUV=vec2(gl_VertexIndex&1,(gl_VertexIndex>>1)&1);',
          'gl_Position.xy+=(gpuPointUV-.5)*vec2(2.,-2.)*stampSize/gpuViewport.xy*gl_Position.w;'
        );
      // Render target UVs in the game start at the bottom. Present the screen upright.
      code.push('gl_Position.y*=gpuViewport.z;gl_Position.z=(gl_Position.z+gl_Position.w)*.5;}');
    } else {
      code.push(
        'layout(location=0) out vec4 outputColor;',
        body.replaceAll('gl_FragColor', 'outputColor').replaceAll('gl_PointCoord', 'gpuPointUV')
      );
    }
    const input = name + '.' + stage,
      output = input + '.wgsl';
    writeFileSync(join(directory, input), code.join('\n'));
    execFileSync(
      process.execPath,
      ['--no-warnings', compiler, '--input-kind', 'glsl', '--shader-stage', stage, input, output],
      { cwd: directory, stdio: ['ignore', 'pipe', 'pipe'] }
    );
    let wgsl = readFileSync(join(directory, output), 'utf8');
    // GLSL samples a depth attachment through sampler2D. WGSL gives it a distinct texture type.
    for (const { id } of textures.filter((t) => t.id === 'roomDepth' || t.id === 'adjacentDepth')) {
      const image = 'img_' + id;
      const sampler = 'smp_' + id;
      wgsl = wgsl.replace(image + ': texture_2d<f32>', image + ': texture_depth_2d');
      const sample = 'textureSample(' + image + ', ' + sampler + ', ';
      if (wgsl.includes(sample)) {
        wgsl = wgsl.replaceAll(sample, 'read_' + id + '(');
        wgsl +=
          '\nfn read_' +
          id +
          '(uv:vec2f)->vec4f{let size=vec2i(textureDimensions(' +
          image +
          '));let xy=clamp(vec2i(uv*vec2f(size)),vec2i(0),size-1);return vec4f(textureLoad(' +
          image +
          ',xy,0),0.,0.,1.);}\n';
      }
    }
    return 'diagnostic(off, derivative_uniformity);\n' + wgsl;
  }
  return {
    vertex: translate('vert', vertex),
    fragment: translate('frag', fragment),
    inputs: inputs.map((f) => ({ name: f.name, size: f.type === 'float' ? 1 : Number(f.type.slice(-1)) })),
    uniforms,
    textures,
    floats,
    points
  };
}

export async function compileShaders() {
  // Evaluate the same shader strings that Three.js receives, including room geometry constants.
  const sources = await build({
    entryPoints: ['scripts/shader-programs.ts'],
    bundle: true,
    platform: 'node',
    format: 'esm',
    write: false,
    minify: true
  });
  const { programs } = await import(
    'data:text/javascript;base64,' + Buffer.from(sources.outputFiles[0].contents).toString('base64')
  );
  const directory = mkdtempSync(join(tmpdir(), 'roomshift-shaders-'));
  try {
    return Object.fromEntries(
      Object.entries(programs).map(([name, pair]) => [name, compileProgram(directory, name, pair)])
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}
