import type { Builder } from '../../src/geometry';
import { dipperStars } from '../../src/observing-axis';

export const plateRadius = 1.184;
const turn = Math.PI * 2;

function engraving(c: CanvasRenderingContext2D, d: string, ink: string, width: number) {
  c.strokeStyle = ink;
  c.lineWidth = width;
  c.stroke(new Path2D(d));
}

function bear(c: CanvasRenderingContext2D) {
  const outline = new Path2D(
    'M-1.094 .181 Q-1.090 .218-1.037 .243 L-.961 .275 Q-.921 .329-.877 .350 ' +
      'Q-.878 .384-.849 .396 Q-.815 .404-.802 .372 Q-.756 .397-.740 .441 ' +
      'Q-.706 .500-.620 .552 Q-.515 .604-.414 .567 Q-.323 .554-.245 .521 ' +
      'C-.129 .474 .019 .477 .148 .506 C.295 .547 .389 .530 .477 .484 ' +
      'C.612 .449 .714 .385 .822 .371 Q.962 .370 1.046 .252 ' +
      'Q.974 .279 .915 .296 Q.938 .284 .969 .249 C.849 .284 .721 .284 .596 .300 ' +
      'Q.532 .302 .502 .319 Q.533 .222 .514 .102 Q.510 .030 .536-.018 ' +
      'Q.594-.128 .595-.191 L.568-.290 Q.553-.359 .579-.422 ' +
      'Q.592-.457 .578-.489 Q.517-.510 .420-.501 Q.406-.486 .425-.465 ' +
      'L.474-.434 Q.467-.365 .437-.296 Q.402-.224 .365-.143 ' +
      'Q.334-.216 .293-.255 Q.229-.322 .192-.435 Q.163-.486 .111-.497 ' +
      'L-.008-.487 Q-.028-.475 .002-.449 L.074-.422 Q.116-.343 .136-.237 ' +
      'Q.140-.185 .124-.152 Q.017-.174-.082-.165 Q-.195-.160-.301-.117 ' +
      'L-.325-.211 Q-.332-.279-.390-.327 Q-.450-.382-.451-.491 ' +
      'Q-.429-.540-.469-.567 Q-.541-.585-.649-.575 Q-.671-.558-.637-.530 ' +
      'L-.566-.494 Q-.574-.403-.552-.313 Q-.545-.278-.550-.249 ' +
      'Q-.588-.309-.647-.325 Q-.746-.362-.802-.421 Q-.836-.472-.904-.464 ' +
      'L-1.000-.451 Q-1.015-.428-.978-.409 L-.919-.392 Q-.866-.309-.782-.249 ' +
      'Q-.710-.199-.695-.132 Q-.677-.065-.689-.011 Q-.753 .005-.786 .030 ' +
      'L-.778 .048 Q-.823 .046-.872 .066 L-.854 .089 Q-.919 .082-.986 .102 ' +
      'Q-1.032 .109-1.054 .139 L-1.092 .153 Z'
  );
  const wash = c.createLinearGradient(-0.32, 0.56, 0.12, -0.51);
  wash.addColorStop(0, '#c3a489');
  wash.addColorStop(0.35, '#a18480');
  wash.addColorStop(1, '#766475');
  c.fillStyle = wash;
  c.fill(outline);
  c.save();
  c.clip(outline);
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(40,40,62,.40)';
  c.lineWidth = 0.0036;
  for (let row = 0; row < 36; row++) {
    const y = -0.62 + row * 0.035;
    for (let col = 0; col < 45; col++) {
      const x = -1.12 + col * 0.054 + (row % 2) * 0.021;
      const curl = 0.014 * Math.sin(3.7 * x - 4.5 * y);
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 0.012, y + 0.007 + curl, x + 0.03, y + 0.013 + curl);
      c.stroke();
    }
  }
  const dark = '#484052',
    high = '#dfbc98';
  for (const d of [
    'M-.876 .353 Q-.831 .320-.808 .355 Q-.809 .383-.836 .383 Q-.859 .377-.855 .355',
    'M-1.043 .148 Q-.994 .143-.963 .159 Q-.941 .168-.925 .172',
    'M-.957 .263 Q-.923 .289-.884 .281 M-.921 .251 Q-.905 .264-.880 .254',
    'M-.809 .220 Q-.819 .166-.851 .134 M-.764 .243 Q-.785 .167-.812 .144',
    'M-.719 .322 Q-.703 .363-.657 .406 M-.687 .307 Q-.652 .368-.610 .387',
    'M-.611 .313 Q-.471 .259-.474 .077 Q-.469-.052-.543-.183 Q-.568-.226-.597-.250',
    'M-.589 .284 Q-.490 .226-.494 .104 M-.525 .297 Q-.423 .197-.431 .077',
    'M-.682-.021 Q-.658-.151-.704-.218 M-.548-.292 Q-.509-.289-.482-.258',
    'M-.341-.062 Q-.295 .007-.334 .106 M-.250-.094 Q-.169-.113-.101-.095',
    'M.435 .319 C.339 .293 .250 .208 .235 .092 C.211-.017 .256-.103 .319-.142',
    'M.442 .279 Q.349 .239 .310 .153 M.283 .066 Q.270-.033 .308-.083',
    'M.386-.155 Q.417-.162 .450-.184 M-.603-.535 L-.623-.569 M-.579-.532 L-.597-.570',
    'M-.952-.420 L-.970-.450 M-.926-.418 L-.942-.453 M.045-.449 L.025-.485 M.483-.464 L.461-.495',
    'M.515 .393 Q.710 .327 .855 .337'
  ])
    engraving(c, d, dark, 0.008);
  for (const d of [
    'M-.737 .423 Q-.608 .564-.447 .540 M-.666 .424 Q-.622 .471-.571 .481',
    'M-.883 .347 Q-.920 .323-.948 .288 M-.805 .170 Q-.839 .114-.876 .109',
    'M-.485 .225 Q-.445 .148-.457 .070 M-.424 .191 Q-.398 .121-.412 .084',
    'M-.291 .474 Q-.083 .413 .063 .451 M.074 .461 Q.312 .506 .407 .466',
    'M.404 .251 Q.350 .223 .326 .192 M.336 .226 Q.304 .196 .291 .170',
    'M.508 .415 Q.773 .333 .899 .343'
  ])
    engraving(c, d, high, 0.005);
  c.fillStyle = '#393543';
  c.beginPath();
  c.ellipse(-1.075, 0.188, 0.027, 0.02, -0.22, 0, turn);
  c.fill();
  c.beginPath();
  c.ellipse(-0.904, 0.259, 0.014, 0.01, 0.15, 0, turn);
  c.fill();
  c.fillStyle = '#e8caa1';
  c.beginPath();
  c.arc(-0.908, 0.262, 0.0038, 0, turn);
  c.fill();
  c.restore();
  c.strokeStyle = '#d6b79b';
  c.lineWidth = 0.01;
  c.stroke(outline);
}

