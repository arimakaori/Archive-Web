# P3R Archive — Persona 3 Reload Style Website

Website arsip pribadi dengan gaya menu **Persona 3 Reload**.
HTML + CSS + JS murni, tanpa framework, tanpa build.

## Cara buka

Tinggal double-click `index.html` (jalan dari `file://`),
atau pakai server lokal kalau mau:

```
python -m http.server 8123
# buka http://localhost:8123
```

## Struktur folder

```
Archive-Web\
├── index.html          HOME  — video makoto jatuh ke air → loop underwater
├── skills.html         SKILLS — stat bar skill (video bg)
├── about.html          ABOUT — biodata, timeline, sosmed (video bg)
├── project.html        PROJECT — kartu project (gambar bg)
├── drawing.html        DRAWING — galeri polaroid (gambar bg)
├── gaming.html         GAMING — kartu game (gambar bg)
├── music.html          MUSIC — kartu lagu (gambar bg)
├── README.md           file ini
└── assets\
    ├── css\p3.css      seluruh desain (warna, font, layout, wipe, cursor)
    ├── js\p3.js        seluruh perilaku (video, sfx, bgm, wipe, cursor, jam)
    ├── video\          SEMUA video dipindah ke sini
    │   ├── homepage_P3R.mp4    intro jatuh-ke-air (home)
    │   ├── Skill_P3R.mp4       bg skills
    │   ├── about_P3R.mp4       bg about
    │   ├── loop-underwater.mp4 hasil trim seamless (home, loop)
    │   └── _source\
    │       └── P3R_PauseMenuLoop.mp4  file mentah asli (cadangan; boleh dihapus
    │                                   kalau mau hemat 8MB, loop sudah jadi)
    ├── audio\          7 lagu BGM instrumental P3R (1 lagu per halaman)
    ├── fonts\          font asli UI P3R (subset woff2, lihat bagian Font)
    ├── img\            gambar bg + polaroid
    ├── cursors\        normal.png / link.png (sprite cursor animasi)
    └── sfx\            select.mp3 (bunyi select, 19KB bersih tanpa cover art)
                        select-orig.mp3 (file asli 207KB, cadangan — boleh dihapus)
```

## Panduan ganti isi (baris per baris)

> Nomor baris bisa geser kalau kamu tambah/hapus baris. Kalau gak ketemu,
> pakai **Ctrl+F** dan cari potongan teks yang kutulis di kolom "cari baris".

### 1. Ganti nama di home — `index.html`

| Baris | cari baris | ganti jadi |
|-------|-----------|------------|
| 41 | `data-ransom="FIKRI"` | nama depanmu (HURUF BESAR) |
| 42 | `data-ransom="AZIZ"` | nama belakangmu (HURUF BESAR) |
| 33 | `Archive ◆ Fikri Aziz` | nama brand tag kiri-atas |

### 2. Ganti tagline/deskripsi home — `index.html`

| Baris | cari baris |
|-------|-----------|
| 44-47 | `<p class="tagline">` — tulis ulang kalimatnya di dalam |

### 3. Ganti label menu — `index.html` baris 49-51

Tiga baris `class="mi"`: tutup `>SKILLS<`, `>ABOUT<`, `>PROJECT<`.
Simbol `▶` jangan dihapus (itu tanda select ala P3R).

### 4. Ganti video bg — cari baris `<source src=`

| Halaman | Baris | Baris yang harus diganti |
|---------|-------|-------------------------|
| `index.html` | 22 | `<source src="assets/video/homepage_P3R.mp4" ...>` |
| `skills.html` | 21 | `<source src="assets/video/Skill_P3R.mp4" ...>` |
| `about.html` | 21 | `<source src="assets/video/about_P3R.mp4" ...>` |

