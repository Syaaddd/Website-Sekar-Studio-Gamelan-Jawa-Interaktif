import { INSTRUMEN } from './nada.js'

// Mesin bunyi: gamelan disintesis langsung lewat Web Audio, tanpa berkas audio.
// Satu tabuhan = beberapa parsial tak harmonis (ciri logam perunggu) + desah
// pemukul yang pendek. Gong dan kempul dapat ruang gema buatan.

export function buatMesin() {
  const ktx = new (window.AudioContext || window.webkitAudioContext)()
  const induk = ktx.createGain()
  induk.gain.value = 0.9

  const penekan = ktx.createDynamicsCompressor()
  penekan.threshold.value = -14
  penekan.ratio.value = 3

  // Ruang gema: gema dari derau yang meluruh, dibuat sekali di awal.
  const gema = ktx.createConvolver()
  gema.buffer = bikinGema(ktx, 2.6)
  const kirimGema = ktx.createGain()
  kirimGema.gain.value = 0.32
  const warnaGema = ktx.createBiquadFilter()
  warnaGema.type = 'lowpass'
  warnaGema.frequency.value = 2600

  induk.connect(penekan)
  penekan.connect(ktx.destination)
  induk.connect(kirimGema)
  kirimGema.connect(gema)
  gema.connect(warnaGema)
  warnaGema.connect(penekan)

  return { ktx, induk }
}

function bikinGema(ktx, detik) {
  const panjang = Math.floor(ktx.sampleRate * detik)
  const buf = ktx.createBuffer(2, panjang, ktx.sampleRate)
  for (let kanal = 0; kanal < 2; kanal++) {
    const data = buf.getChannelData(kanal)
    for (let i = 0; i < panjang; i++) {
      const luruh = Math.pow(1 - i / panjang, 2.6)
      data[i] = (Math.random() * 2 - 1) * luruh
    }
  }
  return buf
}

function derauPemukul(ktx, tujuan, saat, kuat, panjang, saring) {
  const n = Math.max(1, Math.floor(ktx.sampleRate * panjang))
  const buf = ktx.createBuffer(1, n, ktx.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3)
  const src = ktx.createBufferSource()
  src.buffer = buf
  const hp = ktx.createBiquadFilter()
  hp.type = 'bandpass'
  hp.frequency.value = saring
  hp.Q.value = 0.8
  const g = ktx.createGain()
  g.gain.value = kuat
  src.connect(hp)
  hp.connect(g)
  g.connect(tujuan)
  src.start(saat)
}

// jenis: kunci INSTRUMEN, frekuensi sudah dihitung di pemanggil.
// saatPaksa: waktu pasti di jam AudioContext, dipakai penjadwal sekuenser.
export function tabuh(ktx, tujuan, jenis, frekuensi, kuat = 1, saatPaksa) {
  const saat = typeof saatPaksa === 'number' && saatPaksa > ktx.currentTime ? saatPaksa : ktx.currentTime + 0.004
  const amplitudo = 0.2 * kuat
  const bus = ktx.createGain()
  bus.gain.value = 1
  bus.connect(tujuan)

  if (jenis === 'kendhang') {
    // Kendang: membran, jadi nadanya meluncur turun sangat cepat.
    const osc = ktx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(frekuensi * 1.9, saat)
    osc.frequency.exponentialRampToValueAtTime(frekuensi * 0.62, saat + 0.12)
    const g = ktx.createGain()
    g.gain.setValueAtTime(amplitudo * 1.6, saat)
    g.gain.exponentialRampToValueAtTime(0.0001, saat + 0.3)
    osc.connect(g)
    g.connect(bus)
    osc.start(saat)
    osc.stop(saat + 0.34)
    derauPemukul(ktx, bus, saat, amplitudo * 1.2 * kuat, 0.06, 1100)
    return
  }

  const p = INSTRUMEN[jenis]
  const saring = ktx.createBiquadFilter()
  saring.type = 'lowpass'
  saring.frequency.setValueAtTime(Math.min(9000, frekuensi * 9), saat)
  saring.Q.value = 0.4
  saring.connect(bus)

  p.parsial.forEach((rasio, i) => {
    const osc = ktx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = frekuensi * rasio
    const g = ktx.createGain()
    const bobot = p.bobot[i] * amplitudo
    g.gain.setValueAtTime(0.0001, saat)
    g.gain.exponentialRampToValueAtTime(bobot, saat + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, saat + p.redam * (1 - i * 0.08))
    osc.connect(g)
    g.connect(saring)
    osc.start(saat)
    osc.stop(saat + p.redam + 0.05)
  })

  derauPemukul(ktx, bus, saat, amplitudo * p.desah, 0.045, Math.min(7000, frekuensi * 6))
}
