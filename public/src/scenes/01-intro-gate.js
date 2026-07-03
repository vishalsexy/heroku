// SCENE 1 — Intro Gate: "Getting Close".
// Vishal and Sneha start far apart with their names floating above them.
// Rapid tapping builds energy that slides them together; stop and they drift.
// Once close they levitate and Vishal beams — that happy beat is the "start".
import { Scene } from '../engine/Scene.js';
import { drawCharacter } from '../art/characters.js';
import { verticalGradient, heart, wrapText } from '../art/shapes.js';

export class IntroGateScene extends Scene {
  enter() {
    this.vx = 210;
    this.sx = 1070;
    this.energy = 0;         // tap energy, decays over time
    this.t = 0;
    this.bob = 0;
    this.closed = false;
    this.closeTimer = 0;
    this.hearts = [];
    this.prompted = true;

    this.onTap(() => {
      if (this.closed) return;
      this.energy = Math.min(1.6, this.energy + 0.28);
      this.game.audio.tap();
    });
  }

  skip() { this._finish(); }

  update(dt) {
    this.t += dt;
    this.bob += dt * 3;
    // energy decays; converts into inward movement
    this.energy = Math.max(0, this.energy - dt * 0.9);
    const speed = 140 * this.energy;
    const gap = this.sx - this.vx;

    if (!this.closed && gap > 360) {
      this.vx += speed * dt;
      this.sx -= speed * dt;
    } else if (!this.closed) {
      // close enough — snap gently and trigger the happy beat
      this.closed = true;
      this.game.audio.sparkle();
    }

    if (this.closed) {
      // ease to a tender final spacing
      const targetGap = 300;
      const g = this.sx - this.vx;
      const adj = (g - targetGap) * dt * 3;
      this.vx += adj / 2;
      this.sx -= adj / 2;

      this.closeTimer += dt;
      // floating hearts between them
      if (Math.random() < 0.14) {
        this.hearts.push({
          x: (this.vx + this.sx) / 2 + (Math.random() - 0.5) * 120,
          y: 420 + Math.random() * 40,
          v: 40 + Math.random() * 30,
          a: 1,
          s: 16 + Math.random() * 16
        });
      }
      if (this.closeTimer > 2.0) this._finish();
    }

    this.hearts.forEach((h) => { h.y -= h.v * dt; h.a -= dt * 0.5; });
    this.hearts = this.hearts.filter((h) => h.a > 0);
  }

  _finish() {
    if (this._leaving) return;
    this._leaving = true;
    this.next('heartWipe', null, '#1a0f22');
  }

  render(ctx) {
    // dusk sky with soft glow
    verticalGradient(ctx, this.w, this.h, [
      [0, '#2a1e52'], [0.5, '#3a2668'], [1, '#5a2b52']
    ]);
    // ground
    ctx.fillStyle = '#241a3a';
    ctx.fillRect(0, 560, this.w, this.h - 560);
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.beginPath(); ctx.ellipse(this.w / 2, 560, this.w / 2, 40, 0, 0, Math.PI * 2); ctx.fill();

    // distant twinkles
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 30; i++) {
      const x = (i * 137.5) % this.w;
      const y = (i * 89.3) % 400;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(this.t * 2 + i));
      ctx.globalAlpha = tw * 0.5;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;

    const lift = this.closed ? Math.sin(this.bob) * 14 : 0;
    const groundY = 560;

    drawCharacter(ctx, 'vishal', this.vx, groundY + lift, {
      scale: 1.05, facing: 1, name: 'Vishal',
      expression: this.closed ? 'love' : (this.energy > 0.3 ? 'happy' : 'neutral'),
      walk: this.energy > 0.05 ? this.bob * 2 : 0,
      nameLift: 150
    });
    drawCharacter(ctx, 'sneha', this.sx, groundY - lift, {
      scale: 1.05, facing: -1, name: 'Sneha',
      expression: this.closed ? 'love' : 'happy',
      walk: this.energy > 0.05 ? this.bob * 2 + 1 : 0,
      nameLift: 150
    });

    // rising hearts
    this.hearts.forEach((h) => {
      ctx.globalAlpha = Math.max(0, h.a);
      heart(ctx, h.x, h.y, h.s, '#ff5c8a');
    });
    ctx.globalAlpha = 1;

    // instruction
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (!this.closed) {
      const pulse = 0.6 + 0.4 * Math.abs(Math.sin(this.t * 3));
      ctx.fillStyle = `rgba(255,255,255,${pulse})`;
      ctx.font = '600 30px Poppins, sans-serif';
      ctx.fillText('Tap fast to bring them together 💗', this.w / 2, 120);

      // energy bar hint
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.fillRect(this.w / 2 - 120, 150, 240, 8);
      ctx.fillStyle = '#ff5c8a';
      ctx.fillRect(this.w / 2 - 120, 150, 240 * (this.energy / 1.6), 8);
    } else {
      ctx.fillStyle = '#ffd1dc';
      ctx.font = '700 34px Poppins, sans-serif';
      wrapText(ctx, 'And so, our story begins…', this.w / 2, 120, 800, 40);
    }
  }
}
