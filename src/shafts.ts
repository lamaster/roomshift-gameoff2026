import { Vector4 } from 'three';

const legacyPattern = new Vector4(0.86, 1.88, 0, 0);
const outerPad = 0.17;
const nearDepth = 0.018;
const farDepth = 6.35;
const parallelEpsilon = 1e-6;

function ramp(lo: number, hi: number, value: number) {
  const x = Math.max(0, Math.min(1, (value - lo) / (hi - lo)));
  return x * x * (3 - 2 * x);
}

function blurredStrip(distance: number, halfWidth: number, blur: number) {
  const d = Math.abs(distance);
  if (d >= halfWidth + blur) return 0;
  return ramp(-blur, blur, d + halfWidth) - ramp(-blur, blur, d - halfWidth);
}

function barDistance(p: number, extent: number, step: number) {
  const cell = (p + extent) / step;
  return Math.abs(cell - Math.round(cell)) * step;
}

export function sashBars(u: number, v: number, blurU: number, blurV: number, pattern: Vector4) {
  if (pattern.z < 0) return 1;
  const ordinary = pattern.z === 0;
  const distanceU = ordinary ? Math.abs(u) : barDistance(u, pattern.x, pattern.z);
  const distanceV = ordinary
    ? Math.min(Math.abs(v + 0.38), Math.abs(v - 0.8))
    : barDistance(v, pattern.y, pattern.w);
  return (1 - 0.96 * blurredStrip(distanceU, 0.031, blurU)) * (1 - 0.94 * blurredStrip(distanceV, 0.033, blurV));
}

function sashTransmission(
  u: number,
  v: number,
  depth: number,
  footprintU: number,
  footprintV: number,
  pattern: Vector4
) {
  const penumbra = 0.017 + 0.02 * depth,
    blurU = penumbra + footprintU,
    blurV = penumbra + footprintV;
  const opening = blurredStrip(u, pattern.x, blurU) * blurredStrip(v, pattern.y, blurV);
  if (opening <= 0) return 0;
  let clear = sashBars(u, v, blurU, blurV, pattern);
  const y = v - 0.16;
  if (pattern.z === 0 && y > 0.6 && y < 1.64) {
    const x = Math.abs(Math.abs(u) - 0.43),
      slope = 11.5 * x,
      normalizer = 1 / Math.sqrt(1 + slope * slope);
    const archDistance = (y - 1.57 + 5.75 * x * x) * normalizer;
    const archBlur = penumbra + (slope * footprintU + footprintV) * normalizer;
    const arch = blurredStrip(archDistance, 0.019, archBlur);
    const leafRadius = Math.sqrt((x / 0.083) ** 2 + ((y - 1.24) / 0.185) ** 2);
    const leaf = blurredStrip((leafRadius - 1) * 0.103, 0.011, penumbra + 0.55 * (footprintU + footprintV));
    clear *= 1 - 0.83 * Math.max(arch, leaf) * ramp(0.6, 0.67, y) * (1 - ramp(1.57, 1.64, y));
  }
  return opening * clear;
}

function scatteringDensity(
  u: number,
  v: number,
  depth: number,
  footprintU: number,
  footprintV: number,
  time: number,
  pattern: Vector4
) {
  const clear = sashTransmission(u, v, depth, footprintU, footprintV, pattern);
  if (clear <= 0) return 0;
  const air =
    0.967 +
    0.045 * Math.sin(u * 5.1 + v * 2.4 - depth * 0.73 + time * 0.16) +
    0.023 * Math.sin(v * 5.7 - u * 3.2 + depth * 0.98 - time * 0.11);
  const falloff = (1 - ramp(4.68, farDepth, depth)) / (1 + 0.14 * depth + 0.014 * depth * depth);
  return clear * air * falloff * 0.155;
}

