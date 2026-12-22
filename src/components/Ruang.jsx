import { useEffect, useRef } from 'react'

// Kanvas riak tabuhan: tiap ketukan memunculkan gelombang pada posisi langkahnya.
const JENIS_RIAK = {
  gong: { jari: 155, durasi: 2.6 },
  kempul: { jari: 115, durasi: 2.2 },
  kendhang: { jari: 68, durasi: 0.7 },
}
const BAWAAN = { jari: 105, durasi: 1.7 }

// Dipakai hanya kalau token CSS belum terbaca (mis. kanvas di luar dokumen).
const PALET_CADANGAN = {
  grid: 'rgba(36,16,3,0.16)',
  gatra: 'rgba(95,44,18,0.42)',
  dasar: 'rgba(36,16,3,0.3)',
  warna: '95,44,18',
  aktif: 'rgba(95,44,18,0.12)',
}

export default function Ruang({ riakRef, langkahAktif, tema, balungan, kempul, gong, kendhang }) {
  const kanvasRef = useRef(null)
  const stateRef = useRef({ langkahAktif, balungan, kempul, gong, kendhang })
  stateRef.current = { langkahAktif, balungan, kempul, gong, kendhang }
  const paletRef = useRef(null)

  useEffect(() => {
    const gaya = getComputedStyle(document.documentElement)
    paletRef.current = {
      grid: gaya.getPropertyValue('--sekar-riak-grid').trim() || PALET_CADANGAN.grid,
      gatra: gaya.getPropertyValue('--sekar-riak-gatra').trim() || PALET_CADANGAN.gatra,
      dasar: gaya.getPropertyValue('--sekar-riak-dasar').trim() || PALET_CADANGAN.dasar,
      warna: gaya.getPropertyValue('--sekar-riak-warna').trim() || PALET_CADANGAN.warna,
      aktif: gaya.getPropertyValue('--sekar-riak-aktif').trim() || PALET_CADANGAN.aktif,
    }
  }, [tema])

  useEffect(() => {
    const kanvas = kanvasRef.current
    const gbr = kanvas.getContext('2d')
    const kurangiGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let id = 0
    let lebar = 0
    let tinggi = 0

    const ukur = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const kotak = kanvas.getBoundingClientRect()
      lebar = kotak.width
      tinggi = kotak.height
      if (!lebar || !tinggi) return
      kanvas.width = Math.round(lebar * dpr)
      kanvas.height = Math.round(tinggi * dpr)
      gbr.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    ukur()
    const pengamat = new ResizeObserver(ukur)
    pengamat.observe(kanvas)

    const gambar = () => {
      const riakKini = riakRef.current
      const adaGerak = !kurangiGerak && (riakKini.length > 0 || stateRef.current.langkahAktif >= 0)
      id = adaGerak ? requestAnimationFrame(gambar) : setTimeout(gambar, 250)
      if (!lebar || !tinggi) return
      const p = paletRef.current || PALET_CADANGAN
      const kini = performance.now() / 1000
      const dasar = Math.round(tinggi * 0.72)
      const { langkahAktif: langkah, balungan: bal, kempul: kmp, gong: gng, kendhang: kdh } = stateRef.current
      gbr.clearRect(0, 0, lebar, tinggi)

      // Penanda 16 langkah dengan pembatas tiap 4 ketukan (1 gatra).
      for (let i = 0; i <= 16; i++) {
        const x = Math.round((i / 16) * (lebar - 1)) + 0.5
        const batasGatra = i % 4 === 0
        gbr.strokeStyle = batasGatra ? p.gatra : p.grid
        gbr.lineWidth = 1
        gbr.beginPath()
        gbr.moveTo(x, batasGatra ? 4 : 10)
        gbr.lineTo(x, tinggi - 4)
        gbr.stroke()
      }

      // Garis dasar gelombang.
      gbr.strokeStyle = p.dasar
      gbr.lineWidth = 1
      gbr.beginPath()
      gbr.moveTo(0, dasar + 0.5)
      gbr.lineTo(lebar, dasar + 0.5)
      gbr.stroke()

      // Pratinjau pola aktif di tiap kolom langkah agar kanvas selalu informatif.
      if (bal) {
        const lbr = lebar / 16
        for (let i = 0; i < 16; i++) {
          const x = (i + 0.5) * lbr
          const adaNada = bal[i] > 0
          if (adaNada) {
            const h = 8 + bal[i] * 5
            gbr.fillStyle = `rgba(${p.warna}, 0.42)`
            gbr.fillRect(x - 2, dasar - h, 4, h)
          }
          if (gng && gng[i]) {
            gbr.strokeStyle = `rgba(${p.warna}, 0.85)`
            gbr.lineWidth = 1.6
            gbr.beginPath()
            gbr.arc(x, dasar + 11, 4.5, 0, Math.PI * 2)
            gbr.stroke()
          } else if (kmp && kmp[i]) {
            gbr.fillStyle = `rgba(${p.warna}, 0.72)`
            gbr.beginPath()
            gbr.arc(x, dasar + 11, 2.5, 0, Math.PI * 2)
            gbr.fill()
          }
          if (kdh && kdh[i]) {
            gbr.fillStyle = p.dasar
            gbr.fillRect(x - 1.5, dasar - 3, 3, 3)
          }
        }
      }

      // Penanda langkah berjalan.
      if (langkah >= 0) {
        const lbr = lebar / 16
        gbr.fillStyle = p.aktif
        gbr.fillRect(langkah * lbr, 4, lbr, tinggi - 8)
        gbr.fillStyle = `rgb(${p.warna})`
        gbr.fillRect(langkah * lbr, 4, 2, tinggi - 8)
      }

      const riak = riakKini
      while (riak.length && kini - riak[0].saatP > 3) riak.shift()

      for (const satu of riak) {
        const umur = kini - satu.saatP
        if (umur < 0) continue
        const gaya = JENIS_RIAK[satu.jenis] || BAWAAN
        const sisa = 1 - umur / gaya.durasi
        if (sisa <= 0) continue

        const x = satu.x * lebar
        const kuat = satu.kuat
        const jari = 8 + umur * gaya.jari

        gbr.lineWidth = Math.max(0.8, 2.2 * sisa * kuat)
        gbr.strokeStyle = `rgba(${p.warna}, ${(0.6 * sisa * kuat).toFixed(3)})`
        gbr.beginPath()
        gbr.ellipse(x, dasar, jari, jari * 0.28, 0, 0, Math.PI * 2)
        gbr.stroke()

        const tinggiBatang = Math.min(tinggi * 0.54, sisa * kuat * tinggi * 0.54)
        gbr.fillStyle = `rgba(${p.warna}, ${(0.42 * sisa * kuat).toFixed(3)})`
        const lbr = satu.jenis === 'gong' ? 4 : 3
        gbr.fillRect(x - lbr / 2, dasar - tinggiBatang, lbr, tinggiBatang)
      }
    }

    id = requestAnimationFrame(gambar)
    return () => {
      clearTimeout(id)
      cancelAnimationFrame(id)
      pengamat.disconnect()
    }
  }, [riakRef])

  return (
    <canvas
      ref={kanvasRef}
      aria-hidden="true"
      data-uji="ruang-riak"
      className="block h-full w-full"
    />
  )
}
