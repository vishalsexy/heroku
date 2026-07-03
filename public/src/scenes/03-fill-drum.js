// SCENE 3 — Bonus Level: Fill the Drum.
// A tap at the bottom of the drum leaks water that can't be stopped. Tap to
// haul buckets from the lake and fill faster than it drains. On full, a fairy
// emerges and gifts the "treasure" — a video of Sneha.
import { Scene } from '../engine/Scene.js';
import { drawCharacter } from '../art/characters.js';
import { verticalGradient, roundRect, meter, star } from '../art/shapes.js';
import { playGallery } from '../engine/Gallery.js';

export class FillDrumScene extends Scene {
  enter() {
    this.t = 0;
    this.fill = 0.12;
    this.won = false;
    this.fairyY = 900;      // rises up on win
    this.splashes = [];
    this.drops = [];        // leaking drops
    this.carry = 0;         // little bucket-carry animation phase

    this.onTap(() => {
      if (this.won) return;
      this.fill = Math.min(1, this.fill + 0.055);
      this.carry = 1;
      this.game.audio.tap();
      // splash at drum top
      for (let i = 0; i < 4; i++) {
        this.splashes.push({
          x: 640 + (Math.random() - 0.5) * 60,
          y: 300, vx: (Math.random() - 0.5) * 120, vy: -120 - Math.random() * 80, life: 0.6
        });
      }
    });
  }

  skip() { if (!this.won) this._win(); }

