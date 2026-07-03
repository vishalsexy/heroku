// ============================================================================
//  ASSET MANIFEST  —  drop your real photos / videos / music here.
// ============================================================================
//  How it works:
//    * Put your files in  public/assets/media/  (create the folder if needed).
//    * Point the paths below at them.
//    * Anything left as null / "" shows a friendly placeholder card instead,
//      so the whole experience is fully playable before you add real media.
//
//  Paths are relative to /public  (e.g. "assets/media/goa1.jpg").
// ============================================================================

export const MANIFEST = {
  // ---- Background music (optional). A gentle procedural score plays if null. ----
  music: {
    theme: null,          // e.g. "assets/media/theme.mp3"  — loops through the story
    finale: null          // optional softer track for the finale
  },

  // ---- Scene 2: their first meeting photo ----
  firstMeeting: {
    photo: null,          // e.g. "assets/media/first-meeting.jpg"
    caption: "Our first."
  },

  // ---- Scene 3: the "treasure" — a video of Sneha ----
  treasureVideo: null,    // e.g. "assets/media/sneha-treasure.mp4"

  // ---- Scene 5: Goa gallery (photos + videos, shown in order) ----
  goa: [
    // { type: "image", src: "assets/media/goa1.jpg", caption: "Goa 🌊" },
    // { type: "video", src: "assets/media/goa-beach.mp4", caption: "That sunset." },
  ],

  // ---- Scene 8: Ahmedabad / Coldplay trip gallery ----
  ahmedabad: [
    // { type: "image", src: "assets/media/coldplay1.jpg", caption: "Coldplay 🎶" },
    // { type: "video", src: "assets/media/coldplay-live.mp4", caption: "A sky full of stars." },
  ],

  // ---- Scene 9: optional final photo held under the closing lines ----
  finalePhoto: null       // e.g. "assets/media/us.jpg"
};

// ---- Editable story text (finale is verbatim from the brief) ----
export const STORY = {
  // Scene 2 heartfelt line. Swap in your own wording anytime.
  rescueLine:
    "Us din tune sirf mujhe nahi, meri poori duniya ko sambhaal liya tha, Sneha.\n" +
    "Thank you for always being my safe spot. ❤️",

  finaleLines: [
    "Kuch Isi tareh mein teri saari khwahishein poori krta rahunga..",
    "Aakhir tu bhi too kudrat ka dia hua tohfa hai mujhe!",
    "",
    "Thank you for being in my life Sneha ❤️",
    "I love you from all my heart."
  ]
};

// ---- Quiz content (Scene 4). Edit answers/inside-jokes freely. ----
export const QUIZ = [
  {
    prompt: "A security officer stops them for a check:\n\"Who is Vishal's favorite football player?\"",
    options: ["Lionel Messi", "Cristiano Ronaldo", "Neymar Jr.", "Kylian Mbappé"],
    correct: 0
  },
  {
    prompt:
      "A luggage trolley blocks the path:\n\"Why did Vishal remove Sneha from Instagram when they started talking?\"",
    options: [
      "She was taking too long to reply, and he was frustrated",
      "She only replied after her hospital duty hours",
      "He accidentally unfollowed her while cleaning his feed",
      "He got jealous seeing her with someone else"
    ],
    correct: 0
  },
  {
    prompt:
      "Before the shuttle bus, a person asks:\n\"What did Sneha tell her family about where she was going?\"",
    options: [
      "She said she was going for a medical conference",
      "A hospital clinical posting in another city",
      "A friend's wedding",
      "An exam-prep / NEET-PG workshop"
    ],
    correct: 0
  }
];
