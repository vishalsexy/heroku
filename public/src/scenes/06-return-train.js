// SCENE 6 — Return + Train Race.
// A mini plane flies Goa → Delhi, then the couple is late for the train.
// Runner-lite: they auto-run down the platform; tap / swipe up to jump gaps
// and obstacles. A countdown ticks down. Reach the train in time → board.
import { Scene } from '../engine/Scene.js';
import { drawCharacter } from '../art/characters.js';
import { verticalGradient, roundRect, meter, wrapText } from '../art/shapes.js';
import { drawIndia, drawPlane, drawFlightTrail, arcPoint } from '../art/india-map.js';

const GROUND = 560;

export class ReturnTrainScene extends Scene {
  enter() {
    this.phase = 'map';      // map | run | win
    this.mapT = 0;
    this.t = 0;
    this._reset();

    this.onTap(() => this._jump());
    this.onSwipe((dir) => { if (dir === 'up') this._jump(); });
  }

  _reset() {
    this.dist = 0;
    this.target = 100;
    this.time = 22;
    this.py = GROUND;
    this.vy = 0;
    this.jumping = false;
    this.speed = 16;         // distance units / sec
    this.obstacles = [];
    this.spawnT = 0;
    this.stumble = 0;
    this.runPhase = 0;
  }

  skip() {
    if (this.phase === 'map') this._startRun();
    else if (this.phase === 'run') this._win();
    else this._advance();
  }

  _jump() {
    if (this.phase !== 'run') return;
    if (!this.jumping) {
      this.jumping = true;
      this.vy = -560;
      this.game.audio.tap();
    }
  }

  update(dt) {
    this.t += dt;

    if (this.phase === 'map') {
      this.mapT = Math.min(1, this.mapT + dt * 0.34);
      if (this.mapT >= 1) {
        this._settle = (this._settle || 0) + dt;
        if (this._settle > 0.8) this._startRun();
      }
      return;
    }

    if (this.phase === 'run') {
      this.time -= dt;
      this.runPhase += dt * 12;

      // jump physics
      if (this.jumping) {
        this.vy += 1500 * dt;
        this.py += this.vy * dt;
        if (this.py >= GROUND) { this.py = GROUND; this.jumping = false; this.vy = 0; }
      }

      // forward progress (slowed briefly after a stumble)
      const eff = this.stumble > 0 ? this.speed * 0.35 : this.speed;
      this.dist += eff * dt;
      this.stumble = Math.max(0, this.stumble - dt);

      // spawn obstacles
      this.spawnT -= dt;
      if (this.spawnT <= 0) {
        this.spawnT = 1.1 + Math.random() * 0.9;
        const kind = Math.random() < 0.5 ? 'box' : 'gap';
        this.obstacles.push({ x: this.w + 40, kind, hit: false });
      }
      // move obstacles (scroll speed scales with run speed)
      const scroll = 320 * (eff / this.speed);
      this.obstacles.forEach((o) => { o.x -= scroll * dt; });
      this.obstacles = this.obstacles.filter((o) => o.x > -80);

      // collision at player x (~260)
      const px = 260;
      const airborne = this.py < GROUND - 40;
      for (const o of this.obstacles) {
        if (!o.hit && Math.abs(o.x - px) < 34 && !airborne) {
          o.hit = true;
          this.stumble = 0.8;
          this.time -= 1.2;
          this.game.audio.fail();
        }
      }

      if (this.dist >= this.target) { this._win(); return; }
      if (this.time <= 0) { this._retry(); return; }
    }
  }

  _startRun() {
    this.phase = 'run';
    this._reset();
    this.game.audio.whoosh();
  }

  _retry() {
    this.game.audio.fail();
    this._reset();
    this._flash = 1;
  }

  _win() {
    if (this.phase === 'win') return;
    this.phase = 'win';
    this.game.audio.success();
    this._winT = 0;
  }

  _advance() {
    if (this._leaving) return;
    this._leaving = true;
    this.next('fade', null, '#1a1030');
  }

