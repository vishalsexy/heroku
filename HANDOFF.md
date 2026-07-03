# Hamari Kahaani — Continuation / Handoff Guide

Everything needed to keep building on your own machine. The full working code is
in this repo and pushed to the branch **`claude/new-session-j0uyz5`**.

---

## 1. Get the code on your PC

**Option A — clone the branch (recommended):**
```bash
git clone <your-repo-url> hamari-kahaani
cd hamari-kahaani
git checkout claude/new-session-j0uyz5
```

**Option B — you were sent `hamari-kahaani.tar.gz`:**
```bash
mkdir hamari-kahaani && cd hamari-kahaani
tar -xzf ../hamari-kahaani.tar.gz
git init && git add -A && git commit -m "import"   # optional: start version control
```

## 2. Run it

No dependencies to install — just Node (v18+).
```bash
npm start          # serves on http://localhost:3000
```
Then open http://localhost:3000 and click **“Begin our story”**
(browsers need one tap before audio can play).

> You can also open `public/index.html` through any static host — but use the
> Node server (`npm start`) if you want video seeking/streaming to work well,
> because it supports HTTP range requests.

## 3. Controls / dev shortcuts

- **Tap / click / Space** — main interaction in every scene.
- **Swipe up** — jump in the train race (Scene 6).
- **🔊 / ⏭** (top-right) — mute and skip-scene.
- **Shift + R** — wipe the save and restart from the top.
- Debug jump to any scene from the browser console:
  ```js
  __game.scenes.start('coldplay')   // names below
  ```

---

## 4. Project map

```
.
├── server.js              # zero-dep Node static server (Heroku-ready, video range support)
├── Procfile               # web: node server.js
├── package.json           # "start" script, node engine
├── README.md              # player-facing overview
├── HANDOFF.md             # this file
└── public/
    ├── index.html         # 16:9 letterboxed stage, canvas + DOM overlay + start gate
    ├── styles.css         # stage/letterbox, loader, gallery, controls
    ├── assets/
    │   ├── manifest.js    # ⭐ YOUR MEDIA + text + quiz go here
    │   └── media/         # ⭐ drop your photos/videos/music here (see its README)
    └── src/
        ├── main.js        # Game bootstrap: engines, scene registration, render loop
        ├── engine/
        │   ├── Scene.js          # base class (enter/update/render/exit, next())
        │   ├── SceneManager.js    # story order + transition state machine (the backbone)
        │   ├── Transitions.js     # fade / slide / iris / heartWipe overlays
        │   ├── Input.js           # pointer+keyboard → virtual 1280x720 coords, tap/swipe
        │   ├── Audio.js           # procedural Web Audio score + SFX (or real track)
        │   └── Gallery.js         # DOM photo/video carousel w/ Ken-Burns + placeholders
        ├── art/
        │   ├── shapes.js          # canvas helpers: roundRect, heart, star, meter, buttons
        │   ├── characters.js      # code-drawn Vishal & Sneha + suitcase (no image assets)
        │   └── india-map.js       # stylized India outline, cities, animated plane flights
        └── scenes/
            ├── 01-intro-gate.js   # 'intro'    — tap to bring them together
            ├── 02-rescue.js       # 'rescue'   — rope rescue → first-meeting photo
            ├── 03-fill-drum.js    # 'drum'     — fill vs leak → fairy → treasure video
            ├── 04-travel-quiz.js  # 'travel'   — 3 quizzes → Delhi✈Goa map flight
            ├── 05-goa-gallery.js  # 'goa'      — Goa photo/video gallery
            ├── 06-return-train.js # 'return'   — Goa✈Delhi + train-race runner
            ├── 07-coldplay.js     # 'coldplay' — ticket typing game (rigged then fair)
            ├── 08-ahmedabad.js    # 'ahmedabad'— Chandigarh✈Ahmedabad + gallery
            └── 09-finale.js       # 'finale'   — verbatim closing lines + hearts
```

---

## 5. How it fits together (architecture)

- **Fixed virtual stage.** Everything renders to a 1280×720 canvas; `#stage` in
  CSS letterboxes it to any screen at strict 16:9. Input coordinates are mapped
  back into that virtual space (`Input.js`), so scene code never worries about
  device size.

