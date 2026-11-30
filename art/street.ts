export interface StreetLayer {
  depth: number;
  width: number;
  bottom: number;
  top: number;
  centerZ: number;
  canvas: HTMLCanvasElement;
}

type Brush = CanvasRenderingContext2D;
type Ink = string | CanvasGradient;
type StreetPoint = [number, number];

function dice(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function layer(
  depth: number,
  width: number,
  bottom: number,
  top: number,
  centerZ: number,
  w: number,
  h: number
): StreetLayer {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { depth, width, bottom, top, centerZ, canvas };
}

function painter(sheet: StreetLayer): Brush {
  const ctx = sheet.canvas.getContext('2d')!;
  const scaleX = sheet.canvas.width / sheet.width;
  const scaleY = sheet.canvas.height / (sheet.top - sheet.bottom);
  ctx.setTransform(scaleX, 0, 0, -scaleY, -(sheet.centerZ - sheet.width / 2) * scaleX, sheet.top * scaleY);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  return ctx;
}

function fill(ctx: Brush, x: number, y: number, w: number, h: number, color: Ink) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function shape(ctx: Brush, vertices: StreetPoint[], color: Ink) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(vertices[0][0], vertices[0][1]);
  for (let i = 1; i < vertices.length; i++) ctx.lineTo(vertices[i][0], vertices[i][1]);
  ctx.closePath();
  ctx.fill();
}

function line(ctx: Brush, x: number, y: number, endX: number, endY: number, weight: number, color: Ink) {
  ctx.strokeStyle = color;
  ctx.lineWidth = weight;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(endX, endY);
  ctx.stroke();
}

function oval(ctx: Brush, x: number, y: number, rx: number, ry: number, color: Ink) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function curved(
  ctx: Brush,
  x: number,
  y: number,
  cx: number,
  cy: number,
  endX: number,
  endY: number,
  weight: number,
  color: Ink
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = weight;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(cx, cy, endX, endY);
  ctx.stroke();
}

function wrap(sheet: StreetLayer, z: number, r: number, paint: (center: number) => void) {
  paint(z);
  if (z - r < sheet.centerZ - sheet.width / 2) paint(z + sheet.width);
  if (z + r > sheet.centerZ + sheet.width / 2) paint(z - sheet.width);
}

function farHills(sheet: StreetLayer) {
  const c = painter(sheet),
    left = sheet.centerZ - sheet.width / 2;
  for (let ridge = 0; ridge < 3; ridge++) {
    const points: StreetPoint[] = [[left, sheet.bottom]];
    for (let j = 0; j <= 320; j++) {
      const p = (Math.PI * 2 * j) / 320;
      const y =
        -2 -
        ridge * 0.67 +
        Math.sin(p * 3 + 0.8 * ridge) * 1.15 +
        Math.sin(p * 7 + 0.5 * ridge) * 0.36 +
        Math.sin(p * 14 + ridge) * 0.13;
      points.push([left + (sheet.width * j) / 320, y]);
    }
    points.push([left + sheet.width, sheet.bottom]);
    shape(c, points, ['#bdaba9', '#ab9da2', '#9b939e'][ridge]);
  }
}

function distantTower(c: Brush, x: number, base: number, scale: number, type: number, tone: string) {
  c.save();
  c.translate(x, base);
  c.scale(scale, scale);
  const highlight = '#a29999',
    shadow = '#6b7181';
  if (type === 0) {
    fill(c, -0.48, 0, 0.96, 2.02, tone);
    fill(c, 0.22, 0, 0.26, 2.0, shadow);
    fill(c, -0.57, 1.83, 1.13, 0.12, tone);
    fill(c, -0.42, 1.99, 0.83, 0.76, tone);
    for (const xx of [-0.29, -0.02, 0.24]) {
      fill(c, xx, 2.13, 0.115, 0.4, '#8d8d98');
      oval(c, xx + 0.057, 2.5, 0.057, 0.075, '#8d8d98');
    }
    fill(c, -0.56, 2.73, 1.11, 0.09, tone);
    for (const xx of [-0.44, 0.44]) {
      fill(c, xx - 0.048, 2.73, 0.096, 0.29, tone);
      shape(
        c,
        [
          [xx - 0.075, 2.98],
          [xx, 3.31],
          [xx + 0.074, 2.98]
        ],
        tone
      );
    }
    shape(
      c,
      [
        [-0.38, 2.8],
        [-0.19, 3.27],
        [0, 4.68],
        [0.16, 3.25],
        [0.36, 2.8]
      ],
      tone
    );
    shape(
      c,
      [
        [-0.33, 2.8],
        [-0.16, 3.23],
        [-0.01, 4.43],
        [-0.07, 3.18]
      ],
      highlight
    );
    oval(c, -0.048, 1.43, 0.245, 0.245, '#757b89');
    oval(c, -0.048, 1.43, 0.174, 0.174, '#c4b5a0');
    line(c, -0.048, 1.43, -0.135, 1.49, 0.026, shadow);
    line(c, -0.048, 1.43, -0.011, 1.55, 0.024, shadow);
    line(c, 0, 4.5, 0, 4.88, 0.031, tone);
    line(c, -0.101, 4.71, 0.101, 4.71, 0.028, tone);
  } else {
    fill(c, -0.79, 0, 1.58, 1.14, tone);
    fill(c, 0.41, 0, 0.38, 1.14, shadow);
    fill(c, -0.94, 1.1, 1.88, 0.12, tone);
    fill(c, -0.71, 1.2, 1.42, 0.49, tone);
    for (let k = 0; k < 6; k++) fill(c, -0.58 + k * 0.207, 1.3, 0.08, 0.31, '#92919c');
    c.beginPath();
    c.moveTo(-0.88, 1.7);
    c.bezierCurveTo(-0.67, 1.83, -0.69, 2.48, -0.18, 2.74);
    c.lineTo(-0.09, 2.87);
    c.lineTo(0.09, 2.87);
    c.bezierCurveTo(0.54, 2.65, 0.64, 1.95, 0.9, 1.7);
    c.closePath();
    c.fillStyle = tone;
    c.fill();
    curved(c, -0.72, 1.75, -0.6, 2.41, -0.15, 2.67, 0.051, highlight);
    fill(c, -0.104, 2.8, 0.208, 0.32, tone);
    shape(
      c,
      [
        [-0.15, 3.08],
        [0, 3.3],
        [0.15, 3.08]
      ],
      tone
    );
    line(c, 0, 3.23, 0, 3.51, 0.026, tone);
  }
  c.restore();
}