  render(ctx) {
    if (this.phase === 'map') { this._renderMap(ctx); return; }

    // Platform scene
    verticalGradient(ctx, this.w, this.h, [[0, '#2a2444'], [0.6, '#3a2f55'], [1, '#4a3a4a']]);
    // station roof
    ctx.fillStyle = '#241d3a';
    ctx.fillRect(0, 0, this.w, 70);
    for (let x = 0; x < this.w; x += 90) {
      ctx.fillStyle = '#151022';
      ctx.fillRect(x, 70, 8, 30);
    }

    // platform
    ctx.fillStyle = '#5a5060';
    ctx.fillRect(0, GROUND + 40, this.w, this.h - GROUND - 40);
    ctx.fillStyle = '#4a4250';
    ctx.fillRect(0, GROUND + 40, this.w, 8);
    // yellow safety line
    ctx.fillStyle = '#ffd54a';
    ctx.fillRect(0, GROUND + 52, this.w, 6);

    // train at the end (right), position hints how close they are
    const trainX = this.w - 60 + (this.phase === 'win' ? 0 : 40);
    this._drawTrain(ctx, trainX, GROUND + 10);

    // obstacles
    this.obstacles.forEach((o) => {
      if (o.kind === 'box') {
        ctx.fillStyle = o.hit ? '#8a5a5a' : '#b08a5a';
        roundRect(ctx, o.x - 20, GROUND, 40, 40, 6); ctx.fill();
        ctx.fillStyle = '#7a5a3a';
        ctx.fillRect(o.x - 20, GROUND + 16, 40, 4);
      } else {
        // gap: a dark hole in the platform
        ctx.fillStyle = '#120e1e';
        ctx.fillRect(o.x - 26, GROUND + 40, 52, 40);
      }
    });

    // runners
    const runners = this.phase === 'win';
    const py = this.py;
    const px = runners ? Math.min(trainX - 120, 260 + this._winT * 260) : 260;
    drawCharacter(ctx, 'vishal', px, py, {
      scale: 0.85, facing: 1, walk: this.runPhase, expression: 'determined',
      armAngle: 0.9, name: 'Vishal', nameLift: 140
    });
    drawCharacter(ctx, 'sneha', px - 70, py, {
      scale: 0.85, facing: 1, walk: this.runPhase + 1.5, expression: 'determined',
      armAngle: 0.9, name: 'Sneha', nameLift: 140
    });

    // HUD
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (this.phase === 'run') {
      ctx.fillStyle = '#fff';
      ctx.font = '600 24px Poppins, sans-serif';
      ctx.fillText('Tap / swipe up to jump — catch the train! 🚆', this.w / 2, 40);

      // timer
      const urgent = this.time < 6;
      ctx.fillStyle = urgent ? '#ff5c6a' : '#ffd54a';
      ctx.font = `700 ${urgent ? 42 : 34}px Poppins, sans-serif`;
      ctx.fillText(`${Math.max(0, this.time).toFixed(1)}s`, this.w / 2, 90);

      // progress
      meter(ctx, this.w / 2 - 200, 130, 400, 16, this.dist / this.target, '#3bd07a');
    } else if (this.phase === 'win') {
      ctx.fillStyle = '#3bd07a';
      ctx.font = '700 34px Poppins, sans-serif';
      wrapText(ctx, 'Made it! On the train together 🚆❤️', this.w / 2, 60, 800, 40);
    }

    if (this._flash > 0) {
      ctx.fillStyle = `rgba(224,53,110,${this._flash * 0.4})`;
      ctx.fillRect(0, 0, this.w, this.h);
      this._flash -= 0.02;
    }
    if (this.phase === 'win') {
      this._winT = (this._winT || 0) + 0.016;
      if (this._winT > 2.2) this._advance();
    }
  }

  _drawTrain(ctx, x, y) {
    ctx.save();
    ctx.fillStyle = '#c23a4a';
    roundRect(ctx, x - 40, y - 90, 200, 130, 14); ctx.fill();
    ctx.fillStyle = '#8a2836';
    ctx.fillRect(x - 40, y + 20, 200, 20);
    // windows
    ctx.fillStyle = '#bfe3ff';
    for (let i = 0; i < 3; i++) {
      roundRect(ctx, x - 24 + i * 56, y - 70, 40, 34, 6); ctx.fill();
    }
    // door
    ctx.fillStyle = '#2a1a1e';
    ctx.fillRect(x - 36, y - 30, 26, 66);
    ctx.restore();
  }

  _renderMap(ctx) {
    drawIndia(ctx, this.w, this.h, { highlight: ['Goa', 'Delhi'], only: ['Delhi', 'Goa', 'Mumbai'] });
    drawFlightTrail(ctx, 'Goa', 'Delhi', this.mapT, 130);
    const p = arcPoint('Goa', 'Delhi', this.mapT, 130);
    drawPlane(ctx, p.x, p.y, p.angle, 1.3, true);
    ctx.fillStyle = '#fff';
    ctx.font = '700 28px Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('Goa ✈ Delhi', this.w / 2, 40);
    ctx.font = '500 18px Poppins, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('…and we\'re running late for the train!', this.w / 2, 76);
  }
}
