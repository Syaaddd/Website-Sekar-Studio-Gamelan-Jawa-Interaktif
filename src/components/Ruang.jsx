import { useEffect, useRef } from 'react'

// Field riak: tiap tabuhan memunculkan gelombang dari posisi langkahnya.
// Signature detail studio ini - audio dan gambar memakai jam yang sama.
const JENIS_RIANG = {
  gong: { lambat: 1.5, jari: 165, durasi: 2.6 },
  kempul: { lambat: 1.2, jari: 125, durasi: 2.2 },
  kendhang: { lambat: 3.4, jari: 70, durasi: 0.7 },
}
const BAWAAN = { lambat: 1.9, jari: 110, durasi: 1.8 }

export default function Ruang({ riakRef, langkahAktif }) {
  const kanvasRef = useRef(null)
  const langkahRef = useRef(langkahAktif)
  langkahRef.current = langkahAktif

  useEffect(() => {
    const kanvas = kanvasRef.current
    const gbr = kanvas.getContext('2d')
    // Hormati prefers-reduced-motion: gambar tetap jalan tapi diperlambat 4 fps,
    // bukan 60 fps, supaya tidak ada gerak terus-menerus.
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
      id = kurangiGerak ? setTimeout(gambar, 250) : requestAnimationFrame(gambar)
      if (!lebar || !tinggi) return
      const kini = performance.now() / 1000
      const dasar = Math.round(tinggi * 0.62)
      gbr.clearRect(0, 0, lebar, tinggi)

      // kolom langkah
      for (let i = 0; i <= 16; i++) {
        const x = (i / 16) * lebar
        gbr.strokeStyle = i % 4 === 0 ? 'rgba(201, 138, 60, 0.18)' : 'rgba(242, 236, 225, 0.06)'
        gbr.lineWidth = 1
        gbr.beginPath()
        gbr.moveTo(x + 0.5, tinggi * 0.16)
        gbr.lineTo(x + 0.5, tinggi * 0.88)
        gbr.stroke()
      }

      // penanda langkah aktif
      const langkah = langkahRef.current
      if (langkah >= 0) {
        const lbr = lebar / 16
        gbr.fillStyle = 'rgba(201, 138, 60, 0.09)'
        gbr.fillRect(langkah * lbr, tinggi * 0.16, lbr, tinggi * 0.72)
        gbr.fillStyle = 'rgba(232, 181, 106, 0.9)'
        gbr.fillRect(langkah * lbr + 0.5, tinggi * 0.16, 2, tinggi * 0.72)
      }

      const riak = riakRef.current
      while (riak.length && kini - riak[0].saatP > 3) riak.shift()

      // garis dasar - lebih halus
      const gradientDasar = gbr.createLinearGradient(0, dasar - 1, 0, dasar + 1)
      gradientDasar.addColorStop(0, 'rgba(242, 236, 225, 0)')
      gradientDasar.addColorStop(0.5, 'rgba(242, 236, 225, 0.18)')
      gradientDasar.addColorStop(1, 'rgba(242, 236, 225, 0)')
      gbr.strokeStyle = gradientDasar
      gbr.lineWidth = 1.5
      gbr.beginPath()
      gbr.moveTo(0, dasar + 0.5)
      gbr.lineTo(lebar, dasar + 0.5)
      gbr.stroke()

      const puncak = new Float32Array(16)
      for (const satu of riak) {
        const umur = kini - satu.saatP
        if (umur < 0) continue
        const gaya = JENIS_RIANG[satu.jenis] || BAWAAN
        const sisa = 1 - umur / gaya.durasi
        if (sisa <= 0) continue
        const x = satu.x * lebar
        const kuat = satu.kuat

        // gelombang - ganda lapis untuk kedalaman
        const jari = 10 + umur * gaya.jari
        gbr.lineWidth = Math.max(0.6, 2.4 * sisa * kuat)
        gbr.strokeStyle = `rgba(232, 181, 106, ${(0.5 * sisa * kuat).toFixed(3)})`
        gbr.beginPath()
        gbr.ellipse(x, dasar, jari, jari * 0.34, 0, 0, Math.PI * 2)
        gbr.stroke()

        // inner ring untuk kedalaman
        if (sisa > 0.3 && kuat > 0.6) {
          const jariDalam = jari * 0.5
          gbr.lineWidth = Math.max(0.4, 1.2 * sisa * kuat)
          gbr.strokeStyle = `rgba(232, 181, 106, ${(0.3 * sisa * kuat).toFixed(3)})`
          gbr.beginPath()
          gbr.ellipse(x, dasar, jariDalam, jariDalam * 0.34, 0, 0, Math.PI * 2)
          gbr.stroke()
        }

        // batang cahaya
        const tinggiBatang = Math.min(tinggi * 0.34, sisa * kuat * tinggi * 0.34)
        const bawah = dasar - tinggiBatang
        const warna = gbr.createLinearGradient(0, bawah, 0, dasar)
        warna.addColorStop(0, 'rgba(232, 181, 106, 0)')
        warna.addColorStop(0.3, `rgba(232, 181, 106, ${(0.15 * sisa).toFixed(3)})`)
        warna.addColorStop(1, `rgba(232, 181, 106, ${(0.42 * sisa).toFixed(3)})`)
        gbr.fillStyle = warna
        const lbr = satu.jenis === 'gong' ? Math.max(4, lebar / 128) : Math.max(2, lebar / 220)
        gbr.fillRect(x - lbr / 2, bawah, lbr, tinggiBatang)

        const kolom = Math.min(15, Math.max(0, Math.round(satu.x * 16 - 0.5)))
        puncak[kolom] = Math.max(puncak[kolom], sisa * kuat)
      }

      for (let i = 0; i < 16; i++) {
        if (puncak[i] <= 0.01) continue
        const x = ((i + 0.5) / 16) * lebar
        gbr.fillStyle = `rgba(201, 138, 60, ${(0.55 * puncak[i]).toFixed(3)})`
        gbr.fillRect(x - 1.5, dasar - 3 - puncak[i] * 10, 3, 3 + puncak[i] * 10)
      }
    }

    if (kurangiGerak) id = setTimeout(gambar, 250)
    else id = requestAnimationFrame(gambar)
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
      className="block h-full w-full [mask-image:linear-gradient(to_bottom,transparent_0,black_12%,black_88%,transparent_100%)]"
    />
  )
}
