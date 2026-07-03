// A simplified, stylized outline of India with a few labelled cities, plus a
// helper to animate a little plane flying a curved arc between two cities.
// Coordinates are tuned for the 1280x720 virtual stage.

// Rough silhouette points (not geographically exact — a friendly cartoon shape).
const OUTLINE = [
  [640, 90], [700, 110], [735, 150], [720, 200], [770, 230], [820, 250],
  [800, 300], [760, 330], [790, 380], [760, 430], [700, 470], [660, 540],
  [640, 610], [610, 560], [600, 500], [560, 470], [520, 430], [500, 380],
  [470, 340], [500, 300], [470, 260], [500, 220], [540, 200], [560, 160],
  [590, 120], [640, 90]
];

// City anchor points in map space.
export const CITIES = {
  Delhi: [590, 235],
  Chandigarh: [575, 200],
  Goa: [545, 445],
  Ahmedabad: [500, 330],
  Mumbai: [520, 400]
};

export function drawIndia(ctx, w, h, opts = {}) {
  // Ocean backdrop
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0e2a44');
  g.addColorStop(1, '#0a1c30');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // subtle grid / longitude feel
  ctx.strokeStyle = 'rgba(120,180,220,0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y < h; y += 60) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // Land
  ctx.beginPath();
  OUTLINE.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  const lg = ctx.createLinearGradient(0, 90, 0, 610);
  lg.addColorStop(0, '#3b7d4f');
  lg.addColorStop(1, '#2b5f3c');
  ctx.fillStyle = lg;
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 18;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Cities
  const highlight = opts.highlight || [];
  for (const [name, [cx, cy]] of Object.entries(CITIES)) {
    if (opts.only && !opts.only.includes(name)) continue;
    const on = highlight.includes(name);
    ctx.fillStyle = on ? '#ffd54a' : 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(cx, cy, on ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
    if (on) {
      ctx.strokeStyle = 'rgba(255,213,74,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = on ? '#ffe9a8' : 'rgba(255,255,255,0.85)';
    ctx.font = `${on ? '700 ' : ''}15px Poppins, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, cx + 12, cy);
  }
  ctx.restore();
}

// Point along a quadratic arc between two cities, t in [0,1].
export function arcPoint(fromCity, toCity, t, lift = 120) {
  const [ax, ay] = CITIES[fromCity];
  const [bx, by] = CITIES[toCity];
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2 - lift;
  const u = 1 - t;
  const x = u * u * ax + 2 * u * t * mx + t * t * bx;
  const y = u * u * ay + 2 * u * t * my + t * t * by;
  // tangent for plane heading
  const dx = 2 * u * (mx - ax) + 2 * t * (bx - mx);
  const dy = 2 * u * (my - ay) + 2 * t * (by - my);
  return { x, y, angle: Math.atan2(dy, dx) };
}

export function drawFlightTrail(ctx, fromCity, toCity, t, lift = 120) {
  ctx.save();
  ctx.setLineDash([6, 8]);
  ctx.strokeStyle = 'rgba(255,213,74,0.7)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  const steps = Math.max(2, Math.floor(t * 40));
  for (let i = 0; i <= steps; i++) {
    const p = arcPoint(fromCity, toCity, (t * i) / steps, lift);
    i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawPlane(ctx, x, y, angle, s = 1, withPeople = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);

  // body
  ctx.fillStyle = '#f4f6fb';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-30, -8, -6, -9);
  ctx.lineTo(22, -8);
  ctx.quadraticCurveTo(34, -6, 34, 0);
  ctx.quadraticCurveTo(34, 6, 22, 8);
  ctx.lineTo(-6, 9);
  ctx.quadraticCurveTo(-30, 8, -26, 0);
  ctx.closePath();
  ctx.fill();
  // tail
  ctx.fillStyle = '#ff5c8a';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-34, -16);
  ctx.lineTo(-18, -6);
  ctx.closePath();
  ctx.fill();
  // wing
  ctx.fillStyle = '#c9d2e3';
  ctx.beginPath();
  ctx.moveTo(-2, 2);
  ctx.lineTo(14, 20);
  ctx.lineTo(22, 4);
  ctx.closePath();
  ctx.fill();
  // windows
  ctx.fillStyle = withPeople ? '#ffd54a' : '#7fb0e6';
  for (let i = -14; i <= 14; i += 9) {
    ctx.beginPath();
    ctx.arc(i, -1, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
