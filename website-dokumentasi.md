# Dokumentasi Website Sekar: Studio Gamelan Jawa Interaktif

**Tentang**

Website Sekar adalah studio gamelan Jawa interaktif yang membawakan enam instrumen sintetis Web Audio (saron, bonang, kempul, gong, kendhang, pijing) dalam editor balungan 16 langkah. Desainnya anti-slop: nol emoji, nol heading ALL CAPS, nol grid kartu generik, nol gradient dekoratif, nol klaim tidak berdasar.

**Fitur Utama**

- **6 instrumen sintetis**: Peking (saron terkecil), Saron, Bonang, Kempul, Gong, Kendhang — semua dipicu melalui Web Audio API
- **Editor balungan 16 langkah**: Klik sel untuk mengubah nada; sel kempul/gong/kendhang mengaktifkan ketukan
- **Tempo**: 40–160 BPM, bisa diatur via slider
- **Preset**: Lancaran, Ladrang, Buburan — struktur pola ritmis gamelan Jawa
- **Larās**: Slendro ([0,231,474,717,955]) dan Pelog ([0,120,258,539,675,785,942])
- **Visual riak**: Canvas audio-reaktif dengan dua lapisan gradien, mask transparan, inner ring aktif saat `sisa>0.3 && kuat>0.6`
- **Reduced motion**: Canvas berjalan 4 FPS (`setTimeout 250ms`), CSS `scroll-behavior: smooth` dinonaktifkan saat pengurangan gerak
- **Lapisan gerak**: kilau bintang empat sudut berdenyut (`.kilau`, 3.9–6.4 detik, jeda bertingkat), pita nama instrumen bergeser 42 detik (`.pita`, lebar dua kali kontainer agar `translateX(-50%)` mulus, tepi dilembutkan `mask-image`), seksi muncul saat masuk viewport (`[data-tampak]` + `IntersectionObserver`, 700 ms), butir kertas `body::after` (feTurbulence SVG, opasitas 0.055). Semua dimatikan pada `prefers-reduced-motion: reduce`

**Token Visual**

- Font display: Cormorant Garamond; font sans: IBM Plex Sans; font mono: IBM Plex Mono (Google Fonts, `display=swap`)
- Palet terang (`[data-tema="terang"]`, tema bawaan, parchment): `tanah` `#b8a889`, `tanah-dua` `#c9b99b`, `asap` `#a8997a`, `garis` `#8a7c60`, `teks` `#241003`, `teks-redup` `#4a3a26`, `soga` `#5f2c12`, `soga-tekan` `#4a2010`, `soga-lembut` `#d8c9ab`, `di-soga` `#f4e9d4`, `perunggu` `#d9c49a`, `perunggu-tepi` `#7d5a1f`, `perunggu-teks` `#2b1d05`
- Palet gelap (`[data-tema="gelap"]`, espresso): `tanah` `#261003`, `tanah-dua` `#32190b`, `asap` `#3f2312`, `garis` `#5a3a22`, `teks` `#efdfc0`, `teks-redup` `#c2b28f`, `soga` `#c08870`, `soga-tekan` `#d59d84`, `soga-lembut` `rgba(192,136,112,.18)`, `di-soga` `#261003`, `perunggu` `#4a2c15`, `perunggu-tepi` `#c1934a`, `perunggu-teks` `#f7e9c9`. Kelas `.blok-gelap` menimpa token (`--sekar-*` dan `--color-*`) untuk panel espresso di halaman parchment: hero, Meja tabuh, Balungan
- Token riak canvas: `--sekar-riak-grid`, `-gatra`, `-dasar`, `-warna`, `-aktif` per tema
- Komponen utama: `#atas` (wrapper), `main#isi`, `section[id]` dengan `scroll-margin-top: 5rem`
- Skip-link: `.lewati-ke-isi` menuju `#isi`
- Logo: `href="#atas"`
- Heading per section: "Meja tabuh", "Balungan 16 langkah", "Laras dan sintesis"
- Kontras terukur (WCAG 2.2 AA): terang teks/tanah 7,8:1; redup/tanah 4,7:1; soga/tanah 5,2:1; di-soga/soga 9,4:1. Panel gelap teks/tanah 13,8:1; redup 8,7:1; soga 6,0:1; di-soga/soga 6,0:1

**Aksesibilitas**

- Semua tombol memiliki `touch-action: manipulation`
- `:focus-visible` outline 2px solid `var(--color-perunggu-muda)` dengan `outline-offset: 2px`
- `aria-live="polite"` untuk notifikasi status
- `aria-labelledby` pada section Tabuh dan Balungan
- `aria-label` pada slider dan kontrol
- `role="status"` untuk notifikasi balungan berhenti/berjalan
- Label mono kecil `text-xs tracking-[0.14em] text-perunggu` untuk instrumen dan balungan

**Responsif**

- Mobile: tidak boleh horizontal overflow
- Target sentuh minimal 44px untuk semua elemen interaktif
- Layout beralih dari single column (mobile) ke grid (desktop) dengan `lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]`

**Teknologi**

