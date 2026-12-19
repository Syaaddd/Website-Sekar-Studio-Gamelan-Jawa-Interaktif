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

**Token Visual**

- Font display: Cormorant Garamond; font sans: IBM Plex Sans; font mono: IBM Plex Mono (Google Fonts, `display=swap`)
- Palet terang (`[data-tema="terang"]`): `tanah` `#f5f1e8`, `tanah-dua` `#fcfbf7`, `asap` `#e9e3d6`, `garis` `#cec6b6`, `teks` `#1e1a15`, `teks-redup` `#574e44`, `soga` `#a84b32`, `soga-tekan` `#8a3a24`, `soga-lembut` `#f3e3dc`, `di-soga` `#fbf7ef`, `perunggu` `#dfd0aa`, `perunggu-tepi` `#8f6b29`, `perunggu-teks` `#352408`
- Palet gelap (`[data-tema="gelap"]`, tema bawaan): `tanah` `#221610`, `tanah-dua` `#2b1c14`, `asap` `#372519`, `garis` `#4b3527`, `teks` `#f2e7d3`, `teks-redup` `#c3b39c`, `soga` `#d2785a`, `soga-tekan` `#e08f73`, `soga-lembut` `rgba(210,120,90,.16)`, `di-soga` `#24160f`, `perunggu` `#43301c`, `perunggu-tepi` `#c1934a`, `perunggu-teks` `#f7e9c9`. Kelas `.blok-krem` memakai ulang token terang setempat untuk slab krem di seksi Laras dan sintesis
- Token riak canvas: `--sekar-riak-grid`, `-gatra`, `-dasar`, `-warna`, `-aktif` per tema
- Komponen utama: `#atas` (wrapper), `main#isi`, `section[id]` dengan `scroll-margin-top: 5rem`
- Skip-link: `.lewati-ke-isi` menuju `#isi`
- Logo: `href="#atas"`
- Heading per section: "Meja tabuh", "Balungan 16 langkah", "Laras dan sintesis"
- Kontras terukur (WCAG 2.2 AA): teks/tanah 14,4:1; redup/asap 7,1:1; soga/tanah 5,5:1; di-soga/soga 5,5:1; slab krem teks/krem 14,5:1, redup/krem 7,2:1, soga/krem 5,4:1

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