Tinggal taruh mp4 baru di `assets\video\` lalu ganti nama filenya.
**Format aman: MP4 (H.264), muted, resolusi 16:9.** Resolusi lain boleh,
nanti di-crop otomatis oleh `object-fit:cover`.

### 5. Ganti nilai stat bar — `skills.html` baris 47-50 & 55-59

Format satu baris stat:

```html
<div class="skill-line"><span class="name">Drawing</span><div class="bar"><i data-v="82"></i></div><b>82</b></div>
```

- `name` = label kiri
- `data-v="82"` = angka isi bar (0-100) — **wajib diganti dua tempat**:
  `data-v="..."` DAN angka `<b>82</b>` di ujung (angka yang tampil di kanan)
- mau nambah skill? copy 1 baris, paste di bawahnya, ganti name + angka

### 6. Ganti gambar galeri drawing — `drawing.html` baris 43-48

Enam baris `figure class="frame"`. Ganti `src="..."` ke file gambarmu
(taruh jpg/png di `assets\img\`), dan `figcaption` untuk judulnya.

### 7. Ganti kartu project/game/lagu — `project.html` L43 & L52, `gaming.html` L43/51/59, `music.html` L42/49/56

Satu kartu bentuknya begini:

```html
<div class="card" style="--tilt:-1.2deg;--lc:#0d6bff">
  <span class="tag" style="--lc:#0d6bff">RPG</span>
  <h3>Persona 3 Reload</h3>
  <p>deskripsi singkat...</p>
  <div class="meta"><span class="star-rank">S-RANK</span><span class="go">±90 jam</span></div>
</div>
```

- `--tilt` = kemiringan kartu (derajat, bebas)
- `--lc` = warna titik di tag (dua `--lc`) — pakai kode hex
- mau nambah kartu? copy 1 blok dari `<div class="card"` sampai `</div>`
  penutup, paste di bawah kartu terakhir dalam `<div class="grid">`
- kartu yang bisa diklik pakai `<a class="card" href="...">` —
  tanpa `href` (pakai `<div class="card">`) berarti kartu hiasan non-klik

### 8. Ganti bio & sosmed — `about.html`

| Baris | isi |
|-------|-----|
| 46 | caption polaroid (`FA ◆ SEES`) |
| 50-57 | dua paragraf bio |
| timeline 60-64 | `<li><b>2023</b> isi rentetan cerita</li>` — boleh copy li |
| 70-72 | link sosmed — ganti `href="#"` jadi `https://discord.com/users/...` dll |

### 9. Ganti warna tema — `assets\css\p3.css` baris 6-11

```css
--blue:#0b52d8;        /* biru dasar */
--blue-mid:#0d6bff;    /* biru terang (aksen utama) */
--blue-deep:#083aa8;
--cyan:#7fe3ff;
--ink:#05060a;         /* hitam kertas potong */
--paper:#f5f2e9;       /* putih kertas */
```

Ganti angka hex → seluruh situs ikut berubah.

### 10. Setelan kecil yang sering ditanya — `assets\js\p3.js`

| Baris | apa | efek |
|-------|-----|------|
| 77 | `sfx.volume = 0.45` | suara select (0-1, 0.45 = 45%) |
| 90 | `}, 360)` | durasi wipe keluar (ms, 360 = 0.36 detik) |
| 111 | `}, 150)` | delay reveal halaman baru (ms) |
| 185 | `>= 55` | kecepatan animasi cursor (ms per frame, kecil = cepat) |

### 11. Waktu handoff video home — `index.html` baris 21

`data-handoff="2.4"` = pada detik berapa intro di-crossfade ke loop.
Naikkan kalau mau animasi jatuhnya lebih lama (contoh: `3.5`).

## Kontrol

- **↑ / ↓ + Enter** — pilih menu di home
- **Klik `ARCHIVE ◆ FIKRI AZIZ`** (kiri atas) — balik ke home
- **Klik `ESC Back`** (kiri bawah HUD) — balik ke home
- **Esc** (keyboard) — balik ke home dari halaman mana pun
- **M** atau klik chip `♪ judul lagu` (HUD bawah) — play/pause musik latar
- **C** — alias: toggle cursor animasi bawaan
- Hover menu = select + sfx. Klik = wipe transition.

## Musik latar (BGM)

Tiap halaman punya satu lagu instrumental P3R sendiri:

| Halaman | Lagu |
|---------|------|
| home | It's Going Down Now |
| skills | Mass Destruction -Reload- |
| about | Full Moon Full Life |
| project | When The Moon's Reaching Out Stars |
| drawing | Iwatodai Dorm |
| gaming | Mass Destruction |
| music | Color Your Night |

- BGM mulai setelah klik/tekan pertama di halaman (aturan autoplay browser).
  Chip `♪` di HUD menunjukkan lagu yang sedang jalan; klik chip atau tekan
  **M** untuk play/pause.
- Ganti halaman = lagu larut (fade-out 0.24s) menutupi wipe, halaman baru
  fade-in lagunya sendiri.
- Volume antar lagu sudah dinormalisasi (pengukuran LUFS per file, target
  -16; `gain` per lagu ada di `p3.js`, cari `BGM_TRACKS`).
