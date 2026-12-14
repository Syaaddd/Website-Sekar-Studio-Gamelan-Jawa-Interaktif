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

**Toko Visual & Toke**

- Font display: Fraunces; Fontsans: Plus Jakarta Sans; Font mono: JetBrains Mono
- Palet warna (token):
  - `tanah`: `#0c0a10`
  - `tanah-dua`: `#131017`
  - `asap`: `#1b1721`
  - `garis`: `#2b2532`
  - `teks`: `#f2ece1`
  - `teks-redup`: `#bca894`
  - `perunggu`: `#c98a3c`
  - `perunggu-muda`: `#e8b56a`
- Komponen utama: `#atas` (wrapper), `main#isi`, `section[id]` dengan `scroll-margin-top: 5.5rem`
- Skip-link: `href="#isi"` dari header ke main
- Logo: `href="#atas"`
- Heading per section: "Pilih instrumen, ketuk bilahnya" (Tabuh), "Susun nada dan ketukan per langkah" (Balungan)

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