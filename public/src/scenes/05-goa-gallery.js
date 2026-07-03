// SCENE 5 — Goa Gallery.
// Fades to a photos + videos carousel from the Goa trip. Canvas just holds a
// warm backdrop; the media plays in a DOM overlay (Ken-Burns on stills).
import { Scene } from '../engine/Scene.js';
import { verticalGradient, star } from '../art/shapes.js';
import { playGallery } from '../engine/Gallery.js';

export class GoaGalleryScene extends Scene {
  enter() {
    this.t = 0;
    this._gallery = playGallery(this.game, this.game.manifest.goa, {
      title: 'Goa 🌊',
      onComplete: () => this._advance()
    });
  }

  skip() { if (this._gallery) this._gallery.finish(); }

  update(dt) { this.t += dt; }

  _advance() {
    if (this._leaving) return;
    this._leaving = true;
    this.next('slide', null, '#0e2a44');
  }

  render(ctx) {
    verticalGradient(ctx, this.w, this.h, [[0, '#123a52'], [1, '#1e5a52']]);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    for (let i = 0; i < 20; i++) {
      const x = (i * 211) % this.w;
      const y = (i * 133) % this.h;
      ctx.globalAlpha = 0.2 + 0.2 * Math.abs(Math.sin(this.t + i));
      star(ctx, x, y, 3, '#ffffff');
    }
    ctx.globalAlpha = 1;
  }
}
