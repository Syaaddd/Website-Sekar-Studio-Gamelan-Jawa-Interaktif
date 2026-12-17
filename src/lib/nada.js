// Laras (tuning) gamelan Jawa. Nada disusun dalam cents, bukan 12-TET:
// slendro nyaris membagi oktaf jadi 5 jarak sama, pelog 7 nada tidak rata.
// Angka di bawah adalah pendekatan umum dari pengukuran laras di Jawa.

export const OKTAF_CENTS = 1200

export const LARAS = {
  slendro: {
    nama: 'Slendro',
    catatan: 'Lima nada berjarak rapat antara 231 hingga 245 cents dalam satu oktaf.',
    cents: [0, 231, 474, 717, 955],
    namaNada: ['1', '2', '3', '5', '6'],
  },
  pelog: {
    nama: 'Pelog',
    catatan: 'Tujuh nada berjarak tidak rata; selang paling lebar jatuh menjelang nada 4 dan 7.',
    cents: [0, 120, 258, 539, 675, 785, 942],
    namaNada: ['1', '2', '3', '4', '5', '6', '7'],
  },
}

// Tinggi dasar tiap instrumen (Hz) dan warna suaranya.
// oktaf = pengali terhadap tinggi dasar balungan.
export const INSTRUMEN = {
  peking: {
    nama: 'Peking',
    oktaf: 2,
    parsial: [1, 2.76, 5.4],
    bobot: [1, 0.5, 0.22],
    desah: 0.55,
    redam: 0.7,
    peran: 'Saron paling kecil, memainkan balungan ganda cepat.',
  },
  saron: {
    nama: 'Saron',
    oktaf: 1,
    parsial: [1, 2.76, 5.4, 8.1],
    bobot: [1, 0.45, 0.2, 0.1],
    desah: 0.5,
    redam: 2.4,
    peran: 'Bilah perunggu tanpa pencon; pembawa melodi balungan.',
  },
  bonang: {
    nama: 'Bonang',
    oktaf: 1.5,
    parsial: [1, 2.9, 6.1],
    bobot: [1, 0.4, 0.16],
    desah: 0.45,
    redam: 1.5,
    peran: 'Deretan pencon kecil, mengisi hiasan nada.',
  },
  kempul: {
    nama: 'Kempul',
    oktaf: 0.75,
    parsial: [1, 2.4, 3.9, 5.1],
    bobot: [1, 0.55, 0.3, 0.18],
    desah: 0.35,
    redam: 3.4,
    peran: 'Gong kecil, penanda tengah kalimat lagu.',
  },
  gong: {
    nama: 'Gong',
    oktaf: 0.5,
    parsial: [1, 1.98, 2.72, 3.94, 5.2],
    bobot: [1, 0.6, 0.35, 0.2, 0.12],
    desah: 0.3,
    redam: 6,
    peran: 'Gong ageng, penutup satu putaran balungan.',
  },
  kendhang: {
    nama: 'Kendhang',
    oktaf: 1,
    parsial: [1],
    bobot: [1],
    desah: 1,
    redam: 0.35,
    peran: 'Kendang kulit, pengatur tempo dan rasa irama.',
  },
}

export const NADA_DASAR = 220 // Hz, tinggi dasar balungan

// Ubah cents di atas dasar jadi frekuensi, dengan pengali oktaf instrumen.
export function hz(derajat, laras, dasar = NADA_DASAR, oktaf = 1) {
  const c = LARAS[laras].cents
  const i = ((derajat % c.length) + c.length) % c.length
  const putaran = Math.floor(derajat / c.length) * OKTAF_CENTS
  return dasar * oktaf * Math.pow(2, (c[i] + putaran) / OKTAF_CENTS)
}

// Jarak antar nada dalam cents, untuk pemeriksaan dan tampilan.
export function jarakCents(laras) {
  const c = LARAS[laras].cents
  return c.map((v, i) => (i === 0 ? v : v - c[i - 1]))
}

export function jumlahNada(laras) {
  return LARAS[laras].cents.length
}

// Balungan bawaan. Angka = derajat nada (berbasis 1), 0 = kosong.
// Slendro punya 5 nada, jadi angka di atas 5 dilipat ke bawah.
export const BALUNGAN = {
  lancaran: {
    nama: 'Lancaran',
    laras: 'slendro',
    balungan: [1, 2, 3, 2, 3, 5, 3, 2, 1, 2, 3, 2, 5, 3, 2, 1],
  },
  ladrang: {
    nama: 'Ladrang',
    laras: 'pelog',
    balungan: [1, 2, 3, 4, 5, 4, 3, 2, 6, 5, 4, 3, 2, 1, 2, 0],
  },
  bubaran: {
    nama: 'Bubaran',
    laras: 'slendro',
    balungan: [1, 0, 2, 0, 3, 0, 5, 0, 3, 0, 2, 0, 1, 0, 0, 0],
  },
}

// Langkah sekuenser dihitung dari tempo: satu langkah = satu nada kedelapan.
export function durasiLangkah(bpm) {
  return 30 / bpm
}