- **One continuous film.** `main.js` registers the 9 scenes in order. Each scene
  calls `this.next(transition, payload, color)` when its beat is done;
  `SceneManager` runs a transition state machine that covers the screen, swaps
  the scene at the fully-covered midpoint, then uncovers — so there are **no hard
  cuts**. Transition types live in `Transitions.js` (`fade`, `slide`, `iris`,
  `heartWipe`).

- **Scene lifecycle.** Extend `Scene`: implement `enter()`, `update(dt)`,
  `render(ctx)`, optional `exit()` and `skip()`. Register input with
  `this.onTap/onSwipe/onKey/...` (auto-unsubscribed on exit). `dt` is seconds.

- **DOM overlays vs canvas.** Mini-games and animation are drawn on the canvas;
  photos/videos/typing UI are DOM elements in `#overlay` (see `Gallery.js` and
  the typing UI in `07-coldplay.js`). Missing media degrades to placeholder cards.

- **Audio.** `Audio.js` generates a gentle procedural score + SFX with the Web
  Audio API, or plays a real file if you set one in the manifest. Must start
  after a user gesture (that’s the “Begin our story” gate).

- **Save.** Progress is written to `localStorage` on each scene entry and
  auto-resumes; cleared at the finale and on Shift+R.

---

## 6. Make it personal (the only file you *have* to touch)

Edit **`public/assets/manifest.js`** and drop files in `public/assets/media/`:

- `music.theme` / `music.finale` — background tracks (optional; procedural score plays if null).
- `firstMeeting.photo` + `caption` — Scene 2 polaroid.
- `treasureVideo` — Scene 3 “treasure” video of Sneha.
- `goa[]` and `ahmedabad[]` — arrays of `{ type:'image'|'video', src, caption }` for the galleries.
- `finalePhoto` — optional photo behind the closing lines.
- `STORY.rescueLine` — Scene 2 heartfelt line.
- `STORY.finaleLines` — kept **verbatim** from the brief (edit only if you want).
- `QUIZ[]` — the 3 questions/answers (swap in your real inside jokes).

Paths are relative to `public/` (e.g. `"assets/media/goa1.jpg"`).
Recommended sizes: photos ≤ 1920px wide, videos ≤ 1080p / a few MB, for smooth phones.

---

## 7. Status

**Done & verified end-to-end in a real browser (all 9 scenes reached, zero runtime errors):**
- SceneManager + transition backbone, input, audio, save, gallery.
- All 9 scenes playable with placeholder art/media.
- Node server + Procfile for Heroku.

**Not done yet / next steps:**
1. **Add your real media + text** in `manifest.js` (§6).
2. **Character likeness** — currently generic flat-cartoon avatars in
   `art/characters.js`. If you have Vishal/Sneha reference art, either tweak the
   palettes/hair there or swap `drawCharacter` calls to draw from image assets.
3. **Audio polish** — add a real theme track; tune SFX in `Audio.js`.
4. **Tuning knobs** if any mini-game feels too easy/hard:
   - Intro closeness/energy — `01-intro-gate.js` (`energy`, decay).
   - Rescue grip/climb rates — `02-rescue.js` (`grip`, `climb` decay).
   - Drum fill vs leak — `03-fill-drum.js` (`+0.055` per tap vs `-0.09` leak).
   - Train race timer/speed/obstacles — `06-return-train.js` (`time`, `speed`, spawn).
   - Coldplay difficulty — `07-coldplay.js` `_startTyping()` (`word`, `time`).
5. **Delivery decision** — web link, Android APK (wrap `public/` with
   [Capacitor](https://capacitorjs.com/)), or both.

## 8. Deploy to Heroku (when ready)

```bash
heroku create
git push heroku claude/new-session-j0uyz5:main
```
`Procfile` runs `node server.js` bound to `$PORT`.

---

## 9. Open decisions to lock (from the brief)

- Delivery: web link / APK / both?
- Art: keep code-drawn minimal/vector, or generate assets (e.g. ComfyUI)?
- Media: how many photos/videos per trip; bundled vs linked?
- Standalone, or companion to a “Hamari Kahaani” website?
