window.storyRoutes = window.storyRoutes || {};

window.storyRoutes.normal = [
  {
    type: "narration",
    bg: "museumdalam.webp",
    text: "Satya memilih untuk tidak menyentuh etalase. Tiba-tiba seorang petugas museum menghampirinya dengan ramah."
  },
  {
    speaker: "Satya",
    text: "Eh, maaf Pak! Tadi saya hanya ingin mengamati kerisnya dari dekat.",
    bg: "museumdalam.webp",
    char: "s.webp",
    expression: "kaget",
    typing_speed: 42
  },
  {
    speaker: "Ibu Guru",
    text: "Nah, itu dia Satya! Ayo bergabung ke meja aktivitas museum bersama teman-teman sekelasmu.",
    bg: "museumdalam.webp",
    char: "npc.webp",
    expression: "senyum",
    typing_speed: 38
  },
  {
    type: "puzzle",
    bg: "museumdalam.webp",
    speaker: "Satya",
    char: "s.webp",
    expression: "semangat",
    text: "Ayo bantu aku menyusun potongan ilustrasi desa Nusantara ini di meja aktivitas!",
    typing_speed: 42,
    puzzle: {
      title: "Puzzle 1 · Pemandangan Desa Nusantara",
      image: "village.webp",
      cols: 2,
      rows: 2
    }
  },
  {
    type: "puzzle",
    bg: "museumdalam.webp",
    speaker: "Satya",
    char: "s.webp",
    expression: "bahagia",
    text: "Keren! Sekarang coba susun potongan poster petualangan budaya ini juga!",
    typing_speed: 42,
    puzzle: {
      title: "Puzzle 2 · Poster Nusantara",
      image: "menu.webp",
      cols: 2,
      rows: 2
    }
  }
];
