// SCENE 4 — Travel to the Plane (quiz obstacles).
// Three multiple-choice obstacles. All correct → board the plane → the plane
// takes off from Delhi and flies to Goa on the India map. Any wrong answer →
// the plane flies away and the quiz restarts from question 1.
import { Scene } from '../engine/Scene.js';
import { drawCharacter, drawSuitcase } from '../art/characters.js';
import { verticalGradient, roundRect, wrapText, pointInRect } from '../art/shapes.js';
import { drawIndia, drawPlane, drawFlightTrail, arcPoint } from '../art/india-map.js';

export class TravelQuizScene extends Scene {
  enter() {
    this.quiz = this.game.quiz;
    this.phase = 'quiz';     // quiz | wrong | board | map
    this.qIndex = 0;
    this.optRects = [];
    this.feedback = null;    // { idx, correct }
    this.feedbackT = 0;
    this.walk = 0;
    this.t = 0;
    this.planeAway = 0;      // 0..1 plane flying off on wrong answer
    this.mapT = 0;
    this.charX = 200;

    this.onTap((x, y) => this._handleTap(x, y));
  }

  skip() {
    if (this.phase === 'quiz' || this.phase === 'wrong') { this.phase = 'board'; this.boardT = 0; }
    else if (this.phase === 'board') { this._startMap(); }
    else this._advance();
  }

  _handleTap(x, y) {
    if (this.phase !== 'quiz' || this.feedback) return;
    for (let i = 0; i < this.optRects.length; i++) {
      if (pointInRect(x, y, this.optRects[i])) {
        const correct = i === this.quiz[this.qIndex].correct;
        this.feedback = { idx: i, correct };
        this.feedbackT = 0;
        if (correct) this.game.audio.tap(); else this.game.audio.fail();
        return;
      }
    }
  }

  update(dt) {
    this.t += dt;
    this.walk += dt * 6;

    if (this.feedback) {
      this.feedbackT += dt;
      if (this.feedbackT > 0.7) {
        if (this.feedback.correct) {
          this.feedback = null;
          if (this.qIndex >= this.quiz.length - 1) {
            this.phase = 'board'; this.boardT = 0; this.game.audio.success();
          } else {
            this.qIndex++;
            this.charX = 200; // advance a step visually
          }
        } else {
          // wrong → plane flies away, restart
          this.feedback = null;
          this.phase = 'wrong';
          this.planeAway = 0;
        }
      }
    }

    if (this.phase === 'wrong') {
      this.planeAway = Math.min(1, this.planeAway + dt * 0.5);
      if (this.planeAway >= 1) {
        // restart quiz
        this.qIndex = 0;
        this.phase = 'quiz';
        this.charX = 200;
      }
    }

    if (this.phase === 'board') {
      this.boardT = (this.boardT || 0) + dt;
      this.charX = 200 + Math.min(760, this.boardT * 300);
      if (this.boardT > 3) this._startMap();
    }

    if (this.phase === 'map') {
      this.mapT = Math.min(1, this.mapT + dt * 0.32);
      if (this.mapT >= 1) {
        this._settleT = (this._settleT || 0) + dt;
        if (this._settleT > 1) this._advance();
      }
    }
  }

  _startMap() {
    if (this.phase === 'map') return;
    this.phase = 'map';
    this.mapT = 0;
    this.game.audio.whoosh();
  }

  _advance() {
    if (this._leaving) return;
    this._leaving = true;
    this.next('fade', null, '#000');
  }

