// SCENE 8 — Chandigarh → Ahmedabad (the Coldplay trip).
// No quiz, no mini-game. The couple simply flies Chandigarh → Ahmedabad on the
// map, then their trip photos + videos play in the same polished gallery.
import { Scene } from '../engine/Scene.js';
import { drawIndia, drawPlane, drawFlightTrail, arcPoint } from '../art/india-map.js';
import { playGallery } from '../engine/Gallery.js';

export class AhmedabadScene extends Scene {
  enter() {
    this.phase = 'map';
    this.mapT = 0;
    this.t = 0;
    this.onTap(() => { if (this.phase === 'map') this.mapT = Math.max(this.mapT, 0.98); });
  }

  skip() {
    if (this.phase === 'map') this._startGallery();
    else if (this._gallery) this._gallery.finish();
  }

  update(dt) {
    this.t += dt;
    if (this.phase === 'map') {
      this.mapT = Math.min(1, this.mapT + dt * 0.3);
      if (this.mapT >= 1) {
        this._settle = (this._settle || 0) + dt;
        if (this._settle > 1) this._startGallery();
      }
    }
  }

  _startGallery() {
    if (this.phase === 'gallery') return;
    this.phase = 'gallery';
    this._gallery = playGallery(this.game, this.game.manifest.ahmedabad, {
      title: 'Coldplay in Ahmedabad 🎶',
      onComplete: () => this._advance()
    });
  }

  _advance() {
    if (this._leaving) return;
    this._leaving = true;
    this.next('fade', null, '#000');
  }

  render(ctx) {
    if (this.phase === 'map') {
      drawIndia(ctx, this.w, this.h, {
        highlight: ['Chandigarh', 'Ahmedabad'],
        only: ['Chandigarh', 'Ahmedabad', 'Delhi']
      });
      drawFlightTrail(ctx, 'Chandigarh', 'Ahmedabad', this.mapT, 110);
      const p = arcPoint('Chandigarh', 'Ahmedabad', this.mapT, 110);
      drawPlane(ctx, p.x, p.y, p.angle, 1.5, true);
      ctx.fillStyle = '#fff';
      ctx.font = '700 28px Poppins, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('Chandigarh ✈ Ahmedabad', this.w / 2, 40);
      ctx.font = '500 18px Poppins, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillText('Off to see Coldplay together 🎇', this.w / 2, 76);
    } else {
      // warm backdrop under the gallery overlay
      const g = ctx.createLinearGradient(0, 0, 0, this.h);
      g.addColorStop(0, '#1a1040'); g.addColorStop(1, '#3a1a44');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, this.w, this.h);
    }
  }
}