export function paneScatterCPU(
  ex: number,
  ey: number,
  ez: number,
  px: number,
  py: number,
  pz: number,
  halfW: number,
  halfH: number,
  offU: number,
  offV: number,
  rayLength: number,
  viewSun: number,
  time: number,
  visibilityAt?: (fraction: number) => number,
  pattern = legacyPattern
) {
  if (rayLength <= 0 || halfW <= 0 || halfH <= 0) return 0;

  const dx = px - ex,
    dy = py - ey,
    dz = pz - ez;
  const sashX = ex + offU,
    sashY = ey + offV;
  let enter = 0,
    leave = 1e12,
    windowEnter = 0,
    windowLeave = 1;
  for (let axis = 0; axis < 5; axis++) {
    let origin: number, direction: number, lo: number, hi: number;
    if (axis === 0) {
      origin = ez;
      direction = dz;
      lo = nearDepth;
      hi = farDepth;
    } else if (axis === 1 || axis === 3) {
      origin = sashX;
      direction = dx;
      if (axis === 1) {
        lo = -pattern.x - outerPad;
        hi = pattern.x + outerPad;
      } else {
        windowEnter = enter;
        windowLeave = leave;
        leave = Math.min(1, leave);
        if (enter >= leave) return 0;
        lo = offU - halfW;
        hi = offU + halfW;
        if (lo <= -pattern.x + 0.0001) lo -= outerPad;
        if (hi >= pattern.x - 0.0001) hi += outerPad;
      }
    } else {
      origin = sashY;
      direction = dy;
      if (axis === 2) {
        lo = -pattern.y - outerPad;
        hi = pattern.y + outerPad;
      } else {
        lo = offV - halfH;
        hi = offV + halfH;
        if (lo <= -pattern.y + 0.0001) lo -= outerPad;
        if (hi >= pattern.y - 0.0001) hi += outerPad;
      }
    }
    if (Math.abs(direction) < parallelEpsilon) {
      if (origin + parallelEpsilon < lo || origin + parallelEpsilon >= hi) return 0;
      continue;
    }
    const inverse = 1 / direction;
    const a = (lo - origin) * inverse,
      b = (hi - origin) * inverse;
    enter = Math.max(enter, Math.min(a, b));
    leave = Math.min(leave, Math.max(a, b));
    if (enter >= leave) return 0;
  }

  const width = (windowLeave - windowEnter) / 3;
  const footprintU = Math.abs(dx) * 0.62 * width,
    footprintV = Math.abs(dy) * 0.62 * width;
  const first = windowEnter + width * 0.5,
    middle = windowEnter + width * 1.5,
    last = windowEnter + width * 2.5;
  const d0 = scatteringDensity(
    sashX + dx * first,
    sashY + dy * first,
    ez + dz * first,
    footprintU,
    footprintV,
    time,
    pattern
  );
  const d1 = scatteringDensity(
    sashX + dx * middle,
    sashY + dy * middle,
    ez + dz * middle,
    footprintU,
    footprintV,
    time,
    pattern
  );
  const d2 = scatteringDensity(
    sashX + dx * last,
    sashY + dy * last,
    ez + dz * last,
    footprintU,
    footprintV,
    time,
    pattern
  );
  const facing = Math.max(0, Math.min(1, viewSun * 0.5 + 0.5));
  const forward = facing * facing * facing;
  const phase = 0.83 + 0.43 * forward + 0.15 * forward * forward * forward;
  let total = 0;
  for (let i = 0; i < 3; i++) {
    const binStart = windowEnter + width * i;
    const start = Math.max(enter, binStart),
      end = Math.min(leave, binStart + width);
    if (end <= start) continue;
    const sample = (start + end) * 0.5;
    const mean = i === 0 ? d0 : i === 1 ? d1 : d2;
    const gradient = i === 0 ? d1 - d0 : i === 1 ? (d2 - d0) * 0.5 : d2 - d1;
    const slope = Math.max(-2 * mean, Math.min(2 * mean, gradient));
    const density = mean + slope * ((sample - binStart) / width - 0.5);
    if (density > 0) {
      const visibility = visibilityAt ? Math.max(0, Math.min(1, visibilityAt(sample))) : 1;
      total += (end - start) * density * visibility;
    }
  }
  return rayLength * phase * total;
}

export const barsGLSL = `
float sashStrip(float d,float h,float blur){
  return smoothstep(-blur,blur,d+h)-smoothstep(-blur,blur,d-h);
}
float sashBars(vec2 p,vec2 blur,vec4 pattern){
  if(pattern.z<0.)return 1.;
  vec2 d;
  if(pattern.z==0.)d=vec2(abs(p.x),min(abs(p.y+.38),abs(p.y-.80)));
  else{
    vec2 cell=(p+pattern.xy)/pattern.zw;
    d=abs(cell-round(cell))*pattern.zw;
  }
  return (1.-.96*sashStrip(d.x,.031,blur.x))*(1.-.94*sashStrip(d.y,.033,blur.y));
}
`;