- Volume dasar BGM: `BGM_VOL` di `p3.js` (0.45). SFX tetap 0.45.
- Hover di elemen klikable mana pun (chip, card, back, frame) bunyi select.
- Kalau mau ganti lagu: taruh file baru di `assets\audio\`, lalu edit
  `BGM_TRACKS` di `assets\js\p3.js` (nama file + judul + gain opsional).

## Font

Situs ini memakai **font UI asli Persona 3 Reload** (sumber: repo
`p3r-pause-menu` by deltea di GitHub), disubset jadi woff2 biar ringan
(9MB OTF → 404KB total):

| File | Font | Peran |
|------|------|-------|
| `new-rodin-db.woff2` | NewRodin Pro DB | display — nama ransom, judul halaman, menu |
| `rodin-m.woff2` | Rodin Pro M | teks normal (body, HUD, caption) |
| `rodin-db.woff2` | Rodin Pro DB | teks tebal (weight 600-900: strong, label, chip) |

- Dideklarasikan di `p3.css` paling atas (`@font-face`), dipakai lewat
  stack `'NewRodin Pro'` / `'Rodin Pro'` — Google Fonts sudah dihapus
  dari semua HTML, situs **100% offline**.
- Huruf ransom (`FIKRI AZIZ`) digendongin pakai
  `-webkit-text-stroke:1.6px` di `.ch` — NewRodin lebih ramping dari
  font poster dulu.
- Mau ganti font sendiri? Taruh woff2 baru di `assets\fonts\`, edit
  `@font-face` + nama stack di `p3.css` (Ctrl+F `'NewRodin Pro'` /
  `'Rodin Pro'`). Kalau OTF-nya besar (font Jepang bisa 2-3MB), subset
  dulu pakai fontTools:
  ```
  python -m fontTools.subset "Font.otf" --output-file="out.woff2" --flavor=woff2 --unicodes="U+0020-007E,U+25A0-25FF"
  ```
- Sumber OTF mentah masih ada di `D:\WebARSIP\p3r-pause-menu-main\`
  (Expressway Bold, Skip Std B, bobot Rodin lainnya — kalau perlu).

## Catatan teknis

- **Delay suara di awal? Sudah diperbaiki.** Penyebabnya: (1) aturan autoplay
  browser — suara gak boleh nyala sebelum ada klik/keydown di dalam halaman
  (hover saja tidak dihitung); (2) "bunyi pertama" harus membangunkan mesin
  audio + decode file; (3) file lama kebengkakkan cover art PNG tertanam
  (207KB padahal isinya 0.7 detik). Solusi di `p3.js`: saat klik pertama,
  audio di-warm-up senyap (play+pause), dan `select.mp3` di-encode ulang
  bersih (19KB). Jadi: klik sekali di mana pun → semua bunyi berikutnya instan.

- **Alur video home**: intro `homepage_P3R.mp4` diputar **sekali** dari detik
  0 (animasi jatuh ke air cuma sekali), di detik 2.4 crossfade ke
  `loop-underwater.mp4` yang mutar terus (`<video loop>` bawaan browser).
- `loop-underwater.mp4` dibuat dari analisis frame `P3R_PauseMenuLoop.mp4`:
  pasang frame 190↔390 beda visual 3.94 (gerak normal antar frame ~20+),
  dipotong frame-akurat & re-encode H.264 CRF 17 → loop seamless tanpa
  crossfade runtime. File `_source\P3R_PauseMenuLoop.mp4` adalah mentahannya
  — aman dihapus kalau butuh ruang (1 file loop-nya sudah jadi).
- **Mirror kanan**: `.home-vid` di `p3.css` baris 36 pakai
  `transform:scaleX(-1) scale(1.02)` — makoto tampil di sebelah kanan.
  Hapus baris itu kalau mau balik ke semula.
- Halftone (titik-titik) hanya di project/gaming; home sengaja bersih —
  bloknya `#halftone` di html halaman.
- Video/gambar hilang? Lapisan itu otomatis disembunyikan, bg gradien biru
  P3R tetap tampil — situs gak pernah blank.
- `?qa` di ujung URL (contoh `index.html?qa`) = mode QA: sembunyikan wipe/cursor.

## Peringatan editing

Edit file dengan **VS Code / Notepad** yang UTF-8. **Jangan edit lewat
PowerShell** (`-replace` + `Set-Content` Windows PowerShell 5.1 merusak
karakter `◆ ▶ —` jadi sampah mojibake — pernah kejadian di project ini).

Kalau mau proses analisis loop diulang (misal pakai video mentah baru), itu
kerjaan Python + OpenCV — panggil lagi aja, kubereskani.
