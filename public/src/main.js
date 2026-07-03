// Bootstraps the whole experience: sets up the canvas, engines, the ordered
// story, the mute/skip controls, and the main render loop.
import { Input } from './engine/Input.js';
import { AudioEngine } from './engine/Audio.js';
import { SceneManager } from './engine/SceneManager.js';
import { MANIFEST, STORY, QUIZ } from '../assets/manifest.js';

import { IntroGateScene } from './scenes/01-intro-gate.js';
import { RescueScene } from './scenes/02-rescue.js';
import { FillDrumScene } from './scenes/03-fill-drum.js';
import { TravelQuizScene } from './scenes/04-travel-quiz.js';
import { GoaGalleryScene } from './scenes/05-goa-gallery.js';
import { ReturnTrainScene } from './scenes/06-return-train.js';
import { ColdplayScene } from './scenes/07-coldplay.js';
import { AhmedabadScene } from './scenes/08-ahmedabad.js';
import { FinaleScene } from './scenes/09-finale.js';

const VW = 1280;
const VH = 720;

class Overlay {
  constructor(el) { this.el = el; }
  clear() { this.el.innerHTML = ''; }
  add(node) { this.el.appendChild(node); return node; }
}

class Save {
  constructor() { this.key = 'hamari-kahaani-save'; }
  read() {
    try { return JSON.parse(localStorage.getItem(this.key)) || {}; }
    catch { return {}; }
  }
  write(patch) {
    try {
      const cur = this.read();
      localStorage.setItem(this.key, JSON.stringify({ ...cur, ...patch }));
    } catch { /* ignore */ }
  }
  clear() { try { localStorage.removeItem(this.key); } catch {} }
}

class Game {
  constructor() {
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    this.width = VW;
    this.height = VH;
    this.manifest = MANIFEST;
    this.story = STORY;
    this.quiz = QUIZ;

    this.input = new Input(this.canvas, VW, VH);
    this.audio = new AudioEngine();
    this.overlay = new Overlay(document.getElementById('overlay'));
    this.save = new Save();
    this.scenes = new SceneManager(this);

    this._last = 0;
    this._raf = null;

    this._registerScenes();
    this._buildControls();
  }

  _registerScenes() {
    this.scenes
      .register('intro', (g) => new IntroGateScene(g))
      .register('rescue', (g) => new RescueScene(g))
      .register('drum', (g) => new FillDrumScene(g))
      .register('travel', (g) => new TravelQuizScene(g))
      .register('goa', (g) => new GoaGalleryScene(g))
      .register('return', (g) => new ReturnTrainScene(g))
      .register('coldplay', (g) => new ColdplayScene(g))
      .register('ahmedabad', (g) => new AhmedabadScene(g))
      .register('finale', (g) => new FinaleScene(g));
  }

  _buildControls() {
    const bar = document.createElement('div');
    bar.id = 'controls';

    const mute = document.createElement('button');
    mute.title = 'Mute / unmute';
    mute.textContent = '🔊';
    mute.onclick = () => {
      const m = !this.audio.muted;
      this.audio.setMuted(m);
      mute.textContent = m ? '🔇' : '🔊';
    };

    const skip = document.createElement('button');
    skip.title = 'Skip this scene';
    skip.textContent = '⏭';
    skip.onclick = () => {
      if (this.scenes.current && this.scenes.current.skip) {
        this.scenes.current.skip();
      } else {
        this.advance('fade');
      }
    };

    bar.append(mute, skip);
    document.getElementById('stage').appendChild(bar);
  }

  // Called by scenes (via Scene.next) to move the story forward.
  advance(transition = 'fade', payload = null, color = '#0d0b1a') {
    if (this.scenes.atEnd) return;
    this.scenes.advanceNext(transition, payload, color);
  }

  goTo(name, transition = 'fade', payload = null) {
    this.scenes.goTo(name, transition, payload);
  }

  start() {
    // Resume from a save if present and valid, else begin at the intro.
    const saved = this.save.read();
    let startName = 'intro';
    if (saved.scene && this.scenes.indexOf(saved.scene) > 0) {
      // Offer resume only if past the first scene — kept simple: auto-resume.
      startName = saved.scene;
    }
    this.audio.init();
    this.audio.startMusic(this.manifest.music && this.manifest.music.theme);
    this.scenes.start(startName);

    this._last = performance.now();
    const loop = (now) => {
      let dt = (now - this._last) / 1000;
      this._last = now;
      if (dt > 0.05) dt = 0.05; // clamp big frame gaps (tab switches)
      this.scenes.update(dt);
      this.ctx.clearRect(0, 0, VW, VH);
      this.scenes.render(this.ctx);
      this._raf = requestAnimationFrame(loop);
    };
    this._raf = requestAnimationFrame(loop);
  }
}

// ---- Start gate (needed for audio autoplay policies) ----
window.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  window.__game = game; // handy for debugging

  const gate = document.getElementById('tap-to-start');
  const startBtn = document.getElementById('start-btn');

  const begin = () => {
    gate.classList.add('hide');
    game.audio.resume();
    game.start();
  };
  startBtn.addEventListener('click', begin);

  // Restart shortcut: press R to wipe the save and reload from the top.
  window.addEventListener('keydown', (e) => {
    if (e.key === 'r' && e.shiftKey) {
      game.save.clear();
      location.reload();
    }
  });
});
