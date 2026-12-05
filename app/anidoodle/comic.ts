// Original Super Kids artwork. All positions depend only on the requested frame.
import { ease, rng, sample, seg, spring, tween, type P } from "./engine";

type Pen = CanvasRenderingContext2D;
const ink = "#281e3b", cream = "#fffaf0", gold = "#ffd14c", lilac = "#b799ff", violet = "#7950c5";
export const coverFrames = 114;
export const sceneFrames = 75;
const flight = sample([[-26, 236], [32, 314], [126, 355], [255, 346], [380, 316],
  [495, 326], [570, 290], [595, 211], [560, 173], [540, 202], [571, 215],
  [609, 167], [617, 98], [600, 35]], false, 18);
const random = rng(419);
const rays = Array.from({ length: 12 }, (_, i) => ({
  angle: i * Math.PI / 6 + random() * .18, reach: 26 + random() * 19
}));

function shape(ctx: Pen, path: string, fill?: string, width = 3, stroke = ink) {
  const drawing = new Path2D(path);
  if (fill) { ctx.fillStyle = fill; ctx.fill(drawing); }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke(drawing);
}

function star(ctx: Pen, x: number, y: number, size: number, angle: number, fill: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  shape(ctx, "M0 -1 L.28 -.23 L.93 -.31 L.50 .17 L.62 .87 L0 .54 L-.68 .88 L-.5 .14 L-.99 -.31 L-.29 -.29 Z", fill, .12);
  ctx.restore();
}

