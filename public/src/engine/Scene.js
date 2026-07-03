// Base class every scene extends. Lifecycle:
//   enter(payload)  – set up state, register input listeners
//   update(dt)      – advance simulation (dt in seconds)
//   render(ctx)     – draw to the 1280x720 canvas
//   exit()          – tear down (input is auto-cleared by the manager)
//
// `this.game` gives access to: input, audio, overlay (DOM), assets, save,
// width/height, and next() to advance the story.

export class Scene {
  constructor(game) {
    this.game = game;
    this.w = game.width;
    this.h = game.height;
    this._unsubs = [];
    this.done = false;
  }

  // Convenience so subclasses can register input without leaking listeners.
  onTap(fn) { this._unsubs.push(this.game.input.onTap(fn)); }
  onDown(fn) { this._unsubs.push(this.game.input.onDown(fn)); }
  onUp(fn) { this._unsubs.push(this.game.input.onUp(fn)); }
  onKey(fn) { this._unsubs.push(this.game.input.onKey(fn)); }
  onSwipe(fn) { this._unsubs.push(this.game.input.onSwipe(fn)); }

  enter() {}
  update() {}
  render() {}

  exit() {
    this._unsubs.forEach((u) => u && u());
    this._unsubs = [];
  }

  // Advance to the next scene in the story with a transition.
  next(transition = 'fade', payload = null) {
    this.game.advance(transition, payload);
  }
}
