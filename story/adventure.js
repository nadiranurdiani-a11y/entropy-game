window.storyRoutes = window.storyRoutes || {};

window.storyRoutes.adventure = [
  {
    type: "narration",
    bg: "masukdimensi.webp",
    text: "Satya menyentuh kaca etalase yang terbuka. Pusaran cahaya biru langsung menyedotnya masuk ke portal dimensi!",
    sfx: "audio/sfx/masuk dimensi.mp3"
  },
  {
    type: "narration_video",
    video: "satya berubah.mp4"
  },
  {
    type: "narration",
    bgm: "audio/music/adventure.mp3",
    bg: "pulau.webp",
    text: "Satya terdampar di tepi hutan Pulau Tanjung Harapan sambil masih menggenggam Keris Luk 5."
  },
  {
    type: "interactive",
    stage: "hutan",
    bg: "hutan1.webp"
  },
  {
    type: "narration_video",
    video: "bhuta mengamuk.mp4"
  },
  {
    speaker: "Nala",
    text: "Kita berhasil sampai di dermaga! Sebelum mencoba menyeberang dan memulihkan desa, yuk cek dulu pengetahuan awalmu tentang sains di balik budaya Nusantara!",
    bg: "hutangraf.webp",
    char: "n.webp",
    expression: "semangat",
    typing_speed: 36
  },
  {
    type: "interactive",
    stage: "pretest",
    bg: "hutangraf.webp"
  },
  {
    type: "interactive",
    stage: "perahu",
    bg: "pulau.webp"
  },
  {
    type: "narration_slide",
    bg: "villagebroken.webp",
    text: "Peti peralatan berhasil menyeberangi sungai. Di depan mereka terbentang Desa Tanjung Harapan yang alat musik dan rumah adatnya tampak rusak akibat badai amarah Bhuto."
  },
  {
    speaker: "Nala",
    text: "Selamat datang di Desa Tanjung Harapan! Ayo kita bantu warga memulihkan keempat warisan budaya desa.",
    bg: "rumahnala.webp",
    char: "n.webp",
    expression: "bahagia",
    typing_speed: 36
  },
  {
    type: "interactive",
    stage: "desa_hub",
    bg: "villagebroken.webp"
  },
  {
    type: "narration",
    bg: "bgcandi.webp",
    text: "Keempat warisan budaya di Desa Tanjung Harapan telah pulih! Namun kelima luk keris masih redup, menunggu satu kunci terakhir di pelataran candi."
  },
  {
    type: "interactive",
    stage: "candi",
    bg: "bgcandi.webp"
  },
  {
    type: "narration",
    bg: "masukdimensi.webp",
    text: "Cahaya emas Keris Luk 5 menyelimuti tubuh Satya. Pusaran portal pulang pun terbuka perlahan menuju museum...",
    sfx: "audio/sfx/masuk dimensi.mp3"
  },
  {
    type: "interactive",
    stage: "epilog",
    bg: "museumdalam.webp",
    bgm: "audio/music/menu.mp3"
  }
];