  update(dt) {
    this.t += dt;
    this.carry = Math.max(0, this.carry - dt * 3);

    if (!this.won) {
      // constant leak
      this.fill = Math.max(0, this.fill - dt * 0.09);
      if (Math.random() < 0.5) {
        this.drops.push({ x: 545, y: 470, vy: 60, life: 1 });
      }
      if (this.fill >= 1) this._win();
    } else {
      this.fairyY += (300 - this.fairyY) * dt * 2.2;
      if (this.fairyY < 340 && !this._treasureShown) {
        this._treasureShown = true;
        this._showTreasure();
      }
    }

    this.splashes.forEach((s) => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 500 * dt; s.life -= dt; });
    this.splashes = this.splashes.filter((s) => s.life > 0);
    this.drops.forEach((d) => { d.y += d.vy * dt; d.vy += 200 * dt; d.life -= dt * 0.8; });
    this.drops = this.drops.filter((d) => d.life > 0 && d.y < 600);
  }

  _win() {
    if (this.won) return;
    this.won = true;
    this.fill = 1;
    this.game.audio.success();
  }

  _showTreasure() {
    const g = this.game;
    const video = g.manifest.treasureVideo;
    const items = [{
      type: video ? 'video' : 'placeholder',
      src: video || null,
      caption: 'The treasure Vishal found — Sneha ✨'
    }];
    playGallery(g, items, {
      title: 'The treasure — a video of Sneha',
      onComplete: () => this._advance()
    });
  }

  _advance() {
    if (this._leaving) return;
    this._leaving = true;
    this.next('iris', null, '#0e2a44');
  }

  render(ctx) {
    verticalGradient(ctx, this.w, this.h, [[0, '#bfe3ff'], [0.55, '#d8f0e8'], [1, '#a9d98a']]);

    // lake on the left
    ctx.fillStyle = '#3fa3d6';
    ctx.beginPath();
    ctx.ellipse(200, 560, 220, 90, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(120 + i * 60, 545 + Math.sin(this.t * 2 + i) * 3, 30, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // ground
    ctx.fillStyle = '#7fae5c';
    ctx.fillRect(0, 600, this.w, this.h - 600);

    // drum
    const dx = 560, dw = 200, dTop = 290, dBot = 560;
    // water inside
    const waterTop = dBot - (dBot - dTop) * this.fill;
    ctx.save();
    roundRect(ctx, dx, dTop, dw, dBot - dTop, 20);
    ctx.clip();
    const wg = ctx.createLinearGradient(0, waterTop, 0, dBot);
    wg.addColorStop(0, '#5ec8ff');
    wg.addColorStop(1, '#2f8fd0');
    ctx.fillStyle = wg;
    ctx.fillRect(dx, waterTop, dw, dBot - waterTop);
    // wavy surface
    ctx.fillStyle = '#7fd6ff';
    ctx.beginPath();
    ctx.moveTo(dx, waterTop);
    for (let x = dx; x <= dx + dw; x += 10) {
      ctx.lineTo(x, waterTop + Math.sin((x + this.t * 200) / 24) * 4);
    }
    ctx.lineTo(dx + dw, waterTop + 8); ctx.lineTo(dx, waterTop + 8);
    ctx.fill();
    ctx.restore();

    // drum body outline
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 8;
    roundRect(ctx, dx, dTop, dw, dBot - dTop, 20);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#8a6238';
    [0.3, 0.7].forEach((f) => {
      const y = dTop + (dBot - dTop) * f;
      ctx.beginPath(); ctx.moveTo(dx, y); ctx.lineTo(dx + dw, y); ctx.stroke();
    });

    // leaking tap near the bottom
    ctx.fillStyle = '#8a8a8a';
    ctx.fillRect(dx - 18, 458, 22, 12);
    ctx.beginPath(); ctx.arc(dx - 18, 464, 8, 0, Math.PI * 2); ctx.fill();
    this.drops.forEach((d) => {
      ctx.fillStyle = `rgba(95,200,255,${Math.max(0, d.life)})`;
      ctx.beginPath(); ctx.ellipse(d.x, d.y, 4, 6, 0, 0, Math.PI * 2); ctx.fill();
    });

    // splashes
    this.splashes.forEach((s) => {
      ctx.fillStyle = `rgba(120,215,255,${Math.max(0, s.life)})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, Math.PI * 2); ctx.fill();
    });

    // Vishal carrying a bucket between lake and drum
    const bobY = Math.sin(this.carry * Math.PI) * -12;
    drawCharacter(ctx, 'vishal', 410, 590 + bobY, {
      scale: 0.9, facing: 1, expression: this.won ? 'love' : 'determined',
      armAngle: 0.9, name: 'Vishal', nameLift: 150
    });
    // bucket in hand
    ctx.fillStyle = '#c0603a';
    roundRect(ctx, 452, 585 + bobY, 26, 22, 4); ctx.fill();

    // fairy on win
    if (this.won) {
      const fx = 660, fy = this.fairyY;
      // glow
      const gg = ctx.createRadialGradient(fx, fy, 4, fx, fy, 120);
      gg.addColorStop(0, 'rgba(255,240,180,0.7)');
      gg.addColorStop(1, 'rgba(255,240,180,0)');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(fx, fy, 120, 0, Math.PI * 2); ctx.fill();
      // wings
      ctx.fillStyle = 'rgba(200,240,255,0.6)';
      ctx.beginPath(); ctx.ellipse(fx - 22, fy - 6, 22, 34, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(fx + 22, fy - 6, 22, 34, 0.5, 0, Math.PI * 2); ctx.fill();
      // body
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath(); ctx.arc(fx, fy, 16, 0, Math.PI * 2); ctx.fill();
      // sparkles
      for (let i = 0; i < 6; i++) {
        const a = this.t * 2 + i;
        star(ctx, fx + Math.cos(a) * 60, fy + Math.sin(a) * 40, 5, 'rgba(255,255,200,0.9)');
      }
    }

    // HUD
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#22314a';
    ctx.font = '600 26px Poppins, sans-serif';
    if (!this.won) {
      ctx.fillText('Tap fast! Fill the drum before it leaks empty 💧', this.w / 2, 60);
      meter(ctx, this.w / 2 - 200, 640, 400, 22, this.fill, this.fill > 0.75 ? '#3bd07a' : '#3b7dd8');
    } else if (!this._treasureShown) {
      ctx.fillStyle = '#7a4fb0';
      ctx.font = '700 30px Poppins, sans-serif';
      ctx.fillText('A fairy appears with a treasure… ✨', this.w / 2, 90);
    }
  }
}