export const shaftGLSL = `
${barsGLSL}
bool shaftClipAxis(float origin, float direction, float lo, float hi, inout vec2 span) {
  if (abs(direction) < .000001) return origin + .000001 >= lo && origin + .000001 < hi;
  vec2 t = (vec2(lo, hi) - origin) / direction;
  span = vec2(max(span.x, min(t.x, t.y)), min(span.y, max(t.x, t.y)));
  return span.x < span.y;
}
float shaftStrip(float distanceToCenter, float halfWidth, float blur) {
  float d = abs(distanceToCenter);
  if (d >= halfWidth + blur) return 0.;
  return smoothstep(-blur, blur, d + halfWidth) - smoothstep(-blur, blur, d - halfWidth);
}
float shaftDensity(vec3 q, vec2 footprint, float time,vec4 pattern) {
  float penumbra = .017 + .020 * q.z;
  vec2 blur = vec2(penumbra) + footprint;
  float opening = shaftStrip(q.x,pattern.x,blur.x)*shaftStrip(q.y,pattern.y,blur.y);
  if (opening <= 0.) return 0.;
  float clear=sashBars(q.xy,blur,pattern);
  q.y-=.16;
  if(pattern.z==0.&&q.y>.60&&q.y<1.64){
    float x = abs(abs(q.x) - .43);
    float slope = 11.5 * x;
    float norm = inversesqrt(1. + slope * slope);
    float archDistance = (q.y - 1.57 + 5.75 * x * x) * norm;
    float archBlur = penumbra + (slope * footprint.x + footprint.y) * norm;
    float arch = shaftStrip(archDistance, .019, archBlur);
    float leaf = shaftStrip((length(vec2(x / .083, (q.y - 1.24) / .185)) - 1.) * .103,
      .011, penumbra + .55 * (footprint.x + footprint.y));
    float extent = smoothstep(.60, .67, q.y) * (1. - smoothstep(1.57, 1.64, q.y));
    clear *= 1. - .83 * max(arch, leaf) * extent;
  }
  float air = .967 + .045 * sin(q.x * 5.1 + q.y * 2.4 - q.z * .73 + time * .16) +
    .023 * sin(q.y * 5.7 - q.x * 3.2 + q.z * .98 - time * .11);
  float falloff = (1. - smoothstep(4.68, 6.35, q.z)) / (1. + .14 * q.z + .014 * q.z * q.z);
  return opening * clear * air * falloff * .155;
}
float paneScatter(vec3 eyeCoord, vec3 surfaceCoord, vec4 bounds, float rayLength, float viewSun,
    float time, vec4 pattern, vec3 eyeWorld, vec3 surfaceWorld) {
  if (rayLength <= 0. || min(bounds.x, bounds.y) <= 0.) return 0.;
  vec2 windowSpan = vec2(0., 1.e12);
  vec3 delta = surfaceCoord - eyeCoord;
  vec3 origin = eyeCoord + vec3(bounds.zw, 0.);
  if (!shaftClipAxis(origin.z, delta.z, .018, 6.35, windowSpan)) return 0.;
  if (!shaftClipAxis(origin.x, delta.x, -pattern.x-.17,pattern.x+.17,windowSpan)) return 0.;
  if (!shaftClipAxis(origin.y, delta.y, -pattern.y-.17,pattern.y+.17,windowSpan)) return 0.;
  vec2 span = vec2(windowSpan.x, min(1., windowSpan.y));
  if (span.x >= span.y) return 0.;
  vec2 lower = bounds.zw - bounds.xy;
  vec2 upper = bounds.zw + bounds.xy;
  lower -= .17 * step(lower, -pattern.xy+.0001);
  upper += .17 * step(pattern.xy-.0001, upper);
  if (!shaftClipAxis(origin.x, delta.x, lower.x, upper.x, span)) return 0.;
  if (!shaftClipAxis(origin.y, delta.y, lower.y, upper.y, span)) return 0.;
  float width = (windowSpan.y - windowSpan.x) / 3.;
  vec2 footprint = abs(delta.xy) * (.62 * width);
  vec3 midOrigin = origin + delta * (windowSpan.x + width * 1.5);
  vec3 stepVector = delta * width;
  float d0 = shaftDensity(midOrigin - stepVector, footprint,time,pattern);
  float d1 = shaftDensity(midOrigin, footprint,time,pattern);
  float d2 = shaftDensity(midOrigin + stepVector, footprint,time,pattern);
  float facing = clamp(viewSun * .5 + .5, 0., 1.);
  float forward = facing * facing * facing;
  float phase = .83 + .43 * forward + .15 * forward * forward * forward;
  float total = 0.;
  for (int i = 0; i < 3; i++) {
    float binStart = windowSpan.x + width * float(i);
    float start = max(span.x, binStart), end = min(span.y, binStart + width);
    if (end <= start) continue;
    float t = (start + end) * .5;
    float meanDensity = i == 0 ? d0 : i == 1 ? d1 : d2;
    float gradient = i == 0 ? d1 - d0 : i == 1 ? (d2 - d0) * .5 : d2 - d1;
    float slope = clamp(gradient, -2. * meanDensity, 2. * meanDensity);
    float density = meanDensity + slope * ((t - binStart) / width - .5);
    if (density > 0.) total += (end - start) * density * clamp(beamVisibility(0, mix(eyeWorld, surfaceWorld, t)), 0., 1.);
  }
  return rayLength * phase * total;
}
`;
