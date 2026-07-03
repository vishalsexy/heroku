// Unified pointer/keyboard input. Translates screen coordinates into the
// game's fixed 1280x720 virtual space and exposes simple tap/press events
// that every scene can subscribe to.

export class Input {
  constructor(canvas, vw, vh) {
    this.canvas = canvas;
    this.vw = vw;
    this.vh = vh;
    this.down = false;
    this.x = 0;
    this.y = 0;
    this._tapListeners = new Set();
    this._downListeners = new Set();
    this._upListeners = new Set();
    this._keyListeners = new Set();
    this._swipeListeners = new Set();
    this._startPos = null;

    const toVirtual = (clientX, clientY) => {
      const r = canvas.getBoundingClientRect();
      const x = ((clientX - r.left) / r.width) * vw;
      const y = ((clientY - r.top) / r.height) * vh;
      return { x, y };
    };

    const onDown = (cx, cy) => {
      const p = toVirtual(cx, cy);
      this.down = true;
      this.x = p.x; this.y = p.y;
      this._startPos = { ...p, t: performance.now() };
      this._downListeners.forEach((fn) => fn(p.x, p.y));
      this._tapListeners.forEach((fn) => fn(p.x, p.y));
    };
    const onMove = (cx, cy) => {
      const p = toVirtual(cx, cy);
      this.x = p.x; this.y = p.y;
    };
    const onUp = (cx, cy) => {
      const p = cx != null ? toVirtual(cx, cy) : { x: this.x, y: this.y };
      this.down = false;
      this._upListeners.forEach((fn) => fn(p.x, p.y));
      if (this._startPos) {
        const dx = p.x - this._startPos.x;
        const dy = p.y - this._startPos.y;
        const dt = performance.now() - this._startPos.t;
        if (Math.hypot(dx, dy) > 60 && dt < 600) {
          const dir = Math.abs(dx) > Math.abs(dy)
            ? (dx > 0 ? 'right' : 'left')
            : (dy > 0 ? 'down' : 'up');
          this._swipeListeners.forEach((fn) => fn(dir, dx, dy));
        }
      }
      this._startPos = null;
    };

    // Pointer events cover mouse + touch + pen in one path.
    canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); onDown(e.clientX, e.clientY); }, { passive: false });
    window.addEventListener('pointermove', (e) => onMove(e.clientX, e.clientY));
    window.addEventListener('pointerup', (e) => onUp(e.clientX, e.clientY));
    window.addEventListener('pointercancel', () => onUp());

    window.addEventListener('keydown', (e) => {
      this._keyListeners.forEach((fn) => fn(e.key, e));
      // space/enter act as a tap for accessibility
      if (e.key === ' ' || e.key === 'Enter') {
        this._tapListeners.forEach((fn) => fn(this.vw / 2, this.vh / 2));
      }
    });
  }

  onTap(fn) { this._tapListeners.add(fn); return () => this._tapListeners.delete(fn); }
  onDown(fn) { this._downListeners.add(fn); return () => this._downListeners.delete(fn); }
  onUp(fn) { this._upListeners.add(fn); return () => this._upListeners.delete(fn); }
  onKey(fn) { this._keyListeners.add(fn); return () => this._keyListeners.delete(fn); }
  onSwipe(fn) { this._swipeListeners.add(fn); return () => this._swipeListeners.delete(fn); }

  // Wipe all per-scene listeners between scenes.
  clearSceneListeners() {
    this._tapListeners.clear();
    this._downListeners.clear();
    this._upListeners.clear();
    this._keyListeners.clear();
    this._swipeListeners.clear();
  }
}
