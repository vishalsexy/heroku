// SCENE 7 — Coldplay Wish + Ticket Mini-Game.
// Coldplay plays in the background. Sneha wishes to go; Vishal vows to get
// tickets. Attempt 1 is rigged impossible (too long, too little time) → he
// apologises, she walks away. Attempt 2 comes around again, now fair, and he
// retries until he succeeds → joy.
import { Scene } from '../engine/Scene.js';
import { drawCharacter } from '../art/characters.js';
import { verticalGradient, roundRect, wrapText, meter } from '../art/shapes.js';

export class ColdplayScene extends Scene {
  enter() {
    this.t = 0;
    this.phase = 'intro';
    this.snehaX = 900;       // she may walk away
    this.snehaMood = 'happy';

    this.dialogue = [
      { who: 'Sneha', mood: 'love', text: 'I really want to go there. It\'s a once-in-a-lifetime opportunity — they won\'t come back to India ever again.' },
      { who: 'Vishal', mood: 'determined', text: '(I\'ll make sure we get the tickets.)' }
    ];
    this.dIndex = 0;

    // typing game state
    this.game_ = null;
    this._dom = null;

    this.onTap(() => this._onTap());
    this.onKey((k) => this._onKey(k));
  }

  skip() {
    // jump to success to keep the gift un-blockable; a second skip advances
    this._teardownTyping();
    if (this.phase === 'success') { this._advance(); return; }
    this.phase = 'success';
    this.dialogue = [
      { who: 'Vishal', mood: 'happy', text: 'I got the tickets!' },
      { who: 'Sneha', mood: 'love', text: 'Oh my God, I love you so much!' }
    ];
    this.dIndex = 0;
    this.snehaX = 900; this.snehaMood = 'love';
  }

  _onTap() {
    if (this.phase === 'intro' || this.phase === 'fail' || this.phase === 'success') {
      this._nextDialogue();
    } else if (this.phase === 'attempt2-intro') {
      this._startTyping(2);
    }
  }

  _nextDialogue() {
    this.dIndex++;
    if (this.dIndex >= this.dialogue.length) {
      if (this.phase === 'intro') this._startTyping(1);
      else if (this.phase === 'fail') this._toAttempt2();
      else if (this.phase === 'success') this._advance();
    }
  }

  // ---- Typing mini-game -------------------------------------------------
  _startTyping(attempt) {
    this.phase = 'typing';
    this.attempt = attempt;
    const cfg = attempt === 1
      ? { word: 'COLDPLAYTICKETS', time: 4.0, label: 'Tickets on sale! Type fast!!' }
      : { word: 'LOVE', time: 18.0, label: 'Tickets are back — take your time ❤️' };
    this.game_ = { word: cfg.word, idx: 0, time: cfg.time, max: cfg.time, label: cfg.label, shake: 0 };
    this._buildTypingDom();
  }

  _buildTypingDom() {
    this._teardownTyping();
    const root = this.game.overlay.el;
    const box = document.createElement('div');
    box.className = 'ticket-ui';
    box.style.cssText =
      'position:absolute;left:50%;bottom:6%;transform:translateX(-50%);width:min(680px,92%);' +
      'background:rgba(12,10,26,0.9);border:1px solid rgba(255,92,138,0.4);border-radius:16px;' +
      'padding:16px 18px 20px;box-shadow:0 20px 60px rgba(0,0,0,0.6);pointer-events:auto;text-align:center;';

    const label = document.createElement('div');
    label.className = 'ticket-label';
    label.style.cssText = 'font-size:clamp(13px,2.2vw,18px);color:#ffd1dc;margin-bottom:10px;font-weight:600;';
    label.textContent = this.game_.label;

    const word = document.createElement('div');
    word.className = 'ticket-word';
    word.style.cssText = 'font-family:monospace;font-size:clamp(20px,4.4vw,34px);letter-spacing:6px;margin-bottom:12px;min-height:1.4em;';

    const timerWrap = document.createElement('div');
    timerWrap.style.cssText = 'height:10px;background:rgba(255,255,255,0.15);border-radius:6px;overflow:hidden;margin-bottom:14px;';
    const timerBar = document.createElement('div');
    timerBar.style.cssText = 'height:100%;width:100%;background:linear-gradient(90deg,#3bd07a,#ffd54a,#e0356e);transition:none;';
    timerWrap.appendChild(timerBar);

    const keys = document.createElement('div');
    keys.style.cssText = 'display:grid;grid-template-columns:repeat(9,1fr);gap:6px;';
    const letters = 'QWERTYUIOPASDFGHJKLZXCVBNM'.split('');
    letters.forEach((ch) => {
      const b = document.createElement('button');
      b.textContent = ch;
      b.style.cssText =
        'padding:10px 0;font-size:clamp(12px,2.2vw,16px);font-weight:600;border:none;border-radius:8px;' +
        'background:#2b2350;color:#fff;cursor:pointer;';
      b.onpointerdown = (e) => { e.preventDefault(); this._typeChar(ch); };
      keys.appendChild(b);
    });

    box.append(label, word, timerWrap, keys);
    root.appendChild(box);
    this._dom = { box, word, timerBar, label };
    this._renderTypingWord();
  }

