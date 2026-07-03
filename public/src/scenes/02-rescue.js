// SCENE 2 — The Rescue (their first meeting).
// Vishal dangles from a rope on a building; his grip slowly slips. Tapping
// tightens his grip AND helps Sneha climb the ladder rung by rung. When she
// reaches him she guides him to safety — then their "first meeting" photo
// fades in with Vishal's heartfelt line.
import { Scene } from '../engine/Scene.js';
import { drawCharacter } from '../art/characters.js';
import { verticalGradient, roundRect, meter, wrapText } from '../art/shapes.js';

export class RescueScene extends Scene {
  enter() {
    this.t = 0;
    this.grip = 0.7;        // 0..1, decays; tap restores
    this.climb = 0;         // 0..1 Sneha's progress up the ladder
    this.rescued = false;
    this.saved = false;
    this.showPhoto = false;
    this.swing = 0;

    this.buildingX = 760;   // left edge of building
    this.ropeTopY = 90;
    this.vishalY = 300;     // hanging height

    this.onTap(() => {
      if (this.rescued) return;
      this.grip = Math.min(1, this.grip + 0.16);
      this.climb = Math.min(1, this.climb + 0.05);
      this.game.audio.step();
    });
  }

  skip() { if (!this.rescued) this._win(); else this._advance(); }

  update(dt) {
    this.t += dt;
    this.swing = Math.sin(this.t * 1.6) * 8;

    if (!this.rescued) {
      this.grip = Math.max(0.08, this.grip - dt * 0.14);      // never a hard fail
      this.climb = Math.min(1, this.climb + dt * 0.06);        // she also climbs on her own
      if (this.climb >= 1) this._win();
    } else if (!this.saved) {
      // brief settle to the safe spot before the photo
      this._settle = (this._settle || 0) + dt;
      if (this._settle > 1.4 && !this.showPhoto) this._revealPhoto();
    }
  }

  _win() {
    if (this.rescued) return;
    this.rescued = true;
    this.climb = 1;
    this.game.audio.success();
  }

  _revealPhoto() {
    this.showPhoto = true;
    this.saved = true;
    this._buildPhotoOverlay();
  }

  _buildPhotoOverlay() {
    const g = this.game;
    const m = g.manifest.firstMeeting || {};
    const wrap = document.createElement('div');
    wrap.className = 'gallery';
    wrap.style.background = 'radial-gradient(circle at 50% 35%, #3a2668, #12102a)';

    const frame = document.createElement('div');
    frame.style.cssText =
      'position:relative;width:56%;max-width:620px;aspect-ratio:4/3;border-radius:14px;' +
      'box-shadow:0 20px 60px rgba(0,0,0,0.6);border:6px solid #fff;transform:rotate(-1.5deg);' +
      'background:#fff;';

    // Inner clip keeps the media rounded while letting the caption tab overflow.
    const clip = document.createElement('div');
    clip.style.cssText =
      'width:100%;height:100%;border-radius:8px;overflow:hidden;display:flex;align-items:center;' +
      'justify-content:center;background:linear-gradient(135deg,#2b2350,#4a2b5e);';
    if (m.photo) {
      const img = document.createElement('img');
      img.src = m.photo;
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;opacity:1;';
      img.onerror = () => { img.replaceWith(this._photoPlaceholder()); };
      clip.appendChild(img);
    } else {
      clip.appendChild(this._photoPlaceholder());
    }
    frame.appendChild(clip);

    const tape = document.createElement('div');
    tape.textContent = m.caption || 'Our first.';
    tape.style.cssText =
      'position:absolute;top:-18px;left:50%;transform:translateX(-50%) rotate(-2deg);' +
      'background:#ffd54a;color:#3a2668;padding:4px 22px;font-weight:700;border-radius:4px;' +
      'font-size:clamp(13px,2vw,18px);box-shadow:0 4px 12px rgba(0,0,0,0.3);';
    frame.appendChild(tape);

    const line = document.createElement('div');
    line.textContent = g.story.rescueLine;
    line.style.cssText =
      'margin-top:34px;text-align:center;max-width:70%;font-size:clamp(15px,2.4vw,24px);' +
      'line-height:1.5;color:#ffe3ec;white-space:pre-line;text-shadow:0 2px 10px rgba(0,0,0,0.6);';

    const cont = document.createElement('div');
    cont.className = 'skip-hint';
    cont.textContent = 'tap to continue ›';

    const col = document.createElement('div');
    col.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:4%;';
    col.append(frame, line);
    wrap.append(col, cont);
    g.overlay.el.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add('show'));

