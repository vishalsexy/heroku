// Web Audio engine: a gentle procedural romantic score plus light SFX.
// If the manifest supplies a real music file, that is used instead of the
// generated pad. Everything is created lazily after the first user gesture.

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.muted = false;
    this._proc = null;      // procedural music timer handle
    this._el = null;        // <audio> element when using a real track
    this._chordIndex = 0;
  }

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.0; // fade in
    this.musicGain.connect(this.master);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.6;
    this.sfxGain.connect(this.master);
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.linearRampToValueAtTime(m ? 0 : 0.9, t + 0.25);
    }
    if (this._el) this._el.muted = m;
  }

  // ---- Music -------------------------------------------------------------
  startMusic(url) {
    this.init();
    if (url) {
      this._startFileMusic(url);
    } else {
      this._startProceduralMusic();
    }
    // fade the procedural bus in
    const t = this.ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(t);
    this.musicGain.gain.linearRampToValueAtTime(0.35, t + 2.5);
  }

  _startFileMusic(url) {
    if (this._el) return;
    const el = new Audio(url);
    el.loop = true;
    el.volume = 0.5;
    el.play().catch(() => {
      // If the file can't play, fall back to the procedural score.
      this._startProceduralMusic();
    });
    this._el = el;
  }

  // A slow ii–V–I–vi style loop of soft sine pads — warm and unobtrusive.
  _startProceduralMusic() {
    if (this._proc) return;
    // Chord voicings (frequencies) cycling for a tender feel.
    const chords = [
      [220.0, 261.6, 329.6],   // Am
      [174.6, 220.0, 261.6],   // F
      [196.0, 246.9, 293.7],   // G
      [261.6, 329.6, 392.0]    // C
    ];
    const playChord = () => {
      if (!this.ctx) return;
      const chord = chords[this._chordIndex % chords.length];
      this._chordIndex++;
      const now = this.ctx.currentTime;
      chord.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        const peak = 0.16 - i * 0.02;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(peak, now + 1.2);
        g.gain.linearRampToValueAtTime(0.0001, now + 3.6);
        osc.connect(g).connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 3.8);
      });
      // a soft sparkle on top
      const bell = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      bell.type = 'triangle';
      bell.frequency.value = chord[2] * 2;
      bg.gain.setValueAtTime(0.0001, now);
      bg.gain.linearRampToValueAtTime(0.05, now + 0.05);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
      bell.connect(bg).connect(this.musicGain);
      bell.start(now + 0.4);
      bell.stop(now + 1.6);
    };
    playChord();
    this._proc = setInterval(playChord, 3400);
  }

  // ---- SFX ---------------------------------------------------------------
  _blip(freq, dur, type = 'sine', vol = 0.5, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g).connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  tap() { this._blip(520 + Math.random() * 60, 0.09, 'triangle', 0.35); }
  step() { this._blip(300, 0.07, 'square', 0.18); }
  whoosh() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.5, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    noise.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(400, now);
    bp.frequency.exponentialRampToValueAtTime(2600, now + 0.4);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.28, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    noise.connect(bp).connect(g).connect(this.sfxGain);
    noise.start(now);
    noise.stop(now + 0.5);
  }
  success() {
    [523, 659, 784, 1047].forEach((f, i) =>
      setTimeout(() => this._blip(f, 0.35, 'sine', 0.4), i * 90));
  }
  fail() { this._blip(220, 0.4, 'sawtooth', 0.35, 90); }
  sparkle() {
    [880, 1174, 1568].forEach((f, i) =>
      setTimeout(() => this._blip(f, 0.6, 'triangle', 0.25), i * 70));
  }
}
