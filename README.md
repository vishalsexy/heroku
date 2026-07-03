# Hamari Kahaani ❤️

An interactive, cinematic love-story experience — the journey of **Vishal & Sneha**,
built as a tap-driven 16:9 web app with light mini-games, cutscenes, map flights,
and personal photo/video galleries. Every scene enters and exits through a shared
transition system, so the whole thing plays like one continuous film.

## Play it

```bash
npm start          # then open http://localhost:3000
```

No build step, no dependencies — just Node (for the tiny static server). You can
also open `public/index.html` through any static host.

> Tip: click **Begin our story** first — browsers need one tap before audio can play.

## The story (9 scenes)

1. **Intro Gate** — tap fast to bring Vishal & Sneha together.
2. **The Rescue** — hold his grip & help Sneha climb → their *first meeting* photo.
3. **Fill the Drum** — out-fill the leak → a fairy gifts the *treasure* (a video of Sneha).
4. **Travel + Quiz** — 3 inside-joke questions → fly **Delhi ✈ Goa**.
5. **Goa Gallery** — your Goa photos & videos.
6. **Return + Train Race** — fly **Goa ✈ Delhi**, then a runner to catch the train.
7. **Coldplay** — a rigged-to-fail ticket typing game, then fate's fair second chance.
8. **Ahmedabad** — fly **Chandigarh ✈ Ahmedabad**, then the Coldplay-trip gallery.
9. **Finale** — the closing lines, held under soft music and a rain of hearts.

## Add your real media

Everything runs on friendly **placeholders** out of the box. To make it personal:

1. Put your files in `public/assets/media/` (see the README there).
2. Point at them in **`public/assets/manifest.js`** — photos, videos, music,
   the first-meeting photo, the treasure video, and the two trip galleries.
3. Edit the quiz answers, the heartfelt line, and captions in the same file.
   (The finale text is kept verbatim from the brief.)

## Controls

- **Tap / click / space** — the main interaction in every scene.
- **Swipe up** — jump in the train race.
- **🔊 / ⏭** (top-right) — mute and skip-scene.
- **Shift + R** — wipe progress and restart from the top.

Progress auto-saves to `localStorage`, so closing and reopening resumes where
you left off.

## Tech

- Zero-dependency **HTML5 Canvas** rendering at a fixed 1280×720 virtual stage,
  letterboxed to any screen.
- A central **SceneManager** + reusable **transition system**
  (fade / slide / iris / heart-wipe) — the backbone; no hard cuts.
- Code-drawn flat-cartoon characters and a stylized India map (no image assets
  required) for a consistent look before real media is added.
- Procedural **Web Audio** score + SFX, overridable with a real music track.
- Tiny Node static server (`server.js`) with HTTP range support for smooth
  video streaming — deploys to Heroku via the included `Procfile`.

## Deploy to Heroku

```bash
heroku create
git push heroku HEAD:main
```

The `Procfile` runs `node server.js` and binds to `$PORT`.

## Optional: wrap as an Android APK

Once the web build feels right, wrap `public/` with
[Capacitor](https://capacitorjs.com/) to ship an installable APK.