  _renderTypingWord() {
    if (!this._dom || !this.game_) return;
    const g = this.game_;
    const html = g.word.split('').map((c, i) => {
      if (i < g.idx) return `<span style="color:#3bd07a">${c}</span>`;
      if (i === g.idx) return `<span style="color:#ff5c8a;text-decoration:underline">${c}</span>`;
      return `<span style="color:rgba(255,255,255,0.4)">${c}</span>`;
    }).join('');
    this._dom.word.innerHTML = html;
    this._dom.word.style.transform = g.shake > 0 ? `translateX(${(Math.random() - 0.5) * 8}px)` : 'none';
  }

  _typeChar(ch) {
    if (this.phase !== 'typing' || !this.game_) return;
    const g = this.game_;
    if (ch === g.word[g.idx]) {
      g.idx++;
      this.game.audio.tap();
      if (g.idx >= g.word.length) this._typingWin();
    } else {
      g.shake = 0.2;
      this.game.audio.step();
    }
    this._renderTypingWord();
  }

  _onKey(k) {
    if (this.phase !== 'typing') return;
    if (/^[a-zA-Z]$/.test(k)) this._typeChar(k.toUpperCase());
  }

  _typingWin() {
    this.game.audio.success();
    this._teardownTyping();
    this.phase = 'success';
    this.dialogue = [
      { who: 'Vishal', mood: 'happy', text: 'I got the tickets!' },
      { who: 'Sneha', mood: 'love', text: 'Oh my God, I love you so much!' }
    ];
    this.dIndex = 0;
    this.snehaX = 900; this.snehaMood = 'love';
  }

  _typingTimeout() {
    this._teardownTyping();
    this.game.audio.fail();
    if (this.attempt === 1) {
      this.phase = 'fail';
      this.dialogue = [
        { who: 'Vishal', mood: 'sad', text: 'I couldn\'t get the tickets, I\'m really sorry.' },
        { who: 'Sneha', mood: 'sad', text: '…' }
      ];
      this.dIndex = 0;
      this.snehaMood = 'sad';
      this._snehaLeaving = true;    // she walks away during this dialogue
    } else {
      // attempt 2 never dead-ends — just try again
      this._startTyping(2);
    }
  }

  _toAttempt2() {
    this.phase = 'attempt2-intro';
    this.snehaX = 900;
    this.snehaMood = 'neutral';
    this._snehaLeaving = false;
  }

  _teardownTyping() {
    if (this._dom && this._dom.box) this._dom.box.remove();
    this._dom = null;
  }

  update(dt) {
    this.t += dt;

    if (this.phase === 'typing' && this.game_) {
      this.game_.time -= dt;
      this.game_.shake = Math.max(0, this.game_.shake - dt);
      if (this._dom) {
        this._dom.timerBar.style.width = `${Math.max(0, (this.game_.time / this.game_.max) * 100)}%`;
      }
      this._renderTypingWord();
      if (this.game_.time <= 0) this._typingTimeout();
    }

    if (this._snehaLeaving) {
      this.snehaX = Math.min(this.w + 100, this.snehaX + dt * 120);
    } else if (this.phase === 'success' || this.phase === 'attempt2-intro') {
      // she comes back / stays
      this.snehaX += (900 - this.snehaX) * dt * 2;
    }
  }

  _advance() {
    if (this._leaving) return;
    this._leaving = true;
    this._teardownTyping();
    this.next('heartWipe', null, '#1a0f22');
  }

