// Reusable, buttery transition overlays. Each transition is described by how it
// draws a "cover" over the stage as progress goes 0→1 (closing) and, mirrored,
// 1→0 (opening). The SceneManager swaps scenes at the fully-covered midpoint,
// so the viewer never sees a hard cut.

export function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
export function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

// `p` is coverage: 0 = stage fully visible, 1 = stage fully hidden.
export const TRANSITIONS = {
  fade(ctx, w, h, p, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.globalAlpha = p;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  },

  slide(ctx, w, h, p, color) {
    // A panel sweeps across to cover, then away to reveal.
    ctx.save();
    ctx.fillStyle = color;
    const x = (1 - p) * w;
    ctx.fillRect(x, 0, w, h);
    // leading soft edge
    const grad = ctx.createLinearGradient(x - 60, 0, x, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, color);
    ctx.fillStyle = grad;
    ctx.fillRect(x - 60, 0, 60, h);
    ctx.restore();
  },

  iris(ctx, w, h, p, color) {
    // A circular wipe closing toward / opening from the center.
    ctx.save();
    const cx = w / 2, cy = h / 2;
    const maxR = Math.hypot(w, h) / 2;
    const r = (1 - p) * maxR;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.arc(cx, cy, Math.max(0, r), 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.fill('evenodd');
    ctx.restore();
  },

  // A romantic heart-shaped wipe for love beats: the stage shows through a
  // heart that grows (opening) or shrinks (closing).
  heartWipe(ctx, w, h, p, color) {
    ctx.save();
    ctx.fillStyle = color;
    const cx = w / 2, cy = h / 2;
    const scale = (1 - p) * (Math.max(w, h) / 26);
    ctx.beginPath();
    ctx.rect(0, 0, w, h);           // outer: full stage
    // inner heart hole (even-odd subtracts it)
    for (let a = 0; a <= Math.PI * 2 + 0.001; a += 0.06) {
      const hx = 16 * Math.pow(Math.sin(a), 3);
      const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      const px = cx + hx * scale;
      const py = cy - hy * scale;    // canvas y is down; parametric y is up
      a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill('evenodd');
    ctx.restore();
  }
};

export function drawTransition(name, ctx, w, h, p, color = '#0d0b1a') {
  const fn = TRANSITIONS[name] || TRANSITIONS.fade;
  fn(ctx, w, h, p, color);
}
