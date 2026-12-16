(function () {
  "use strict";

  const A = () => window.EntropyAssets;
  const G = () => window.EntropyGame;

  let activeCleanup = null;
  let activeTimers = [];
  let activeRafs = [];
  let paused = false;

  function addTimer(fn, ms) {
    const id = window.setTimeout(() => {
      activeTimers = activeTimers.filter((t) => t !== id);
      if (!paused) fn();
    }, ms);
    activeTimers.push(id);
    return id;
  }

  function addRaf(fn) {
    const id = window.requestAnimationFrame(fn);
    activeRafs.push(id);
    return id;
  }

  function clearStageWork() {
    activeTimers.forEach((id) => clearTimeout(id));
    activeTimers = [];
    activeRafs.forEach((id) => cancelAnimationFrame(id));
    activeRafs = [];
    if (typeof activeCleanup === "function") {
      try {
        activeCleanup();
      } catch (e) {
        console.error(e);
      }
      activeCleanup = null;
    }
  }

  function setPaused(val) {
    paused = Boolean(val);
  }

  function createSpriteButton(normalSrc, hoverSrc, labelText, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sprite-action-btn touch-target";
    const img = document.createElement("img");
    img.src = normalSrc;
    img.alt = "";
    const span = document.createElement("span");
    span.textContent = labelText;
    btn.append(img, span);

    const swapHover = () => {
      if (hoverSrc && !btn.disabled) img.src = hoverSrc;
    };
    const swapNormal = () => {
      img.src = normalSrc;
    };
    btn.addEventListener("mouseenter", swapHover);
    btn.addEventListener("focus", swapHover);
    btn.addEventListener("mouseleave", swapNormal);
    btn.addEventListener("blur", swapNormal);
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!btn.disabled) onClick();
    });
    return btn;
  }

  function createPillButton(labelText, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hud-pill-btn touch-target";
    btn.textContent = labelText;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!btn.disabled) onClick();
    });
    return btn;
  }

  function makeLayout(container, instructionText, iconSrc) {
    container.replaceChildren();
    container.classList.add("is-active");
    container.classList.remove("hidden");

    const topBar = document.createElement("div");
    topBar.className = "stage-top-bar";
    let instrPill = null;
    let instrSpan = null;
    if (instructionText) {
      instrPill = document.createElement("div");
      instrPill.className = "stage-instruction-pill";
      if (iconSrc) {
        const ic = document.createElement("img");
        ic.src = iconSrc;
        ic.alt = "";
        instrPill.appendChild(ic);
      }
      instrSpan = document.createElement("span");
      instrSpan.textContent = instructionText;
      instrPill.appendChild(instrSpan);
      topBar.appendChild(instrPill);
    }

    const canvas = document.createElement("div");
    canvas.className = "stage-canvas";

    const bottomBar = document.createElement("div");
    bottomBar.className = "stage-bottom-bar";

    container.append(topBar, canvas, bottomBar);
    const setInstruction = (txt) => {
      if (!instrSpan || instrSpan.textContent === txt) return;
      instrSpan.textContent = txt;
      if (instrPill) {
        instrPill.classList.remove("is-updating");
        void instrPill.offsetWidth;
        instrPill.classList.add("is-updating");
      }
    };
    return { topBar, canvas, bottomBar, setInstruction };
  }

  function getSpeakerTheme(speaker) {
    const name = String(speaker || "").toLowerCase();
    if (name.includes("nala")) {
      return {
        accent: "#5ae89c",
        badge: "linear-gradient(135deg, #145a38, #0c3822)",
        panel: "linear-gradient(180deg, rgba(10, 30, 26, 0.93), rgba(7, 18, 17, 0.97))",
        nameColor: "#9bffc7"
      };
    }
    if (name.includes("bhuto")) {
      return {
        accent: "#ff725c",
        badge: "linear-gradient(135deg, #6e1c14, #400e0a)",
        panel: "linear-gradient(180deg, rgba(36, 13, 16, 0.94), rgba(20, 8, 10, 0.97))",
        nameColor: "#ffb5a8"
      };
    }
    if (name.includes("satya")) {
      return {
        accent: "#6be2ff",
        badge: "linear-gradient(135deg, #13507a, #0c314e)",
        panel: "linear-gradient(180deg, rgba(11, 26, 50, 0.93), rgba(7, 16, 34, 0.97))",
        nameColor: "#9ef2ff"
      };
    }
    return {
      accent: "#ffd479",
      badge: "linear-gradient(135deg, #664916, #3b290a)",
      panel: "linear-gradient(180deg, rgba(24, 20, 14, 0.93), rgba(14, 12, 9, 0.97))",
      nameColor: "#ffe5a0"
    };
  }

  function applyDialogTheme(wrap, speaker) {
    const th = getSpeakerTheme(speaker);
    wrap.style.setProperty("--dlg-accent", th.accent);
    wrap.style.setProperty("--dlg-badge", th.badge);
    wrap.style.setProperty("--dlg-panel", th.panel);
    wrap.style.setProperty("--dlg-name-color", th.nameColor);
  }

  function createDialogBox(speaker, text, buttonLabel, onNext) {
    const wrap = document.createElement("div");
    wrap.className = "ui-dialog-wrap";
    applyDialogTheme(wrap, speaker);

    const tag = document.createElement("div");
    tag.className = "ui-name-tag";
    tag.textContent = speaker;

    const p = document.createElement("p");
    p.className = "ui-dialog-text is-animating";
    p.textContent = text;

    const actions = document.createElement("div");
    actions.className = "ui-dialog-actions";
    if (buttonLabel && onNext) {
      actions.appendChild(
        createSpriteButton(A().UI.lanjut, A().UI.lanjutH, buttonLabel, onNext)
      );
    }

    const setText = (nextSpeaker, nextText) => {
      const spk = nextSpeaker !== undefined && nextSpeaker !== null ? nextSpeaker : tag.textContent;
      tag.textContent = spk;
      applyDialogTheme(wrap, spk);
      p.textContent = nextText;
      p.classList.remove("is-animating");
      void p.offsetWidth;
      p.classList.add("is-animating");
      if (A() && A().SFX && typeof A().SFX.voiceBlip === "function") {
        A().SFX.voiceBlip(spk);
      }
      if (G().speakLine) G().speakLine(spk, nextText);
    };

    wrap.append(tag, p, actions);
    return { wrap, tag, p, actions, setText };
  }

  function createAbcPanel(title, items, triedIds, onPick) {
    const panel = document.createElement("div");
    panel.className = "abc-choice-panel";
    const h = document.createElement("h3");
    h.className = "abc-choice-title";
    h.textContent = title;
    panel.appendChild(h);

    const list = document.createElement("div");
    list.className = "abc-choice-list";
    const letterImgs = [A().UI.optA, A().UI.optB, A().UI.optC];

    items.forEach((item, idx) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "abc-choice-row touch-target";
      if (triedIds && triedIds.has(item.id)) row.classList.add("is-tried");

      const letter = document.createElement("img");
      letter.className = "abc-choice-letter";
      letter.src = letterImgs[idx] || A().UI.optA;
      letter.alt = `Pilihan ${String.fromCharCode(65 + idx)}`;

      const thumb = document.createElement("img");
      thumb.className = "abc-choice-thumb";
      thumb.src = item.thumb;
      thumb.alt = "";

      const txt = document.createElement("div");
      txt.className = "abc-choice-text";
      const strong = document.createElement("strong");
      strong.textContent = item.label + (triedIds && triedIds.has(item.id) ? " (Sudah dicoba)" : "");
      const small = document.createElement("small");
      small.textContent = item.desc;
      txt.append(strong, small);

      row.append(letter, thumb, txt);
      row.addEventListener("click", (e) => {
        e.stopPropagation();
        onPick(item);
      });
      list.appendChild(row);
    });

    panel.appendChild(list);
    return panel;
  }

  // =========================================================================
  // 1. ETALASE MUSEUM (Babak 1)
  // =========================================================================
  function runEtalaseStage(container, onComplete) {
    A().preloadChapter("etalase");
    A().preloadChapter("hutan");
    const { canvas, bottomBar } = makeLayout(
      container,
      "Sentuh pantulan cahaya biru pada etalase kaca!"
    );

    G().setBackground("backgrounds/keriskotakmenyala.webp");
    const bgEl = document.getElementById("background");

    const hotspot = document.createElement("button");
    hotspot.type = "button";
    hotspot.className = "etalase-hotspot touch-target";
    hotspot.setAttribute("aria-label", "Sentuh pantulan biru Keris Luk 5");
    hotspot.textContent = "Sentuh";

    const dlg = createDialogBox(
      "Satya",
      "Rombongan Bu Guru sudah menjauh... Ada pantulan cahaya biru di etalase kaca itu!",
      null,
      null
    );
    bottomBar.appendChild(dlg.wrap);

    hotspot.addEventListener("click", (e) => {
      e.stopPropagation();
      hotspot.remove();
      if (!G().isReducedMotion()) {
        bgEl.classList.add("etalase-zoomed");
      }
      G().duckMusic(true);

      const labelCard = document.createElement("div");
      labelCard.className = "etalase-label-card";
      labelCard.innerHTML =
        `<img src="06_stage5_epilog_museum/keris cahaya biru.webp" alt="Keris Luk 5" style="width:140px;height:auto;border-radius:10px;display:block;margin:0 auto 0.5rem;">` +
        `<strong style="color:#6be2ff;font-family:Montserrat,sans-serif;font-size:0.98rem;">Keris Luk 5 · Pusaka Nusantara</strong>` +
        `<p style="margin:0.35rem 0 0;font-size:0.86rem;line-height:1.45;color:#e5f1ff;">Keris dengan lima lekukan ini melambangkan kebijaksanaan dan keseimbangan budaya Nusantara.</p>`;
      canvas.appendChild(labelCard);

      dlg.wrap.classList.remove("is-slid-out");
      dlg.setText("Satya", "Kaca etalasenya sedikit terbuka. Apa yang akan Satya lakukan?");
      dlg.actions.replaceChildren();

      const btnTake = createSpriteButton(A().UI.mulai, A().UI.mulaiH, "Ambil", () => {
        bgEl.classList.remove("etalase-zoomed");
        G().duckMusic(false);
        onComplete("adventure");
      });
      const btnIgnore = createPillButton("Jangan hiraukan", () => {
        bgEl.classList.remove("etalase-zoomed");
        G().duckMusic(false);
        onComplete("normal");
      });
      dlg.actions.append(btnTake, btnIgnore);
    });

    canvas.appendChild(hotspot);

    activeCleanup = () => {
      bgEl.classList.remove("etalase-zoomed");
      G().duckMusic(false);
    };
  }

  // =========================================================================
  // 2. HUTAN & BHUTO (Babak 2A)
  // =========================================================================
  function runHutanBhutoStage(container, onComplete) {
    A().preloadChapter("hutan");
    A().preloadChapter("perahu");
    const { canvas, bottomBar, setInstruction } = makeLayout(
      container,
      "Satya terdampar di tepi hutan. Dekati Nala untuk mencari tahu tempat ini."
    );

    G().setBackground("03_stage2_tanjung_harapan/bg_hutan_tepi_desa.webp");

    const fallImg = document.createElement("img");
    fallImg.className = "forest-actor-img";
    fallImg.src = "03_stage2_tanjung_harapan/satya_terjatuh.webp";
    fallImg.alt = "Satya terjatuh di tepi hutan";
    canvas.appendChild(fallImg);

    const dlg = createDialogBox(
      "Satya",
      "Aduh! Aku jatuh di atas rerumputan hutan... Ini bukan museum lagi! Lho, ada kakak perempuan sedang memeriksa angklung yang retak?",
      "Dekati Nala",
      () => {
        fallImg.remove();
        showNalaTap();
      }
    );
    bottomBar.appendChild(dlg.wrap);

    function showNalaTap() {
      setInstruction("Ketuk angklung retak di tangan Nala untuk memulai percakapan.");
      const nalaBtn = document.createElement("button");
      nalaBtn.type = "button";
      nalaBtn.className = "nala-angklung-hotspot touch-target";
      nalaBtn.setAttribute("aria-label", "Ketuk angklung retak di tangan Nala");
      const nImg = document.createElement("img");
      nImg.src = "03_stage2_tanjung_harapan/nala_mengecek_angklung.webp";
      nImg.alt = "Nala memeriksa angklung retak";
      const hint = document.createElement("div");
      hint.textContent = "Ketuk Angklung Retak";
      hint.style.marginTop = "0.35rem";
      nalaBtn.append(nImg, hint);
      canvas.appendChild(nalaBtn);

      dlg.setText("Satya", "Ketuk gambar Nala dan angklung retaknya untuk menyapa.");
      dlg.actions.replaceChildren();

      nalaBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        nalaBtn.remove();
        playNalaDialogue();
      });
    }

    function playNalaDialogue() {
      setInstruction("Simak percakapan Satya dan Nala.");
      G().setBackground("backgrounds/hutan1.webp");
      const actorImg = document.createElement("img");
      actorImg.className = "forest-actor-img is-breathing is-portrait";
      container.appendChild(actorImg);

      const lines = [
        {
          speaker: "Satya",
          img: "01_karakter/satya petualang/sb_pusing.webp",
          text: "Hei, permisi! Namaku Satya. Boleh aku bertanya, kita ada di mana sekarang?"
        },
        {
          speaker: "Nala",
          img: "01_karakter/nala/nb_senyum.webp",
          text: "Perkenalkan, aku Nala. Kamu berada di perbatasan hutan menuju Desa Tanjung Harapan. Lho... mengapa kamu memegang Keris Luk 5 pusaka desa kami?"
        },
        {
          speaker: "Satya",
          img: "01_karakter/satya petualang/sb_kaget.webp",
          text: "Aku tadi di museum bersama Bu Guru dan teman-teman! Saat mendekati keris ini, tiba-tiba muncul portal cahaya yang membawaku ke sini."
        },
        {
          speaker: "Nala",
          img: "01_karakter/nala/nb_takut.webp",
          text: "Pantas saja... Tapi hati-hati, Satya! Tanah mulai bergetar hebat!"
        }
      ];

      let lineIdx = 0;
      function showLine() {
        const cur = lines[lineIdx];
        actorImg.src = cur.img;
        actorImg.alt = cur.speaker;
        dlg.setText(cur.speaker, cur.text);
        dlg.actions.replaceChildren(
          createSpriteButton(A().UI.lanjut, A().UI.lanjutH, "Lanjut", () => {
            lineIdx += 1;
            if (lineIdx < lines.length) {
              showLine();
            } else {
              actorImg.remove();
              playEarthquakeFrames();
            }
          })
        );
      }
      showLine();
    }

    function playEarthquakeFrames() {
      setInstruction("Tanah bergetar hebat!");
      dlg.wrap.classList.add("is-slid-out");
      G().playSfx("audio/sfx/before rawr.mp3");
      const frames = [
        "03_stage2_tanjung_harapan/efek_tanah_bergetar_1.webp",
        "03_stage2_tanjung_harapan/efek_tanah_bergetar_2.webp",
        "03_stage2_tanjung_harapan/efek_tanah_bergetar_3.webp",
        "03_stage2_tanjung_harapan/efek_tanah_bergetar_4.webp"
      ];

      let idx = 0;
      const stepMs = G().isReducedMotion() ? 450 : 750;
      function nextFrame() {
        if (idx >= frames.length) {
          container.classList.remove("is-shaking");
          showBhutoChoice();
          return;
        }
        if (!G().isReducedMotion()) {
          container.classList.remove("is-shaking");
          void container.offsetWidth;
          container.classList.add("is-shaking");
        }
        G().setBackground(frames[idx++]);
        addTimer(nextFrame, stepMs);
      }
      nextFrame();
    }

    function showBhutoChoice() {
      setInstruction("Bhuto muncul! Pilih tindakanmu: Lawan atau Kabur!");
      G().setBackground("03_stage2_tanjung_harapan/bg_hutan_bhuto_muncul.webp");
      G().playSfx("audio/sfx/teriakan bhuta.mp3");

      dlg.wrap.classList.remove("is-slid-out");
      dlg.setText("Bhuto", "RAAAWRRR!! Siapa yang berani membawa Keris Luk 5?!");
      if (!G().isReducedMotion()) {
        container.classList.remove("is-shaking");
        void container.offsetWidth;
        container.classList.add("is-shaking");
      }
      dlg.actions.replaceChildren();

      const grid = document.createElement("div");
      grid.className = "bhuto-choice-grid";

      const fightBtn = document.createElement("button");
      fightBtn.type = "button";
      fightBtn.className = "bhuto-action-card touch-target";
      fightBtn.innerHTML = `<img src="03_stage2_tanjung_harapan/pilihan_aksi/pop up fight_.webp" alt="Lawan Bhuto"><span>Lawan dengan Keris</span>`;
      fightBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        grid.remove();
        showConsequence("fight");
      });

      const runBtn = document.createElement("button");
      runBtn.type = "button";
      runBtn.className = "bhuto-action-card touch-target";
      runBtn.innerHTML = `<img src="03_stage2_tanjung_harapan/pilihan_aksi/pop up run.webp" alt="Kabur bersama Nala"><span>Kabur Cepat!</span>`;
      runBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        grid.remove();
        showConsequence("run");
      });

      grid.append(fightBtn, runBtn);
      canvas.appendChild(grid);
    }

    function showConsequence(choice) {
      setInstruction("Lari menuju dermaga sungai!");
      const isFight = choice === "fight";
      G().setBackground(
        isFight
          ? "03_stage2_tanjung_harapan/pilihan_aksi/lawan_kalah.webp"
          : "03_stage2_tanjung_harapan/pilihan_aksi/kabur.webp"
      );

      dlg.setText(
        "Nala",
        isFight
          ? "Kerisnya masih redup karena warisan desa rusak! Ayo cepat lari ke dermaga sungai sebelum Bhuto mendekat!"
          : "Bhuto mengamuk karena takut warisan budaya desa hancur. Ayo kita lari cepat ke dermaga sungai!"
      );
      dlg.actions.replaceChildren(
        createSpriteButton(A().UI.lanjut, A().UI.lanjutH, "Ke Dermaga", () => {
          onComplete(choice);
        })
      );
    }
  }

  // =========================================================================
  // 2B. PRE-TEST PENGETAHUAN AWAL (Sebelum 5 Mini-Game!)
  // =========================================================================
  function runPreTestStage(container, onComplete) {
    A().preloadChapter("perahu");
    A().preloadChapter("desa");
    const { canvas, bottomBar, setInstruction } = makeLayout(
      container,
      "Pre-Test · Jawab perkiraan awalmu sebelum memulai 5 tantangan!"
    );

    G().setBackground("03_stage2_tanjung_harapan/mg1_perahu/bg_sungai_dermaga.webp");

    const questions = [
      {
        topic: "Perahu & Gaya Apung",
        icon: A().BADGES.perahu.symbol,
        q: "Agar mampu menahan beban Satya, Nala, dan peti peralatan di sungai, bentuk perahu seperti apa yang paling aman?",
        options: [
          { id: "a", label: "Perahu sempit dan ramping supaya membelah air" },
          { id: "b", label: "Perahu berlambung lebar dengan penyeimbang samping (cadik)" },
          { id: "c", label: "Rakit bambu pendek dengan celah lebar" }
        ],
        answerId: "b",
        note: "Nanti kita uji langsung di dermaga bagaimana Gaya Apung bekerja!"
      },
      {
        topic: "Angklung & Bunyi",
        icon: A().BADGES.angklung.symbol,
        q: "Bambu angklung manakah yang menurutmu menghasilkan nada paling tinggi dan nyaring?",
        options: [
          { id: "a", label: "Tabung bambu besar dan panjang" },
          { id: "b", label: "Tabung bambu kecil dan pendek yang utuh" },
          { id: "c", label: "Tabung bambu yang retak" }
        ],
        answerId: "b",
        note: "Kita akan membuktikan hubungan panjang tabung bambu dengan frekuensi bunyi di Balai Desa!"
      },
      {
        topic: "Rumah Gadang & Gravitasi",
        icon: A().BADGES.rumah.symbol,
        q: "Supaya air hujan badai tidak menggenang di atas atap rumah adat, bentuk atap yang paling tepat adalah...",
        options: [
          { id: "a", label: "Atap datar tanpa kemiringan" },
          { id: "b", label: "Atap cekung seperti mangkuk" },
          { id: "c", label: "Atap gonjong yang melengkung runcing ke atas" }
        ],
        answerId: "c",
        note: "Gravitasi dan bidang miring atap akan kita uji dengan hujan langsung!"
      },
      {
        topic: "Sumpit Dayak & Tekanan Udara",
        icon: A().BADGES.sumpit.symbol,
        q: "Bagaimana cara meniup anak sumpit (damek) agar melesat lurus mengenai tombol sasaran di seberang jurang?",
        options: [
          { id: "a", label: "Tiup kuat dengan posisi sumpit lurus sejajar sasaran" },
          { id: "b", label: "Tiup pelan dengan posisi menunduk ke bawah" },
          { id: "c", label: "Tiup kuat sambil mendongak ke langit" }
        ],
        answerId: "a",
        note: "Tekanan udara dalam tabung sempit akan mendorong damek melesat lurus!"
      },
      {
        topic: "Egrang & Keseimbangan",
        icon: A().BADGES.egrang.symbol,
        q: "Agar tidak jatuh ke rawa berlumpur saat berjalan dengan egrang bambu, posisi tubuh harus...",
        options: [
          { id: "a", label: "Membungkuk ke depan dan melangkah tergesa" },
          { id: "b", label: "Pijakan setinggi mungkin dengan langkah selebar-lebarnya" },
          { id: "c", label: "Badan tegak dan melangkah pendek secara bergantian" }
        ],
        answerId: "c",
        note: "Menjaga titik berat tetap di atas titik tumpu adalah kunci keseimbangan!"
      }
    ];

    let idx = 0;
    let score = 0;
    let answered = false;

    const panel = document.createElement("div");
    panel.className = "assessment-panel";
    canvas.appendChild(panel);

    const dlg = createDialogBox(
      "Nala",
      "Tidak usah takut salah, ini hanya Pre-Test untuk melihat perkiraan awalmu sebelum mencoba ke-5 tantangan fisika budaya!",
      null,
      null
    );
    bottomBar.appendChild(dlg.wrap);

    function renderQuestion() {
      answered = false;
      const cur = questions[idx];
      setInstruction(`Pre-Test · Soal ${idx + 1} dari ${questions.length} (${cur.topic})`);
      const pct = Math.round(((idx) / questions.length) * 100);

      panel.innerHTML =
        `<div class="assessment-progress-track"><div class="assessment-progress-fill" style="width:${pct}%"></div></div>` +
        `<div style="display:flex;align-items:center;gap:0.7rem;margin-bottom:0.5rem;">` +
        `<img src="${cur.icon}" alt="" style="width:42px;height:42px;object-fit:contain;">` +
        `<div><span style="font-size:0.75rem;color:#6be2ff;font-weight:700;">PRE-TEST · ${cur.topic.toUpperCase()}</span>` +
        `<h3 style="margin:0.1rem 0 0;font-family:Montserrat,sans-serif;font-size:1rem;color:#ffe5a0;">Soal ${idx + 1} dari ${questions.length}</h3></div>` +
        `</div>` +
        `<p style="margin:0 0 0.75rem;font-size:0.95rem;line-height:1.45;color:#f3f7ff;">${cur.q}</p>` +
        `<div id="pretest-opts" style="display:grid;gap:0.5rem;"></div>` +
        `<div id="pretest-foot" style="margin-top:0.75rem;display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap;">` +
        `<span id="pretest-feedback" style="font-size:0.86rem;color:#cfe2ff;">Pilih salah satu jawaban perkiraanmu.</span>` +
        `</div>`;

      const optsEl = panel.querySelector("#pretest-opts");
      const fbEl = panel.querySelector("#pretest-feedback");
      const footEl = panel.querySelector("#pretest-foot");

      cur.options.forEach((opt, oIdx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "assessment-option-btn touch-target";
        btn.innerHTML = `<strong style="color:#ffd479;">${String.fromCharCode(65 + oIdx)}.</strong><span>${opt.label}</span>`;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (answered) return;
          answered = true;
          const isCorrect = opt.id === cur.answerId;
          if (isCorrect) {
            score += 1;
            btn.classList.add("is-correct");
            A().SFX.switchClick();
            fbEl.textContent = `Tebakanmu tepat! ${cur.note}`;
          } else {
            btn.classList.add("is-wrong");
            A().SFX.stepWood();
            fbEl.textContent = `Perkiraan dicatat! ${cur.note}`;
          }
          optsEl.querySelectorAll("button").forEach((b) => { b.disabled = true; });
          const nextBtn = createSpriteButton(
            A().UI.lanjut,
            A().UI.lanjutH,
            idx + 1 < questions.length ? "Soal Berikut" : "Lihat Hasil",
            () => {
              idx += 1;
              if (idx < questions.length) renderQuestion();
              else finishPreTest();
            }
          );
          footEl.appendChild(nextBtn);
        });
        optsEl.appendChild(btn);
      });
    }

    function finishPreTest() {
      G().setPretestScore(score, questions.length);
      setInstruction("Pre-Test selesai! Sekarang waktunya membuktikan lewat 5 tantangan.");
      A().SFX.success();
      panel.innerHTML =
        `<div class="assessment-progress-track"><div class="assessment-progress-fill" style="width:100%"></div></div>` +
        `<div style="text-align:center;padding:0.5rem 0;">` +
        `<h3 style="margin:0 0 0.4rem;font-family:Montserrat,sans-serif;color:#ffd479;font-size:1.2rem;">Pre-Test Selesai!</h3>` +
        `<p style="margin:0 0 0.7rem;font-size:0.94rem;color:#dceaff;">Skor pengetahuan awalmu: <strong style="color:#6be2ff;font-size:1.15rem;">${score} / ${questions.length}</strong></p>` +
        `<p style="margin:0 0 1rem;font-size:0.88rem;color:#cfe0f5;">Setelah menyelesaikan seluruh 5 mini-game budaya Nusantara, kamu akan mengikuti Post-Test untuk melihat peningkatan belajarmu!</p>` +
        `<div id="pretest-start-wrap"></div>` +
        `</div>`;
      const startWrap = panel.querySelector("#pretest-start-wrap");
      startWrap.appendChild(
        createSpriteButton(A().UI.mulai, A().UI.mulaiH, "Mulai Mini-Game", () => {
          onComplete();
        })
      );
      dlg.setText("Nala", "Bagus! Sekarang ayo mulai tantangan pertama: menyeberangi sungai di dermaga!");
    }

    renderQuestion();
  }

  // =========================================================================
  // 3. MINI-GAME 1: PERAHU (Satya & Nala Naik Perahu + Reaksi Gaya Apung)
  // =========================================================================
  function runPerahuStage(container, onComplete) {
    A().preloadChapter("perahu");
    A().preloadChapter("desa");
    const badge = A().BADGES.perahu;
    const { canvas, bottomBar, setInstruction } = makeLayout(
      container,
      "Pilih perahu, lalu geser atau ketuk peti agar Satya, Nala, dan peti naik!",
      badge.icon
    );

    G().setBackground("03_stage2_tanjung_harapan/mg1_perahu/bg_sungai_dermaga.webp");

    const arena = document.createElement("div");
    arena.className = "perahu-arena";
    canvas.appendChild(arena);

    const meter = document.createElement("div");
    meter.className = "waterline-meter";
    const meterText = document.createElement("span");
    meterText.textContent = "Garis air: Normal (belum ada penumpang & peti)";
    const openAbcBtn = createPillButton("Pilihan A/B/C", () => showBoatPanel());
    openAbcBtn.style.minHeight = "34px";
    openAbcBtn.style.padding = "0.2rem 0.65rem";
    meter.append(meterText, openAbcBtn);
    arena.appendChild(meter);

    const boats = [
      {
        id: "jukung",
        label: "A · Perahu Jukung",
        shortLabel: "A · Jukung",
        desc: "Sampan sempit dan ramping",
        thumb: "03_stage2_tanjung_harapan/mg1_perahu/jukung.webp",
        left: "30%",
        top: "64%"
      },
      {
        id: "cadik",
        label: "B · Perahu Cadik",
        shortLabel: "B · Cadik",
        desc: "Lambung lebar dengan penyeimbang samping",
        thumb: "03_stage2_tanjung_harapan/mg1_perahu/perahu_cadik.webp",
        left: "55%",
        top: "56%"
      },
      {
        id: "rakit",
        label: "C · Rakit Bambu",
        shortLabel: "C · Rakit",
        desc: "Bambu pendek dan bercelah",
        thumb: "03_stage2_tanjung_harapan/mg1_perahu/rakit_bambu.webp",
        left: "80%",
        top: "66%"
      }
    ];

    const triedIds = new Set();
    let selectedBoatId = null;
    let cratePicked = false;
    let locked = false;

    const boatEls = {};
    boats.forEach((b) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "boat-sprite-btn touch-target";
      btn.style.left = b.left;
      btn.style.top = b.top;
      btn.setAttribute("aria-label", b.label);
      const img = document.createElement("img");
      img.src = b.thumb;
      img.alt = b.label;
      const lbl = document.createElement("span");
      lbl.className = "boat-label-pill";
      lbl.textContent = b.shortLabel;
      btn.append(img, lbl);
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (locked) return;
        selectBoat(b.id);
        if (cratePicked) {
          testBoat(b.id);
        } else {
          meterText.textContent = `Dipilih: ${b.shortLabel}. Geser atau ketuk Peti Alat agar Satya & Nala naik!`;
        }
      });
      arena.appendChild(btn);
      boatEls[b.id] = btn;
    });

    const crateBtn = document.createElement("button");
    crateBtn.type = "button";
    crateBtn.className = "crate-token touch-target";
    crateBtn.setAttribute("aria-label", "Peti peralatan perbaikan budaya");
    crateBtn.innerHTML =
      `<img src="03_stage2_tanjung_harapan/mg1_perahu/peti_peralatan.webp" alt="Peti peralatan">` +
      `<span>Peti Alat</span>`;
    arena.appendChild(crateBtn);

    let dragging = false;
    crateBtn.addEventListener("pointerdown", (e) => {
      if (locked) return;
      dragging = true;
      crateBtn.setPointerCapture(e.pointerId);
    });
    crateBtn.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const rect = arena.getBoundingClientRect();
      const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
      const yPct = Math.max(18, Math.min(86, ((e.clientY - rect.top) / rect.height) * 100));
      crateBtn.style.left = `${xPct}%`;
      crateBtn.style.top = `${yPct}%`;
    });
    crateBtn.addEventListener("pointerup", () => {
      if (!dragging) return;
      dragging = false;
      const cRect = crateBtn.getBoundingClientRect();
      const cx = cRect.left + cRect.width / 2;
      const cy = cRect.top + cRect.height / 2;
      for (const b of boats) {
        const r = boatEls[b.id].getBoundingClientRect();
        if (cx >= r.left - 24 && cx <= r.right + 24 && cy >= r.top - 24 && cy <= r.bottom + 24) {
          selectBoat(b.id);
          testBoat(b.id);
          return;
        }
      }
      crateBtn.style.left = "12%";
      crateBtn.style.top = "64%";
      cratePicked = true;
      crateBtn.classList.add("is-selected");
      if (selectedBoatId) {
        testBoat(selectedBoatId);
      } else {
        meterText.textContent = "Peti dipilih! Sekarang ketuk salah satu perahu di sungai.";
      }
    });

    const dlg = createDialogBox(
      "Nala",
      "Ayo kita berdua naik bersama peti peralatan! Pilih perahu yang lambungnya paling aman agar kita tidak tenggelam.",
      "Pilih Perahu",
      () => {
        dlg.wrap.classList.add("is-slid-out");
        showBoatPanel();
      }
    );
    bottomBar.appendChild(dlg.wrap);

    function showBoatPanel() {
      if (locked) return;
      const existing = arena.querySelector(".abc-choice-panel");
      if (existing) existing.remove();
      const panel = createAbcPanel("Pilih Perahu untuk Satya & Nala Naiki", boats, triedIds, (item) => {
        panel.remove();
        selectBoat(item.id);
        cratePicked = true;
        crateBtn.classList.add("is-selected");
        testBoat(item.id);
      });
      arena.appendChild(panel);
    }

    function selectBoat(id) {
      selectedBoatId = id;
      Object.entries(boatEls).forEach(([k, el]) => {
        el.classList.toggle("is-selected", k === id);
      });
    }

    function spawnRipple(xPct, yPct) {
      const rip = document.createElement("img");
      rip.src = "03_stage2_tanjung_harapan/mg1_perahu/efek_air.webp";
      rip.className = "water-ripple-effect";
      rip.style.left = xPct;
      rip.style.top = yPct;
      arena.appendChild(rip);
      addTimer(() => rip.remove(), 950);
    }

    function mountPassengersOnBoat(bEl, mood) {
      const prev = bEl.querySelector(".boat-passengers-row");
      if (prev) prev.remove();
      const row = document.createElement("div");
      row.className = "boat-passengers-row";
      const satyaImg = document.createElement("img");
      satyaImg.className = "boat-rider";
      satyaImg.src = mood === "scared"
        ? "01_karakter/satya petualang/sb_kaget.webp"
        : "01_karakter/satya petualang/sb_semangat.webp";
      satyaImg.alt = "Satya di atas perahu";
      const crateImg = document.createElement("img");
      crateImg.className = "boat-crate-loaded";
      crateImg.src = "03_stage2_tanjung_harapan/mg1_perahu/peti_peralatan.webp";
      crateImg.alt = "Peti peralatan";
      const nalaImg = document.createElement("img");
      nalaImg.className = "boat-rider";
      nalaImg.src = mood === "scared"
        ? "01_karakter/nala/nb_kaget.webp"
        : "01_karakter/nala/nb_semangat.webp";
      nalaImg.alt = "Nala di atas perahu";
      row.append(satyaImg, crateImg, nalaImg);
      bEl.prepend(row);
      return { row, satyaImg, nalaImg };
    }

    function resetCrateAndPassengers(bEl) {
      const prev = bEl.querySelector(".boat-passengers-row");
      if (prev) prev.remove();
      crateBtn.classList.remove("hidden");
      crateBtn.style.transition = "";
      crateBtn.style.left = "12%";
      crateBtn.style.top = "64%";
    }

    function testBoat(id) {
      if (locked) return;
      locked = true;
      triedIds.add(id);
      const b = boats.find((x) => x.id === id);
      const bEl = boatEls[id];

      crateBtn.classList.add("hidden");
      crateBtn.classList.remove("is-selected");
      cratePicked = false;

      const passengers = mountPassengersOnBoat(bEl, "happy");
      A().SFX.splash();
      spawnRipple(b.left, b.top);
      setInstruction("Satya, Nala, dan peti naik ke perahu! Amati garis airnya...");
      bEl.style.top = `calc(${b.top} + 12px)`;

      if (id === "jukung") {
        meterText.textContent = "Awas! Garis air naik melewati lambung jukung!";
        addTimer(() => {
          passengers.satyaImg.src = "01_karakter/satya petualang/sb_takut.webp";
          passengers.nalaImg.src = "01_karakter/nala/nb_takut.webp";
          bEl.classList.add("is-sinking");
          spawnRipple(b.left, `calc(${b.top} + 18px)`);
          A().SFX.fail();
        }, 550);
        addTimer(() => {
          A().SFX.fail();
          G().showRewardPopup({
            success: false,
            title: "Perahu Jukung Miring & Tenggelam!",
            text: "Petunjuk Nala: \"Ukuran Jukung terlalu sempit untuk menahan Satya, Nala, dan peti! Air yang dipindahkan terlalu sedikit sehingga Gaya Apungnya lemah.\"",
            onRetry: () => {
              bEl.classList.remove("is-sinking");
              bEl.style.top = b.top;
              resetCrateAndPassengers(bEl);
              locked = false;
              showBoatPanel();
            }
          });
        }, 2200);
      } else if (id === "rakit") {
        meterText.textContent = "Awas! Air masuk lewat celah rakit bambu!";
        addTimer(() => {
          passengers.satyaImg.src = "01_karakter/satya petualang/sb_kaget.webp";
          passengers.nalaImg.src = "01_karakter/nala/nb_kaget.webp";
          bEl.classList.add("is-submerged");
          spawnRipple(b.left, `calc(${b.top} + 16px)`);
          A().SFX.fail();
        }, 700);
        addTimer(() => {
          G().showRewardPopup({
            success: false,
            title: "Rakit Bambu Terendam!",
            text: "Petunjuk Nala: \"Rakitnya terlalu pendek dan bercelah. Pilih perahu yang lambungnya rapat dan lebar agar Gaya Apungnya kuat!\"",
            onRetry: () => {
              bEl.classList.remove("is-submerged");
              bEl.style.top = b.top;
              resetCrateAndPassengers(bEl);
              locked = false;
              showBoatPanel();
            }
          });
        }, 2200);
      } else {
        meterText.textContent = "Garis air aman! Perahu Cadik membawa Satya & Nala menyeberang...";
        setInstruction("Berhasil! Perahu Cadik stabil berlayar ke seberang!");
        addTimer(() => {
          passengers.satyaImg.src = "01_karakter/satya petualang/sb_bahagia.webp";
          passengers.nalaImg.src = "01_karakter/nala/nb_bahagia.webp";
          A().SFX.waterSail();
          bEl.style.left = "86%";
          bEl.style.top = "36%";
          spawnRipple("70%", "48%");
        }, 500);

        addTimer(() => {
          A().SFX.success();
          const already = G().hasBadge("perahu");
          G().awardBadge("perahu");
          G().showRewardPopup({
            success: true,
            badgeImg: badge.unlocked,
            title: already ? "Sudah dikoleksi" : "Lencana Perahu didapat!",
            text: already
              ? "Lencana Perahu sudah ada di koleksimu. Perahu Cadik kembali membawa kalian ke seberang!"
              : "Lencana Perahu didapat! Lambung Perahu Cadik yang lebar memindahkan banyak air sehingga Gaya Apung mendorong kuat dan stabil.",
            onContinue: () => onComplete()
          });
        }, 2400);
      }
    }
  }

  // =========================================================================
  // 4. DESA TANJUNG HARAPAN HUB (Babak 3)
  // =========================================================================
  function runDesaHubStage(container, onPickMission) {
    A().preloadChapter("desa");
    A().preloadChapter("desa2");
    const prog = G().getProgress();
    const completed = prog.completedMissions || {};
    const doneCount = ["angklung", "rumah", "sumpit", "egrang"].filter((k) => completed[k]).length;
    const allVillageDone = doneCount === 4;

    G().setBackground(
      allVillageDone ? "backgrounds/village.webp" : "backgrounds/villagebroken.webp"
    );

    const { canvas, bottomBar } = makeLayout(
      container,
      allVillageDone
        ? "Keempat warisan desa telah pulih! Ayo menuju Pelataran Candi!"
        : "Pilih lokasi di Desa Tanjung Harapan untuk memulihkan warisan budaya."
    );

    const hubWrap = document.createElement("div");
    hubWrap.className = "desa-hub-wrap";

    const pill = document.createElement("div");
    pill.className = "desa-progress-pill";
    pill.textContent = `Pemulihan Desa: ${doneCount} / 4 Warisan Pulih`;
    hubWrap.appendChild(pill);

    const grid = document.createElement("div");
    grid.className = "desa-hub-grid";

    const missions = [
      { id: "angklung", title: "Balai Angklung", badge: A().BADGES.angklung, hint: "Nada & Getaran" },
      { id: "rumah", title: "Rumah Gadang", badge: A().BADGES.rumah, hint: "Gravitasi & Atap" },
      { id: "sumpit", title: "Jembatan Sumpit", badge: A().BADGES.sumpit, hint: "Tekanan Udara" },
      { id: "egrang", title: "Rawa Egrang", badge: A().BADGES.egrang, hint: "Keseimbangan" }
    ];

    missions.forEach((m) => {
      const done = Boolean(completed[m.id]);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "desa-node-btn touch-target" + (done ? " is-done" : "");
      btn.innerHTML =
        `<img src="${done ? m.badge.unlocked : m.badge.symbol}" alt="${m.title}">` +
        `<strong style="font-family:Montserrat,sans-serif;font-size:0.84rem;color:#ffe5a0;">${m.title}</strong>` +
        `<small style="color:${done ? "#7ee081" : "#cfe0f5"}">${done ? "Pulih ✓" : m.hint}</small>`;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        onPickMission(m.id);
      });
      grid.appendChild(btn);
    });

    hubWrap.appendChild(grid);
    canvas.appendChild(hubWrap);

    const dlg = createDialogBox(
      "Nala",
      allVillageDone
        ? "Semua warisan desa sudah pulih dan desa kembali ceria! Sekarang ayo temui Bhuto di Pelataran Candi."
        : "Ayo bantu warga memulihkan keempat warisan budaya! Mulailah dari Balai Angklung.",
      allVillageDone ? "Menuju Candi" : "Lihat Koleksi",
      () => {
        if (allVillageDone) {
          onPickMission("candi");
        } else {
          G().openCollectionModal();
        }
      }
    );
    if (allVillageDone) {
      dlg.actions.prepend(
        createPillButton("Koleksi Lencana", () => G().openCollectionModal())
      );
    }
    bottomBar.appendChild(dlg.wrap);
  }

  // =========================================================================
  // 5. MINI-GAME 2: ANGKLUNG (Bandingkan 3 Angklung Langsung di Panggung!)
  // =========================================================================
  function runAngklungStage(container, onComplete) {
    A().preloadChapter("desa");
    const badge = A().BADGES.angklung;
    const { canvas, bottomBar, setInstruction } = makeLayout(
      container,
      "Ketuk angklung untuk menggoyangkannya dan bandingkan bunyinya!",
      badge.icon
    );

    G().setBackground("04_stage3_desa/mg3_rumah_gadang/bg_badai.webp");
    const stage = document.createElement("div");
    stage.className = "angklung-stage";
    canvas.appendChild(stage);

    const fog = document.createElement("img");
    fog.className = "angklung-fog-overlay";
    fog.src = "04_stage3_desa/mg2_angklung/kabut_gelap.webp";
    fog.alt = "";
    stage.appendChild(fog);

    const ring = document.createElement("img");
    ring.className = "sound-ring-effect";
    ring.src = "04_stage3_desa/mg2_angklung/efek_bunyi.webp";
    ring.alt = "";
    stage.appendChild(ring);

    const options = [
      {
        id: "besar",
        label: "A · Bambu Besar",
        sub: "Tabung panjang",
        thumb: "04_stage3_desa/mg2_angklung/angklung_besar.webp"
      },
      {
        id: "kecil",
        label: "B · Bambu Kecil",
        sub: "Tabung pendek",
        thumb: "04_stage3_desa/mg2_angklung/angklung_kecil.webp"
      },
      {
        id: "retak",
        label: "C · Bambu Retak",
        sub: "Tabung bocor",
        thumb: "04_stage3_desa/mg2_angklung/angklung_retak.webp"
      }
    ];

    const row = document.createElement("div");
    row.className = "angklung-row";
    const cardEls = {};

    const caption = document.createElement("div");
    caption.className = "sound-caption-badge";
    caption.textContent = "Sentuh salah satu angklung di atas untuk menguji nadanya!";
    caption.style.zIndex = "4";

    let locked = false;

    options.forEach((item) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "angklung-card-btn touch-target";
      const img = document.createElement("img");
      img.className = "angklung-img";
      img.src = item.thumb;
      img.alt = item.label;
      const lbl = document.createElement("strong");
      lbl.style.cssText = "font-family:Montserrat,sans-serif;font-size:0.84rem;color:#ffe5a0;";
      lbl.textContent = item.label;
      const sub = document.createElement("small");
      sub.style.cssText = "font-size:0.74rem;color:#cfe0f5;";
      sub.textContent = item.sub;
      card.append(img, lbl, sub);
      card.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!locked) testAngklung(item, card, img);
      });
      row.appendChild(card);
      cardEls[item.id] = card;
    });

    stage.append(row, caption);

    const dlg = createDialogBox(
      "Nala",
      "Untuk mengusir kabut gelap di balai desa, kita butuh bunyi NADA TINGGI yang nyaring! Coba goyangkan angklungnya dan bandingkan!",
      null,
      null
    );
    bottomBar.appendChild(dlg.wrap);

    function spawnNoteBadge(cardEl, symbolText) {
      const note = document.createElement("span");
      note.className = "sound-note-float";
      note.textContent = symbolText;
      cardEl.appendChild(note);
      addTimer(() => note.remove(), 950);
    }

    function testAngklung(item, card, img) {
      locked = true;
      Object.values(cardEls).forEach((c) => c.classList.remove("is-selected"));
      card.classList.add("is-selected", "is-tried");

      img.classList.remove("is-shaking-low", "is-shaking-high", "is-shaking-crack");
      ring.classList.remove("is-active");
      void img.offsetWidth;
      ring.classList.add("is-active");

      if (item.id === "besar") {
        img.classList.add("is-shaking-low");
        spawnNoteBadge(card, "♪ DUNG... ♪");
        addTimer(() => spawnNoteBadge(card, "♫ DUNG!"), 420);
        caption.textContent = "DUNG... DUNG... (Nada rendah & lambat)";
        A().SFX.angklungLow();
        dlg.setText("Nala", "Tabung bambu besar bergetar lambat sehingga nadanya rendah! Coba yang lebih pendek — nadanya naik atau turun?");
        addTimer(() => {
          A().SFX.fail();
          G().showRewardPopup({
            success: false,
            title: "Nadanya Terlalu Rendah!",
            text: "Petunjuk Nala: \"Coba yang lebih pendek. Ruang udara lebih sempit bergetar lebih cepat!\"",
            onRetry: () => { locked = false; }
          });
        }, 2100);
      } else if (item.id === "retak") {
        img.classList.add("is-shaking-crack");
        spawnNoteBadge(card, "Krek-krek...");
        caption.textContent = "Krek-krek... (Udara bocor, bunyi tidak jernih)";
        A().SFX.angklungCrack();
        dlg.setText("Nala", "Aduh, udara bocor dari retakan bambu sehingga getaran bunyi tidak terpantul sempurna!");
        addTimer(() => {
          A().SFX.fail();
          G().showRewardPopup({
            success: false,
            title: "Bambu Retak Bocor!",
            text: "Petunjuk Nala: \"Pilih bambu utuh yang berukuran pendek agar bergetar cepat dan jernih!\"",
            onRetry: () => { locked = false; }
          });
        }, 2100);
      } else {
        img.classList.add("is-shaking-high");
        spawnNoteBadge(card, "♪ TING! ♪");
        addTimer(() => spawnNoteBadge(card, "♫ TING! ♫"), 450);
        caption.textContent = "TING! TING! (Nada tinggi nyaring!)";
        setInstruction("Berhasil! Nada tinggi mengusir kabut gelap!");
        A().SFX.angklungHigh();
        fog.classList.add("is-cleared");
        dlg.setText("Nala", "Tepat sekali! Tabung bambu kecil bergetar sangat cepat hingga kabut gelap langsung tersibak!");
        addTimer(() => {
          G().setBackground("04_stage3_desa/mg2_angklung/bg_balai_cerah.webp");
        }, 900);
        addTimer(() => {
          A().SFX.success();
          const already = G().hasBadge("angklung");
          G().awardBadge("angklung");
          G().markVillageMissionDone("angklung");
          G().showRewardPopup({
            success: true,
            badgeImg: badge.unlocked,
            title: already ? "Sudah dikoleksi" : "Lencana Angklung didapat!",
            text: already
              ? "Lencana Angklung sudah dikoleksi. Balai desa kembali cerah!"
              : "Lencana Angklung didapat! Tabung bambu kecil bergetar lebih cepat dan menghasilkan nada tinggi yang menyibakkan kabut.",
            onContinue: () => onComplete()
          });
        }, 2400);
      }
    }
  }

  // =========================================================================
  // 6. MINI-GAME 3: RUMAH GADANG (Pilih Atap Langsung & Uji Hujan)
  // =========================================================================
  function runRumahStage(container, onComplete) {
    A().preloadChapter("desa");
    const badge = A().BADGES.rumah;
    const { canvas, bottomBar } = makeLayout(
      container,
      "Pilih bentuk atap di bawah rumah, lalu tekan Turunkan Hujan!",
      badge.icon
    );

    G().setBackground("04_stage3_desa/mg3_rumah_gadang/bg_badai.webp");
    const stage = document.createElement("div");
    stage.className = "rumah-stage";
    canvas.appendChild(stage);

    const rainOverlay = document.createElement("div");
    rainOverlay.className = "rumah-storm-tint";
    stage.appendChild(rainOverlay);

    const rainCanvas = document.createElement("canvas");
    rainCanvas.className = "rain-flow-canvas";
    stage.appendChild(rainCanvas);

    const assembly = document.createElement("div");
    assembly.className = "rumah-assembly";
    const bodyImg = document.createElement("img");
    bodyImg.className = "rumah-body-img";
    bodyImg.src = "04_stage3_desa/mg3_rumah_gadang/badan_rumah.webp";
    bodyImg.alt = "Badan Rumah Gadang";
    const roofImg = document.createElement("img");
    roofImg.className = "rumah-roof-img hidden";
    assembly.append(bodyImg, roofImg);
    stage.appendChild(assembly);

    const roofs = [
      { id: "datar", label: "A · Atap Datar", thumb: "04_stage3_desa/mg3_rumah_gadang/atap_datar.webp" },
      { id: "gonjong", label: "B · Atap Gonjong", thumb: "04_stage3_desa/mg3_rumah_gadang/atap_gonjong.webp" },
      { id: "cekung", label: "C · Atap Cekung", thumb: "04_stage3_desa/mg3_rumah_gadang/atap_cekung.webp" }
    ];

    let currentRoof = null;
    let locked = false;
    let rainParticles = [];
    let animRunning = false;

    const actionRow = document.createElement("div");
    actionRow.className = "rumah-action-row";

    const roofBtns = {};
    roofs.forEach((r) => {
      const b = createPillButton(r.label, () => {
        if (locked) return;
        currentRoof = r;
        Object.values(roofBtns).forEach((btn) => btn.setAttribute("aria-pressed", "false"));
        b.setAttribute("aria-pressed", "true");
        roofImg.src = r.thumb;
        roofImg.alt = r.label;
        roofImg.className = `rumah-roof-img roof-${r.id}`;
        rainOverlay.classList.remove("is-raining");
        animRunning = false;
        rainBtn.disabled = false;
      });
      b.setAttribute("aria-pressed", "false");
      roofBtns[r.id] = b;
      actionRow.appendChild(b);
    });

    const rainBtn = createSpriteButton(A().UI.mulai, A().UI.mulaiH, "Turunkan Hujan", () => testRain());
    rainBtn.disabled = true;
    actionRow.appendChild(rainBtn);
    stage.appendChild(actionRow);

    const dlg = createDialogBox(
      "Warga Desa",
      "Badai akan segera turun! Pasang salah satu bentuk atap pada rumah, lalu tekan Turunkan Hujan untuk menguji aliran airnya!",
      null,
      null
    );
    bottomBar.appendChild(dlg.wrap);

    function startRainCanvas(mode) {
      const sRect = stage.getBoundingClientRect();
      const rRect = roofImg.getBoundingClientRect();
      rainCanvas.width = sRect.width || 800;
      rainCanvas.height = sRect.height || 450;
      const ctx = rainCanvas.getContext("2d");

      const roofLeft = Math.max(40, rRect.left - sRect.left + 16);
      const roofRight = Math.min(rainCanvas.width - 40, rRect.right - sRect.left - 16);
      const roofMidX = (roofLeft + roofRight) / 2;
      const roofSurfaceY = Math.max(40, rRect.top - sRect.top + rRect.height * 0.42);
      const roofEdgeY = rRect.bottom - sRect.top;

      rainParticles = Array.from({ length: 48 }, () => ({
        x: roofLeft + Math.random() * (roofRight - roofLeft),
        y: Math.random() * roofSurfaceY,
        vx: 0,
        vy: 3.2 + Math.random() * 2.5
      }));
      const rainStreaks = Array.from({ length: 34 }, () => ({
        x: Math.random() * rainCanvas.width,
        y: Math.random() * rainCanvas.height,
        len: 14 + Math.random() * 14,
        speed: 7 + Math.random() * 4
      }));
      animRunning = true;

      function tick() {
        if (!animRunning) {
          ctx.clearRect(0, 0, rainCanvas.width, rainCanvas.height);
          return;
        }
        ctx.clearRect(0, 0, rainCanvas.width, rainCanvas.height);
        // Diagonal falling rain streaks across sky
        ctx.strokeStyle = "rgba(170, 224, 255, 0.36)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        rainStreaks.forEach((s) => {
          s.x -= 2.1;
          s.y += s.speed;
          if (s.y > rainCanvas.height) {
            s.y = -s.len;
            s.x = Math.random() * (rainCanvas.width + 120);
          }
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - 4, s.y + s.len);
        });
        ctx.stroke();

        ctx.fillStyle = "rgba(130, 224, 255, 0.94)";
        rainParticles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y >= roofSurfaceY && p.y <= roofEdgeY + 8) {
            if (mode === "datar") {
              p.vy = 0.16;
              p.vx = (Math.random() - 0.5) * 0.7;
            } else if (mode === "cekung") {
              p.vy = 0.2;
              p.vx = (roofMidX - p.x) * 0.05;
            } else {
              p.vy = 2.6;
              p.vx = p.x < roofMidX ? -3.5 : 3.5;
              if (p.x < roofLeft - 10 || p.x > roofRight + 10) {
                p.vy = 4.8;
              }
            }
          } else if (p.y > roofEdgeY + 8) {
            p.vy = 4.6;
          }
          if (p.y > rainCanvas.height) {
            p.y = 0;
            p.x = roofLeft + Math.random() * (roofRight - roofLeft);
            p.vx = 0;
            p.vy = 3.2 + Math.random() * 2.2;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
          ctx.fill();
        });
        addRaf(tick);
      }
      addRaf(tick);
    }

    function testRain() {
      if (!currentRoof || locked) return;
      locked = true;
      rainOverlay.classList.add("is-raining");
      A().SFX.rainDrop();
      startRainCanvas(currentRoof.id);

      if (currentRoof.id === "datar") {
        dlg.setText("Warga Desa", "Aduh! Air hujan tertahan menggenang di atas atap datar!");
        addTimer(() => {
          animRunning = false;
          A().SFX.fail();
          G().showRewardPopup({
            success: false,
            title: "Air Menggenang di Atap Datar!",
            text: "Petunjuk Nala: \"Pada atap datar, gravitasi menarik air lurus ke bawah tanpa saluran miring. Coba pilih bentuk atap lainnya!\"",
            onRetry: () => {
              rainOverlay.classList.remove("is-raining");
              locked = false;
            }
          });
        }, 2500);
      } else if (currentRoof.id === "cekung") {
        dlg.setText("Warga Desa", "Bahaya! Air hujan berkumpul semua di cekungan tengah atap!");
        addTimer(() => {
          animRunning = false;
          A().SFX.fail();
          G().showRewardPopup({
            success: false,
            title: "Air Berkumpul di Tengah!",
            text: "Petunjuk Nala: \"Atap cekung menampung air seperti mangkuk. Pilih atap yang melengkung runcing ke atas!\"",
            onRetry: () => {
              rainOverlay.classList.remove("is-raining");
              locked = false;
            }
          });
        }, 2500);
      } else {
        dlg.setText("Warga Desa", "Hebat! Air hujan langsung meluncur deras ke kedua tepi atap gonjong!");
        addTimer(() => {
          animRunning = false;
          A().SFX.success();
          const already = G().hasBadge("rumah");
          G().awardBadge("rumah");
          G().markVillageMissionDone("rumah");
          G().showRewardPopup({
            success: true,
            badgeImg: badge.unlocked,
            title: already ? "Sudah dikoleksi" : "Lencana Rumah Gadang didapat!",
            text: already
              ? "Lencana Rumah Gadang sudah dikoleksi. Penghuni bisa berteduh dengan aman!"
              : "Lencana Rumah Gadang didapat! Atap gonjong yang melengkung tajam memanfaatkan gravitasi agar air langsung mengalir ke tepi.",
            onContinue: () => onComplete()
          });
        }, 2700);
      }
    }

    activeCleanup = () => {
      animRunning = false;
    };
  }

  // =========================================================================
  // 7. MINI-GAME 4: SUMPIT & JEMBATAN (Menembak Damek ke Tombol Jembatan!)
  // =========================================================================
  function runSumpitStage(container, onComplete) {
    A().preloadChapter("desa2");
    const badge = A().BADGES.sumpit;
    const { canvas, bottomBar, setInstruction } = makeLayout(
      container,
      "Bidik tombol jembatan di seberang jurang menggunakan Sumpit & Damek!",
      badge.icon
    );

    G().setBackground("04_stage3_desa/mg4_sumpit/bg_jurang_jembatan_naik.webp");
    const arena = document.createElement("div");
    arena.className = "sumpit-arena";
    canvas.appendChild(arena);

    // Top-left Dayak collection card buttons + ui_bidik gauge
    const hudTop = document.createElement("div");
    hudTop.className = "sumpit-hud-top";

    const infoPill = document.createElement("div");
    infoPill.style.cssText = "padding:0.45rem 0.85rem;border-radius:12px;background:rgba(8,16,34,0.88);border:1px solid rgba(255,229,160,0.45);font-size:0.8rem;max-width:340px;color:#eaf4ff;";
    infoPill.textContent = "Ketuk Sumpit atau Damek untuk info budaya Dayak.";

    const sumpitInfoBtn = document.createElement("button");
    sumpitInfoBtn.type = "button";
    sumpitInfoBtn.className = "culture-card-btn touch-target";
    sumpitInfoBtn.innerHTML = `<img src="04_stage3_desa/mg4_sumpit/sumpit.webp" alt=""><span>Info Sumpit</span>`;
    sumpitInfoBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      infoPill.innerHTML = `<strong style="color:#ffe5a0;">Sumpit Dayak:</strong> Tabung kayu ulin panjang yang memusatkan tekanan udara lurus ke depan.`;
    });

    const damekInfoBtn = document.createElement("button");
    damekInfoBtn.type = "button";
    damekInfoBtn.className = "culture-card-btn touch-target";
    damekInfoBtn.innerHTML = `<img src="04_stage3_desa/mg4_sumpit/damek.webp" alt=""><span>Info Damek</span>`;
    damekInfoBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      infoPill.innerHTML = `<strong style="color:#ffe5a0;">Damek:</strong> Anak sumpit ringan yang melesat cepat oleh dorongan tekanan udara kuat.`;
    });

    hudTop.append(sumpitInfoBtn, damekInfoBtn, infoPill);
    arena.appendChild(hudTop);

    // Left: Satya aiming Sumpit with rotating angle
    const shooterWrap = document.createElement("div");
    shooterWrap.className = "sumpit-shooter-wrap";

    const satyaImg = document.createElement("img");
    satyaImg.className = "sumpit-satya-img";
    satyaImg.src = "01_karakter/satya petualang/sb_semangat.webp";
    satyaImg.alt = "Satya membidik dengan sumpit";

    const tubePivot = document.createElement("div");
    tubePivot.className = "sumpit-tube-pivot";
    const tubeImg = document.createElement("img");
    tubeImg.src = "04_stage3_desa/mg4_sumpit/sumpit.webp";
    tubeImg.alt = "Sumpit Dayak";
    const aimGuide = document.createElement("div");
    aimGuide.className = "sumpit-aim-guide";
    tubePivot.append(tubeImg, aimGuide);

    shooterWrap.append(satyaImg, tubePivot);
    arena.appendChild(shooterWrap);

    // Right: Target bridge switch across the ravine
    const targetPillar = document.createElement("div");
    targetPillar.className = "sumpit-target-pillar";

    const switchImg = document.createElement("img");
    switchImg.className = "bridge-switch-img";
    switchImg.style.width = "clamp(72px, 11vw, 112px)";
    switchImg.style.height = "auto";
    switchImg.src = "04_stage3_desa/mg4_sumpit/tombol_off.webp";
    switchImg.alt = "Sakelar Jembatan OFF";

    const switchLabel = document.createElement("span");
    switchLabel.className = "boat-label-pill";
    switchLabel.textContent = "Sakelar: OFF";

    targetPillar.append(switchImg, switchLabel);
    arena.appendChild(targetPillar);

    // Bottom aim & pressure selector dock
    const aimOptions = [
      {
        id: "pelan_bawah",
        title: "A · Tiup Pelan & Menunduk",
        sub: "Tekanan kecil, arah ke bawah",
        angle: 16,
        pressure: 28
      },
      {
        id: "kuat_lurus",
        title: "B · Tiup Kuat & Lurus Sejajar",
        sub: "Tekanan penuh, sejajar sakelar",
        angle: -2,
        pressure: 100
      },
      {
        id: "kuat_atas",
        title: "C · Tiup Kuat & Mendongak",
        sub: "Tekanan penuh, arah ke langit",
        angle: -22,
        pressure: 92
      }
    ];

    let currentAim = null;
    let locked = false;

    const dock = document.createElement("div");
    dock.className = "sumpit-controls-dock";

    const bidikMini = document.createElement("img");
    bidikMini.src = "04_stage3_desa/mg4_sumpit/ui_bidik.webp";
    bidikMini.alt = "Indikator bidik";
    bidikMini.style.cssText = "height:44px;width:auto;object-fit:contain;";

    const aimBtns = {};
    aimOptions.forEach((opt) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sumpit-aim-btn touch-target";
      b.innerHTML = `<strong style="font-size:0.8rem;color:#ffe5a0;">${opt.title}</strong><small style="font-size:0.72rem;color:#cfe0f5;">${opt.sub}</small>`;
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        if (locked) return;
        currentAim = opt;
        Object.values(aimBtns).forEach((el) => el.classList.remove("is-selected"));
        b.classList.add("is-selected");
        tubePivot.style.transform = `rotate(${opt.angle}deg)`;
        fireBtn.disabled = false;
      });
      aimBtns[opt.id] = b;
      dock.appendChild(b);
    });

    const fireBtn = createSpriteButton(A().UI.mulai, A().UI.mulaiH, "Tiup!", () => shootDamek());
    fireBtn.disabled = true;
    dock.append(bidikMini, fireBtn);
    arena.appendChild(dock);

    const dlg = createDialogBox(
      "Warga Desa",
      "Jembatan di seberang jurang masih terangkat! Pilih arah bidik & kekuatan tiupan untuk menembakkan damek tepat ke sakelar ON/OFF di seberang!",
      null,
      null
    );
    bottomBar.appendChild(dlg.wrap);

    function shootDamek() {
      if (!currentAim || locked) return;
      locked = true;
      fireBtn.disabled = true;
      A().SFX.whooshDart();

      const dart = document.createElement("img");
      dart.src = "04_stage3_desa/mg4_sumpit/damek.webp";
      dart.className = "sumpit-dart-projectile";
      dart.alt = "Damek melesat";
      const startX = 21;
      const startY = 52;
      dart.style.left = `${startX}%`;
      dart.style.top = `${startY}%`;
      dart.style.transform = `translate(-50%, -50%) rotate(${currentAim.angle}deg)`;
      arena.appendChild(dart);

      const aimMode = currentAim.id;
      const durationMs = aimMode === "kuat_lurus" ? 2150 : 1950;
      const tStart = performance.now();
      let lastTrailPct = -1;

      function spawnTrail(xPct, yPct) {
        const dot = document.createElement("span");
        dot.className = "sumpit-trail-dot";
        dot.style.left = `${xPct}%`;
        dot.style.top = `${yPct}%`;
        arena.appendChild(dot);
        addTimer(() => dot.remove(), 880);
      }

      if (aimMode === "pelan_bawah") {
        dlg.setText("Satya", "Damek meluncur pelan... perhatikan arah jatuhnya!");
      } else if (aimMode === "kuat_atas") {
        dlg.setText("Satya", "Tiupan kuat, lihat lintasan damek yang mendongak!");
      } else {
        dlg.setText("Satya", "Damek melesat lurus sejajar menembus udara menuju tombol!");
      }

      function stepDart(now) {
        const t = Math.min(1, (now - tStart) / durationMs);
        let x, y, rot;
        if (aimMode === "pelan_bawah") {
          x = startX + 35 * t;
          y = startY + 8 * t + 34 * t * t;
          rot = 16 + 44 * t;
        } else if (aimMode === "kuat_atas") {
          x = startX + 74 * t;
          y = startY - 46 * t + 6 * t * t;
          rot = -22 - 8 * t;
        } else {
          x = startX + 67 * t;
          y = startY - 1.5 * Math.sin(Math.PI * t);
          rot = -2 * (1 - t);
        }

        dart.style.left = `${x}%`;
        dart.style.top = `${y}%`;
        dart.style.transform = `translate(-50%, -50%) rotate(${rot}deg)`;

        const stepBucket = Math.floor(t * 14);
        if (stepBucket > lastTrailPct && t < 0.96) {
          lastTrailPct = stepBucket;
          spawnTrail(x, y);
        }

        if (t < 1) {
          addRaf(stepDart);
          return;
        }

        if (aimMode === "pelan_bawah") {
          dart.style.opacity = "0";
          dlg.setText("Satya", "Yah! Tiupannya pelan, damek tertarik gravitasi dan jatuh ke jurang!");
          addTimer(() => {
            A().SFX.fail();
            G().showRewardPopup({
              success: false,
              title: "Damek Jatuh ke Jurang!",
              text: "Petunjuk Nala: \"Tiupan pelan menghasilkan tekanan udara kecil sehingga damek kalah oleh gaya gravitasi. Coba tiup kuat dan lurus sejajar tombol!\"",
              onRetry: () => {
                dart.remove();
                locked = false;
                fireBtn.disabled = false;
              }
            });
          }, 420);
        } else if (aimMode === "kuat_atas") {
          dart.style.opacity = "0";
          dlg.setText("Satya", "Waduh! Tenaganya sudah kuat, tapi bidikannya mendongak ke langit!");
          addTimer(() => {
            A().SFX.fail();
            G().showRewardPopup({
              success: false,
              title: "Damek Melambung Terlalu Tinggi!",
              text: "Petunjuk Nala: \"Arahkan tabung sumpit lurus sejajar sasaran agar tekanan udara mendorong damek tepat ke tombol!\"",
              onRetry: () => {
                dart.remove();
                locked = false;
                fireBtn.disabled = false;
              }
            });
          }, 420);
        } else {
          dart.remove();
          A().SFX.hitTarget();
          A().SFX.switchClick();
          switchImg.src = "04_stage3_desa/mg4_sumpit/tombol_on.webp";
          switchImg.alt = "Sakelar Jembatan ON";
          switchLabel.textContent = "Sakelar: ON ✓";
          switchLabel.style.borderColor = "#7ee081";
          switchLabel.style.color = "#7ee081";
          setInstruction("Tepat sasaran! Sakelar ON dan jembatan turun!");
          G().setBackground("04_stage3_desa/mg4_sumpit/bg_jurang_jembatan_turun.webp");
          dlg.setText("Warga Desa", "TEPAT SASARAN! Sakelar menyala ON dan jembatan gantung langsung turun!");
          addTimer(() => {
            A().SFX.success();
            const already = G().hasBadge("sumpit");
            G().awardBadge("sumpit");
            G().markVillageMissionDone("sumpit");
            G().showRewardPopup({
              success: true,
              badgeImg: badge.unlocked,
              title: already ? "Sudah dikoleksi" : "Lencana Sumpit didapat!",
              text: already
                ? "Lencana Sumpit sudah dikoleksi. Jembatan tetap terbuka aman!"
                : "Lencana Sumpit didapat! Tiupan kuat di tabung sumpit yang lurus menciptakan tekanan udara besar yang melesatkan damek tepat ke sakelar.",
              onContinue: () => onComplete()
            });
          }, 2200);
        }
      }
      addRaf(stepDart);
    }
  }

  // =========================================================================
  // 8. MINI-GAME 5: EGRANG & ALTAR (Satya Berdiri di Atas Egrang!)
  // =========================================================================
  function runEgrangStage(container, onComplete) {
    A().preloadChapter("desa2");
    A().preloadChapter("candi");
    const badge = A().BADGES.egrang;
    const { canvas, bottomBar, setInstruction } = makeLayout(
      container,
      "Kenali pijakan egrang, pilih postur, lalu bantu Satya melangkah kiri & kanan!",
      badge.icon
    );

    G().setBackground("04_stage3_desa/mg5_egrang/bg_rawa_altar.webp");
    const stage = document.createElement("div");
    stage.className = "egrang-stage";
    canvas.appendChild(stage);

    const postures = [
      { id: "bungkuk", label: "Membungkuk & Tergesa", desc: "Badan condong ke depan", thumb: "04_stage3_desa/mg5_egrang/egrang.webp" },
      { id: "tegak", label: "Tegak & Langkah Pendek", desc: "Titik berat tepat di atas pijakan", thumb: "04_stage3_desa/mg5_egrang/egrang.webp" },
      { id: "tinggi", label: "Pijakan Tinggi & Langkah Lebar", desc: "Titik berat tinggi dan mudah oleng", thumb: "04_stage3_desa/mg5_egrang/egrang.webp" }
    ];

    const triedIds = new Set();
    let currentPosture = null;
    let keyHandler = null;

    const guide = document.createElement("div");
    guide.className = "egrang-guide-card";
    const guideTitle = document.createElement("p");
    guideTitle.style.cssText = "margin:0 0 0.5rem;font-weight:700;color:#ffe5a0;";
    guideTitle.textContent = "Ketuk bagian pijakan kaki di bawah batang egrang bambu!";

    const imgWrap = document.createElement("div");
    imgWrap.className = "egrang-guide-img-wrap";
    const guideImg = document.createElement("img");
    guideImg.src = "04_stage3_desa/mg5_egrang/3_20261206_181258_0002.webp";
    guideImg.alt = "Ilustrasi dua egrang bambu";

    const pijakanBtn = document.createElement("button");
    pijakanBtn.type = "button";
    pijakanBtn.className = "egrang-pijakan-hotspot touch-target";
    pijakanBtn.textContent = "Pijakan Kaki";
    pijakanBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      guide.remove();
      showPosturePanel();
    });

    imgWrap.append(guideImg, pijakanBtn);
    guide.append(guideTitle, imgWrap);
    stage.appendChild(guide);

    const dlg = createDialogBox(
      "Nala",
      "Sebelum melewati rawa berlumpur menuju altar batu, kenali dulu pijakan kaki egrangnya!",
      null,
      null
    );
    bottomBar.appendChild(dlg.wrap);

    function showPosturePanel() {
      if (keyHandler) {
        document.removeEventListener("keydown", keyHandler);
        keyHandler = null;
      }
      dlg.wrap.classList.add("is-slid-out");
      const old = stage.querySelector(".abc-choice-panel");
      if (old) old.remove();
      const panel = createAbcPanel("Pilih Postur Satya di Atas Egrang", postures, triedIds, (item) => {
        panel.remove();
        currentPosture = item;
        startWalk();
      });
      stage.appendChild(panel);
    }

    function startWalk() {
      stage.replaceChildren();
      triedIds.add(currentPosture.id);
      setInstruction("Ketuk Langkah Kiri & Kanan bergantian (atau tombol panah ← / →)!");

      const walkWrap = document.createElement("div");
      walkWrap.className = "egrang-walker-wrap";

      const status = document.createElement("div");
      status.style.cssText = "text-align:center;font-weight:700;color:#ffe5a0;background:rgba(8,16,32,0.86);padding:0.35rem 0.9rem;border-radius:999px;border:1px solid rgba(255,229,160,0.45);";
      status.textContent = "Langkah 0 / 5 · Ketuk Langkah Kiri dulu (tanpa batas waktu)";

      const track = document.createElement("div");
      track.className = "egrang-track";

      const rider = document.createElement("div");
      rider.className = "egrang-rider-group";
      rider.style.left = "14%";

      const satyaTop = document.createElement("img");
      satyaTop.className = "egrang-satya-top";
      satyaTop.src = "01_karakter/satya petualang/sb_semangat.webp";
      satyaTop.alt = "Satya menjaga keseimbangan di atas egrang";

      const stilts = document.createElement("img");
      stilts.className = "egrang-stilts-bottom";
      stilts.src = "04_stage3_desa/mg5_egrang/egrang.webp";
      stilts.alt = "Egrang bambu";

      rider.append(satyaTop, stilts);

      const shadow = document.createElement("div");
      shadow.className = "egrang-step-shadow";
      shadow.style.left = "28%";

      const mud = document.createElement("img");
      mud.className = "egrang-mud-img hidden";
      mud.src = "04_stage3_desa/mg5_egrang/efek_lumpur.webp";
      mud.alt = "";

      track.append(shadow, rider, mud);

      const btnBar = document.createElement("div");
      btnBar.style.cssText = "display:flex;gap:0.85rem;flex-wrap:wrap;justify-content:center;";
      const leftBtn = createSpriteButton(A().UI.mulai, A().UI.mulaiH, "Langkah Kiri", () => doStep("left"));
      const rightBtn = createSpriteButton(A().UI.lanjut, A().UI.lanjutH, "Langkah Kanan", () => doStep("right"));
      btnBar.append(leftBtn, rightBtn);

      walkWrap.append(status, track, btnBar);
      stage.appendChild(walkWrap);

      let stepCount = 0;
      let expected = "left";
      let locked = false;

      keyHandler = (e) => {
        if (paused) return;
        if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") doStep("left");
        else if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") doStep("right");
      };
      document.addEventListener("keydown", keyHandler);

      function doStep(side) {
        if (locked) return;
        if (currentPosture.id !== "tegak") {
          locked = true;
          satyaTop.src = "01_karakter/satya petualang/sb_kaget.webp";
          rider.classList.add(currentPosture.id === "bungkuk" ? "is-tilted-right" : "is-tilted-left");
          mud.style.left = rider.style.left;
          mud.classList.remove("hidden");
          A().SFX.mudSplash();
          addTimer(() => {
            A().SFX.fail();
            G().showRewardPopup({
              success: false,
              title: currentPosture.id === "bungkuk" ? "Tubuh Condong ke Depan!" : "Egrang Terlalu Tinggi & Oleng!",
              text: "Petunjuk Nala: \"Agar seimbang, jaga badan tetap tegak sehingga titik berat tubuh berada tepat di atas pijakan!\"",
              onRetry: () => {
                locked = false;
                showPosturePanel();
              }
            });
          }, 950);
          return;
        }

        if (side !== expected) {
          satyaTop.src = "01_karakter/satya petualang/sb_pusing.webp";
          mud.style.left = rider.style.left;
          mud.classList.remove("hidden");
          rider.classList.add(side === "left" ? "is-tilted-left" : "is-tilted-right");
          A().SFX.mudSplash();
          status.textContent = `Oleng! Gunakan kaki ${expected === "left" ? "Kiri" : "Kanan"} berikutnya.`;
          addTimer(() => {
            satyaTop.src = "01_karakter/satya petualang/sb_semangat.webp";
            rider.classList.remove("is-tilted-left", "is-tilted-right");
            mud.classList.add("hidden");
          }, 420);
          return;
        }

        A().SFX.stepWood();
        stepCount += 1;
        expected = expected === "left" ? "right" : "left";
        const pct = 14 + stepCount * 14;
        rider.style.left = `${pct}%`;
        shadow.style.left = `${Math.min(86, pct + 14)}%`;
        status.textContent = `Langkah ${stepCount} / 5 · Berikutnya: Langkah ${expected === "left" ? "Kiri" : "Kanan"}`;

        if (stepCount >= 5) {
          locked = true;
          satyaTop.src = "01_karakter/satya petualang/sb_bahagia.webp";
          if (keyHandler) {
            document.removeEventListener("keydown", keyHandler);
            keyHandler = null;
          }
          addTimer(showAltarPlacement, 520);
        }
      }
    }

    let activeDragGhost = null;
    let activeDropArena = null;

    function showAltarPlacement() {
      setInstruction("Tahan & seret 5 simbol budaya ke 5 lubang di atas altar batu!");
      stage.replaceChildren();
      dlg.wrap.classList.add("is-slid-out");

      const dropArena = document.createElement("div");
      dropArena.className = "altar-drop-arena";
      activeDropArena = dropArena;

      // 5 circular socket coordinates relative to #interactive-stage matching bg_rawa_altar.webp
      const slotCoords = [
        { left: "51.5%", top: "23.6%" },
        { left: "54.8%", top: "23.6%" },
        { left: "58.1%", top: "23.6%" },
        { left: "61.4%", top: "23.6%" },
        { left: "64.7%", top: "23.6%" }
      ];

      const placed = new Set();
      let selectedSym = null;
      const syms = [
        { id: "perahu", img: A().BADGES.perahu.symbol, label: "Perahu" },
        { id: "angklung", img: A().BADGES.angklung.symbol, label: "Angklung" },
        { id: "rumah", img: A().BADGES.rumah.symbol, label: "Rumah Gadang" },
        { id: "sumpit", img: A().BADGES.sumpit.symbol, label: "Sumpit" },
        { id: "egrang", img: A().BADGES.egrang.symbol, label: "Egrang" }
      ];
      const chipEls = {};
      const slotEls = [];

      function placeIntoSlot(sym, slotEl) {
        if (!sym || placed.has(sym.id) || slotEl.dataset.filled === "true") return;
        placed.add(sym.id);
        slotEl.dataset.filled = "true";
        slotEl.classList.remove("is-hover");
        slotEl.classList.add("is-filled");
        slotEl.innerHTML = `<img src="${sym.img}" alt="${sym.label}">`;
        if (chipEls[sym.id]) {
          chipEls[sym.id].classList.remove("is-selected");
          chipEls[sym.id].classList.add("is-placed");
        }
        selectedSym = null;
        A().SFX.switchClick();

        if (placed.size === syms.length) {
          addTimer(() => {
            A().SFX.success();
            const already = G().hasBadge("egrang");
            G().awardBadge("egrang");
            G().markVillageMissionDone("egrang");
            G().showRewardPopup({
              success: true,
              badgeImg: badge.unlocked,
              title: already ? "Sudah dikoleksi" : "Lencana Egrang didapat!",
              text: already
                ? "Lencana Egrang sudah dikoleksi. Kelima simbol budaya telah diletakkan di altar!"
                : "Lencana Egrang didapat! Badan tegak menjaga titik beratmu tetap seimbang di atas pijakan egrang.",
              onContinue: () => onComplete()
            });
          }, 550);
        }
      }

      slotCoords.forEach((pos, idx) => {
        const slot = document.createElement("button");
        slot.type = "button";
        slot.className = "altar-hole-slot";
        slot.style.left = pos.left;
        slot.style.top = pos.top;
        slot.setAttribute("aria-label", `Lubang altar ${idx + 1}`);
        slot.addEventListener("click", (e) => {
          e.stopPropagation();
          if (selectedSym) placeIntoSlot(selectedSym, slot);
        });
        dropArena.appendChild(slot);
        slotEls.push(slot);
      });

      const tray = document.createElement("div");
      tray.className = "altar-drag-tray";
      tray.innerHTML =
        `<p style="margin:0;font-size:0.84rem;color:#ffe5a0;font-family:Montserrat,sans-serif;font-weight:700;text-align:center;">Tahan &amp; seret (atau ketuk) kelima simbol budaya ke lubang altar di atas</p>`;

      const row = document.createElement("div");
      row.className = "altar-symbols-row";

      function hitSlot(clientX, clientY) {
        let best = null;
        let bestDist = 66;
        for (const sl of slotEls) {
          if (sl.dataset.filled === "true") continue;
          const r = sl.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const d = Math.hypot(clientX - cx, clientY - cy);
          if (d < bestDist) {
            bestDist = d;
            best = sl;
          }
        }
        return best;
      }

      syms.forEach((s) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "altar-symbol-btn touch-target";
        b.innerHTML = `<img src="${s.img}" alt="${s.label}" style="width:46px;height:46px;object-fit:contain;pointer-events:none;"><span style="font-size:0.74rem;font-weight:700;pointer-events:none;">${s.label}</span>`;

        b.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          if (placed.has(s.id)) return;
          b.setPointerCapture(e.pointerId);
          const startX = e.clientX;
          const startY = e.clientY;
          let moved = false;

          const onMove = (ev) => {
            if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6) {
              moved = true;
              if (!activeDragGhost) {
                activeDragGhost = document.createElement("img");
                activeDragGhost.className = "altar-drag-ghost";
                activeDragGhost.src = s.img;
                document.body.appendChild(activeDragGhost);
              }
            }
            if (moved && activeDragGhost) {
              activeDragGhost.style.left = `${ev.clientX}px`;
              activeDragGhost.style.top = `${ev.clientY}px`;
              const target = hitSlot(ev.clientX, ev.clientY);
              slotEls.forEach((sl) => sl.classList.toggle("is-hover", sl === target));
            }
          };

          const onUp = (ev) => {
            b.removeEventListener("pointermove", onMove);
            b.removeEventListener("pointerup", onUp);
            b.removeEventListener("pointercancel", onUp);
            slotEls.forEach((sl) => sl.classList.remove("is-hover"));
            if (activeDragGhost) {
              activeDragGhost.remove();
              activeDragGhost = null;
            }
            if (moved) {
              const target = hitSlot(ev.clientX, ev.clientY);
              if (target) placeIntoSlot(s, target);
            } else {
              selectedSym = s;
              Object.values(chipEls).forEach((el) => el.classList.toggle("is-selected", el === b));
            }
          };

          b.addEventListener("pointermove", onMove);
          b.addEventListener("pointerup", onUp);
          b.addEventListener("pointercancel", onUp);
        });

        chipEls[s.id] = b;
        row.appendChild(b);
      });

      tray.appendChild(row);
      dropArena.appendChild(tray);
      container.appendChild(dropArena);
    }

    activeCleanup = () => {
      if (activeDropArena) {
        activeDropArena.remove();
        activeDropArena = null;
      }
      if (activeDragGhost) {
        activeDragGhost.remove();
        activeDragGhost = null;
      }
      if (keyHandler) {
        document.removeEventListener("keydown", keyHandler);
        keyHandler = null;
      }
    };
  }

  // =========================================================================
  // 9. BABAK 4: CANDI CLIMAX
  // =========================================================================
  function runCandiStage(container, onComplete) {
    A().preloadChapter("candi");
    A().preloadChapter("epilog");
    const { canvas, bottomBar, setInstruction } = makeLayout(
      container,
      "Pilih kenangan desa yang ingin Satya ceritakan kepada Bhuto."
    );

    G().setBackground("05_stage4_klimaks_candi/bg_candi_gelap.webp");

    const energyLayer = document.createElement("div");
    energyLayer.className = "candi-energy-layer";
    canvas.appendChild(energyLayer);

    const bhutoImg = document.createElement("img");
    bhutoImg.className = "candi-bhuto-sprite";
    bhutoImg.src = "01_karakter/bhuto/marah.webp";
    bhutoImg.alt = "Bhuto penjaga budaya";

    const aura1 = document.createElement("img");
    aura1.className = "forest-actor-img";
    aura1.src = "05_stage4_klimaks_candi/efek aura gelap Buto_1.webp";
    const aura2 = document.createElement("img");
    aura2.className = "forest-actor-img";
    aura2.style.opacity = "0.7";
    aura2.src = "05_stage4_klimaks_candi/efek aura gelap bhuto_2.webp";

    const keris = document.createElement("img");
    keris.className = "candi-keris-center";
    keris.src = "05_stage4_klimaks_candi/keris_redup_5_lekukan.webp";
    keris.alt = "Keris Luk 5 masih redup";

    energyLayer.append(aura1, aura2, bhutoImg, keris);

    const memories = [
      {
        id: "perahu",
        label: "Perahu Cadik",
        icon: A().BADGES.perahu.symbol,
        line: "Waktu menyeberang sungai, aku belajar Perahu Cadik yang lebar mampu mengapung membawa beban bersama."
      },
      {
        id: "angklung",
        label: "Angklung",
        icon: A().BADGES.angklung.symbol,
        line: "Waktu di balai desa, aku dengar bambu kecil bergetar cepat menghasilkan nada tinggi yang mengusir kabut."
      },
      {
        id: "rumah",
        label: "Rumah Gadang",
        icon: A().BADGES.rumah.symbol,
        line: "Waktu hujan turun, aku lihat airnya mengikuti lekuk atap gonjong. Aku mau teman-temanku juga tahu."
      },
      {
        id: "sumpit",
        label: "Sumpit Dayak",
        icon: A().BADGES.sumpit.symbol,
        line: "Di jurang desa, aku lihat tekanan udara di tabung sumpit yang utuh sanggup melesatkan damek ke tombol jembatan."
      },
      {
        id: "egrang",
        label: "Egrang",
        icon: A().BADGES.egrang.symbol,
        line: "Saat melewati rawa dengan egrang, aku belajar berdiri tegak menjaga keseimbangan."
      }
    ];

    const dlg = createDialogBox(
      "Bhuto",
      "RAAAWRRR!! Berhenti di situ! Jangan berani mengambil pusaka desa ini!",
      "Ceritakan",
      () => showMemoryChoice()
    );
    bottomBar.appendChild(dlg.wrap);

    function showMemoryChoice() {
      dlg.wrap.classList.add("is-slid-out");
      const memWrap = document.createElement("div");
      memWrap.className = "epilog-panel";
      memWrap.innerHTML = `<h3 style="margin:0 0 0.65rem;color:#ffd479;text-align:center;font-family:Montserrat,sans-serif;">Pilih Kenangan untuk Diceritakan kepada Bhuto</h3>`;
      const grid = document.createElement("div");
      grid.className = "candi-memory-grid";
      memories.forEach((m) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "candi-memory-btn touch-target";
        b.innerHTML = `<img src="${m.icon}" alt=""><span>${m.label}</span>`;
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          G().setCandiMemory(m.id);
          memWrap.remove();
          showSatyaPromise(m.line);
        });
        grid.appendChild(b);
      });
      memWrap.appendChild(grid);
      energyLayer.appendChild(memWrap);
    }

    function showSatyaPromise(line) {
      setInstruction("Ulurkan tangan dan ucapkan janji Satya kepada Bhuto.");
      bhutoImg.src = "01_karakter/bhuto/Biasa.webp";
      dlg.wrap.classList.remove("is-slid-out");
      dlg.setText(
        "Satya",
        `${line} Aku tidak akan mengambil apa pun, Bhuto. Aku berjanji akan merawat dan menceritakan semua ilmu ini saat pulang nanti!`
      );
      dlg.actions.replaceChildren(
        createSpriteButton(A().UI.mulai, A().UI.mulaiH, "Ulurkan Tangan", () => {
          playClimaxSequence();
        })
      );
    }

    function playClimaxSequence() {
      setInstruction("Kelima luk Keris menyala bersamaan!");
      dlg.wrap.classList.add("is-slid-out");
      aura1.remove();
      aura2.remove();
      bhutoImg.remove();
      keris.classList.add("hidden");

      const handImg = document.createElement("img");
      handImg.className = "forest-actor-img";
      handImg.style.left = "32%";
      handImg.style.maxWidth = "40%";
      handImg.src = "05_stage4_klimaks_candi/satya mengulurkan tangan.webp";
      handImg.alt = "Satya mengulurkan tangan";
      energyLayer.appendChild(handImg);

      const bhutoShockImg = document.createElement("img");
      bhutoShockImg.className = "forest-actor-img";
      bhutoShockImg.style.left = "68%";
      bhutoShockImg.style.maxWidth = "44%";
      bhutoShockImg.src = "01_karakter/bhuto/Biasa.webp";
      bhutoShockImg.alt = "Bhuto mendengarkan Satya";
      energyLayer.appendChild(bhutoShockImg);

      addTimer(() => {
        bhutoShockImg.src = "05_stage4_klimaks_candi/bhuto kaget & terharu_.webp";
        bhutoShockImg.alt = "Bhuto terkejut dan terharu";
      }, 900);

      addTimer(() => {
        handImg.remove();
        bhutoShockImg.remove();
        keris.classList.remove("hidden");
        const orbs = [
          { src: "05_stage4_klimaks_candi/energi_angklung.webp", left: "16%", top: "24%" },
          { src: "05_stage4_klimaks_candi/energi_rumah.webp", left: "82%", top: "24%" },
          { src: "05_stage4_klimaks_candi/energi_sumpit.webp", left: "16%", top: "74%" },
          { src: "05_stage4_klimaks_candi/energi_egrang.webp", left: "82%", top: "74%" },
          { src: "05_stage4_klimaks_candi/energi_ketulusan.webp", left: "50%", top: "14%" }
        ].map((o) => {
          const img = document.createElement("img");
          img.className = "candi-energy-orb";
          img.src = o.src;
          img.style.left = o.left;
          img.style.top = o.top;
          energyLayer.appendChild(img);
          return img;
        });

        addTimer(() => {
          orbs.forEach((img) => {
            img.style.left = "50%";
            img.style.top = "50%";
            img.style.transform = "translate(-50%, -50%) scale(0.45)";
            img.style.opacity = "0.15";
          });
        }, 120);

        addTimer(() => {
          orbs.forEach((img) => img.remove());
          A().SFX.success();
          const burst = document.createElement("img");
          burst.className = "forest-actor-img";
          burst.src = "05_stage4_klimaks_candi/efek_lima_cahaya_luk.webp";
          energyLayer.appendChild(burst);
          keris.src = "05_stage4_klimaks_candi/keris_menyala_5_lekukan_.webp";
          keris.alt = "Kelima luk Keris menyala bersamaan";
          G().setBackground("05_stage4_klimaks_candi/bg_candi_hangat.webp");
        }, 1050);

        addTimer(() => {
          energyLayer.replaceChildren();
          const duo = document.createElement("img");
          duo.className = "forest-actor-img";
          duo.src = "05_stage4_klimaks_candi/Satya & bhuto_.webp";
          energyLayer.appendChild(duo);

          dlg.wrap.classList.remove("is-slid-out");
          dlg.setText(
            "Bhuto",
            "Kelima cahaya luk menyala bersamaan... Maafkan aku sudah menakuti kalian. Keseimbangan telah kembali."
          );
          dlg.actions.replaceChildren(
            createSpriteButton(A().UI.lanjut, A().UI.lanjutH, "Lanjut", () => {
              duo.remove();
              keris.classList.add("hidden");
              G().setBackground("05_stage4_klimaks_candi/momen bertiga.webp");
              dlg.setText("Bhuto", "Gunakan cahaya Keris Luk 5 ini untuk membuka jalan pulangmu, Satya.");
              dlg.actions.replaceChildren(
                createSpriteButton(A().UI.lanjut, A().UI.lanjutH, "Pulang", () => {
                  onComplete();
                })
              );
            })
          );
        }, 2400);
      }, 2700);
    }
  }

  // =========================================================================
  // 10. BABAK 5: EPILOG & PAMERAN FLASHCARD BUDAYA-FISIKA
  // =========================================================================
  function runEpilogStage(container, onComplete) {
    A().preloadChapter("epilog");
    const { canvas, bottomBar, setInstruction } = makeLayout(
      container,
      "Cahaya Keris Luk 5 membuka portal pulang menuju museum..."
    );

    G().setBackground("06_stage5_epilog_museum/museum tanpa keris.webp");
    const portalImg = document.createElement("img");
    portalImg.className = "forest-actor-img";
    portalImg.src = "06_stage5_epilog_museum/portal awal.webp";
    portalImg.alt = "Portal cahaya Keris Luk 5";
    canvas.appendChild(portalImg);

    const viewedCards = new Set();

    const dlg = createDialogBox("", "", null, null);
    dlg.wrap.classList.add("is-slid-out");
    bottomBar.appendChild(dlg.wrap);

    // Fase 1: Animasi portal keluar murni dengan tempo sinematik yang jelas
    G().playSfx("audio/sfx/masuk dimensi.mp3");
    const satyaReturnActor = document.createElement("img");
    satyaReturnActor.className = "forest-actor-img is-breathing hidden";
    satyaReturnActor.src = "01_karakter/satya petualang/sb_senyum.webp";
    satyaReturnActor.alt = "Satya keluar dari portal";
    satyaReturnActor.style.height = "clamp(220px, 68vh, 520px)";
    satyaReturnActor.style.zIndex = "5";
    canvas.appendChild(satyaReturnActor);

    let guruPortrait = null;

    addTimer(() => {
      portalImg.src = "06_stage5_epilog_museum/portal terbuka_.webp";
      satyaReturnActor.classList.remove("hidden");
      setInstruction("Satya melangkah keluar dari portal kembali ke museum!");
    }, 2200);
    addTimer(() => {
      portalImg.src = "06_stage5_epilog_museum/portal menghilang_.webp";
      satyaReturnActor.src = "01_karakter/satya sd/sb_kaget.webp";
      setInstruction("Gerbang portal cahaya mulai menutup perlahan...");
    }, 4600);
    addTimer(() => {
      portalImg.remove();
      satyaReturnActor.remove();
      G().setBackground("06_stage5_epilog_museum/museum dengan keris_.webp");
      showIbuGuruGreeting();
    }, 6800);

    function showIbuGuruGreeting() {
      setInstruction("Portal telah tertutup. Dengarkan sapaan Ibu Guru!");
      guruPortrait = document.createElement("img");
      guruPortrait.className = "forest-actor-img is-breathing is-portrait-right";
      guruPortrait.src = "01_karakter/guru_museum/khawatir.webp";
      guruPortrait.alt = "Ibu Guru Museum";
      container.appendChild(guruPortrait);

      dlg.wrap.classList.remove("is-slid-out");
      dlg.setText(
        "Ibu Guru",
        "Satya! Dari mana saja kamu? Ibu dan teman-teman mencarimu! Wah, kamu sedang mengamati koleksi Keris Luk 5, ya?"
      );
      dlg.actions.replaceChildren(
        createSpriteButton(A().UI.lanjut, A().UI.lanjutH, "Jawab Ibu Guru", () => {
          showSatyaReturnDialog();
        })
      );
    }

    function showSatyaReturnDialog() {
      if (guruPortrait) {
        guruPortrait.src = "01_karakter/guru_museum/bangga.webp";
      }
      const satyaSd = document.createElement("img");
      satyaSd.className = "forest-actor-img is-breathing is-portrait";
      satyaSd.src = "01_karakter/satya sd/sb_bahagia.webp";
      satyaSd.alt = "Satya kembali berseragam SD";
      container.appendChild(satyaSd);

      dlg.setText(
        "Satya",
        "I-iya, Bu! Ternyata warisan budaya Indonesia itu keren sekali! Di balik seni dan budayanya ada banyak rahasia ilmu fisika!"
      );
      dlg.actions.replaceChildren(
        createSpriteButton(A().UI.lanjut, A().UI.lanjutH, "Lihat Pameran", () => {
          satyaSd.remove();
          if (guruPortrait) {
            guruPortrait.remove();
            guruPortrait = null;
          }
          showKerisAndCards();
        })
      );
    }

    function showKerisAndCards() {
      setInstruction("Pameran Budaya & Fisika · Klik kartu flashcard untuk membaliknya!");
      container.querySelectorAll(".forest-actor-img").forEach((el) => el.remove());
      canvas.querySelectorAll(".forest-actor-img").forEach((el) => el.remove());
      G().setBackground("06_stage5_epilog_museum/museum pameran_.webp");
      dlg.wrap.classList.add("is-slid-out");

      const panel = document.createElement("div");
      panel.className = "epilog-panel";
      panel.innerHTML =
        `<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.4rem;">` +
        `<h3 style="margin:0;color:#ffd479;font-family:Montserrat,sans-serif;">Pameran Flashcard Budaya &amp; Fisika Nusantara</h3>` +
        `<img src="06_stage5_epilog_museum/keris cahaya emas.webp" alt="Keris cahaya emas" style="height:38px;border-radius:8px;object-fit:contain;">` +
        `</div>` +
        `<p style="margin:0 0 0.55rem;font-size:0.83rem;color:#dceaff;">Klik kartu untuk membalik flashcard (Depan: Budaya &amp; Seni · Belakang: Konsep Fisika), lalu lanjutkan ke <strong>Post-Test</strong>!</p>`;

      const grid = document.createElement("div");
      grid.className = "physics-cards-grid";

      const detailBox = document.createElement("div");
      detailBox.style.cssText = "margin-top:0.6rem;min-height:4rem;padding:0.65rem 0.9rem;border-radius:12px;background:rgba(255,255,255,0.07);border:1px solid rgba(255,229,160,0.35);font-size:0.84rem;line-height:1.45;display:flex;align-items:center;";
      detailBox.textContent = "Ketuk salah satu kartu di atas untuk membalik flashcard dan membaca kisah budaya & seninya!";

      const footerRow = document.createElement("div");
      footerRow.style.cssText = "margin-top:0.65rem;display:flex;flex-wrap:wrap;gap:0.55rem;justify-content:center;";

      const postTestBtn = createSpriteButton(A().UI.lanjut, A().UI.lanjutH, "Post-Test", () => {
        onComplete("posttest");
      });
      postTestBtn.disabled = true;

      const badgesBtn = createPillButton("Koleksi Lencana", () => G().openCollectionModal());
      const replayBtn = createPillButton("Ulangi Tantangan Desa", () => onComplete("replay_desa"));

      Object.values(A().BADGES).forEach((b) => {
        const cardBtn = document.createElement("button");
        cardBtn.type = "button";
        cardBtn.className = "flashcard-btn physics-card-btn touch-target";
        cardBtn.setAttribute("aria-pressed", "false");
        cardBtn.innerHTML =
          `<div class="flashcard-inner">` +
          `<div class="flashcard-face flashcard-front">` +
          `<img class="card-thumb" src="${b.card}" alt="${b.cultureTitle}">` +
          `<img class="card-icon" src="${b.symbol}" alt="">` +
          `<strong style="font-size:0.78rem;color:#ffe5a0;">${b.name.replace("Lencana ", "")}</strong>` +
          `<span style="font-size:0.66rem;color:#9fd8ff;">${b.cultureOrigin}</span>` +
          `</div>` +
          `<div class="flashcard-face flashcard-back">` +
          `<img class="card-icon" src="${b.icon}" alt="${b.physicsTitle}">` +
          `<strong style="font-size:0.74rem;color:#6be2ff;line-height:1.25;">${b.physicsTitle}</strong>` +
          `<span style="font-size:0.66rem;color:#e8f3ff;line-height:1.3;">${b.summary}</span>` +
          `</div>` +
          `</div>`;
        cardBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const flipped = cardBtn.classList.toggle("is-flipped");
          cardBtn.setAttribute("aria-pressed", String(flipped));
          viewedCards.add(b.id);
          cardBtn.classList.add("is-viewed");
          A().SFX.switchClick();
          detailBox.innerHTML =
            `<span><strong style="color:#ffd479;">${b.cultureTitle}:</strong> ${b.cultureSummary} <em style="color:#8be9ff;">(Balik kartu untuk konsep fisika!)</em></span>`;
          postTestBtn.disabled = false;
        });
        grid.appendChild(cardBtn);
      });

      footerRow.append(badgesBtn, replayBtn, postTestBtn);
      panel.append(grid, detailBox, footerRow);
      canvas.appendChild(panel);
    }
  }

  // =========================================================================
  // 11. POST-TEST BUDAYA & FISIKA (Sambung-Menyambung + Puzzle + Kuis + Skor)
  // =========================================================================
  function runPostTestStage(container, onComplete) {
    A().preloadChapter("epilog");
    const { canvas, bottomBar, setInstruction } = makeLayout(
      container,
      "Post-Test · Uji pemahamanmu tentang budaya & fisika Nusantara!"
    );

    G().setBackground("06_stage5_epilog_museum/museum pameran_.webp");
    const panel = document.createElement("div");
    panel.className = "assessment-panel";
    canvas.appendChild(panel);

    const dlg = createDialogBox(
      "Ibu Guru",
      "Ayo selesaikan 3 bagian Post-Test: menyambungkan budaya dengan fisikanya, menyusun puzzle desa, dan menjawab kuis evaluasi!",
      null,
      null
    );
    bottomBar.appendChild(dlg.wrap);

    let postScore = 0;
    const totalPoints = 5; // 1 connect + 1 puzzle + 3 quiz questions

    // PART 1: Connect Budaya <-> Fisika (with interactive SVG lines!)
    function renderConnectPart() {
      setInstruction("Post-Test (1/3) · Hubungkan 5 warisan budaya dengan konsep fisikanya!");
      const leftItems = [
        { id: "perahu", label: "Perahu Cadik", img: A().BADGES.perahu.symbol },
        { id: "angklung", label: "Angklung Kecil", img: A().BADGES.angklung.symbol },
        { id: "rumah", label: "Atap Gonjong", img: A().BADGES.rumah.symbol },
        { id: "sumpit", label: "Sumpit Dayak", img: A().BADGES.sumpit.symbol },
        { id: "egrang", label: "Egrang Bambu", img: A().BADGES.egrang.symbol }
      ];
      const rightItems = [
        { id: "tekanan", label: "Tekanan Udara & Gerak Lurus", img: A().BADGES.sumpit.icon },
        { id: "apung", label: "Gaya Apung (Archimedes)", img: A().BADGES.perahu.icon },
        { id: "berat", label: "Titik Berat & Titik Tumpu", img: A().BADGES.egrang.icon },
        { id: "bunyi", label: "Getaran & Frekuensi Tinggi", img: A().BADGES.angklung.icon },
        { id: "gravitasi", label: "Gravitasi & Bidang Miring", img: A().BADGES.rumah.icon }
      ];
      const answers = {
        perahu: "apung",
        angklung: "bunyi",
        rumah: "gravitasi",
        sumpit: "tekanan",
        egrang: "berat"
      };

      const links = new Map();
      let picked = null;
      let verified = false;

      panel.innerHTML =
        `<div class="assessment-progress-track"><div class="assessment-progress-fill" style="width:20%"></div></div>` +
        `<h3 style="margin:0 0 0.25rem;color:#ffd479;font-family:Montserrat,sans-serif;text-align:center;">Bagian 1/3 · Sambungkan Budaya dengan Fisikanya</h3>` +
        `<p id="pt-conn-status" style="margin:0 0 0.65rem;font-size:0.84rem;color:#dceaff;text-align:center;">Ketuk satu titik di kolom kiri, lalu ketuk pasangannya di kolom kanan.</p>` +
        `<div id="pt-conn-board" style="position:relative;display:grid;grid-template-columns:1fr 60px 1fr;gap:0.4rem;align-items:stretch;">` +
        `<svg id="pt-conn-svg" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;"></svg>` +
        `<div id="pt-left" style="display:grid;gap:0.4rem;"></div>` +
        `<div></div>` +
        `<div id="pt-right" style="display:grid;gap:0.4rem;"></div>` +
        `</div>` +
        `<div id="pt-conn-foot" style="margin-top:0.75rem;display:flex;justify-content:center;gap:0.65rem;"></div>`;

      const board = panel.querySelector("#pt-conn-board");
      const svg = panel.querySelector("#pt-conn-svg");
      const leftCol = panel.querySelector("#pt-left");
      const rightCol = panel.querySelector("#pt-right");
      const statusEl = panel.querySelector("#pt-conn-status");
      const footEl = panel.querySelector("#pt-conn-foot");

      const checkBtn = createSpriteButton(A().UI.mulai, A().UI.mulaiH, "Periksa", () => {
        if (verified) {
          renderPuzzlePart();
          return;
        }
        const ok = Object.entries(answers).every(([l, r]) => links.get(l) === r);
        if (!ok) {
          A().SFX.fail();
          statusEl.innerHTML = `<span style="color:#ff9b8c;">Ada pasangan yang belum tepat — periksa garisnya dan sambung ulang ya!</span>`;
          return;
        }
        verified = true;
        postScore += 1;
        A().SFX.success();
        statusEl.innerHTML = `<span style="color:#7ee081;">Semua 5 pasangan Budaya & Fisika benar! (+1 poin)</span>`;
        checkBtn.querySelector("span").textContent = "Lanjut Puzzle";
      });
      checkBtn.disabled = true;
      footEl.appendChild(checkBtn);

      function redraw() {
        const bRect = board.getBoundingClientRect();
        svg.setAttribute("viewBox", `0 0 ${bRect.width} ${bRect.height}`);
        svg.replaceChildren();
        const colors = ["#6be2ff", "#7ee081", "#ffd479", "#ff8dc7", "#a78bfa"];
        let ci = 0;
        for (const [lId, rId] of links) {
          const lNode = leftCol.querySelector(`[data-id="${lId}"] .connect-node`);
          const rNode = rightCol.querySelector(`[data-id="${rId}"] .connect-node`);
          if (!lNode || !rNode) continue;
          const lr = lNode.getBoundingClientRect();
          const rr = rNode.getBoundingClientRect();
          const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
          line.setAttribute("x1", String(lr.left + lr.width / 2 - bRect.left));
          line.setAttribute("y1", String(lr.top + lr.height / 2 - bRect.top));
          line.setAttribute("x2", String(rr.left + rr.width / 2 - bRect.left));
          line.setAttribute("y2", String(rr.top + rr.height / 2 - bRect.top));
          line.setAttribute("stroke", colors[ci++ % colors.length]);
          line.setAttribute("stroke-width", "4");
          line.setAttribute("stroke-linecap", "round");
          svg.appendChild(line);
        }
      }

      function makeRow(side, item) {
        const row = document.createElement("div");
        row.className = "connect-row";
        row.dataset.id = item.id;
        row.style.cursor = "pointer";
        const img = document.createElement("img");
        img.src = item.img;
        img.alt = "";
        const span = document.createElement("span");
        span.textContent = item.label;
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "connect-node";
        if (side === "left") row.append(img, span, dot);
        else row.append(dot, img, span);

        row.addEventListener("click", (e) => {
          e.stopPropagation();
          if (verified) return;
          if (!picked || picked.side === side) {
            picked = { side, id: item.id };
            board.querySelectorAll(".connect-node").forEach((n) => n.classList.remove("is-selected"));
            dot.classList.add("is-selected");
            statusEl.textContent = `Dipilih: ${item.label}. Sekarang ketuk pasangannya di kolom seberang.`;
            return;
          }
          const lId = side === "left" ? item.id : picked.id;
          const rId = side === "right" ? item.id : picked.id;
          for (const [el, er] of links) {
            if (el === lId || er === rId) links.delete(el);
          }
          links.set(lId, rId);
          picked = null;
          board.querySelectorAll(".connect-node").forEach((n) => n.classList.remove("is-selected"));
          A().SFX.switchClick();
          checkBtn.disabled = links.size !== 5;
          statusEl.textContent = `Terhubung ${links.size} dari 5 pasangan.`;
          redraw();
        });
        return row;
      }

      leftItems.forEach((it) => leftCol.appendChild(makeRow("left", it)));
      rightItems.forEach((it) => rightCol.appendChild(makeRow("right", it)));
    }

    // PART 2: Puzzle Budaya Nusantara (2x2 village.webp)
    function renderPuzzlePart() {
      setInstruction("Post-Test (2/3) · Susun puzzle Desa Tanjung Harapan yang pulih!");
      const cols = 2;
      const rows = 2;
      const imagePath = "mini_games/puzzle/village.webp";
      const pieces = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          pieces.push({
            id: `p_${r}_${c}`,
            row: r,
            col: c,
            bgX: (c / (cols - 1)) * 100,
            bgY: (r / (rows - 1)) * 100
          });
        }
      }
      const completed = new Set();
      let selectedId = null;

      panel.innerHTML =
        `<div class="assessment-progress-track"><div class="assessment-progress-fill" style="width:55%"></div></div>` +
        `<h3 style="margin:0 0 0.25rem;color:#ffd479;font-family:Montserrat,sans-serif;text-align:center;">Bagian 2/3 · Puzzle Desa Tanjung Harapan</h3>` +
        `<p id="pt-puz-status" style="margin:0 0 0.65rem;font-size:0.84rem;color:#dceaff;text-align:center;">Ketuk potongan di kiri, lalu ketuk kotak target bernomor di kanan (0/4).</p>` +
        `<div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;max-width:680px;margin:0 auto;">` +
        `<div class="puzzle-column"><p class="puzzle-column-title">Potongan</p><div id="pt-puz-src" class="puzzle-grid" style="grid-template-columns:repeat(2,1fr);"></div></div>` +
        `<div class="puzzle-column"><p class="puzzle-column-title">Kotak Target</p><div id="pt-puz-dst" class="puzzle-grid puzzle-target-grid" style="grid-template-columns:repeat(2,1fr);"></div></div>` +
        `</div>` +
        `<div id="pt-puz-foot" style="margin-top:0.75rem;display:flex;justify-content:center;"></div>`;

      const srcGrid = panel.querySelector("#pt-puz-src");
      const dstGrid = panel.querySelector("#pt-puz-dst");
      const statusEl = panel.querySelector("#pt-puz-status");
      const footEl = panel.querySelector("#pt-puz-foot");

      const nextBtn = createSpriteButton(A().UI.lanjut, A().UI.lanjutH, "Lanjut Kuis", () => renderQuizPart());
      nextBtn.disabled = true;
      footEl.appendChild(nextBtn);

      const probe = new Image();
      probe.onload = () => {
        const aspect = (probe.naturalWidth / probe.naturalHeight) * rows / cols;
        srcGrid.style.setProperty("--puzzle-piece-aspect", String(aspect));
        dstGrid.style.setProperty("--puzzle-piece-aspect", String(aspect));
      };
      probe.src = imagePath;

      [...pieces].sort(() => Math.random() - 0.5).forEach((p) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "puzzle-piece";
        btn.dataset.pid = p.id;
        btn.style.backgroundImage = `url("${imagePath}")`;
        btn.style.backgroundSize = "200% 200%";
        btn.style.backgroundPosition = `${p.bgX}% ${p.bgY}%`;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (btn.disabled) return;
          selectedId = p.id;
          srcGrid.querySelectorAll(".puzzle-piece").forEach((el) => el.classList.toggle("is-selected", el === btn));
          statusEl.textContent = "Potongan dipilih! Sekarang ketuk kotak target bernomor yang cocok di kanan.";
        });
        srcGrid.appendChild(btn);
      });

      pieces.forEach((p, idx) => {
        const slot = document.createElement("button");
        slot.type = "button";
        slot.className = "puzzle-slot";
        slot.textContent = String(idx + 1);
        slot.addEventListener("click", (e) => {
          e.stopPropagation();
          if (!selectedId || slot.dataset.filled === "true") return;
          if (selectedId !== p.id) {
            A().SFX.fail();
            statusEl.innerHTML = `<span style="color:#ff9b8c;">Posisi kotak belum pas — coba kotak nomor lain!</span>`;
            return;
          }
          slot.textContent = "";
          slot.style.backgroundImage = `url("${imagePath}")`;
          slot.style.backgroundSize = "200% 200%";
          slot.style.backgroundPosition = `${p.bgX}% ${p.bgY}%`;
          slot.dataset.filled = "true";
          slot.classList.add("is-filled");

          const srcBtn = srcGrid.querySelector(`[data-pid="${p.id}"]`);
          if (srcBtn) {
            srcBtn.disabled = true;
            srcBtn.style.backgroundImage = "none";
            srcBtn.classList.add("is-empty");
            srcBtn.classList.remove("is-selected");
          }
          selectedId = null;
          completed.add(p.id);
          A().SFX.switchClick();
          if (completed.size === 4) {
            postScore += 1;
            A().SFX.success();
            statusEl.innerHTML = `<span style="color:#7ee081;">Hebat! Puzzle selesai (+1 poin)!</span>`;
            nextBtn.disabled = false;
          } else {
            statusEl.textContent = `Bagus! ${completed.size}/4 potongan terpasang.`;
          }
        });
        dstGrid.appendChild(slot);
      });
    }

    // PART 3: 3 Final Comprehension Quiz Questions
    function renderQuizPart() {
      const quizItems = [
        {
          icon: A().BADGES.perahu.icon,
          q: "Mengapa Perahu Cadik mampu membawa Satya, Nala, dan peti tanpa tenggelam dibandingkan Jukung?",
          options: [
            { id: "a", label: "Karena lambungnya lebar dan memindahkan banyak air sehingga Gaya Apung besar" },
            { id: "b", label: "Karena warnanya lebih cerah" },
            { id: "c", label: "Karena terbuat dari batu yang berat" }
          ],
          answerId: "a"
        },
        {
          icon: A().BADGES.angklung.icon,
          q: "Apa yang membuat angklung bambu kecil menghasilkan nada lebih tinggi daripada bambu besar?",
          options: [
            { id: "a", label: "Karena bambunya lebih basah" },
            { id: "b", label: "Karena ruang udaranya sempit sehingga bergetar lebih cepat" },
            { id: "c", label: "Karena bambunya retak di bagian samping" }
          ],
          answerId: "b"
        },
        {
          icon: A().BADGES.egrang.icon,
          q: "Saat berjalan memakai egrang agar tidak terjatuh ke lumpur, titik berat tubuh harus berada...",
          options: [
            { id: "a", label: "Jauh di depan pijakan dengan membungkuk" },
            { id: "b", label: "Tepat di atas pijakan egrang (titik tumpu) dengan badan tegak" },
            { id: "c", label: "Setinggi mungkin sambil melangkah sangat lebar" }
          ],
          answerId: "b"
        }
      ];

      let qIdx = 0;

      function showQ() {
        const cur = quizItems[qIdx];
        setInstruction(`Post-Test (3/3) · Kuis Evaluasi ${qIdx + 1} dari ${quizItems.length}`);
        const pct = 70 + Math.round((qIdx / quizItems.length) * 30);
        panel.innerHTML =
          `<div class="assessment-progress-track"><div class="assessment-progress-fill" style="width:${pct}%"></div></div>` +
          `<div style="display:flex;align-items:center;gap:0.65rem;margin-bottom:0.5rem;">` +
          `<img src="${cur.icon}" alt="" style="width:38px;height:38px;object-fit:contain;">` +
          `<h3 style="margin:0;color:#ffd479;font-family:Montserrat,sans-serif;font-size:1rem;">Bagian 3/3 · Kuis Evaluasi (${qIdx + 1}/${quizItems.length})</h3>` +
          `</div>` +
          `<p style="margin:0 0 0.75rem;font-size:0.94rem;color:#f3f7ff;">${cur.q}</p>` +
          `<div id="pt-q-opts" style="display:grid;gap:0.5rem;"></div>` +
          `<div id="pt-q-foot" style="margin-top:0.75rem;display:flex;justify-content:space-between;align-items:center;gap:0.6rem;flex-wrap:wrap;">` +
          `<span id="pt-q-fb" style="font-size:0.86rem;color:#cfe0f5;">Pilih jawaban berdasarkan pengalaman petualanganmu!</span>` +
          `</div>`;

        const optsEl = panel.querySelector("#pt-q-opts");
        const fbEl = panel.querySelector("#pt-q-fb");
        const footEl = panel.querySelector("#pt-q-foot");
        let answered = false;

        cur.options.forEach((opt, oIdx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "assessment-option-btn touch-target";
          btn.innerHTML = `<strong style="color:#ffd479;">${String.fromCharCode(65 + oIdx)}.</strong><span>${opt.label}</span>`;
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (answered) return;
            answered = true;
            if (opt.id === cur.answerId) {
              postScore += 1;
              btn.classList.add("is-correct");
              A().SFX.success();
              fbEl.innerHTML = `<span style="color:#7ee081;">Benar! Pemahamanmu mantap (+1 poin).</span>`;
            } else {
              btn.classList.add("is-wrong");
              A().SFX.fail();
              const rightOpt = cur.options.find((x) => x.id === cur.answerId);
              fbEl.innerHTML = `<span style="color:#ffd479;">Kurang tepat. Jawaban benar: "${rightOpt.label}".</span>`;
            }
            optsEl.querySelectorAll("button").forEach((b) => { b.disabled = true; });
            const nBtn = createSpriteButton(
              A().UI.lanjut,
              A().UI.lanjutH,
              qIdx + 1 < quizItems.length ? "Soal Berikut" : "Lihat Skor",
              () => {
                qIdx += 1;
                if (qIdx < quizItems.length) showQ();
                else showFinalComparison();
              }
            );
            footEl.appendChild(nBtn);
          });
          optsEl.appendChild(btn);
        });
      }
      showQ();
    }

    function showFinalComparison() {
      G().setPosttestScore(postScore, totalPoints);
      const prog = G().getProgress();
      const pre = prog.pretestScore ? `${prog.pretestScore.score}/${prog.pretestScore.total}` : "Belum diambil";
      const badgeCount = Object.values(prog.badges || {}).filter(Boolean).length;

      setInstruction("Post-Test selesai! Lihat perbandingan Pre-Test & Post-Test!");
      A().SFX.success();
      panel.innerHTML =
        `<div class="assessment-progress-track"><div class="assessment-progress-fill" style="width:100%"></div></div>` +
        `<div style="text-align:center;padding:0.4rem 0;">` +
        `<h3 style="margin:0 0 0.5rem;font-family:Montserrat,sans-serif;color:#ffd479;font-size:1.25rem;">Hasil Evaluasi Belajar Satya</h3>` +
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:0.75rem;margin:0.75rem 0 1rem;">` +
        `<div style="padding:0.75rem;border-radius:14px;background:rgba(255,255,255,0.06);border:1px solid rgba(107,226,255,0.4);">` +
        `<div style="font-size:0.78rem;color:#9fd8ff;">Skor Pre-Test (Awal)</div>` +
        `<div style="font-family:Montserrat,sans-serif;font-size:1.45rem;font-weight:700;color:#6be2ff;">${pre}</div></div>` +
        `<div style="padding:0.75rem;border-radius:14px;background:rgba(126,224,129,0.12);border:1px solid rgba(126,224,129,0.55);">` +
        `<div style="font-size:0.78rem;color:#bdf5be;">Skor Post-Test (Akhir)</div>` +
        `<div style="font-family:Montserrat,sans-serif;font-size:1.45rem;font-weight:700;color:#7ee081;">${postScore}/${totalPoints}</div></div>` +
        `<div style="padding:0.75rem;border-radius:14px;background:rgba(255,212,121,0.1);border:1px solid rgba(255,212,121,0.5);">` +
        `<div style="font-size:0.78rem;color:#ffe5a0;">Lencana Budaya</div>` +
        `<div style="font-family:Montserrat,sans-serif;font-size:1.45rem;font-weight:700;color:#ffd479;">${badgeCount}/5</div></div>` +
        `</div>` +
        `<div id="pt-final-actions" style="display:flex;gap:0.65rem;justify-content:center;flex-wrap:wrap;"></div>` +
        `</div>`;

      const actEl = panel.querySelector("#pt-final-actions");
      actEl.append(
        createPillButton("Ulangi Tantangan Desa", () => onComplete("replay_desa")),
        createSpriteButton(A().UI.lanjut, A().UI.lanjutH, "Kredit", () => onComplete("done"))
      );
      dlg.setText("Ibu Guru", "Luar biasa, Satya! Sekarang kamu benar-benar paham rahasia fisika di balik warisan budaya Nusantara!");
    }

    renderConnectPart();
  }

  window.EntropyMiniGames = {
    clearStageWork,
    setPaused,
    runEtalaseStage,
    runHutanBhutoStage,
    runPreTestStage,
    runPerahuStage,
    runDesaHubStage,
    runAngklungStage,
    runRumahStage,
    runSumpitStage,
    runEgrangStage,
    runCandiStage,
    runEpilogStage,
    runPostTestStage
  };
})();
