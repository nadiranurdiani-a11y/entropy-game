window.storyRoutes = window.storyRoutes || {};

window.storyRoutes.common = [
  {
    type: "narration",
    bgm: "audio/music/menu.mp3",
    bg: "bgschool.webp",
    text: "Satya pun tiba di sekolahnya dengan perasaan senang dan lega karena berhasil sampai tepat waktu."
  },
  {
    speaker: "Satya",
    text: "Huhhh, akhirnya sampai juga!",
    bg: "bgschool.webp",
    char: "s.webp",
    expression: "lega",
    typing_speed: 38
  },
  {
    speaker: "Satya",
    text: "Rekorku minggu ini tidak terlambat sebanyak dua kali!",
    bg: "bgschool.webp",
    char: "s.webp",
    expression: "bahagia",
    typing_speed: 38
  },
  {
    speaker: "Satya",
    text: "Hari ini ada agenda karyawisata ke museum sejarah.",
    bg: "bgschool.webp",
    char: "s.webp",
    expression: "senyum",
    typing_speed: 38
  },
  {
    speaker: "Satya",
    text: "Kapan bus itu tiba, ya?",
    bg: "bgschool.webp",
    char: "s.webp",
    expression: "nanya",
    typing_speed: 34
  },
  {
    type: "narration",
    bg: "bus_datang.webp",
    text: "Bus yang akan mengantar anak-anak sekolah pergi karyawisata pun tiba.",
    sfx: "audio/sfx/bus_tiba.mp3"
  },
  {
    speaker: "Satya",
    text: "YEAY, BUSNYA SUDAH TIBA!! WAKTUNYA BERANGKAT!!",
    bg: "bus_datang.webp",
    char: "s.webp",
    expression: "semangat",
    typing_speed: 48
  },
  {
    type: "narration",
    bg: "busdijalan.webp",
    sfx: "audio/sfx/jalan raya.mp3",
    text: "Bus pun berangkat membawa rombongan anak-anak sekolah menuju museum sejarah."
  },
  {
    type: "narration",
    bg: "museumluar.webp",
    text: "Setelah menempuh perjalanan yang cukup panjang, bus pun tiba di museum sejarah bersama rombongan dari sekolah Satya.",
    sfx: "audio/sfx/bus_tiba.mp3"
  },
  {
    speaker: "Satya",
    text: "Wah, besar sekali museum ini! Aku penasaran dengan koleksi di dalamnya.",
    bg: "museumluar.webp",
    char: "s.webp",
    expression: "wow",
    typing_speed: 44
  },
  {
    type: "narration",
    bg: "museumdalam.webp",
    text: "Setelah semua siswa turun dari bus, mereka antusias memasuki ruang pameran budaya Nusantara. Satya ikut masuk dan asyik mengamati berbagai benda bersejarah."
  },
  {
    speaker: "Satya",
    text: "Ternyata di dalamnya luas sekali, banyak benda unik dari masa lampau!",
    bg: "museumdalam.webp",
    char: "s.webp",
    expression: "senyum",
    typing_speed: 42
  },
  {
    speaker: "Satya",
    text: "Ada gamelan, wayang, perahu tradisional, dan...",
    bg: "museumdalam.webp",
    char: "s.webp",
    expression: "bicara",
    typing_speed: 42
  },
  {
    speaker: "Satya",
    text: "HAH?! APA ITU?!",
    bg: "museumdalam.webp",
    char: "s.webp",
    expression: "kaget",
    typing_speed: 48
  },
  {
    type: "narration",
    bg: "ruangkeris.webp",
    text: "Di sudut ruangan yang tenang, sebuah etalase kaca memancarkan cahaya biru misterius. Di dalamnya tersimpan sebilah Keris Luk 5 yang bergetar pelan."
  },
  {
    speaker: "Satya",
    text: "Kenapa kerisnya bisa menyala dan bergetar sendiri seperti itu?!",
    bg: "ruangkeris.webp",
    char: "s.webp",
    expression: "hah",
    typing_speed: 42
  },
  {
    type: "narration",
    bg: "keriskotakmenyala.webp",
    text: "Cahaya biru keris itu menarik perhatian Satya hingga ia melangkah semakin dekat ke etalase."
  },
  {
    speaker: "Satya",
    text: "Wah, cahaya apa itu? Cantik sekali... Tapi ke mana Bu Guru dan teman-temanku?",
    bg: "keriskotakmenyala.webp",
    char: "s.webp",
    expression: "kaget",
    typing_speed: 40
  },
  {
    type: "interactive",
    stage: "etalase",
    bg: "keriskotakmenyala.webp"
  }
];
