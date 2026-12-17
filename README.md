# Sekar

Meja tabuh dan sekuenser gamelan Jawa 16 langkah yang berjalan murni di peramban lewat Web Audio.

## Jalanin di lokal

```bash
npm install
npm run dev
```

Untuk memeriksa hitungan laras dan membuat bundel produksi:

```bash
npm run uji
npm run build
```

## Cara kerja bunyi

- `src/lib/nada.js` menghitung frekuensi nada dalam laras slendro (5 nada) dan pelog (7 nada) berbasis cents dari tinggi dasar `220 Hz`, bukan tangga nada 12-TET.
- `src/lib/mesin.js` menumpuk parsial tak harmonis dengan osilator sinus dan derau pemukul singkat untuk bilah/pencon, sapuan membran 120 ms untuk kendhang, lalu mengalirkannya ke gema konvolusi 2,6 detik dan penekan dinamik `-14 dB`.
- `src/components/Sekuen.jsx` menjadwalkan satu putaran 4 gatra (16 ketukan) untuk balungan, kempul, gong, dan kendhang dengan preset Lancaran, Ladrang, dan Bubaran.

## Yang belum ada

- Ekspor audio WAV atau MIDI belum dibuat.
- Penyimpanan pola balungan baru masih di memori tab aktif (hanya pilihan tema terang/gelap yang disimpan di `localStorage`).
