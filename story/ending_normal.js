window.storyRoutes = window.storyRoutes || {};

window.storyRoutes.ending_normal = [
  {
    type: "multiple-choice",
    bg: "museumdalam.webp",
    speaker: "Ibu Guru",
    text: "Sebelum keliling ruang pameran lagi, coba jawab pertanyaan sains budaya ini ya, Satya!",
    char: "npc.webp",
    expression: "bicara",
    quiz: {
      title: "Kuis Budaya & Fisika Museum",
      question: "Mengapa atap Rumah Gadang dibuat melengkung runcing (gonjong)?",
      options: [
        { id: "hujan", label: "Agar air hujan cepat mengalir ke tepi berkat gravitasi" },
        { id: "angin", label: "Agar air hujan menggenang di tengah atap" },
        { id: "berat", label: "Agar atap lebih mudah menahan beban air" }
      ],
      answerId: "hujan"
    }
  },
  {
    type: "matching",
    bg: "museumdalam.webp",
    matching: {
      title: "Cocokkan Warisan Budaya dengan Rahasia Optik/Fisikanya",
      pairs: [
        { id: "perahu", label: "Gaya Apung (Archimedes)", image: "04_stage3_desa/mg5_egrang/simbol_budaya_perahu.webp" },
        { id: "angklung", label: "Getaran & Frekuensi Bunyi", image: "04_stage3_desa/mg5_egrang/simbol_budaya_angklung.webp" },
        { id: "rumah", label: "Gravitasi & Bidang Miring", image: "04_stage3_desa/mg5_egrang/simbol_budaya_rumah.webp" },
        { id: "egrang", label: "Titik Berat & Keseimbangan", image: "04_stage3_desa/mg5_egrang/simbol_budaya_egrang.webp" }
      ]
    }
  },
  {
    type: "connect",
    bg: "museumdalam.webp",
    speaker: "Satya",
    text: "Ayo hubungkan nama benda budaya di kiri dengan ikon fisikanya di kanan!",
    char: "s.webp",
    expression: "semangat",
    connect: {
      title: "Hubungkan Budaya & Konsep Fisika",
      left: [
        { id: "perahu", label: "Perahu Cadik" },
        { id: "angklung", label: "Angklung" },
        { id: "sumpit", label: "Sumpit Dayak" },
        { id: "egrang", label: "Egrang" }
      ],
      right: [
        { id: "sumpit-icon", label: "Tekanan Udara", image: "07_ui_umum/ikon_fisika_4.webp" },
        { id: "perahu-icon", label: "Gaya Apung", image: "07_ui_umum/ikon fisika_1.webp" },
        { id: "egrang-icon", label: "Keseimbangan", image: "07_ui_umum/ikon_fisika_5.webp" },
        { id: "angklung-icon", label: "Frekuensi Bunyi", image: "07_ui_umum/ikon_fisika_2.webp" }
      ],
      answers: {
        perahu: "perahu-icon",
        angklung: "angklung-icon",
        sumpit: "sumpit-icon",
        egrang: "egrang-icon"
      }
    }
  },
  {
    speaker: "Ibu Guru",
    text: "Bagus sekali, Satya! Kamu sudah belajar banyak di meja aktivitas museum hari ini.",
    bg: "museumdalam.webp",
    char: "npc.webp",
    expression: "bangga",
    typing_speed: 36
  },
  {
    type: "choice",
    bg: "keriskotakmenyala.webp",
    text: "Karyawisata museum selesai! Mau ke mana sekarang?",
    options: [
      { label: "Kembali ke etalase Keris Luk 5 (Mulai Petualangan)", route: "common", indexOffsetFromEnd: -1 },
      { label: "Lanjut ke Kredit", route: "akhir" }
    ]
  }
];