function polarStar(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  c.beginPath();
  for (let i = 0; i < 16; i++) {
    const angle = (i * Math.PI) / 8,
      arm = i % 2 ? 0.23 : i % 4 === 0 ? 1 : 0.6;
    const px = x + Math.cos(angle) * r * arm,
      py = y + Math.sin(angle) * r * arm;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

export function engravePlanisphere(a: Builder) {
  const plate = a.canvasMat(
    'ursa-plate',
    576,
    576,
    (c, w, h) => {
      c.translate(w / 2, h / 2);
      c.scale(w / (2 * plateRadius), -h / (2 * plateRadius));
      const field = c.createRadialGradient(-0.22, 0.29, 0.1, 0, 0, 1.28);
      field.addColorStop(0, '#4c536c');
      field.addColorStop(0.6, '#354159');
      field.addColorStop(1, '#232f48');
      c.fillStyle = field;
      c.fillRect(-plateRadius, -plateRadius, 2 * plateRadius, 2 * plateRadius);
      c.lineCap = 'round';
      c.lineJoin = 'round';
      engraving(c, 'M-1.16-.42 C-.74-.73-.00-.66 .62-.27 Q.96-.05 1.16 .18', '#65748c', 0.008);
      engraving(c, 'M-.98 .72 C-.48 .73 .18 .47 .67-.01 Q.96-.34 1.09-.56', '#56677f', 0.006);
      c.setLineDash([0.03, 0.021]);
      engraving(c, 'M-.54-1.11 Q-.13-.64 .22-.03 Q.52 .46 .63 1.04', '#818b9f', 0.006);
      c.setLineDash([]);
      for (let i = 0; i < 92; i++) {
        const r = Math.sqrt(((i * 43 + 9) % 97) / 97) * 1.179,
          t = i * 2.39996323 + 0.13;
        const x = r * Math.cos(t),
          y = r * Math.sin(t);
        if (dipperStars.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < 0.07)) continue;
        if (i % 13 === 0) polarStar(c, x, y, 0.015, '#a2aabf');
        else {
          c.fillStyle = i % 4 === 0 ? '#a0aabe' : '#76839d';
          c.beginPath();
          c.arc(x, y, i % 4 === 0 ? 0.006 : 0.004, 0, turn);
          c.fill();
        }
      }
      bear(c);
      const comet = new Path2D('M.406 .696 C.530 .665 .689 .594 .846 .478 Q.630 .674 .415 .718 Z');
      c.fillStyle = '#aa937e';
      c.fill(comet);
      engraving(c, 'M.398 .709 Q.609 .759 .876 .678 M.421 .705 Q.663 .698 .959 .580', '#c5ab8f', 0.006);
      c.fillStyle = '#deceb2';
      c.beginPath();
      c.ellipse(0.395, 0.711, 0.029, 0.021, 0.24, 0, turn);
      c.fill();
      engraving(c, 'M-.13 1.115 Q0 1.043 .13 1.115 M0 1.162 L0 .964', '#cab9a4', 0.01);
      polarStar(c, 0, 1.103, 0.064, '#fff0ca');
      const moon = new Path2D('M-.51-.737 A.083 .083 0 1 0-.395-.788 A.072 .072 0 0 1-.51-.737 Z');
      c.fillStyle = '#c5b8a0';
      c.fill(moon);
      for (const [x, y, r] of [
        [0.6, -0.49, 0.021],
        [0.73, -0.38, 0.014],
        [0.84, -0.19, 0.018]
      ])
        polarStar(c, x, y, r, '#c9c5b6');
    },
    { roughness: 0.61, metalness: 0.2 }
  );
  plate.userData.glow = 0.2;
  return plate;
}

export function atlasBand(a: Builder, inner: number, outer: number) {
  const face =
    inner > 0 ? new a.T.RingGeometry(inner + 0.004, outer - 0.004, 96) : new a.T.CircleGeometry(outer - 0.004, 64);
  const xy = face.getAttribute('position'),
    uv = face.getAttribute('uv');
  for (let i = 0; i < xy.count; i++)
    uv.setXY(i, 0.5 + xy.getX(i) / (2 * plateRadius), 0.5 + xy.getY(i) / (2 * plateRadius));
  a.mesh(face, a.mats.get('ursa-plate')!, 0, 0, 0.029);
}
