// Owns the ordered list of scenes and drives every entrance/exit through the
// transition system so the whole story plays as one continuous film.
import { drawTransition, easeInOutCubic } from './Transitions.js';

export class SceneManager {
  constructor(game) {
    this.game = game;
    this.order = [];          // [{ name, factory }]
    this.index = -1;
    this.current = null;

    // transition state
    this.transitioning = false;
    this._t = 0;              // 0..1 across the whole transition
    this._dur = 0.9;
    this._type = 'fade';
    this._color = '#0d0b1a';
    this._pending = null;     // { index, payload }
    this._swapped = false;
    this._onArrive = null;
  }

  register(name, factory) {
    this.order.push({ name, factory });
    return this;
  }

  indexOf(name) { return this.order.findIndex((s) => s.name === name); }

  // Jump straight to a scene (used for the very first scene and saves).
  start(indexOrName, payload = null) {
    const idx = typeof indexOrName === 'number' ? indexOrName : this.indexOf(indexOrName);
    this.index = idx;
    this._instantiate(idx, payload);
  }

  _instantiate(idx, payload) {
    const entry = this.order[idx];
    if (!entry) return;
    if (this.current && this.current.exit) this.current.exit();
    this.game.input.clearSceneListeners();
    this.game.overlay.clear();
    this.current = entry.factory(this.game);
    this.current._sceneName = entry.name;
    this.game.save.write({ scene: entry.name });
    if (this.current.enter) this.current.enter(payload);
  }

  // Move to a specific scene with a transition.
  goTo(indexOrName, type = 'fade', payload = null, color = '#0d0b1a') {
    const idx = typeof indexOrName === 'number' ? indexOrName : this.indexOf(indexOrName);
    if (idx < 0 || idx >= this.order.length) return;
    if (this.transitioning) return;
    this.transitioning = true;
    this._t = 0;
    this._type = type;
    this._color = color;
    this._swapped = false;
    this._pending = { index: idx, payload };
    this.game.audio.whoosh();
  }

  // Advance to the next scene in story order.
  advanceNext(type = 'fade', payload = null, color = '#0d0b1a') {
    this.goTo(this.index + 1, type, payload, color);
  }

  update(dt) {
    if (this.transitioning) {
      this._t += dt / this._dur;
      // At the midpoint (fully covered) swap the underlying scene once.
      if (!this._swapped && this._t >= 0.5) {
        this._swapped = true;
        this.index = this._pending.index;
        this._instantiate(this.index, this._pending.payload);
      }
      if (this._t >= 1) {
        this._t = 1;
        this.transitioning = false;
        this._pending = null;
      }
      // Let the (post-swap) scene animate underneath the opening cover.
      if (this.current && this.current.update) this.current.update(dt);
    } else if (this.current && this.current.update) {
      this.current.update(dt);
    }
  }

  render(ctx) {
    if (this.current && this.current.render) this.current.render(ctx);

    if (this.transitioning) {
      // coverage: 0→1 (closing) for first half, 1→0 (opening) for second half
      const half = this._t < 0.5 ? this._t / 0.5 : 1 - (this._t - 0.5) / 0.5;
      const coverage = easeInOutCubic(half);
      drawTransition(this._type, ctx, this.game.width, this.game.height, coverage, this._color);
    }
  }

  get atEnd() { return this.index >= this.order.length - 1; }
}
