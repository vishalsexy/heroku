// SCENE 9 — Finale.
// The closing lines (verbatim from the brief) appear gently, one at a time,
// held under soft ambient music with a rain of hearts and an optional final
// photo faded in behind the words.
import { Scene } from '../engine/Scene.js';
import { verticalGradient, heart } from '../art/shapes.js';

export class FinaleScene extends Scene {
  enter() {
    this.t = 0;
    this.lines = this.game.story.finaleLines;
    this.reveal = 0;         // number of lines fully revealed (fractional)
    this.hearts = [];
    this.complete = false;
    this.replayRect = null;

    // Swap to the softer finale track if provided.
    const fin = this.game.manifest.music && this.game.manifest.music.finale;
    if (fin) this.game.audio.startMusic(fin);

    // Optional final photo behind the text.
    if (this.game.manifest.finalePhoto) this._buildPhoto();

    // Clear the save — the story is complete.
    this.game.save.clear();

    this.onTap((x, y) => {
      if (this.complete && this.replayRect &&
          x >= this.replayRect.x && x <= this.replayRect.x + this.replayRect.w &&
          y >= this.replayRect.y && y <= this.replayRect.y + this.replayRect.h) {
        this.game.save.clear();
        location.reload();
      } else {
        // tapping gently speeds up the reveal
        this.reveal = Math.min(this.lines.length, this.reveal + 0.5);
      }
    });
  }

  _buildPhoto() {
    const img = document.createElement('img');
    img.src = this.game.manifest.finalePhoto;
    img.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;' +
      'transition:opacity 3s ease;filter:brightness(0.5) saturate(0.9);';
    img.onload = () => { requestAnimationFrame(() => (img.style.opacity = '0.55')); };
    img.onerror = () => img.remove();
    this.game.overlay.el.appendChild(img);
    this._photo = img;
  }

  update(dt) {
    this.t += dt;
    // reveal a new line roughly every 2.6s
    if (this.reveal < this.lines.length) {
      this.reveal = Math.min(this.lines.length, this.reveal + dt / 2.6);
    } else if (!this.complete && this.t > this.lines.length * 2.6 + 2) {
      this.complete = true;
    }

    // gentle heart rain
    if (Math.random() < 0.25) {
      this.hearts.push({
        x: Math.random() * this.w,
        y: this.h + 20,
        v: 20 + Math.random() * 30,
        s: 12 + Math.random() * 20,
        a: 0.2 + Math.random() * 0.4,
        sway: Math.random() * Math.PI * 2
      });
    }
    this.hearts.forEach((h) => { h.y -= h.v * dt; h.sway += dt; h.x += Math.sin(h.sway) * 0.4; });
    this.hearts = this.hearts.filter((h) => h.y > -40);
  }

  render(ctx) {
    // Only paint the gradient if there's no photo (so the photo shows through).
    if (!this._photo) {
      verticalGradient(ctx, this.w, this.h, [[0, '#1a0f2e'], [0.6, '#2a1440'], [1, '#3a1636']]);
    } else {
      ctx.fillStyle = 'rgba(20,10,30,0.35)';
      ctx.fillRect(0, 0, this.w, this.h);
    }

    // hearts behind text
    this.hearts.forEach((h) => {
      ctx.globalAlpha = h.a;
      heart(ctx, h.x, h.y, h.s, '#ff5c8a');
    });
    ctx.globalAlpha = 1;

    // lines
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const startY = this.h / 2 - (this.lines.length * 46) / 2;
    this.lines.forEach((ln, i) => {
      const local = this.reveal - i;
      if (local <= 0) return;
      const alpha = Math.min(1, local);
      ctx.globalAlpha = alpha;
      const isLast = i === this.lines.length - 1;
      const emphasize = ln.includes('❤') || isLast;
      ctx.fillStyle = emphasize ? '#ff8ab0' : '#ffe3ec';
      ctx.font = `${emphasize ? '700' : '400'} ${ln === '' ? 10 : 30}px Poppins, sans-serif`;
      ctx.shadowColor = 'rgba(255,92,138,0.5)';
      ctx.shadowBlur = emphasize ? 16 : 6;
      ctx.fillText(ln, this.w / 2, startY + i * 50);
      ctx.shadowBlur = 0;
    });
    ctx.globalAlpha = 1;

    // replay hint once complete
    if (this.complete) {
      const label = '↻  Replay our story';
      ctx.font = '600 20px Poppins, sans-serif';
      const w = ctx.measureText(label).width + 44;
      const x = this.w / 2 - w / 2, y = this.h - 90, h = 46;
      ctx.fillStyle = 'rgba(255,92,138,0.18)';
      ctx.strokeStyle = 'rgba(255,92,138,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, y, w, h, 23) : ctx.rect(x, y, w, h);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd1dc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, this.w / 2, y + h / 2);
      this.replayRect = { x, y, w, h };
    }
  }

  exit() { super.exit(); if (this._photo) this._photo.remove(); }
}
