/* =====================================================================
   p3.js — Persona 3 Reload archive: shared behavior for all pages
   ransom lettering / bg video / sfx / wipe navigation / cursor / clock
   ===================================================================== */
(() => {
  "use strict";
  const page = document.body.dataset.page || "home";

  // QA mode (?qa): skip wipe/cursor for headless screenshot testing
  if (new URLSearchParams(location.search).has("qa"))
    document.documentElement.classList.add("qa");

  /* ---------- ransom lettering ---------- */
  const hash = s => {
    let h = 9;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 387420489);
    return (h ^ h >>> 9) >>> 0;
  };
  document.querySelectorAll("[data-ransom]").forEach(el => {
    const text = el.dataset.ransom;
    el.textContent = "";
    [...text].forEach((c, i) => {
      const sp = document.createElement("span");
      sp.className = "ch";
      sp.textContent = c;
      const h = hash(text + i);
      sp.style.transform =
        `rotate(${(h % 15) - 7}deg) scale(${0.9 + ((h >> 3) % 22) / 100}) translateY(${((h >> 5) % 7) - 3}px)`;
      const v = (h >> 7) % 11;
      if (v === 0) sp.classList.add("box");
      else if (v === 1) sp.classList.add("boxw");
      else if (v === 2) sp.classList.add("blue");
      el.appendChild(sp);
    });
  });

  /* ---------- background videos ---------- */
  // src disimpan di data-src supaya pemasangannya terkendali (bisa ditunda
  // sampai poster tampil), lalu intro/loop dijalankan di semua ukuran layar.
  const loadBgVids = () => {
    document.querySelectorAll("#bg video[data-src]").forEach(v => {
      if (v.dataset.loaded) return;
      v.dataset.loaded = "1";
      v.src = v.dataset.src;
      v.load();
    });
  };
  const playAll = () => document.querySelectorAll("#bg video:not(.loop-idle)").forEach(v => v.play().catch(() => {}));
  loadBgVids();
  playAll();
  addEventListener("pointerdown", playAll, { once: true });

  // seamless underwater loop (frame-exact cut, baked in the file):
  // intro fall plays once from 0, hand-off crossfades to the loop at ~2.4s
  const intro = document.querySelector("[data-intro]");
  if (intro) {
    const loopV = (intro.nextElementSibling && intro.nextElementSibling.tagName === "VIDEO")
      ? intro.nextElementSibling : null;
    let started = false;
    const startIntro = () => {
      if (!loopV || started) return;
      started = true;
      const handoff = parseFloat(intro.dataset.handoff) || 0;
      let handed = false;
      let revealed = false;
      loopV.pause();
      // handoff berlapis: loop naik dulu sampai opak penuh, BARU intro turun.
      // kalau dua-duanya fade bersamaan, alpha gabungan jatuh ~0.75 di tengah
      // dan latar gelap nembus = kedip hitam. ini yang bikin "gelap sebentar".
      const handoffNow = () => {
        if (handed) return;
        handed = true;
        loopV.classList.remove("loop-idle");
        loopV.play().catch(() => {});
        const reveal = () => {
          if (revealed) return;
          revealed = true;
          loopV.style.opacity = "1";                       // loop fade-in .75s
          setTimeout(() => { intro.style.opacity = "0"; }, 420); // intro nyusul belakangan
          setTimeout(() => {
            intro.pause();
            intro.classList.add("loop-idle");              // jangan ke-replay sama playAll
          }, 1300);
        };
        // tunggu frame pertama loop benar-benar tampil, biar gak ada jeda kosong
        if (loopV.requestVideoFrameCallback) loopV.requestVideoFrameCallback(() => reveal());
        setTimeout(reveal, 500);                            // jaring pengaman
      };
      const check = () => {
        if (!handed && intro.duration && intro.currentTime >= handoff) handoffNow();
        if (!handed && intro.paused) intro.play().catch(() => {});
        if (!handed) {
          if (intro.requestVideoFrameCallback) intro.requestVideoFrameCallback(check);
          else requestAnimationFrame(check);
        }
      };
      check();
      intro.addEventListener("ended", handoffNow);
    };
    startIntro();
  }

  /* ---------- skills: background slideshow ---------- */
  // video muter satu putaran → tepi miring menyapu → foto sketch 03 → 04 → 05 → balik video.
  // transisi cuma menggeser tepi background (clip-path) → konten halaman tak pernah tertutup.
  const slotVid = document.getElementById("slot-vid");
  const skillsVid = slotVid ? slotVid.querySelector("video") : null;
  if (slotVid && skillsVid) {
    const photoSlots = [document.getElementById("slot-p1"), document.getElementById("slot-p2")];
    const wipeEl = document.getElementById("bg-wipe");
    const slashes = wipeEl ? Array.from(wipeEl.querySelectorAll(".slash")) : [];
    const photos = (skillsVid.dataset.photos || "").split(",").map(s => s.trim()).filter(Boolean);
    const PHOTO_MS = parseInt(skillsVid.dataset.photoMs, 10) || 6000;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    skillsVid.loop = false;                 // selesaikan satu putaran, jangan tunggu seam-nya
    let cur = slotVid, turn = 0;

    const prepPhoto = i => () => {
      const slot = photoSlots[turn ^= 1];
      if (!slot) return null;
      slot.src = photos[i];
      slot.style.opacity = "1";
      return slot;
    };
    const prepVideo = () => {
      skillsVid.currentTime = 0;
      skillsVid.play().catch(() => {});
      slotVid.style.opacity = "1";
      return slotVid;
    };

    // satu tepi miring menyapu kiri→kanan, garis warna nempel di tepinya
    const wipeTo = prepare => new Promise(resolve => {
      const from = cur;
      const to = prepare();
      if (!to || to === from) { resolve(); return; }
      to.style.zIndex = "2";                 // yang baru masuk di BAWAH yang lama
      from.style.zIndex = "3";

      const finish = () => {
        from.style.clipPath = "";
        from.style.zIndex = "1";
        if (from !== slotVid) from.style.opacity = "0";
        to.style.zIndex = "3";
        cur = to;
        resolve();
      };
      if (!wipeEl) { finish(); return; }

      const D = 620, t0 = performance.now();
      const ease = t => 1 - Math.pow(1 - t, 3);
      const step = now => {
        const p = Math.min(1, (now - t0) / D);
        const e = ease(p) * 114;             // 0 → 114%
        from.style.clipPath = `polygon(${e}% 0, 100% 0, 100% 100%, ${e - 8}% 100%)`;
        for (let k = 0; k < slashes.length; k++) {
          slashes[k].style.transform = `translateX(${e - 8 + k * 2.4}vw) skewX(-14deg)`;
        }
        if (p < 1) requestAnimationFrame(step); else finish();
      };
      requestAnimationFrame(step);
    });

    let busy = false;
    skillsVid.addEventListener("ended", async () => {
      if (busy) return;
      busy = true;
      try {
        for (let i = 0; i < photos.length; i++) {
          await wipeTo(prepPhoto(i));
          await sleep(PHOTO_MS);
        }
        await wipeTo(prepVideo);
      } finally { busy = false; }
    });

    // QA hook: ?bgp=1..3 paksa tampil foto, ?qawipe bekukan tepi wipe di tengah
    const qs = new URLSearchParams(location.search);
    const bgp = parseInt(qs.get("bgp"), 10);
    if (bgp > 0 && photos.length) {
      const slot = photoSlots[0];
      slot.src = photos[Math.min(bgp - 1, photos.length - 1)];
      slot.style.opacity = "1";
      slot.style.zIndex = "3";
      cur = slot; turn = 1;
    }
    if (qs.has("qawipe")) {
      cur.style.zIndex = "3";
      cur.style.clipPath = "polygon(56% 0, 100% 0, 100% 100%, 48% 100%)";
      for (let k = 0; k < slashes.length; k++) {
        slashes[k].style.transform = `translateX(${48 + k * 2.4}vw) skewX(-14deg)`;
      }
    }
  }

  /* ---------- sfx ---------- */
  const sfx = document.getElementById("sfx");
  if (sfx) { sfx.volume = 0.45; sfx.load(); }   // mulai buffering sedini mungkin
  let audioOn = false;
  let warming = false;
  // bangunkan mesin audio saat gesture pertama: play muted + pause.
  // bunyi "pertama" biasanya delay karena device audio & decode baru nyala;
  // dengan pre-warm, semua play() berikutnya instan.
  const warmAudio = () => {
    if (!sfx || warming) return;
    warming = true;
    sfx.muted = true;
    const p = sfx.play();
    if (p && p.then) p.then(() => {
      if (warming) { sfx.pause(); sfx.currentTime = 0; sfx.muted = false; }
      warming = false;
    }).catch(() => { sfx.muted = false; warming = false; });
  };
  addEventListener("pointerdown", () => { audioOn = true; warmAudio(); startBgm(); }, { once: true, capture: true });
  addEventListener("keydown", () => { audioOn = true; startBgm(); }, { once: true, capture: true });
  const play = () => {
    if (!audioOn || !sfx) return;
    warming = false;            // batalkan cleanup warm yang belum jalan
    sfx.muted = false;
    try { sfx.currentTime = 0; sfx.play().catch(() => {}); } catch (e) {}
  };

  /* ---------- bgm: satu lagu per halaman ---------- */
  const BGM_VOL = 0.45;         // volume dasar BGM (dinaikkan dari 0.30; sfx 0.45)
  const BGM_TRACKS = {
    home:    { file: "its-going-down-now.mp3",                title: "It's Going Down Now",                gain: 0.417 },
    skills:  { file: "mass-destruction-reload.mp3",           title: "Mass Destruction -Reload-",          gain: 0.397 },
    about:   { file: "full-moon-full-life.mp3",               title: "Full Moon Full Life",                gain: 0.389 },
    project: { file: "when-the-moons-reaching-out-stars.mp3", title: "When The Moon's Reaching Out Stars", gain: 0.484 },
    drawing: { file: "iwatodai-dorm.mp3",                     title: "Iwatodai Dorm",                      gain: 0.746 },
    gaming:  { file: "mass-destruction.mp3",                  title: "Mass Destruction",                   gain: 0.675 },
    music:   { file: "color-your-night.mp3",                  title: "Color Your Night",                   gain: 0.507 },
  };
  const track = BGM_TRACKS[page];
  const bgm = track ? new Audio("assets/audio/" + track.file + "?v=2") : null;
  if (bgm) { bgm.loop = true; bgm.preload = "auto"; }
  let bgmStarted = false, bgmFading = null;

  const fadeBgm = (target, ms) => {
    if (!bgm) return;
    clearInterval(bgmFading);
    const from = bgm.volume, t0 = performance.now();
    bgmFading = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      bgm.volume = Math.max(0, Math.min(1, from + (target - from) * k));
      if (k >= 1) { clearInterval(bgmFading); if (target === 0) bgm.pause(); }
    }, 40);
  };
  function bgmFadeOut() { if (bgm && !bgm.dataset.dead) fadeBgm(0, 240); }

  const startBgm = () => {
    if (!bgm || bgmStarted || bgm.dataset.dead) return;
    bgmStarted = true;
    bgm.volume = 0;
    bgm.play().then(() => fadeBgm(track.gain * BGM_VOL, 1400)).catch(() => { bgmStarted = false; });
  };
  const toggleBgm = () => {
    if (!bgm || bgm.dataset.dead) return;
    const chip = document.getElementById("bgm-chip");
    if (bgm.paused) {
      if (!bgmStarted) startBgm();
      else { bgm.volume = 0; bgm.play().catch(() => {}); fadeBgm(track.gain * BGM_VOL, 600); }
      if (chip) chip.classList.remove("off");
    } else {
      fadeBgm(0, 300);
      if (chip) chip.classList.add("off");
    }
  };

  // percobaan autoplay optimis: beberapa browser izinkan lanjut mutar karena
  // navigasi dipicu klik; kalau ditolak, jatuh ke jalur klik-pertama
  if (bgm) {
    bgm.addEventListener("error", () => {
      bgm.dataset.dead = "1";
      const c = document.getElementById("bgm-chip"); if (c) c.remove();
    });
    startBgm();
    // chip now playing di HUD
    const hud = document.getElementById("hud-bottom");
    const clockEl = document.getElementById("clock");
    if (hud && track) {
      const chip = document.createElement("button");
      chip.id = "bgm-chip";
      chip.className = "bgm-chip";
      chip.type = "button";
      chip.innerHTML = '<span class="key">♪</span><span class="lbl">' + track.title + "</span>";
      chip.title = "BGM — klik untuk play/pause (atau tekan M)";
      chip.setAttribute("aria-label", "Play/pause musik latar");
      if (clockEl) hud.insertBefore(chip, clockEl); else hud.appendChild(chip);
      chip.addEventListener("click", () => toggleBgm());
    }
  }

  /* ---------- wipe navigation ---------- */
  const wipe = target => {
    play();
    bgmFadeOut();                                // musik larut menutupi panes
    document.body.classList.add("covered");      // panes slam in
    setTimeout(() => { location.href = target; }, 360);
  };
  document.querySelectorAll("[data-nav]").forEach(el => {
    el.addEventListener("click", e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // let browser handle new-tab
      e.preventDefault();
      const target = el.dataset.nav || el.getAttribute("href");
      if (target && !target.startsWith("#")) wipe(target);
    });
  });

  // HUD home shortcuts: brand tag (top-left) + Esc chip (bottom-left)
  document.querySelectorAll(".hud-home").forEach(el => {
    el.addEventListener("click", e => {
      e.preventDefault();
      if (page !== "home") wipe("index.html");
      else play();
    });
  });

  // HUD cursor toggle chip (bottom bar) — sama dengan tombol C
  const syncCurChip = () => {
    const c = document.querySelector(".hud-cursor");
    if (c) c.classList.toggle("off", document.body.classList.contains("cursor-off"));
  };
  document.querySelectorAll(".hud-cursor").forEach(el => {
    el.addEventListener("click", e => {
      e.preventDefault();
      play();
      document.body.classList.toggle("cursor-off");
      syncCurChip();
    });
  });

  /* ---------- reveal on load ---------- */
  setTimeout(() => document.body.classList.remove("covered"), 150);

  /* ---------- keyboard ---------- */
  addEventListener("keydown", e => {
    // Esc on any sub page returns home
    if (e.key === "Escape" && page !== "home") { wipe("index.html"); return; }
    if (page !== "home") return;

    // home: menu selection with arrows + enter
    const items = [...document.querySelectorAll(".mi")];
    const state = { idx: Math.max(0, items.findIndex(m => m.classList.contains("sel"))) };
    const select = i => {
      state.idx = (i + items.length) % items.length;
      items.forEach((m, j) => m.classList.toggle("sel", j === state.idx));
      play();
    };
    if (e.key === "ArrowDown") { select(state.idx + 1); e.preventDefault(); }
    else if (e.key === "ArrowUp") { select(state.idx - 1); e.preventDefault(); }
    else if (e.key === "Enter" && !e.target.closest("a,input,textarea")) {
      const it = items[state.idx];
      if (it) { select(state.idx); wipe(it.dataset.href || it.getAttribute("href")); }
      e.preventDefault();
    }
    e._menuBound = true;
  });

  // hover selection on home menu (mouse)
  if (page === "home") {
    document.querySelectorAll(".mi").forEach((item, i) =>
      item.addEventListener("mouseenter", () => {
        document.querySelectorAll(".mi").forEach((m, j) => m.classList.toggle("sel", j === i));
        play();
      }));

    // sticker galeri: muncul saat hover SKILLS, tetap selama kursor di kotaknya,
    // hilang 220ms setelah ninggalin (grace biar gak kedip waktu nyeberang celah)
    const sticker = document.querySelector(".sticker");
    const skillsMi = document.querySelector(".mi[data-href='skills.html']");
    if (sticker && skillsMi) {
      // tancap di kanan chip SKILLS. semua dihitung dari rect → transform chip
      // (geser .sel 22px) otomatis ikut, gak perlu offset manual lagi.
      const phone = () => matchMedia("(max-width: 900px)").matches;

      const root = document.documentElement;
      const place = () => {
        const host = sticker.offsetParent || sticker.parentElement;
        // buang override lebar dari hitungan sebelumnya, ukur lebar dasar dari CSS
        sticker.style.removeProperty("--sub-w");
        const pr = host.getBoundingClientRect();
        let cr = skillsMi.getBoundingClientRect();
        // celah 12px dari ujung kanan chip; tail berhenti di kanan panah ▶
        let left = cr.right - pr.left + 12;
        // sisi atas panel turun 0.4x tinggi label dari sisi atas chip
        let top = cr.top - pr.top + cr.height * .4;

        if (phone()) {
          // 1) kotak deskripsi dipersempit sampai ujung kanan chip SKILLS,
          //    biar panel submenu gak pernah nutupin teksnya. dihitung DULU,
          //    lalu rect chip dibaca ulang (tagline jadi lebih tinggi = chip geser)
          const tl = document.querySelector(".tagline");
          if (tl) {
            const tlr = tl.getBoundingClientRect();
            const cap = Math.max(132, Math.round(cr.right - tlr.left - 12));
            root.style.setProperty("--tagline-w", cap + "px");
            cr = skillsMi.getBoundingClientRect();
            left = cr.right - pr.left + 12;
          }

          // 2) lebar panel: selebar mungkin, tapi gak boleh keluar layar.
          //    di layar pendek (landscape HP) tinggi panel ikut dibatasi biar
          //    gak mendominasi setengah layar
          const sc = host.scrollTop || 0;              // #stage bisa discroll di layar pendek
          const room = (pr.width - left - 10) / 1.13;  // 1.13: rotasi + bayangan lapis
          const hCap = (pr.height * .62) / 1.29;       // 1.29: 1.2 (--sub-h) + rotasi 4°
          const w = Math.max(110, Math.min(pr.width * .56, 205, room, hCap));
          if (left + w * 1.13 > pr.width - 4) left = Math.max(6, pr.width - 4 - w * 1.13);

          // 3) tinggi panel (--sub-h = w * 1.2 di media query) + ruang rotasi 4°
          const subH = w * 1.2;
          const foot = subH + w * .09;
          const hud = document.getElementById("hud-bottom");
          // semua dihitung di ruang-konten stage (+scrollTop), biar tetap bener
          // waktu halaman home discroll di HP pendek
          const bot = (hud ? hud.getBoundingClientRect().top : innerHeight) - pr.top + sc;
          const cy = cr.top - pr.top + sc + cr.height / 2;   // titik tengah chip SKILLS

          // ideal: ujung runcing tail pas di tengah chip (tail 12.5% tinggi
          // panel, ujungnya di 30% tinggi tail → .0375 * subH dari atas tail)
          let ty = cy - subH * .0475;
          ty = Math.max(sc + 6, Math.min(ty, bot - 8 - foot));
          // kalau panelnya ke-clamp (layar pendek), tail-nya yang digeser turun,
          // jadi tetap nunjuk ke SKILLS — bukan ngambang di atasnya
          let pct = (cy - ty) / subH - .0375;
          pct = Math.max(.02, Math.min(.86, pct));
          sticker.style.setProperty("--tail-top", (pct * 100).toFixed(2) + "%");
          sticker.style.setProperty("--tail-top", (pct * 100).toFixed(2) + "%");

          sticker.style.setProperty("--sub-w", w.toFixed(1) + "px");
          sticker.style.left = left + "px";
          sticker.style.top = ty + "px";
          return;
        }

        // desktop: balikin semua override HP
        root.style.removeProperty("--tagline-w");
        sticker.style.removeProperty("--tail-top");

        const baseW = sticker.offsetWidth || 183;
        // kalau layar pendek: panelnya yang DIKECILIN (bukan digeser ke atas),
        // biar tetap nempel di chip dan gak nabrak HUD
        const hud = document.getElementById("hud-bottom");
        const hudTop = (hud ? hud.getBoundingClientRect().top : innerHeight * .94) - pr.top;
        const maxW = Math.max(112, (hudTop - 24 - top) / .92);
        const w = Math.min(baseW, maxW);
        if (w < baseW - .5) sticker.style.setProperty("--sub-w", w.toFixed(1) + "px");
        sticker.style.left = left + "px";
        sticker.style.top = top + "px";
      };
      place();
      addEventListener("resize", place);
      // #stage bisa discroll di HP pendek (landscape) → posisi panel ikut scroll
      const scrollHost = sticker.offsetParent || sticker.parentElement;
      if (scrollHost) scrollHost.addEventListener("scroll", () => {
        if (sticker.classList.contains("on")) place();
      }, { passive: true });
      // font pakai font-display:swap — ukuran chip berubah setelah font asli masuk,
      // jadi posisi dihitung ulang begitu font siap (ini yang bikin panel meleset
      // kalau window gak full screen / di-zoom)
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
      addEventListener("load", place);
      // HUD bawah bisa berubah tinggi (chip BGM / label lagu kepanjangan) →
      // ruang panel ikut berubah. ResizeObserver bikin posisi selalu ikut
      const hostEl = sticker.offsetParent || sticker.parentElement;
      if (hostEl && window.ResizeObserver) new ResizeObserver(() => place()).observe(hostEl);

      let hideT = null, openedByTap = false;
      const show = () => { clearTimeout(hideT); sticker.classList.add("on"); };
      const hide = () => { clearTimeout(hideT); hideT = setTimeout(() => sticker.classList.remove("on"), 220); };
      skillsMi.addEventListener("mouseenter", show);
      skillsMi.addEventListener("mouseleave", hide);
      sticker.addEventListener("mouseenter", show);
      sticker.addEventListener("mouseleave", hide);

      // HP: hover gak ada, jadi label SKILLS di menu jadi tombol buka/tutup panel.
      // tap pertama = buka, tap kedua = tutup. ke skills.html lewat batang SKILLS
      // di dalam panel (atau tap di luar buat nutup).
      skillsMi.addEventListener("click", e => {
        if (!phone()) return;              // desktop tetap native (link biasa)
        e.preventDefault();
        if (openedByTap) {
          openedByTap = false;
          clearTimeout(hideT);
          sticker.classList.remove("on");
          return;
        }
        openedByTap = true;
        place();
        show();
      });

      // tap di luar panel = tutup
      addEventListener("pointerdown", e => {
        if (!phone() || !openedByTap) return;
        if (skillsMi.contains(e.target) || sticker.contains(e.target)) return;
        openedByTap = false;
        sticker.classList.remove("on");
      }, { passive: true });
    }
  }

  // select sfx di SEMUA elemen clickable (chip, card, frame, dll)
  // .mi dikecualikan — punya handler sendiri (hover = select)
  let lastHoverEl = null;
  document.addEventListener("mouseover", e => {
    const t = e.target.closest("a, button, .card, .chip, .frame");
    if (t && t !== lastHoverEl && !t.classList.contains("mi")) { lastHoverEl = t; play(); }
  }, { passive: true });

  /* ---------- skill bars ---------- */
  const fills = [...document.querySelectorAll(".bar i[data-v]")];
  if (fills.length) {
    requestAnimationFrame(() => requestAnimationFrame(() =>
      fills.forEach((f, i) => setTimeout(() => { f.style.width = f.dataset.v + "%"; }, i * 90))));
  }

  /* ---------- clock (bottom-right HUD) ---------- */
  const clock = document.getElementById("clock");
  const tickClock = () => {
    const d = new Date();
    const date = String(d.getMonth() + 1).padStart(2, "0") + "/" + String(d.getDate()).padStart(2, "0");
    const wd = d.toLocaleDateString("en-GB", { weekday: "short" }).toUpperCase();
    const tm = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    if (clock) clock.textContent = `${date} ${wd} — ${tm}`;
  };
  tickClock();
  setInterval(tickClock, 15000);

  /* ---------- animated cursor (30-frame sprites) ---------- */
  if (matchMedia("(pointer:fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const cur = document.getElementById("cursor");
    if (cur) {
      document.body.classList.add("cursor-on");
      let visible = false, frame = 0, lastT = null;

      // transform dipasang LANGSUNG di handler (bukan nunggu rAF) → nol lag input.
      // translate3d pakai will-change = compositor-only, gak sentuh layout/paint.
      addEventListener("mousemove", e => {
        cur.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
        if (!visible) { cur.style.display = "block"; visible = true; }
        // closest() cuma kalau target berubah — mousemove bisa 120Hz, boros kalau tiap event
        if (e.target !== lastT) {
          lastT = e.target;
          const t = e.target;
          cur.classList.toggle("link", !!(t.closest && t.closest("a,button,.mi,.card,.chip,.frame,input,textarea")));
        }
      }, { passive: true });

      document.documentElement.addEventListener("mouseleave", () => {
        cur.style.display = "none"; visible = false;
      });

      // animasi sprite 30 frame @55ms — setInterval, bukan rAF yang muter terus
      setInterval(() => {
        if (!visible) return;
        frame = (frame + 1) % 30;
        cur.style.backgroundPosition = (-frame * 48) + "px 0";
      }, 55);
    }
  }
  // toggle custom cursor with C
  addEventListener("keydown", e => {
    if ((e.key === "c" || e.key === "C") && !e.target.closest("input,textarea")) {
      document.body.classList.toggle("cursor-off");
      const c = document.querySelector(".hud-cursor");
      if (c) c.classList.toggle("off", document.body.classList.contains("cursor-off"));
    }
  });
  // toggle bgm with M
  addEventListener("keydown", e => {
    if ((e.key === "m" || e.key === "M") && !(e.target.closest && e.target.closest("input,textarea")))
      toggleBgm();
  });
})();