- Framework: React JS
- Styling: Tailwind CSS
- Audio: Web Audio API (syntetis perinstrument, tidak sampling record)
- Build: `npm run build` → menghasilkan `dist/` untuk layanan statis
- Serv: `python -m http.server 5180 --directory dist`

**Konten Tidak Diserap**

- Nol kata: "revolusioner", "seamless", "AI-powered"
- Nol klaim fiktif testimonial atau statistik tanpa sumber
- Nol emoji di UI/balasan chat dan proyek
- Nol grid kartu 3-kolom generik

**Status Build**

- Build terakhir: SUKSES (8/8 test pass)
- Output: `index-C_X4jyU7.css` (27.15 kB) & `index-C_XwtgWU.js` (248.98 kB)
- Server lokal: `http://127.0.0.1:5180/` (aktif)

## Ornamen foto

Aset di `public/aset/` (webp, total ~517 KB), sumber Wikimedia Commons, lisensi CC BY-SA 4.0:

- `wayang.webp` (72 KB) — foto wayang kulit oleh FaizAttariqi; kartu hero miring -3 derajat, rasio 4:5, sudut 1.75rem.
- `saron.webp` (132 KB) — bilah saron oleh Culturehistory; strip penuh lebar di atas seksi Tabuh, filter sepia 0.3.
- `kendang.webp` (135 KB) — kendang ageng oleh Culturehistory; galeri dua kolom di seksi Laras, sepia 0.25.
- `slenthem.webp` (179 KB) — slenthem oleh Culturehistory; pasangan kendang di galeri.

Kredit penulis dan lisensi dicantumkan di footer. Foto sengaja diberi `filter: sepia()` agar menyatu dengan palet parchment/espresso.

## SEO dan metadata

- `index.html`: OG lengkap (type, url, site_name, locale id_ID, image 1200x630 + alt, twitter summary_large_image), canonical, robots index/follow, JSON-LD WebApplication.
- `public/og.jpg` (95 KB) hasil crop 1200x630 dari foto wayang, brightness 0.92.
- Navigasi utama menandai seksi aktif: IntersectionObserver `rootMargin: '-45% 0px -50% 0px'` atas `main section[id]`, tautan aktif dapat `aria-current="location"` plus garis bawah warna soga.

## Catatan responsif

- Header di bawah 640px membungkus jadi dua baris (logo + tombol tema, lalu tiga tautan nav) supaya tidak ada overflow di 320px; `scroll-margin-top` seksi jadi 7.5rem di mobile, 5rem di sm ke atas.
- Grid sekuenser: di bawah sm tiap gatra satu baris (4 sel) sehingga lebar sel 35px di 320px; di sm ke atas kembali 4 gatra sejajar (sel ~24px, tinggi 48px).
- Kontrol segmented Laras dan Pembawa boleh membungkus, tombol `px-3` di mobile.
- Tombol aksi Acak dan Kosongkan pakai `text-teks`, bukan `text-teks-redup`.
- Kanvas riak hanya memakai `requestAnimationFrame` saat memutar atau ada riak; saat diam memakai timeout 250ms.
- `output` tempo terhubung ke slider lewat `id`/`htmlFor`.

## Skala sel sekuenser

- <640px: 1 gatra per baris, sel 35x48 (320px) sampai 52x48 (390px).
- 640-1023px: 2 gatra per baris, sel 57x48.
- >=1024px: 4 gatra per baris, sel ~41-57px.
- Status `role=status` menampilkan "Kosong, siap diisi" saat semua baris mati; tombol Putar punya `aria-keyshortcuts="Space"`, pad punya `aria-keyshortcuts` angka 1..n.

## State galat dan alias token

- `dapatkanMesin()` menangkap kegagalan `AudioContext` (peramban tanpa Web Audio). Pesan muncul sebagai `role=alert` di hero, tombol Putar tidak berjalan, tidak ada crash.
- Alias semantik `--bg`, `--surface`, `--surface-elevated`, `--border`, `--text`, `--muted`, `--accent` dipetakan ke token `--sekar-*` di `src/index.css`, jadi nama generik dan nama Sekar selalu sinkron.
- Skeleton tidak dipakai karena halaman tidak mengambil data asinkron.

## Anotasi saron dan band penutup

- `src/components/Anotasi.jsx`: foto saron `aspect-[3/2]` (rasio terkunci, no CLS) dengan 3 titik anotasi (Bilah, Rancakan, Sayap) dari `sm` ke atas. Titik `44x44`, `aria-pressed`, `aria-label`, garis 1px soga saat aktif, dan `aria-live="polite"` untuk keterangan.
- Di bawah `sm` titik disembunyikan (di 320px 44px saling menimpa) dan diganti tiga tombol chip `min-h-11`.
- Koordinat titik diverifikasi dengan memotong foto asli di koordinat terhitung; crop `3/2` memotong 11,1% atas-bawah dari gambar 4:3.
- Band penutup `.blok-gelap` berbingkai `border-garis` dengan sketsa garis gong SVG `aria-hidden` (dekoratif, tanpa animasi), CTA "Buka meja tabuh" ke `#tabuh`. Kontras: teks 13,8:1, tombol 6,0:1, tinggi CTA 44px.
