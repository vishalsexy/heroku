// Low-level canvas drawing helpers shared by every scene and the character art.
// Keeping these in one place keeps the flat/vector cartoon look consistent.

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.closePath();
}

// Fill a full-canvas vertical gradient from an array of [stop, color].
export function verticalGradient(ctx, w, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [s, c] of stops) g.addColorStop(s, c);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

// A soft glowing heart (used for romance beats and the finale).
export function heart(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.bezierCurveTo(0, 12, -20, -8, -40, -8);
  ctx.bezierCurveTo(-72, -8, -72, 34, -40, 52);
  ctx.bezierCurveTo(-22, 64, -4, 78, 0, 92);
  ctx.bezierCurveTo(4, 78, 22, 64, 40, 52);
  ctx.bezierCurveTo(72, 34, 72, -8, 40, -8);
  ctx.bezierCurveTo(20, -8, 0, 12, 0, 30);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// A twinkling star.
export function star(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    const a2 = a + Math.PI / 5;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.lineTo(x + Math.cos(a2) * r * 0.45, y + Math.sin(a2) * r * 0.45);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Draw wrapped, centered text. Returns the height used.
export function wrapText(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  const lines = [];
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.forEach((ln, i) => ctx.fillText(ln, cx, y + i * lineHeight));
  return lines.length * lineHeight;
}

// A pill-shaped button drawn directly on the canvas; returns its hit box.
export function drawButton(ctx, label, cx, cy, opts = {}) {
  const padX = opts.padX ?? 28;
  const h = opts.h ?? 56;
  ctx.font = opts.font ?? '600 24px Poppins, sans-serif';
  const w = ctx.measureText(label).width + padX * 2;
  const x = cx - w / 2;
  const y = cy - h / 2;

  ctx.save();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, opts.c1 ?? '#ff5c8a');
  g.addColorStop(1, opts.c2 ?? '#e0356e');
  ctx.fillStyle = opts.disabled ? '#555' : g;
  ctx.shadowColor = 'rgba(224,53,110,0.5)';
  ctx.shadowBlur = opts.disabled ? 0 : 18;
  ctx.shadowOffsetY = 6;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, cy + 1);

  return { x, y, w, h };
}

export function pointInRect(px, py, r) {
  return r && px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

// A horizontal progress / fill meter with a rounded frame.
export function meter(ctx, x, y, w, h, pct, color) {
  ctx.save();
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fill();
  const fillW = Math.max(0, Math.min(1, pct)) * (w - 6);
  if (fillW > 2) {
    roundRect(ctx, x + 3, y + 3, fillW, h - 6, (h - 6) / 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.stroke();
  ctx.restore();
}