function stroke(ctx: Pen, points: P[], color: string, width: number) {
  if (points.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function drawCover(ctx: Pen, frame: number) {
  ctx.lineJoin = ctx.lineCap = "round";
  const progress = tween(frame, 0, 70, ease.inOutSine);
  const head = Math.round(progress * (flight.length - 1));
  const tail = Math.max(0, head - Math.round(48 * (1 - seg(frame, 67, 86))));
  const ribbon = flight.slice(tail, head + 1);
  stroke(ctx, ribbon, ink, 9);
  stroke(ctx, ribbon, gold, 5.5);
  stroke(ctx, ribbon.slice(0, -4).map(([x, y]): P => [x - 2, y + 8]), lilac, 3);
  const [x, y] = flight[head];
  if (frame < 70) {
    for (let i = 1; i <= 3; i++) {
      const p = flight[Math.max(0, head - i * 9)];
      star(ctx, p[0], p[1] - i % 2 * 6, 7 - i, frame * .06 + i, i === 2 ? lilac : cream);
    }
  }
  if (frame >= 70 && frame < 101) {
    const burst = tween(frame, 70, 101, ease.outCubic);
    ctx.save();
    ctx.globalAlpha = 1 - burst;
    for (const ray of rays) {
      const dx = Math.cos(ray.angle), dy = Math.sin(ray.angle);
      const radius = 13 + ray.reach * burst;
      stroke(ctx, [[x + dx * radius, y + dy * radius],
        [x + dx * (radius + 10), y + dy * (radius + 10)]], gold, 3.8);
    }
    ctx.restore();
  }
  const bounce = frame >= 70 ? spring(frame, 70, 30, 2.4, .45) : 0;
  star(ctx, x, y, 19 + bounce * 7, -.2 + (1 - progress) * 4.8, gold);
  const twinkle = tween(frame, 74, 91, ease.outBack);
  if (twinkle > 0) {
    star(ctx, x - 29, y - 4, 6 * twinkle, -.3, cream);
    star(ctx, x + 15, y + 23, 7 * twinkle, .3, lilac);
  }
}

function clock(ctx: Pen, f: number) {
  ctx.rotate(.22 * Math.sin(f * .58) * (1 - seg(f, 9, 38)));
  shape(ctx, "M-21 -9 Q-30 -16 -19 -22 Q-12 -26 -8 -21 M9 -21 Q17 -26 24 -19 L27 -14 L21 -9", gold);
  shape(ctx, "M-13 15 L-17 23 M12 15 L17 23");
  shape(ctx, "M0 -19 A19 19 0 1 1 -.1 -19 Z", cream);
  ctx.rotate(tween(f, 6, 40, ease.outCubic) * Math.PI * 2);
  shape(ctx, "M-7 4 L0 0 V-12", undefined, 2.8);
}
function ride(ctx: Pen, f: number) {
  const position = tween(f, 0, 31, ease.outBack);
  ctx.translate(-60 * (1 - position), 0);
  shape(ctx, "M-29 0 H-19 L-11 -12 Q-8 -16 -3 -16 H9 L20 -4 L27 -2 Q31 0 30 9 H-27 Z", lilac);
  shape(ctx, "M-11 -3 L-5 -12 H3 V-3 Z M8 -12 L15 -4 H8 Z", cream, 1.8);
  for (const x of [-16, 18]) {
    ctx.save(); ctx.translate(x, 10);
    shape(ctx, "M0 -6 A6 6 0 1 1 -.1 -6 Z", ink, 2);
    ctx.rotate(tween(f, 0, 32, ease.outCubic) * 8);
    shape(ctx, "M-2 0 H2", undefined, 2, gold);
    ctx.restore();
  }
  shape(ctx, "M-39 -5 H-29 M-35 2 H-31", undefined, 2, violet);
}
function bell(ctx: Pen, f: number) {
  ctx.rotate(.5 * Math.sin(f * .26) * (1 - seg(f, 1, 49)));
  shape(ctx, "M-5 -16 Q-5 -24 0 -24 Q6 -24 5 -16 M-6 15 Q0 27 6 15", lilac);
  shape(ctx, "M-20 12 Q-12 6 -12 -4 Q-12 -17 0 -18 Q14 -16 13 -3 Q13 6 21 12 L21 15 L-20 15 Z", gold);
  shape(ctx, "M-7 -6 Q-7 -11 -3 -12", undefined, 2, cream);
}
function bulb(ctx: Pen, f: number) {
  const dim = tween(f, 25, 52, ease.inOutSine);
  shape(ctx, "M-8 9 Q-8 4 -13 -2 C-26 -26 25 -31 16 -3 Q9 5 8 10 Z", dim < .7 ? gold : "#bbb0ce");
  shape(ctx, "M-8 10 L8 10 L6 17 L-6 17 Z M-4 20 H4", cream, 2.5);
  shape(ctx, "M-4 8 L-5 -4 L0 0 L5 -5 L3 8", undefined, 2);
  ctx.save(); ctx.globalAlpha = 1 - dim;
  shape(ctx, "M-28 -2 L-23 -3 M-22 -21 L-18 -18 M0 -31 V-27 M21 -23 L17 -19 M25 -4 L30 -5", undefined, 3, violet);
  ctx.restore();
}
function cloud(ctx: Pen, f: number) {
  ctx.translate(12 * (1 - tween(f, 0, 34, ease.outCubic)), 0);
  shape(ctx, "M-23 5 C-33 1 -27 -13 -17 -11 C-14 -27 6 -27 13 -13 C27 -17 34 4 21 6 Z", "#c4b5dd");
  const p = tween(f, 14, 55, ease.outCubic);
  stroke(ctx, sample([[-20, 14], [-4, 14], [13, 12], [16, 17], [9, 19]], false, 8).slice(0, Math.floor(p * 32) + 1), violet, 2.8);
}
function pendant(ctx: Pen, f: number) {
  ctx.rotate(.35 * Math.sin(f * .15) * (1 - seg(f, 4, 50)));
  shape(ctx, "M-20 -23 Q-13 -1 0 3 Q13 -1 20 -23", undefined, 3, ink);
  shape(ctx, "M0 -6 A14 14 0 1 1 -.1 -6 Z", gold);
  star(ctx, 0, 8, 8, -.1, cream);
  const pulse = Math.sin(Math.PI * seg(f, 19, 55));
  if (pulse > .01) {ctx.save();ctx.globalAlpha = pulse; star(ctx, 21, 1, 7 * pulse, .2, lilac);ctx.restore();}
}
function shield(ctx: Pen, f: number) {
  const amount = tween(f, 1, 28, ease.outBack);
  ctx.scale(.55 + amount * .45, .55 + amount * .45);
  shape(ctx, "M0 -22 Q12 -17 22 -16 L20 1 Q17 15 0 23 Q-19 13 -21 0 L-22 -16 Q-11 -17 0 -22Z", lilac);
  shape(ctx, "M0 -17 Q10 -13 16 -12 L15 1 Q12 11 0 17 Q-13 9 -15 0 L-16 -12 Z", cream, 1.7);
  star(ctx, 0, -1, 9, -.1, gold);
}
function victory(ctx: Pen, f: number) {
  const rise = tween(f, 2, 34, ease.outBack);
  star(ctx, 0, 14 * (1 - rise), 22 * rise + .1, -.2 + (1 - rise) * .9, gold);
  for (const [i, x] of [-25, 24].entries()) {
    const p = tween(f, 12 + i * 7, 40 + i * 7, ease.outBack);
    star(ctx, x, i ? -13 : 10, 6 * p + .1, -.3, lilac);
  }
}
const scenes: Record<string, (ctx: Pen, frame: number) => void> = {
  morning: clock, ride, arrival: bell, exam: bulb, "gray-sky": cloud, pendants: pendant, teamwork: shield, victory
};
export function drawScene(ctx: Pen, frame: number, scene: string) {
  ctx.translate(47, 36);
  ctx.lineJoin = ctx.lineCap = "round";
  scenes[scene]?.(ctx, frame);
}
