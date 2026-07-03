// Code-drawn flat-cartoon characters. No image assets required.
// Vishal and Sneha are the same base figure with different palettes/hair,
// so their proportions and style always match (the brief asks for consistency).
import { circle, roundRect } from './shapes.js';

const PALETTE = {
  vishal: {
    skin: '#e8b48c',
    hair: '#241a15',
    top: '#3b7dd8',
    topDark: '#2b5fa8',
    bottom: '#2b2f45',
    name: '#8ec5ff'
  },
  sneha: {
    skin: '#f0c19e',
    hair: '#2a1c18',
    top: '#ff6f9c',
    topDark: '#e0356e',
    bottom: '#5b2b52',
    name: '#ffb3cd'
  }
};

// expression: 'neutral' | 'happy' | 'worried' | 'sad' | 'love' | 'determined'
export function drawCharacter(ctx, who, x, y, opts = {}) {
  const p = PALETTE[who] || PALETTE.vishal;
  const s = opts.scale ?? 1;
  const face = opts.expression ?? 'neutral';
  const facing = opts.facing ?? 1; // 1 = right, -1 = left
  const female = who === 'sneha';

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * s, s);

  // ---- soft ground shadow ----
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 96, 42, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ---- legs ----
  ctx.fillStyle = p.bottom;
  const legSwing = opts.walk ? Math.sin(opts.walk) * 10 : 0;
  roundRect(ctx, -22, 44, 18, 52 + legSwing * 0.2, 8);
  ctx.fill();
  roundRect(ctx, 4, 44, 18, 52 - legSwing * 0.2, 8);
  ctx.fill();
  // shoes
  ctx.fillStyle = '#1a1a22';
  roundRect(ctx, -26, 90 + legSwing * 0.2, 26, 12, 6);
  ctx.fill();
  roundRect(ctx, 2, 90 - legSwing * 0.2, 26, 12, 6);
  ctx.fill();

  // ---- torso ----
  ctx.fillStyle = p.top;
  if (female) {
    // little dress flare
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(26, 0);
    ctx.lineTo(34, 58);
    ctx.lineTo(-34, 58);
    ctx.closePath();
    ctx.fill();
  } else {
    roundRect(ctx, -26, 0, 52, 54, 14);
    ctx.fill();
  }
  // torso shading
  ctx.fillStyle = p.topDark;
  roundRect(ctx, 6, 2, 18, 50, 10);
  ctx.fill();

  // ---- arms ----
  ctx.strokeStyle = p.top;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  const armA = opts.armAngle ?? 0.35;
  ctx.beginPath();
  ctx.moveTo(-20, 10);
  ctx.lineTo(-20 - Math.cos(armA) * 30, 10 + Math.sin(armA) * 34);
  ctx.moveTo(20, 10);
  ctx.lineTo(20 + Math.cos(armA) * 30, 10 + Math.sin(armA) * 34);
  ctx.stroke();
  // hands
  ctx.fillStyle = p.skin;
  circle(ctx, -20 - Math.cos(armA) * 30, 12 + Math.sin(armA) * 34, 7); ctx.fill();
  circle(ctx, 20 + Math.cos(armA) * 30, 12 + Math.sin(armA) * 34, 7); ctx.fill();

  // ---- neck + head ----
  ctx.fillStyle = p.skin;
  roundRect(ctx, -7, -14, 14, 18, 5); ctx.fill();
  circle(ctx, 0, -40, 30); ctx.fill();

  // ---- hair ----
  ctx.fillStyle = p.hair;
  if (female) {
    // long hair behind + top
    ctx.beginPath();
    ctx.arc(0, -44, 32, Math.PI, Math.PI * 2);
    ctx.fill();
    roundRect(ctx, -34, -46, 14, 74, 7); ctx.fill();
    roundRect(ctx, 20, -46, 14, 74, 7); ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, -46, 30, Math.PI * 1.05, Math.PI * 2 - 0.05);
    ctx.fill();
    ctx.fillRect(-30, -50, 60, 12);
  }

  // ---- face ----
  drawFace(ctx, face);

  ctx.restore();

  // ---- floating name label (drawn upright, not mirrored) ----
  if (opts.name) drawNameLabel(ctx, opts.name, x, y - (opts.nameLift ?? 92 * s), p.name, s);
}

function drawFace(ctx, face) {
  // eyes
  ctx.fillStyle = '#1a1a22';
  const eyeY = -44;
  if (face === 'happy' || face === 'love') {
    // happy arcs
    ctx.strokeStyle = '#1a1a22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-10, eyeY, 5, Math.PI, Math.PI * 2);
    ctx.arc(10, eyeY, 5, Math.PI, Math.PI * 2);
    ctx.stroke();
  } else {
    circle(ctx, -10, eyeY, 3.4); ctx.fill();
    circle(ctx, 10, eyeY, 3.4); ctx.fill();
  }

  if (face === 'love') {
    ctx.fillStyle = '#ff5c8a';
    for (const ex of [-10, 10]) {
      ctx.beginPath();
      ctx.moveTo(ex, eyeY + 2);
      ctx.bezierCurveTo(ex - 5, eyeY - 5, ex - 8, eyeY + 1, ex, eyeY + 6);
      ctx.bezierCurveTo(ex + 8, eyeY + 1, ex + 5, eyeY - 5, ex, eyeY + 2);
      ctx.fill();
    }
  }

  // blush for happy/love
  if (face === 'happy' || face === 'love') {
    ctx.fillStyle = 'rgba(255,120,150,0.5)';
    circle(ctx, -18, -36, 5); ctx.fill();
    circle(ctx, 18, -36, 5); ctx.fill();
  }

  // mouth
  ctx.strokeStyle = '#1a1a22';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const my = -30;
  if (face === 'happy' || face === 'love') {
    ctx.arc(0, my - 4, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  } else if (face === 'worried') {
    ctx.arc(0, my + 8, 8, 1.15 * Math.PI, 1.85 * Math.PI);
  } else if (face === 'sad') {
    ctx.arc(0, my + 10, 7, 1.2 * Math.PI, 1.8 * Math.PI);
  } else if (face === 'determined') {
    ctx.moveTo(-8, my); ctx.lineTo(8, my);
    // furrowed brows
    ctx.moveTo(-14, eyeY - 8); ctx.lineTo(-5, eyeY - 5);
    ctx.moveTo(14, eyeY - 8); ctx.lineTo(5, eyeY - 5);
  } else {
    ctx.moveTo(-7, my); ctx.lineTo(7, my);
  }
  ctx.stroke();
}

function drawNameLabel(ctx, name, x, y, color, s) {
  ctx.save();
  ctx.font = `700 ${Math.round(20 * Math.max(0.7, s))}px Poppins, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(name).width + 26;
  const h = 30 * Math.max(0.8, s);
  ctx.fillStyle = 'rgba(13,11,26,0.72)';
  roundRect(ctx, x - w / 2, y - h / 2, w, h, h / 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fillText(name, x, y + 1);
  ctx.restore();
}

// A small suitcase the couple carries in the travel scene.
export function drawSuitcase(ctx, x, y, s = 1, color = '#c0603a') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  roundRect(ctx, -16, -12, 32, 26, 5); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(-16, -2, 32, 4);
  ctx.strokeStyle = '#3a2a20';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -12, 8, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