  render(ctx) {
    if (this.phase === 'map') { this._renderMap(ctx); return; }

    // Airport runway backdrop
    verticalGradient(ctx, this.w, this.h, [[0, '#7fb6e6'], [0.6, '#bcd9ec'], [1, '#c9c9c9']]);
    // runway
    ctx.fillStyle = '#4a4a52';
    ctx.fillRect(0, 520, this.w, this.h - 520);
    ctx.fillStyle = '#ffd54a';
    for (let x = 40; x < this.w; x += 120) ctx.fillRect(x, 600, 60, 8);

    // plane at the end of the runway (kept clear of the question card)
    const planeX = this.phase === 'wrong' ? 1080 + this.planeAway * 460 : 1080;
    const planeY = this.phase === 'wrong' ? 440 - this.planeAway * 320 : 440;
    ctx.save();
    ctx.translate(planeX, planeY);
    ctx.scale(2.4, 2.4);
    drawPlane(ctx, 0, 0, this.phase === 'wrong' ? -0.4 : 0, 1, true);
    ctx.restore();

    // Vishal & Sneha walking with suitcases
    const cy = 560;
    drawCharacter(ctx, 'vishal', this.charX, cy, {
      scale: 0.9, facing: 1, walk: this.walk, expression: 'happy', name: 'Vishal', nameLift: 150
    });
    drawSuitcase(ctx, this.charX - 46, cy + 40, 1, '#c0603a');
    drawCharacter(ctx, 'sneha', this.charX + 90, cy, {
      scale: 0.9, facing: 1, walk: this.walk + 1, expression: 'happy', name: 'Sneha', nameLift: 150
    });
    drawSuitcase(ctx, this.charX + 140, cy + 40, 1, '#e0356e');

    if (this.phase === 'quiz') this._renderQuiz(ctx);
    else if (this.phase === 'wrong') {
      this._banner(ctx, 'Wrong answer! The plane flies away… try again ✈️', '#e0356e');
    } else if (this.phase === 'board') {
      this._banner(ctx, 'All correct — boarding the plane! 🎉', '#3bd07a');
    }
  }

  _renderQuiz(ctx) {
    const q = this.quiz[this.qIndex];

    // question card
    const cardW = 900, cardH = 210, cx = this.w / 2, cardY = 70;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 20;
    ctx.fillStyle = 'rgba(20,16,42,0.92)';
    roundRect(ctx, cx - cardW / 2, cardY, cardW, cardH, 18);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#ffd54a';
    ctx.font = '700 18px Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`Obstacle ${this.qIndex + 1} of ${this.quiz.length}`, cx, cardY + 16);

    ctx.fillStyle = '#fff';
    ctx.font = '600 24px Poppins, sans-serif';
    // question may contain \n
    const lines = q.prompt.split('\n');
    let yy = cardY + 52;
    lines.forEach((ln) => { yy += wrapText(ctx, ln, cx, yy, cardW - 80, 32); });

    // options as a 2x2 grid
    this.optRects = [];
    const ow = 420, oh = 66, gap = 24;
    const gx = cx - ow - gap / 2;
    const gy = 320;
    q.options.forEach((opt, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = gx + col * (ow + gap);
      const y = gy + row * (oh + gap);
      let c1 = '#2b2350', c2 = '#3a2b6e';
      if (this.feedback && this.feedback.idx === i) {
        if (this.feedback.correct) { c1 = '#2f9e5a'; c2 = '#3bd07a'; }
        else { c1 = '#a02347'; c2 = '#e0356e'; }
      }
      if (this.feedback && !this.feedback.correct && i === q.correct) {
        c1 = '#2f9e5a'; c2 = '#3bd07a'; // reveal correct
      }
      ctx.save();
      const g = ctx.createLinearGradient(x, y, x, y + oh);
      g.addColorStop(0, c1); g.addColorStop(1, c2);
      ctx.fillStyle = g;
      ctx.shadowColor = 'rgba(0,0,0,0.25)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      roundRect(ctx, x, y, ow, oh, 12);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#fff';
      ctx.font = '500 19px Poppins, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      wrapText(ctx, opt, x + ow / 2, y + oh / 2 - (opt.length > 34 ? 10 : 0), ow - 30, 22);
      this.optRects.push({ x, y, w: ow, h: oh });
    });
  }

  _banner(ctx, text, color) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.font = '700 30px Poppins, sans-serif';
    wrapText(ctx, text, this.w / 2, 120, 900, 38);
  }

  _renderMap(ctx) {
    drawIndia(ctx, this.w, this.h, { highlight: ['Delhi', 'Goa'], only: ['Delhi', 'Goa', 'Mumbai'] });
    drawFlightTrail(ctx, 'Delhi', 'Goa', this.mapT, 130);
    const p = arcPoint('Delhi', 'Goa', this.mapT, 130);
    drawPlane(ctx, p.x, p.y, p.angle, 1.6, true);

    ctx.fillStyle = '#fff';
    ctx.font = '700 28px Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('Delhi ✈ Goa', this.w / 2, 40);
    ctx.font = '500 18px Poppins, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('Our first trip together', this.w / 2, 76);
  }
}
