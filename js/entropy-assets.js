(function () {
  "use strict";

  const CHARACTER_EXPRESSION_MAP = {
    "s.webp": {
      folder: "01_karakter/satya sd",
      prefix: "sb_",
      fallback: "sb_senyum.webp",
      aliases: {
        senang: "bahagia",
        bingung: "pusing",
        heran: "hah",
        terkejut: "kaget",
        lega: "senyum",
        malu: "senyum"
      }
    },
    "sb.webp": {
      folder: "01_karakter/satya petualang",
      prefix: "sb_",
      fallback: "sb_senyum.webp",
      aliases: {
        senang: "bahagia",
        bingung: "pusing",
        heran: "hah",
        terkejut: "kaget",
        lega: "senyum",
        malu: "senyum"
      }
    },
    "n.webp": {
      folder: "01_karakter/nala",
      prefix: "nb_",
      fallback: "nb_senyum.webp",
      aliases: {
        senang: "bahagia",
        bingung: "pusing",
        heran: "hah",
        terkejut: "kaget",
        lega: "senyum",
        malu: "senyum"
      }
    },
    "b.webp": {
      folder: "01_karakter/bhuto",
      prefix: "",
      fallback: "Biasa.webp",
      exact: {
        biasa: "Biasa.webp",
        normal: "Biasa.webp",
        senyum: "Biasa.webp",
        berlutut: "berlutut_.webp",
        haru: "berlutut_.webp",
        lega: "berlutut_.webp",
        marah: "marah.webp"
      }
    },
    "npc.webp": {
      folder: "01_karakter/guru_museum",
      prefix: "",
      fallback: "senyum.webp",
      exact: {
        bangga: "bangga.webp",
        bicara: "bicara.webp",
        kaget: "kaget_.webp",
        khawatir: "khawatir.webp",
        lega: "lega.webp",
        senyum: "senyum.webp",
        semangat: "bangga.webp"
      }
    }
  };

  function resolveCharacterCandidates(fileName, expression) {
    if (!fileName) return [];
    const cfg = CHARACTER_EXPRESSION_MAP[fileName];
    if (!cfg) {
      const lastDot = fileName.lastIndexOf(".");
      const base = lastDot < 0 ? fileName : fileName.slice(0, lastDot);
      const ext = lastDot < 0 ? "" : fileName.slice(lastDot);
      return [`characters/${base}_${expression || "senyum"}${ext}`, `characters/${fileName}`];
    }

    const rawExpr = String(expression || "senyum").trim().toLowerCase();
    const mappedExpr = (cfg.aliases && cfg.aliases[rawExpr]) || rawExpr;

    if (cfg.exact) {
      const exactFile = cfg.exact[mappedExpr] || cfg.fallback;
      return [
        `${cfg.folder}/${exactFile}`,
        `${cfg.folder}/${cfg.fallback}`
      ];
    }

    return [
      `${cfg.folder}/${cfg.prefix}${mappedExpr}.webp`,
      `${cfg.folder}/${cfg.fallback}`
    ];
  }

  const UI = {
    dialogBox: "07_ui_umum/dialog_box.webp",
    nameTag: "07_ui_umum/name_tag.webp",
    mulai: "07_ui_umum/mulai.webp",
    mulaiH: "07_ui_umum/mulai_h.webp",
    lanjut: "07_ui_umum/lanjut_.webp",
    lanjutH: "07_ui_umum/lanjut_h.webp",
    ulangi: "07_ui_umum/ulangi.webp",
    ulangiH: "07_ui_umum/ulangi_h.webp",
    lewati: "07_ui_umum/lewati_.webp",
    pause: "07_ui_umum/pause_.webp",
    pengaturan: "07_ui_umum/pengaturan_.webp",
    suara: "07_ui_umum/suara.webp",
    popupBerhasil: "07_ui_umum/popup_berhasil.webp",
    popupGagal: "07_ui_umum/popup_gagal.webp",
    optA: "07_ui_umum/tombol_pilihan_a.webp",
    optB: "07_ui_umum/tombol_pilihan_b.webp",
    optC: "07_ui_umum/tombol_pilihan_c.webp"
  };

  const BADGES = {
    perahu: {
      id: "perahu",
      name: "Lencana Perahu",
      locked: "07_ui_umum/lencana_perahu_belum selesai.webp",
      unlocked: "07_ui_umum/lencana_perahu_selesai.webp",
      icon: "07_ui_umum/ikon fisika_1.webp",
      card: "06_stage5_epilog_museum/kartu_fisika_perahu.webp",
      symbol: "04_stage3_desa/mg5_egrang/simbol_budaya_perahu.webp",
      physicsTitle: "Gaya Apung (Hukum Archimedes)",
      summary: "Perahu Cadik yang lebar memindahkan lebih banyak air sehingga gaya dorong ke atas kuat dan stabil.",
      cultureOrigin: "Sulawesi & Kepulauan Nusantara",
      cultureTitle: "Perahu Cadik — Warisan Bahari Nusantara",
      cultureSummary: "Perahu bercadik merupakan warisan maritim dari wilayah pesisir Sulawesi Selatan (Bugis-Mandar), Maluku, hingga Jawa. Seni ukir pada haluannya melambangkan doa keselamatan melaut dan ketangguhan pelaut Nusantara menaklukkan samudra."
    },
    angklung: {
      id: "angklung",
      name: "Lencana Angklung",
      locked: "07_ui_umum/lencana_angklung_belum selesai.webp",
      unlocked: "07_ui_umum/lencana_angklung_selesai.webp",
      icon: "07_ui_umum/ikon_fisika_2.webp",
      card: "06_stage5_epilog_museum/kartu_fisika_angklung.webp",
      symbol: "04_stage3_desa/mg5_egrang/simbol_budaya_angklung.webp",
      physicsTitle: "Getaran & Frekuensi Bunyi",
      summary: "Tabung bambu kecil memiliki ruang udara lebih sempit, bergetar lebih cepat, dan menghasilkan nada tinggi.",
      cultureOrigin: "Jawa Barat (Tanah Sunda)",
      cultureTitle: "Angklung — Seni Musik Bambu Sunda",
      cultureSummary: "Angklung berasal dari masyarakat Sunda, Jawa Barat (diakui UNESCO sebagai Warisan Budaya Takbenda). Terbuat dari ruas-ruas bambu pilihan dengan anyaman rotan rapi, angklung dimainkan bersama-sama sebagai simbol gotong royong dan harmoni seni."
    },
    rumah: {
      id: "rumah",
      name: "Lencana Rumah Gadang",
      locked: "07_ui_umum/lencana_rumah_belum selesai.webp",
      unlocked: "07_ui_umum/lencana_rumah_selesai.webp",
      icon: "07_ui_umum/ikon_fisika_3.webp",
      card: "06_stage5_epilog_museum/kartu_fisika_rumah.webp",
      symbol: "04_stage3_desa/mg5_egrang/simbol_budaya_rumah.webp",
      physicsTitle: "Gravitasi & Bidang Miring",
      summary: "Atap gonjong yang melengkung runcing mengalirkan air hujan ke kedua tepi sehingga rumah tetap kering.",
      cultureOrigin: "Sumatera Barat (Minangkabau)",
      cultureTitle: "Rumah Gadang — Arsitektur Minangkabau",
      cultureSummary: "Rumah Gadang adalah rumah adat masyarakat Minangkabau di Sumatera Barat. Ujung atapnya yang runcing menyerupai tanduk kerbau berpadu dengan seni ukir flora pada dinding kayu yang melambangkan kearifan lokal dan falsafah alam takambang jadi guru."
    },
    sumpit: {
      id: "sumpit",
      name: "Lencana Sumpit",
      locked: "07_ui_umum/lencana_sumpit_belum selesai.webp",
      unlocked: "07_ui_umum/lencana_sumpit_selesai.webp",
      icon: "07_ui_umum/ikon_fisika_4.webp",
      card: "06_stage5_epilog_museum/kartu_fisika_sumpit.webp",
      symbol: "04_stage3_desa/mg5_egrang/simbol_budaya_sumpit.webp",
      physicsTitle: "Tekanan Udara & Gerak Lurus",
      summary: "Tiupan kuat di dalam tabung sempit menghasilkan tekanan udara besar yang melesatkan damek lurus ke tombol.",
      cultureOrigin: "Kalimantan (Suku Dayak)",
      cultureTitle: "Sumpit (Sipet) — Tradisi Rimba Dayak",
      cultureSummary: "Sumpit atau Sipet berasal dari budaya Suku Dayak di pedalaman Kalimantan. Terbuat dari kayu ulin yang kuat dengan ukiran motif khas Kalimantan pada gagangnya, senjata tiup ini melambangkan ketelitian, kesabaran, serta hormat pada alam hutan."
    },
    egrang: {
      id: "egrang",
      name: "Lencana Egrang",
      locked: "07_ui_umum/lencana_egrang_belum selesai.webp",
      unlocked: "07_ui_umum/lencana_egrang_selesai.webp",
      icon: "07_ui_umum/ikon_fisika_5.webp",
      card: "06_stage5_epilog_museum/kartu_fisika_egrang.webp",
      symbol: "04_stage3_desa/mg5_egrang/simbol_budaya_egrang.webp",
      physicsTitle: "Titik Berat & Titik Tumpu",
      summary: "Badan tegak dan langkah pendek menjaga titik berat tubuh tetap di atas pijakan egrang.",
      cultureOrigin: "Jawa, Lampung & Berbagai Daerah",
      cultureTitle: "Egrang — Permainan Tradisional Rakyat",
      cultureSummary: "Egrang adalah permainan tradisional dari bambu yang populer di Jawa (Jangkungan), Sumatera, hingga Sulawesi. Seni merangkai bambu beruas lurus dengan tali ikat tradisional melatih keberanian, fokus, serta keseimbangan sejak masa kanak-kanak."
    }
  };

  const CHAPTER_PRELOADS = {
    etalase: [
      "backgrounds/keriskotakmenyala.webp",
      "backgrounds/masukdimensi.webp",
      "06_stage5_epilog_museum/keris cahaya biru.webp"
    ],
    hutan: [
      "03_stage2_tanjung_harapan/satya_terjatuh.webp",
      "03_stage2_tanjung_harapan/nala_mengecek_angklung.webp",
      "03_stage2_tanjung_harapan/efek_tanah_bergetar_1.webp",
      "03_stage2_tanjung_harapan/efek_tanah_bergetar_2.webp",
      "03_stage2_tanjung_harapan/efek_tanah_bergetar_3.webp",
      "03_stage2_tanjung_harapan/efek_tanah_bergetar_4.webp",
      "03_stage2_tanjung_harapan/bg_hutan_bhuto_muncul.webp",
      "03_stage2_tanjung_harapan/bg_hutan_tepi_desa.webp",
      "03_stage2_tanjung_harapan/pilihan_aksi/pop up fight_.webp",
      "03_stage2_tanjung_harapan/pilihan_aksi/pop up run.webp",
      "03_stage2_tanjung_harapan/pilihan_aksi/kabur.webp",
      "03_stage2_tanjung_harapan/pilihan_aksi/lawan_kalah.webp",
      "backgrounds/hutan gelap.webp",
      "backgrounds/luarhutan.webp",
      "backgrounds/bghutanlebat.webp",
      "backgrounds/hutangraf.webp"
    ],
    perahu: [
      "03_stage2_tanjung_harapan/mg1_perahu/bg_sungai_dermaga.webp",
      "03_stage2_tanjung_harapan/mg1_perahu/jukung.webp",
      "03_stage2_tanjung_harapan/mg1_perahu/perahu_cadik.webp",
      "03_stage2_tanjung_harapan/mg1_perahu/rakit_bambu.webp",
      "03_stage2_tanjung_harapan/mg1_perahu/peti_peralatan.webp",
      "03_stage2_tanjung_harapan/mg1_perahu/efek_air.webp"
    ],
    desa: [
      "backgrounds/villagebroken.webp",
      "backgrounds/village.webp",
      "backgrounds/rumahnala.webp",
      "04_stage3_desa/mg2_angklung/bg_balai_kabut.webp",
      "04_stage3_desa/mg2_angklung/bg_balai_cerah.webp",
      "04_stage3_desa/mg2_angklung/kabut_gelap.webp",
      "04_stage3_desa/mg2_angklung/angklung_besar.webp",
      "04_stage3_desa/mg2_angklung/angklung_kecil.webp",
      "04_stage3_desa/mg2_angklung/angklung_retak.webp",
      "04_stage3_desa/mg2_angklung/efek_bunyi.webp",
      "04_stage3_desa/mg3_rumah_gadang/bg_badai.webp",
      "04_stage3_desa/mg3_rumah_gadang/badan_rumah.webp",
      "04_stage3_desa/mg3_rumah_gadang/atap_datar.webp",
      "04_stage3_desa/mg3_rumah_gadang/atap_gonjong.webp",
      "04_stage3_desa/mg3_rumah_gadang/atap_cekung.webp"
    ],
    desa2: [
      "04_stage3_desa/mg4_sumpit/bg_jurang_jembatan_naik.webp",
      "04_stage3_desa/mg4_sumpit/bg_jurang_jembatan_turun.webp",
      "04_stage3_desa/mg4_sumpit/sumpit.webp",
      "04_stage3_desa/mg4_sumpit/damek.webp",
      "04_stage3_desa/mg4_sumpit/tombol_off.webp",
      "04_stage3_desa/mg4_sumpit/tombol_on.webp",
      "04_stage3_desa/mg4_sumpit/ui_bidik.webp",
      "04_stage3_desa/mg5_egrang/3_20261206_181258_0002.webp",
      "04_stage3_desa/mg5_egrang/bg_rawa_altar.webp",
      "04_stage3_desa/mg5_egrang/egrang.webp",
      "04_stage3_desa/mg5_egrang/efek_lumpur.webp",
      "04_stage3_desa/mg5_egrang/simbol_budaya_perahu.webp",
      "04_stage3_desa/mg5_egrang/simbol_budaya_angklung.webp",
      "04_stage3_desa/mg5_egrang/simbol_budaya_rumah.webp",
      "04_stage3_desa/mg5_egrang/simbol_budaya_sumpit.webp",
      "04_stage3_desa/mg5_egrang/simbol_budaya_egrang.webp"
    ],
    candi: [
      "backgrounds/bgcandi.webp",
      "05_stage4_klimaks_candi/bg_candi_gelap.webp",
      "05_stage4_klimaks_candi/bg_candi_hangat.webp",
      "05_stage4_klimaks_candi/efek aura gelap Buto_1.webp",
      "05_stage4_klimaks_candi/efek aura gelap bhuto_2.webp",
      "05_stage4_klimaks_candi/keris_redup_5_lekukan.webp",
      "05_stage4_klimaks_candi/keris_menyala_5_lekukan_.webp",
      "05_stage4_klimaks_candi/satya mengulurkan tangan.webp",
      "05_stage4_klimaks_candi/bhuto kaget & terharu_.webp",
      "05_stage4_klimaks_candi/energi_angklung.webp",
      "05_stage4_klimaks_candi/energi_rumah.webp",
      "05_stage4_klimaks_candi/energi_sumpit.webp",
      "05_stage4_klimaks_candi/energi_egrang.webp",
      "05_stage4_klimaks_candi/energi_ketulusan.webp",
      "05_stage4_klimaks_candi/efek_lima_cahaya_luk.webp",
      "05_stage4_klimaks_candi/Satya & bhuto_.webp",
      "05_stage4_klimaks_candi/momen bertiga.webp"
    ],
    epilog: [
      "06_stage5_epilog_museum/portal awal.webp",
      "06_stage5_epilog_museum/portal terbuka_.webp",
      "06_stage5_epilog_museum/portal menghilang_.webp",
      "06_stage5_epilog_museum/museum tanpa keris.webp",
      "06_stage5_epilog_museum/museum dengan keris_.webp",
      "06_stage5_epilog_museum/museum pameran_.webp",
      "06_stage5_epilog_museum/keris tidak menyala.webp",
      "06_stage5_epilog_museum/keris redup.webp",
      "06_stage5_epilog_museum/keris cahaya biru.webp",
      "06_stage5_epilog_museum/keris menyala 5 titik.webp",
      "06_stage5_epilog_museum/keris cahaya emas.webp",
      "06_stage5_epilog_museum/kartu_fisika_perahu.webp",
      "06_stage5_epilog_museum/kartu_fisika_angklung.webp",
      "06_stage5_epilog_museum/kartu_fisika_rumah.webp",
      "06_stage5_epilog_museum/kartu_fisika_sumpit.webp",
      "06_stage5_epilog_museum/kartu_fisika_egrang.webp",
      "backgrounds/contoh.webp"
    ]
  };

  const preloadedSet = new Set();
  function preloadChapter(name) {
    const list = CHAPTER_PRELOADS[name];
    if (!Array.isArray(list)) return;
    list.forEach((src) => {
      if (preloadedSet.has(src)) return;
      preloadedSet.add(src);
      const img = new Image();
      img.src = src;
    });
  }

  // Web Audio API synthesizer for interactive mini-game feedback
  let audioCtx = null;
  function getAudioCtx() {
    if (audioCtx) return audioCtx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
    return audioCtx;
  }

  function playTone(freq, duration, type, gainVal, slideTo) {
    if (window.EntropyGame && window.EntropyGame.isMuted()) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const fire = () => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(gainVal || 0.16, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    };
    if (ctx.state === "suspended") {
      ctx.resume().then(fire).catch(() => {});
    } else {
      fire();
    }
  }

  function playBambooStrike(baseFreq, dur, vol, hollow) {
    playTone(baseFreq, dur, "triangle", vol, baseFreq * 0.985);
    playTone(baseFreq * 2, dur * 0.85, "sine", vol * 0.55, baseFreq * 1.97);
    if (hollow) {
      playTone(baseFreq * 3.02, dur * 0.45, "sine", vol * 0.22, baseFreq * 2.95);
    }
  }

  const SFX = {
    splash() {
      playTone(220, 0.28, "triangle", 0.16, 95);
    },
    angklungLow() {
      // Resonansi bambu besar lambat: nada rendah dalam bergema ~1 detik
      [0, 175, 360, 560, 770].forEach((ms, idx) => {
        setTimeout(() => playBambooStrike(174.61, 0.34, idx % 2 === 0 ? 0.28 : 0.21, true), ms);
      });
    },
    angklungHigh() {
      // Getaran cepat bambu kecil utuh: nada tinggi nyaring berkilau ~1 detik
      [0, 95, 190, 285, 380, 480, 580, 690, 810].forEach((ms, idx) => {
        const pitch = idx % 2 === 0 ? 698.46 : 783.99;
        setTimeout(() => playBambooStrike(pitch, 0.26, 0.24, true), ms);
      });
    },
    angklungCrack() {
      // Bambu retak bocor: ketukan tumpul sumbang tanpa gema
      [0, 140, 290, 450].forEach((ms) => {
        setTimeout(() => {
          playTone(138, 0.075, "sawtooth", 0.16, 92);
          playTone(98, 0.065, "square", 0.12, 74);
        }, ms);
      });
    },
    rainDrop() {
      playTone(540, 0.08, "sine", 0.06, 320);
    },
    airWhoosh() {
      playTone(320, 0.25, "triangle", 0.12, 740);
    },
    switchClick() {
      playTone(520, 0.1, "square", 0.1, 780);
    },
    mudSplash() {
      playTone(150, 0.24, "sawtooth", 0.11, 70);
    },
    stepWood() {
      playTone(290, 0.08, "triangle", 0.1, 220);
    },
    whooshDart() {
      playTone(460, 0.16, "triangle", 0.13, 980);
    },
    hitTarget() {
      playTone(620, 0.09, "square", 0.12, 880);
      setTimeout(() => playTone(880, 0.14, "sine", 0.14, 920), 70);
    },
    waterSail() {
      playTone(260, 0.25, "sine", 0.1, 340);
      setTimeout(() => playTone(330, 0.28, "sine", 0.1, 390), 180);
    },
    voiceBlip(speaker) {
      if (window.EntropyGame && window.EntropyGame.isMuted()) return;
      const name = String(speaker || "").toLowerCase();
      if (name.includes("bhuto")) {
        playTone(105 + Math.random() * 24, 0.065, "sawtooth", 0.055, 88);
      } else if (name.includes("nala")) {
        playTone(470 + Math.random() * 65, 0.055, "sine", 0.065, 510);
      } else if (name.includes("guru")) {
        playTone(340 + Math.random() * 45, 0.055, "sine", 0.06, 360);
      } else if (name.includes("warga")) {
        playTone(260 + Math.random() * 40, 0.055, "triangle", 0.06, 280);
      } else {
        playTone(390 + Math.random() * 60, 0.052, "triangle", 0.065, 420);
      }
    },
    success() {
      playTone(523.25, 0.16, "sine", 0.13);
      setTimeout(() => playTone(659.25, 0.16, "sine", 0.13), 120);
      setTimeout(() => playTone(783.99, 0.28, "sine", 0.15), 240);
    },
    fail() {
      playTone(240, 0.18, "triangle", 0.12, 180);
      setTimeout(() => playTone(185, 0.25, "triangle", 0.12, 140), 160);
    }
  };

  window.EntropyAssets = {
    UI,
    BADGES,
    resolveCharacterCandidates,
    preloadChapter,
    SFX
  };
})();
