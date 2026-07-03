// A DOM overlay gallery that fades in above the canvas, auto-advances through
// photos (with a subtle Ken-Burns pan) and videos (played to completion or
// tap-to-skip), then fades out and calls onComplete. Missing media degrades to
// a friendly placeholder card so the flow is always playable.

export function playGallery(game, items, { title = '', onComplete } = {}) {
  const root = game.overlay.el;
  const gal = document.createElement('div');
  gal.className = 'gallery';
  root.appendChild(gal);

  const wrap = document.createElement('div');
  wrap.className = 'media-wrap';
  gal.appendChild(wrap);

  const caption = document.createElement('div');
  caption.className = 'caption';
  gal.appendChild(caption);

  const progress = document.createElement('div');
  progress.className = 'progress';
  gal.appendChild(progress);

  const hint = document.createElement('div');
  hint.className = 'skip-hint';
  hint.textContent = 'tap to continue ›';
  gal.appendChild(hint);

  // If no real items were supplied, show a single placeholder describing what
  // will appear here once the user drops in their media.
  const list = (items && items.length)
    ? items
    : [{ type: 'placeholder', caption: title || 'Your memories will appear here' }];

  list.forEach(() => {
    const d = document.createElement('div');
    d.className = 'dot';
    progress.appendChild(d);
  });

  requestAnimationFrame(() => gal.classList.add('show'));

  let i = -1;
  let advanceTimer = null;
  let currentEl = null;
  let finished = false;

  function setDots(idx) {
    [...progress.children].forEach((d, k) => d.classList.toggle('on', k === idx));
  }

  function clearTimer() {
    if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = null; }
  }

  function finish() {
    if (finished) return;
    finished = true;
    clearTimer();
    gal.classList.remove('show');
    setTimeout(() => {
      gal.remove();
      onComplete && onComplete();
    }, 650);
  }

  function show(idx) {
    if (idx >= list.length) { finish(); return; }
    i = idx;
    setDots(i);
    const item = list[i];
    // fade out previous
    if (currentEl) {
      const prev = currentEl;
      prev.classList.remove('active');
      setTimeout(() => prev.remove && prev.remove(), 700);
    }

    let el;
    if (item.type === 'video' && item.src) {
      el = document.createElement('video');
      el.src = item.src;
      el.autoplay = true;
      el.playsInline = true;
      el.muted = false;
      el.setAttribute('playsinline', '');
      el.onended = () => next();
      el.onerror = () => scheduleAdvance(3500);
      el.play && el.play().catch(() => {});
    } else if (item.type === 'image' && item.src) {
      el = document.createElement('img');
      el.src = item.src;
      el.onerror = () => { el.replaceWith(placeholder(item)); };
      // Ken Burns
      requestAnimationFrame(() => {
        el.style.transform = 'scale(1.14)';
      });
      scheduleAdvance(item.duration || 4200);
    } else {
      el = placeholder(item);
      scheduleAdvance(item.duration || 3600);
    }

    if (el.tagName === 'IMG' || el.tagName === 'VIDEO') el.className = '';
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('active'));
    currentEl = el;

    caption.textContent = item.caption || '';
    caption.style.opacity = item.caption ? '1' : '0';
    game.audio.sparkle && game.audio.sparkle();
  }

  function placeholder(item) {
    const d = document.createElement('div');
    d.className = 'placeholder-media';
    d.innerHTML = `
      <div class="pm-icon">${item.type === 'video' ? '🎬' : '📸'}</div>
      <div class="pm-title">${item.caption || title || 'A memory of us'}</div>
      <div class="pm-sub">Add your real ${item.type === 'video' ? 'video' : 'photo'} in
        <code>public/assets/manifest.js</code> to replace this card.</div>`;
    return d;
  }

  function scheduleAdvance(ms) {
    clearTimer();
    advanceTimer = setTimeout(next, ms);
  }

  function next() { show(i + 1); }

  // Tap anywhere skips to the next item (or finishes on the last).
  const tapUnsub = game.input.onTap(() => next());
  const overlayTap = () => next();
  gal.addEventListener('click', overlayTap);

  // Ensure we clean up input hooks when finished.
  const origFinish = finish;
  finish = function () {
    tapUnsub && tapUnsub();
    gal.removeEventListener('click', overlayTap);
    origFinish();
  };

  show(0);
  return { finish: () => finish() };
}
