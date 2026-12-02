# PukaEngine Web — Engine + Stage Detector (gabungan)

Web app buat **Puka Puka Fight (hololive Dreams)** — varian Dobutsu Shogi.
Main langsung (biru duluan, lawan engine atau 2 pemain), pilih stage
challenge 1–50, Freeplay 3×4 / 4×4, atau susun papan sendiri, lalu klik
**Solve** dan engine akan memberi langkah terbaik beserta skor, mate, dan
PV-nya. Tampilan default-nya **tema gelap dengan aksen ungu** (judul
gradasi ungu, tombol utama ungu, kartu gelap) — tombol ☀️ Day di kanan
atas buat ganti ke tema terang, pilihan tersimpan di browser.

**Stage Detector sudah digabung di sini** — di mode ✏️ Susun Papan, di
sebelah editor ada panel 🔍 Stage Detector yang langsung mencocokkan
papanmu ke library Stage 1–50: kalau cocok persis, dikasih tahu itu
Stage berapa (plus tombol ▶️ Mainkan); kalau belum, 3 kandidat terdekat
ditampilkan, sel yang beda ditandai kuning di papan, dan tombol
**Pakai Stage N** menyalin papan kandidat ke editor. Detector lama
(`puka-puka-stage-detector`) tetap ada sebagai web terpisah, tapi versi
gabungan di sini yang jadi utama.

Live di GitHub Pages: **https://CapekNjor.github.io/puka-puka-engine-web/**

## File

| File | Isi |
|---|---|
| `index.html` | Satu halaman web app (UI + editor + solver). Tanpa dependensi eksternal. |
| `engine.js` | Engine-nya (port JavaScript dari `puka_engine.cpp`) + data stage 1–50 tertanam + `detectStage()` (Stage Detector). |
| `README.md` | File ini. |

Tidak ada build step, tidak ada login, tidak ada upload, tidak ada OCR.
Buka `index.html` langsung di browser, atau jalankan server lokal:

```sh
python3 -m http.server 8000
# buka http://localhost:8000/
```

## Cara pakai

1. **Stage:** pilih Stage 1–50 dari dropdown (atau tombol ‹ ›). Papan dan
   tangan kedua pihak langsung tampil. Stage 18–20, 33–35, 48–50 papannya
   4×4, sisanya 3×4. Di ujung daftar ada **Freeplay 3×4** dan **Freeplay 4×4**
   — posisi awal standar Free Play (dari holodori.best/tools/puka), tanpa
   bidak di tangan, biru jalan duluan.
2. **Main (mode ▶️ Main, default):** banner giliran di atas papan selalu
   jelas — **🔵 Biru jalan duluan, 🔴 Merah kedua**. Ketuk bidakmu: titik
   biru muncul di semua kotak yang boleh dituju — cuma langkah legal sesuai
   gerakan bidak, **nggak bisa teleport**. Ketuk titiknya buat jalan, atau
   **seret bidaknya** langsung ke kotak tujuan (kalau dijatuhkan di kotak
   ilegal, bidak balik ke tempat semula). Buat naruh bidak dari tangan,
   ketuk bidak di tanganmu lalu ketuk kotak kosong. Lawan bisa Engine
   (Merah otomatis dijawab engine) atau 2 Pemain (gantian di HP yang sama).
   Menang/kalah/seri tampil di banner; tombol **Urungkan** membatalkan
   langkahmu (+ balasan engine), **💡 Saran engine** nunjukin langkah terbaik
   tanpa memainkannya — saran ini selalu dihitung dengan kekuatan maksimal
   (depth 10), terpisah dari **Kekuatan** lawan yang kamu pilih (6/8/10).
   Kotak asal & tujuan saran menyala dengan cincin galaksi ungu neon yang
   berputar (animasi ringan, cuma kotak yang disarankan yang beranimasi).
   Kalau saran berupa drop dari tangan, kotak tangan yang bersangkutan ikut
   menyala — ketuk bidak tangan itu, lalu kotak tujuan. Tombol 💡 Saran
   ada di kanan bawah papan (bukan lagi di kartu Main) biar gampang dijangkau
   tanpa scroll; di mode Susun Papan tombolnya disembunyikan. Garis hijau
   kolom Try sudah dihapus biar papan lebih bersih; kolom Try tetap
   dijelaskan di teks bawah papan.
   Tombol **🔄 Balik papan** di bawah papan memutar tampilan 180° (cermin)
   — buat baca posisi dari sudut pandang 2nd move / Merah, misal pas
   habis main online sebagai Merah. Cuma tampilannya yang dibalik; posisi,
   aturan, dan engine tetap sama, dan pilihan tersimpan di browser.
   Ada SFX simpel (ketuk keras pas jalan, lebih berat
   kalau menangkap, dan nada menang/seri) — dibuat langsung pakai Web Audio,
   tanpa file suara, tanpa download. Tombol 🔊 di kanan atas buat mute,
   pilihan tersimpan di browser. Kotak asal & tujuan langkah terakhir
   ditandai kuning/oranye biar gampang dilihat.
3. **Editor manual (mode ✏️ Susun Papan):** pilih bidak dari palet (biru = You, merah = Rival,
   🧽 = hapus), lalu ketuk kotak di papan. Ketuk kotak yang sama untuk
   mengosongkan. Menaruh Leader akan memindahkan Leader lama pihak itu —
   Leader tidak bisa dobel. Ukuran papan bisa diganti 3×4 / 4×4, dan tangan
   (Whale/Dolphin/Turtle) bisa diatur dengan tombol +/−. Mode ini buat
   nyusun posisi — di sini bebas taruh bidak, bukan buat main.
   Di sebelah editor ada **🔍 Stage Detector**: tiap perubahan papan
   langsung dicocokkan ke Stage 1–50 (papan saja, tangan tidak dihitung).
   Cocok persis → "Stage N" + tombol ▶️ Mainkan; belum cocok → 3 kandidat
   terdekat dengan sel yang beda ditandai kuning, tombol **Pakai Stage N**
   menyalin papan kandidat ke editor. Freeplay 51–52 bukan stage challenge,
   jadi tidak masuk library detector.