    const advance = () => {
      wrap.classList.remove('show');
      setTimeout(() => { wrap.remove(); this._advance(); }, 600);
      cleanup();
    };
    const unsub = g.input.onTap(advance);
    wrap.addEventListener('click', advance);
    const cleanup = () => { unsub && unsub(); };
    this._photoCleanup = cleanup;
  }

  _photoPlaceholder() {
    const d = document.createElement('div');
    d.style.cssText = 'width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;color:#fff;padding:8%;';
    d.innerHTML =
      '<div style="font-size:clamp(34px,8vw,64px)">📸</div>' +
      '<div style="font-weight:600;font-size:clamp(15px,2.4vw,22px)">Your "first meeting" photo</div>' +
      '<div style="opacity:.7;font-size:clamp(11px,1.8vw,14px)">Set <code>firstMeeting.photo</code> in manifest.js</div>';
    return d;
  }

  _advance() {
    if (this._leaving) return;
    this._leaving = true;
    this.next('fade', null, '#12102a');
  }

  render(ctx) {
    verticalGradient(ctx, this.w, this.h, [[0, '#8fbce0'], [0.6, '#bcd9ec'], [1, '#dcefe0']]);

    // ground / safe spot
    ctx.fillStyle = '#7fae5c';
    ctx.fillRect(0, 600, this.w, this.h - 600);
    ctx.fillStyle = '#6b9a4c';
    ctx.fillRect(0, 600, this.w, 8);

    // building
    const bx = this.buildingX, bw = 360;
    ctx.fillStyle = '#c98a5a';
    ctx.fillRect(bx, 60, bw, 540);
    ctx.fillStyle = '#b87a4a';
    for (let y = 90; y < 600; y += 70) {
      for (let x = bx + 20; x < bx + bw - 30; x += 80) {
        ctx.fillRect(x, y, 54, 44);
        ctx.fillStyle = '#8fd0e6';
        ctx.fillRect(x + 6, y + 6, 42, 32);
        ctx.fillStyle = '#b87a4a';
      }
    }
    // rope anchor
    ctx.strokeStyle = '#7a5a3a';
    ctx.lineWidth = 4;
    const ropeX = bx + 20;
    const vishX = ropeX - 26 + this.swing;
    ctx.beginPath();
    ctx.moveTo(ropeX, this.ropeTopY);
    ctx.lineTo(vishX + 14, this.vishalY - 30);
    ctx.stroke();

    // Vishal hanging (arms up gripping rope)
    const worried = this.grip < 0.35 && !this.rescued;
    const vy = this.rescued ? 560 : this.vishalY;
    const vxPos = this.rescued ? bx - 120 : vishX;
    drawCharacter(ctx, 'vishal', vxPos, vy, {
      scale: 0.95, facing: -1,
      expression: this.rescued ? 'happy' : (worried ? 'worried' : 'neutral'),
      armAngle: this.rescued ? 0.4 : -1.15,
      name: 'Vishal', nameLift: 150
    });

    // Ladder (leans on building), climbs from ground to near Vishal
    const ladderBaseX = bx - 70;
    const ladderTopY = this.vishalY - 20;
    const ladderBaseY = 600;
    ctx.strokeStyle = '#9a6b3a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(ladderBaseX - 16, ladderBaseY); ctx.lineTo(ladderBaseX - 16 + 40, ladderTopY);
    ctx.moveTo(ladderBaseX + 16, ladderBaseY); ctx.lineTo(ladderBaseX + 16 + 40, ladderTopY);
    ctx.stroke();
    ctx.lineWidth = 5;
    for (let k = 0; k <= 6; k++) {
      const f = k / 6;
      const y = ladderBaseY + (ladderTopY - ladderBaseY) * f;
      const x = ladderBaseX + 40 * f;
      ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.lineTo(x + 16, y); ctx.stroke();
    }

    // Sneha climbing
    if (!this.rescued) {
      const f = this.climb;
      const sx = ladderBaseX + 40 * f;
      const sy = ladderBaseY - (ladderBaseY - ladderTopY) * f - 40;
      drawCharacter(ctx, 'sneha', sx, sy, {
        scale: 0.85, facing: 1, expression: 'determined',
        armAngle: -0.6, name: 'Sneha', nameLift: 120
      });
    } else {
      drawCharacter(ctx, 'sneha', bx - 200, 560, {
        scale: 0.95, facing: 1, expression: 'love', name: 'Sneha', nameLift: 150
      });
    }

    // HUD
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (!this.rescued) {
      ctx.fillStyle = '#22314a';
      ctx.font = '600 26px Poppins, sans-serif';
      ctx.fillText('Tap! Hold his grip & help Sneha climb 🪜', this.w / 2, 50);

      // grip meter
      ctx.fillStyle = '#22314a';
      ctx.font = '600 16px Poppins, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText("Vishal's grip", 60, 655);
      meter(ctx, 60, 668, 300, 20, this.grip, this.grip < 0.35 ? '#e0356e' : '#3bd07a');

      ctx.textAlign = 'right';
      ctx.fillText('Rescue progress', this.w - 60, 655);
      meter(ctx, this.w - 360, 668, 300, 20, this.climb, '#3b7dd8');
    } else if (!this.showPhoto) {
      ctx.fillStyle = '#22314a';
      ctx.font = '700 32px Poppins, sans-serif';
      wrapText(ctx, 'Safe. Together. 💛', this.w / 2, 60, 700, 40);
    }
  }

  exit() {
    super.exit();
    if (this._photoCleanup) this._photoCleanup();
  }
}