function skyline(sheet: StreetLayer) {
  const c = painter(sheet),
    left = sheet.centerZ - sheet.width / 2;
  for (let row = 0; row < 3; row++) {
    const r = dice(691 + row * 32);
    const n = [76, 54, 37][row],
      step = sheet.width / n;
    const colors = ['#a8a1a7', '#90909d', '#777c8f'];
    const walls = ['#b2a7a6', '#9f99a1', '#888593'];
    for (let i = 0; i < n; i++) {
      const z = left + i * step;
      const base = [0.18, -0.4, -1.17][row] + Math.sin(((2 * Math.PI * i) / n) * 3 + 0.45 * row) * 0.43;
      const eave = base + 0.1 + r() * (0.54 + row * 0.18);
      const rise = 0.19 + r() * (0.38 + row * 0.13);
      const style = Math.floor(r() * 4);
      const chimney = 0.19 + r() * 0.44;
      const lightChoice = r();
      wrap(sheet, z + step / 2, step * 0.62, (center) => {
        const x = center - step / 2,
          w = step + 0.023;
        fill(c, x, sheet.bottom, w, eave - sheet.bottom, walls[row]);
        if (style === 0) {
          shape(
            c,
            [
              [x - 0.025, eave],
              [x + w * 0.51, eave + rise],
              [x + w + 0.03, eave]
            ],
            colors[row]
          );
        } else {
          shape(
            c,
            [
              [x - 0.03, eave],
              [x + w * 0.19, eave + rise],
              [x + w * 0.82, eave + rise],
              [x + w + 0.03, eave]
            ],
            colors[row]
          );
        }
        fill(c, x + w * 0.72, eave + rise * 0.8, 0.075 + row * 0.016, chimney, colors[row]);
        fill(c, x + w * 0.7 - 0.007, eave + rise * 0.8 + chimney - 0.023, 0.12 + row * 0.019, 0.046, colors[row]);
        if (row === 2) {
          line(c, x, eave - 0.025, x + w, eave - 0.025, 0.037, '#737889');
          for (let k = 0; k < 4; k++) {
            const xx = x + 0.1 + k * w * 0.224;
            fill(c, xx, eave - 0.37, 0.082, 0.143, k === 2 && lightChoice > 0.49 ? '#c7ac88' : '#6f7687');
            fill(c, xx, eave - 0.75, 0.081, 0.14, k === 1 && lightChoice > 0.76 ? '#bd9e7f' : '#74798a');
          }
        }
      });
    }
    if (row === 0) {
      distantTower(c, -29, -0.26, 0.85, 1, '#9c99a3');
      distantTower(c, -10.3, -0.23, 0.9, 0, '#a09ca4');
      distantTower(c, 12, -0.24, 1.13, 1, '#9b98a1');
    } else if (row === 1) {
      distantTower(c, -23.1, -0.46, 1.78, 0, '#616c80');
      distantTower(c, -11.7, -0.46, 2.08, 1, '#74798b');
      distantTower(c, -7.4, -0.55, 1.79, 1, '#737a8c');
      distantTower(c, 7.1, -0.53, 1.54, 0, '#737a8d');
      distantTower(c, 21.9, -0.5, 1.15, 0, '#818592');
    }
  }
  const r = dice(748);
  for (let i = 0; i < 24; i++) {
    const z = left + 0.4 + r() * (sheet.width - 0.8),
      y = 0.64 + r() * 1.7;
    if (i % 3 === 0) {
      const span = 0.12 + r() * 0.15;
      curved(c, z - span, y, z - span * 0.4, y + 0.1, z, y, 0.022, '#7d7c88');
      curved(c, z, y, z + span * 0.36, y + 0.091, z + span, y + 0.025, 0.022, '#7d7c88');
    }
  }
}

export function paintStreet(): StreetLayer[] {
  const hills = layer(45, 160, -24, 36, -12, 1024, 384);
  const distant = layer(18, 72, -10, 16, -4, 1024, 384);
  farHills(hills);
  skyline(distant);
  return [hills, distant];
}