4. **Solve (mode ✏️ Susun Papan):** pilih depth (6/8/10), klik **Solve**. Hasilnya: bestmove
   (mis. `a2b3`, `T@c2` untuk drop, `c1d1+` kalau Turtle promosi jadi Gold),
   skor, mate-in-N kalau ada, dan PV. Klik **Mainkan langkah** untuk
   menjalankan bestmove itu di papan.
5. Solve diblokir kalau Leader bukan tepat 1 per pihak — penghitungnya
   tampil di bawah papan.

## Aturan (sama persis dengan engine C++)

Papan 4 kolom × 3 atau 4 baris. You maju ke kanan, Rival maju ke kiri.

| Bidak | Gerak (1 langkah) |
|---|---|
| Leader | ke arah mana saja |
| Whale | diagonal |
| Dolphin | horizontal / vertikal |
| Turtle (Green) | maju saja |
| Turtle (Gold) | arah mana saja kecuali diagonal mundur |

- Tiap giliran: gerakkan 1 bidak **atau** taruh 1 bidak hasil rekrut di
  kotak kosong.
- Bidak lawan yang ketabrak jadi milikmu dan bisa di-drop lagi. Turtle Gold
  yang ketangkep balik jadi Turtle Green di tangan.
- Turtle Green yang **jalan** ke kolom paling ujung jadi Gold. Kalau
  langsung di-drop di kolom itu, tetap Green.
- Menang: tabrakkan Leader lawan ke air, atau **Try** — Leader kamu masuk
  kolom paling ujung dan lawan tidak bisa menabraknya di giliran berikut.
- Seri kalau posisi yang sama persis muncul 3× (dilacak saat memainkan
  langkah di halaman ini). Tidak ada langkah legal = kalah.

## Cara kerja engine

Port JavaScript dari `puka_engine.cpp`: negamax + alpha-beta +
transposition table (Map, maks 32.768 entri) + move ordering (TT move,
tangkapan, Try, promosi dulu) + quiescence search (tangkapan + Try +
promosi). Evaluasi: Whale 320, Dolphin 300, Turtle 120, Turtle Gold 380,
bonus maju, bonus ancaman Try Leader, dan penalti −800 kalau Leader sedang
terancam ditangkap. Search memakai iterative deepening dengan batas waktu
~1 detik per Solve.

## Hasil tes

Dites dengan Node sebelum dipublish (skrip tes ada di `workspace/puka-engine/`:
`test_web_perft.js`, `test_web_solve50.js`, `validate_web_solve50.py`,
`test_web_ui_smoke.js`):

- **Perft cocok persis** dengan move-gen Python independen untuk stage
  1, 2, 5, 12, 18, 33, 50, depth 1–3 — mis. stage 1: 4/20/106,
  stage 50: 27/383/6790.
- **Solve 52/52 stage legal** (depth 8, batas 1 dtk): semua bestmove legal
  menurut validator Python, **15 stage ketemu forced mate**, tanpa crash.
  (Engine C++ pada depth 9 menemukan 19 mate — versi JS sedikit lebih
  dangkal karena JavaScript lebih lambat dari C++ pada batas waktu yang sama.)
- **Freeplay 51/52 perft cocok** dengan move-gen Python independen
  (depth 1–3): 3×4 = 4/17/123, 4×4 = 6/36/300.
- **UI smoke test 37/37 lolos**: load stage, solve, mainkan langkah, undo,
  cegah Leader dobel, ganti ukuran papan, blokir Solve saat papan
  tidak valid, plus banner giliran biru di mode Main, toggle night mode,
  52 opsi stage (termasuk Freeplay 3×4 & 4×4), toggle suara, dan panel
  Stage Detector (ketemu persis Stage 1; kandidat terdekat setelah
  Leader dipindah).
- **Detector test lolos** (`test_detector.js`): 50/50 stage challenge
  terdeteksi persis; 1 sel diubah → kandidat terdekat benar dengan diff 1;
  tangan tidak memengaruhi hasil; Freeplay 51–52 dan papan kosong tidak
  cocok persis.
- **Play test 25+ lolos** (`test_web_play.js`): teleport ditolak, giliran
  berganti tiap langkah, drop (termasuk Turtle di kolom ujung tetap Green),
  dan game acak dari stage 1, 2, 5, 19, 33, 50 berakhir bersih.
- `index.html` dan `engine.js` tidak memuat URL eksternal apa pun
  (tidak ada CDN, font, atau fetch) — halaman jalan 100% offline.

## Asumsi

- Stage di library diasumsikan **giliran You** (sesuai screenshot
  "Your turn" di game). Di editor manual, giliran bisa diganti ke Rival.
- Try di papan 4×4 diasumsikan tetap kolom paling ujung, sama seperti 3×4.
- Data stage berasal dari `workspace/puka-puka-stages/stages.json`
  (board + tangan). Catatan: kolom `fingerprint` di file itu punya typo
  di baris yang kosong semua (tanda `-` berlebih) pada 17 stage — data
  **board**-nya sendiri sudah dicek benar (4 kolom per baris, 1 Leader per
  pihak), dan data yang tertanam di `engine.js` diambil dari board,
  bukan dari fingerprint.