  render(ctx) {
    // Concert night sky
    verticalGradient(ctx, this.w, this.h, [[0, '#0a0620'], [0.6, '#1a1040'], [1, '#2a1a44']]);

    // stage
    ctx.fillStyle = '#120c26';
    ctx.fillRect(0, 420, this.w, this.h - 420);
    // stage lights (moving beams)
    for (let i = 0; i < 5; i++) {
      const bx = 200 + i * 220;
      const sway = Math.sin(this.t * 1.5 + i) * 80;
      const g = ctx.createLinearGradient(bx, 60, bx + sway, 420);
      const hue = [ '#ff5c8a', '#5c9bff', '#ffd54a', '#5cff9b', '#c15cff' ][i];
      g.addColorStop(0, hue + 'cc');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx, 60);
      ctx.lineTo(bx + sway - 90, 420);
      ctx.lineTo(bx + sway + 90, 420);
      ctx.closePath();
      ctx.fill();
    }
    // crowd silhouettes
    ctx.fillStyle = '#05030f';
    for (let x = 0; x < this.w; x += 26) {
      const hh = 40 + Math.sin(x * 0.3 + this.t * 3) * 6;
      ctx.beginPath(); ctx.arc(x, 620, 14, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(x - 10, 620, 20, hh);
    }
    // band silhouettes on stage
    ctx.fillStyle = '#000';
    for (let i = 0; i < 3; i++) {
      const bx = this.w / 2 - 120 + i * 120;
      ctx.beginPath(); ctx.arc(bx, 380, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(bx - 10, 388, 20, 40);
    }
    // twinkle "sky full of stars"
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 40; i++) {
      const x = (i * 173) % this.w, y = (i * 71) % 300;
      ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(this.t * 2 + i));
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;

    // Vishal & Sneha in the foreground
    const cy = 640;
    if (this.phase !== 'typing') {
      drawCharacter(ctx, 'vishal', 380, cy, {
        scale: 0.8, facing: 1,
        expression: this.phase === 'fail' ? 'sad' : (this.phase === 'success' ? 'love' : 'happy'),
        name: 'Vishal', nameLift: 130
      });
    } else {
      // Vishal at his computer
      drawCharacter(ctx, 'vishal', 200, cy, { scale: 0.8, facing: 1, expression: 'determined', name: 'Vishal', nameLift: 130 });
      ctx.fillStyle = '#333';
      roundRect(ctx, 250, cy - 20, 70, 44, 6); ctx.fill();
      ctx.fillStyle = '#5cff9b';
      ctx.fillRect(256, cy - 14, 58, 30);
    }
    if (this.snehaX < this.w) {
      drawCharacter(ctx, 'sneha', this.snehaX, cy, {
        scale: 0.8, facing: this._snehaLeaving ? 1 : -1,
        expression: this.snehaMood, name: 'Sneha', nameLift: 130
      });
    }

    // Dialogue / prompts
    if (['intro', 'fail', 'success'].includes(this.phase)) {
      this._drawDialogue(ctx);
    } else if (this.phase === 'attempt2-intro') {
      this._drawBanner(ctx, 'The tickets go on sale again… fate gives another chance. Tap to try!', '#ffd54a');
    }
  }

  _drawDialogue(ctx) {
    const line = this.dialogue[Math.min(this.dIndex, this.dialogue.length - 1)];
    if (!line) return;
    const cardW = 860, cardH = 140, cx = this.w / 2, y = 90;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 20;
    ctx.fillStyle = 'rgba(12,10,26,0.92)';
    roundRect(ctx, cx - cardW / 2, y, cardW, cardH, 16);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = line.who === 'Sneha' ? '#ffb3cd' : '#8ec5ff';
    ctx.font = '700 22px Poppins, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(line.who, cx - cardW / 2 + 30, y + 18);
    ctx.fillStyle = '#fff';
    ctx.font = '400 22px Poppins, sans-serif';
    ctx.textAlign = 'center';
    wrapText(ctx, line.text, cx, y + 56, cardW - 80, 30);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '400 14px Poppins, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('tap ›', cx + cardW / 2 - 24, y + cardH - 26);
  }

  _drawBanner(ctx, text, color) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.font = '700 26px Poppins, sans-serif';
    wrapText(ctx, text, this.w / 2, 130, 900, 34);
  }

  exit() {
    super.exit();
    this._teardownTyping();
  }
}
