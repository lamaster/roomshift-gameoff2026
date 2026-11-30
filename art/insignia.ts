const tau = Math.PI * 2;
type Brush = CanvasRenderingContext2D;

const emblems = {
  star: 'M0 -9 Q1 -2 8 0 Q1 2 0 9 Q-1 2 -8 0 Q-1 -2 0 -9 Z',
  book: 'M0 -5 Q-4 -9 -10 -6 V6 Q-5 4 0 8 Q5 4 10 6 V-6 Q4 -9 0 -5 Z M0 -5 V7',
  watch: 'M-2.4 -7.2 V-9.3 Q0 -12 2.4 -9.3 V-7.2 M0 -7 A7.3 7.3 0 1 1 -.01 -7 M0 -4 V-.2 L3.1 1.7',
  mortar: 'M-8 -1 Q-7 6 0 6 Q7 6 8 -1 Z M-4.4 9 H4.4 M0 0 L5 -8 Q7 -11 9 -8 Q10 -7 8 -5 L3 0',
  stag: 'M-2 8 L-5 3 L-4 -2 L-7 -4 L-9 -4 Q-8 -2 -6 -1 M2 8 L5 3 L4 -2 L7 -4 L9 -4 Q8 -2 6 -1 M-2 8 Q0 9 2 8 M-3 -2 Q-8 -6 -7 -10 M-6 -6 L-10 -8 M-6.6 -8 L-5 -11 M3 -2 Q8 -6 7 -10 M6 -6 L10 -8 M6.6 -8 L5 -11',
  horseshoe: 'M-6 -8 C-12 -.5 -8 9 0 9 C8 9 12 -.5 6 -8 L3.2 -6.5 C8 0 4.8 5 0 5 C-4.8 5 -8 0 -3.2 -6.5 Z',
  envelope: 'M-10 -6.5 H10 V6.5 H-10 Z M-10 -6 L0 1.5 L10 -6 M-9 5.2 L-3 -.1 M9 5.2 L3 -.1',
  capsule:
    'M-5 5.5 C-7.3 3.2 -7.3 .5 -5 -1.8 L1.6 -8.1 C3.5 -9.8 6.3 -9.3 8 -7.4 C9.6 -5.5 9.5 -2.9 7.8 -1.2 L1.6 5.2 C-.3 7.4 -3 7.8 -5 5.5 Z M-.8 -5.9 L5.6 .4 M-4.4 -2.4 L2.1 4 M-8.3 1.5 L-11 4.2 M-5.3 8 L-8 10.7',
  sender: 'M-8 4 L-7 8 H7 L8 4 M0 5 V-8 M-4 -3.6 L0 -8 L4 -3.6',
  relay: 'M-10 -4 H7 M3 -8 L7 -4 L3 0 M10 4 H-7 M-3 0 L-7 4 L-3 8',
  receiver: 'M-8 3 L-7 8 H7 L8 3 M0 -9 V3 M-4 -.6 L0 3.5 L4 -.6',
  bellows: 'M-9 5 L-5 -7 L5 5 Z M-6.6 -2.3 L.6 5 M-8 1 L-3.7 5 M5 5 H9 L11 3',
  pendulum: 'M0 -8.5 V2.2 M0 2.2 A3.1 3.1 0 1 1 -.01 2.2 M-7.3 -6.7 L-1.7 -9.2 H1.7 L7.3 -6.7 M-8 4 A9 9 0 0 0 8 4'
} as const;
export type Emblem = keyof typeof emblems;
const dies = new Map<Emblem, Path2D>();

export function emboss(c: Brush, kind: Emblem, x: number, y: number, r: number, ink: string, width = 1.25) {
  let die = dies.get(kind);
  if (!die) {
    die = new Path2D(emblems[kind]);
    dies.set(kind, die);
  }
  c.save();
  c.translate(x, y);
  c.scale(r / 10, r / 10);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.strokeStyle = ink;
  c.lineWidth = width;
  if (kind === 'star') {
    c.fillStyle = ink;
    c.fill(die);
  } else c.stroke(die);
  c.restore();
}

export function enamelIndices(c: Brush, cx: number, cy: number, r: number, ink: string) {
  c.save();
  c.translate(cx, cy);
  c.fillStyle = ink;
  for (let i = 0; i < 12; i++) {
    c.save();
    c.rotate((i * tau) / 12);
    const quarter = i % 3 === 0,
      halfW = r * (quarter ? 0.044 : 0.024),
      halfH = r * (quarter ? 0.1 : 0.064);
    c.beginPath();
    c.moveTo(0, -r - halfH);
    c.lineTo(halfW, -r);
    c.lineTo(0, -r + halfH);
    c.lineTo(-halfW, -r);
    c.closePath();
    c.fill();
    if (quarter) {
      c.beginPath();
      c.arc(0, -r + halfH + r * 0.042, r * 0.016, 0, tau);
      c.fill();
    }
    c.restore();
  }
  c.restore();
}

export function cartouche(c: Brush, mark: string, x: number, y: number, maxWidth = 62) {
  const size = Math.max(4, parseFloat(c.font.match(/[\d.]+(?=px)/)?.[0] ?? '10'));
  const length = mark.length;
  const span = Math.min(maxWidth * 0.47, size * (length > 4 ? 2.05 : 0.33));
  const half = Math.min(span * 0.48, size * 0.24);
  c.save();
  c.translate(x, c.textBaseline === 'middle' ? y : y - size * 0.29);
  c.strokeStyle = c.fillStyle;
  c.lineWidth = Math.max(0.65, size * 0.06);
  c.beginPath();
  c.moveTo(0, -half);
  c.lineTo(half * 1.42, 0);
  c.lineTo(0, half);
  c.lineTo(-half * 1.42, 0);
  c.closePath();
  c.stroke();
  if (length > 4) {
    for (const side of [-1, 1]) {
      c.beginPath();
      c.moveTo(side * (half * 1.8), 0);
      c.lineTo(side * span, 0);
      c.stroke();
    }
  }
  c.restore();
}
