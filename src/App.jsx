import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  BALUNGAN,
  INSTRUMEN,
  LARAS,
  NADA_DASAR,
  OKTAF_CENTS,
  durasiLangkah,
  hz,
  jumlahNada,
} from './lib/nada.js'
import { buatMesin, tabuh } from './lib/mesin.js'
import Papan from './components/Papan.jsx'
import Sekuen from './components/Sekuen.jsx'

const LANGKAH = 16

const baris = (...indeks) => Array.from({ length: LANGKAH }, (_, i) => (indeks.includes(i) ? 1 : 0))

const BAWAAN_PRESET = {
  lancaran: { instrumen: 'saron', kempul: [3, 7, 11], gong: [15], kendhang: [0, 4, 8, 12] },
  ladrang: { instrumen: 'bonang', kempul: [7, 15], gong: [15], kendhang: [0, 3, 8, 11] },
  bubaran: { instrumen: 'peking', kempul: [7], gong: [15], kendhang: [0, 8] },
}

function lipat(isi, laras) {
  const n = jumlahNada(laras)
  return isi.map((d) => (d > 0 ? ((d - 1) % n) + 1 : 0))
}

function dariPola(pola) {
  const isi = pola.balungan.slice(0, LANGKAH)
  while (isi.length < LANGKAH) isi.push(0)
  return isi
}

function bacaTemaAwal() {
  if (typeof window === 'undefined') return 'terang'
  const simpan = window.localStorage.getItem('sekar-tema')
  return simpan === 'gelap' ? 'gelap' : 'terang'
}

export default function App() {
  const [tema, setTema] = useState(bacaTemaAwal)
  const [laras, setLaras] = useState('slendro')
  const [bpm, setBpm] = useState(88)
  const [balungan, setBalunganNada] = useState(() => dariPola(BALUNGAN.lancaran))
  const [kempul, setKempul] = useState(() => baris(3, 7, 11))
  const [gong, setGong] = useState(() => baris(15))
  const [kendhang, setKendhang] = useState(() => baris(0, 4, 8, 12))
  const [instrumenBalungan, setInstrumenBalungan] = useState('saron')
  const [instrumen, setInstrumen] = useState('saron')
  const [presetAktif, setPresetAktif] = useState('lancaran')
  const [main, setMain] = useState(false)
  const [langkahAktif, setLangkahAktif] = useState(-1)
  const [kilat, setKilat] = useState(null)

  const mesinRef = useRef(null)
  const riakRef = useRef([])
  const kilatTimer = useRef(0)
  const saatMulaiRef = useRef(0)
  const langkahDetikRef = useRef(durasiLangkah(88))
  const langkahHentiRef = useRef(0)
  const langkahLihatRef = useRef(-1)

  const polaRef = useRef(null)
  polaRef.current = { balungan, kempul, gong, kendhang, instrumenBalungan, laras }

  useEffect(() => {
    document.documentElement.setAttribute('data-tema', tema)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', tema === 'gelap' ? '#131514' : '#F3F4F2')
    window.localStorage.setItem('sekar-tema', tema)
  }, [tema])

  const dapatkanMesin = useCallback(() => {
    if (!mesinRef.current) mesinRef.current = buatMesin()
    const m = mesinRef.current
    if (m.ktx.state === 'suspended') m.ktx.resume()
    return m
  }, [])

  const dorongRiak = useCallback((x, jenis, kuat, sisa = 0) => {
    const riak = riakRef.current
    riak.push({ x, jenis, kuat, saatP: performance.now() / 1000 + sisa })
    if (riak.length > 160) riak.splice(0, riak.length - 160)
  }, [])

  const tabuhPad = useCallback(
    (jenis, derajat, kuat = 1, geserPaksa) => {
      const m = dapatkanMesin()
      const n = jumlahNada(polaRef.current.laras)
      const freq = hz(derajat, polaRef.current.laras, NADA_DASAR, INSTRUMEN[jenis].oktaf)
      tabuh(m.ktx, m.induk, jenis, freq, kuat, geserPaksa)
      dorongRiak(
        (derajat + 0.5) / n,
        jenis,
        kuat,
        geserPaksa === undefined ? 0 : Math.max(0, geserPaksa - m.ktx.currentTime),
      )
      setKilat({ jenis, derajat, n: performance.now() })
      clearTimeout(kilatTimer.current)
      kilatTimer.current = setTimeout(() => setKilat(null), 220)
    },
    [dapatkanMesin, dorongRiak],
  )

  const mainkanLangkah = useCallback(
    (indeks, sisa) => {
      const m = mesinRef.current
      if (!m) return
      const p = polaRef.current
      const saat = m.ktx.currentTime + sisa
      const x = (indeks + 0.5) / LANGKAH

      const derajatBalungan = p.balungan[indeks]
      if (derajatBalungan > 0) {
        const jenis = p.instrumenBalungan
        tabuh(m.ktx, m.induk, jenis, hz(derajatBalungan - 1, p.laras, NADA_DASAR, INSTRUMEN[jenis].oktaf), 0.85, saat)
        dorongRiak(x, jenis, 0.85, sisa)
      }
      if (p.kempul[indeks]) {
        tabuh(m.ktx, m.induk, 'kempul', hz(0, p.laras, NADA_DASAR, INSTRUMEN.kempul.oktaf), 0.9, saat)
        dorongRiak(x, 'kempul', 0.9, sisa)
      }
      if (p.gong[indeks]) {
        tabuh(m.ktx, m.induk, 'gong', hz(0, p.laras, NADA_DASAR, INSTRUMEN.gong.oktaf), 1, saat)
        dorongRiak(x, 'gong', 1, sisa)
      }
      if (p.kendhang[indeks]) {
        tabuh(m.ktx, m.induk, 'kendhang', hz(0, p.laras, NADA_DASAR, 1), 0.9, saat)
        dorongRiak(x, 'kendhang', 0.9, sisa)
      }
    },
    [dorongRiak],
  )

  useEffect(() => {
    if (!main) return undefined
    const m = dapatkanMesin()
    const langkahDetik = durasiLangkah(bpm)
    let indeks = langkahHentiRef.current
    let waktuBerikut = m.ktx.currentTime + 0.1
    saatMulaiRef.current = waktuBerikut - indeks * langkahDetik
    langkahDetikRef.current = langkahDetik

    const timer = setInterval(() => {
      const batas = m.ktx.currentTime + 0.18
      while (waktuBerikut < batas) {
        mainkanLangkah(indeks, Math.max(0, waktuBerikut - m.ktx.currentTime))
        indeks = (indeks + 1) % LANGKAH
        waktuBerikut += langkahDetik
      }
      langkahHentiRef.current = indeks
    }, 25)

    return () => clearInterval(timer)
  }, [main, bpm, dapatkanMesin, mainkanLangkah])

  useEffect(() => {
    if (!main) {
      setLangkahAktif(-1)
      return undefined
    }
    let id = 0
    const detak = () => {
      const m = mesinRef.current
      if (m) {
        const lewat = (m.ktx.currentTime - saatMulaiRef.current) / langkahDetikRef.current
        const idx = ((Math.floor(lewat) % LANGKAH) + LANGKAH) % LANGKAH
        if (idx !== langkahLihatRef.current) {
          langkahLihatRef.current = idx
          setLangkahAktif(idx)
        }
      }
      id = requestAnimationFrame(detak)
    }
    id = requestAnimationFrame(detak)
    return () => cancelAnimationFrame(id)
  }, [main])

  useEffect(() => {
    const tekan = (e) => {
      if (e.target instanceof HTMLElement && e.target.closest('button, a, input, select, textarea')) return
      if (e.code === 'Space') {
        e.preventDefault()
        setMain((v) => !v)
        return
      }
      const angka = Number(e.key)
      if (angka >= 1 && angka <= jumlahNada(laras)) tabuhPad(instrumen, angka - 1, 1, 0)
    }
    window.addEventListener('keydown', tekan)
    return () => window.removeEventListener('keydown', tekan)
  }, [instrumen, laras, tabuhPad])

  const muatPreset = useCallback((kunci) => {
    const pola = BALUNGAN[kunci]
    const bawaan = BAWAAN_PRESET[kunci]
    setLaras(pola.laras)
    setBalunganNada(lipat(pola.balungan.slice(0, LANGKAH), pola.laras))
    setKempul(baris(...bawaan.kempul))
    setGong(baris(...bawaan.gong))
    setKendhang(baris(...bawaan.kendhang))
    setInstrumenBalungan(bawaan.instrumen)
    setPresetAktif(kunci)
  }, [])

  const gantiLaras = useCallback((kunci) => {
    setLaras(kunci)
    setBalunganNada((isi) => lipat(isi, kunci))
    setPresetAktif(null)
  }, [])

  const suntingBalungan = useCallback((isi) => {
    setBalunganNada(isi)
    setPresetAktif(null)
  }, [])

  const acak = useCallback(() => {
    const n = jumlahNada(laras)
    const baru = Array.from({ length: LANGKAH }, (_, i) =>
      i % 4 === 3 && Math.random() < 0.35 ? 0 : 1 + Math.floor(Math.random() * n),
    )
    setBalunganNada(baru)
    setPresetAktif(null)
  }, [laras])

  const kosongkan = useCallback(() => {
    setBalunganNada(Array.from({ length: LANGKAH }, () => 0))
    setKempul(baris())
    setGong(baris())
    setKendhang(baris())
    setPresetAktif(null)
  }, [])

  const mulaiTabuh = useCallback(() => {
    tabuhPad('gong', 0, 1, 0)
    document.getElementById('tabuh')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    })
  }, [tabuhPad])

  const infoLaras = LARAS[laras]
  const n = jumlahNada(laras)

  const intervalNada = useMemo(
    () =>
      infoLaras.cents.map((awal, i) => {
        const akhir = i < n - 1 ? infoLaras.cents[i + 1] : OKTAF_CENTS
        return {
          dari: infoLaras.namaNada[i],
          ke: i < n - 1 ? infoLaras.namaNada[i + 1] : `${infoLaras.namaNada[0]}'`,
          jarak: akhir - awal,
        }
      }),
    [infoLaras, n],
  )

  return (
    <div id="atas" className="min-h-dvh bg-tanah text-teks">
      <a href="#isi" className="lewati-ke-isi">
        Lewati navigasi
      </a>

      <header className="sticky top-0 z-20 border-b border-garis bg-tanah-dua">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <a href="#atas" className="inline-flex min-h-11 items-center gap-2.5 pr-2">
            <svg viewBox="0 0 32 32" className="h-6 w-6 shrink-0" aria-hidden="true">
              <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-soga" />
              <circle cx="16" cy="16" r="4" fill="currentColor" className="text-soga" />
            </svg>
            <span className="text-base font-bold tracking-tight">Sekar</span>
          </a>

          <nav aria-label="Navigasi utama" className="flex items-center gap-0.5 sm:gap-1">
            {[
              ['#tabuh', 'Tabuh'],
              ['#balungan', 'Balungan'],
              ['#tentang', 'Laras'],
            ].map(([tautan, label]) => (
              <a
                key={tautan}
                href={tautan}
                className="inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-2 text-xs font-medium text-teks-redup transition-colors duration-150 hover:text-teks sm:px-3 sm:text-sm"
              >
                {label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setTema((t) => (t === 'terang' ? 'gelap' : 'terang'))}
            aria-pressed={tema === 'gelap'}
            aria-label={tema === 'terang' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
            data-uji="tombol-tema"
            className="min-h-11 shrink-0 whitespace-nowrap rounded-lg border border-garis bg-asap px-2.5 text-xs font-medium text-teks transition-[border-color,background-color] duration-150 hover:border-soga sm:px-3"
          >
            <span className="sm:hidden">{tema === 'terang' ? 'Gelap' : 'Terang'}</span>
            <span className="hidden sm:inline">{tema === 'terang' ? 'Mode gelap' : 'Mode terang'}</span>
          </button>
        </div>
      </header>

      <main id="isi" tabIndex="-1" className="mx-auto max-w-5xl space-y-8 px-4 py-7 pb-14 sm:space-y-10 sm:px-6 sm:py-8">
        <section className="flex flex-col gap-4 border-b border-garis pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-[-0.025em] text-teks sm:text-4xl">
              Studio gamelan Jawa di peramban
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-teks-redup sm:text-base">
              Tabuh enam instrumen sintesis Web Audio dan susun balungan enam belas ketukan dalam laras slendro atau pelog.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={mulaiTabuh}
              data-uji="mulai-tabuh"
              className="min-h-11 rounded-lg bg-soga px-5 text-sm font-semibold text-di-soga transition-colors duration-150 hover:bg-soga-tekan"
            >
              Ketuk gong
            </button>
            <a
              href="#balungan"
              className="inline-flex min-h-11 items-center rounded-lg border border-garis bg-tanah-dua px-4 text-sm font-medium text-teks transition-colors duration-150 hover:border-soga"
            >
              Ke balungan
            </a>
          </div>
        </section>

        <section id="tabuh" aria-labelledby="tabuh-title" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="tabuh-title" className="text-xl font-bold tracking-[-0.02em] sm:text-2xl">
              Meja tabuh
            </h2>
            <p className="text-sm text-teks-redup">
              Tekan bilah atau angka 1 sampai {n} di papan tik.
            </p>
          </div>
          <Papan
            laras={laras}
            instrumen={instrumen}
            setInstrumen={setInstrumen}
            onTabuh={tabuhPad}
            kilat={kilat}
          />
        </section>

        <section id="balungan" aria-labelledby="balungan-title" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="balungan-title" className="text-xl font-bold tracking-[-0.02em] sm:text-2xl">
              Balungan 16 langkah
            </h2>
            <p className="text-sm text-teks-redup">
              Ketuk angka nada untuk menaikkan derajat, ketuk baris bawah untuk ketukan pengiring.
            </p>
          </div>
          <Sekuen
            laras={laras}
            setLaras={gantiLaras}
            bpm={bpm}
            setBpm={setBpm}
            balungan={balungan}
            setBalungan={suntingBalungan}
            kempul={kempul}
            setKempul={setKempul}
            gong={gong}
            setGong={setGong}
            kendhang={kendhang}
            setKendhang={setKendhang}
            instrumenBalungan={instrumenBalungan}
            setInstrumenBalungan={setInstrumenBalungan}
            main={main}
            setMain={setMain}
            langkahAktif={langkahAktif}
            presetAktif={presetAktif}
            onPreset={muatPreset}
            onAcak={acak}
            onKosongkan={kosongkan}
            riakRef={riakRef}
            tema={tema}
          />
        </section>

        <section id="tentang" aria-labelledby="tentang-title" className="grid gap-8 border-t border-garis pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <div className="space-y-4">
            <h2 id="tentang-title" className="text-xl font-bold tracking-[-0.02em] sm:text-2xl">
              Tentang laras dan sintesis
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-teks-redup">
              Gamelan Jawa tidak memakai tangga nada rata dua belas. Slendro membagi satu oktaf menjadi lima nada berjarak hampir merata, sedangkan pelog memakai tujuh nada dengan selang lebar di nada empat dan tujuh. Karena itu dua perangkat gamelan dapat memiliki rasa tala yang sedikit berbeda.
            </p>
            <p className="max-w-2xl text-sm leading-relaxed text-teks-redup">
              Setiap nada pada studio ini dihitung berdasarkan jarak cents dari tinggi dasar {NADA_DASAR} Hz lalu disintesis dari beberapa parsial tak harmonis supaya menyerupai bilah serta pencon perunggu. Kempul dan gong dialirkan ke ruang gema buatan berdurasi 2,6 detik tanpa berkas audio eksternal.
            </p>
          </div>

          <aside className="rounded-xl border border-garis bg-tanah-dua p-4 sm:p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-base font-bold text-teks">
                Skala {infoLaras.nama}
              </h3>
              <span className="text-xs font-medium text-teks-redup tabular-nums">
                {n} nada dalam 1200 cents
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-teks-redup">{infoLaras.catatan}</p>

            <div className="mt-4 rounded border border-garis bg-asap px-3 py-1" aria-hidden="true">
              <div className="relative h-5">
                {infoLaras.cents.map((c, idx) => (
                  <span
                    key={idx}
                    style={{ left: `${(c / OKTAF_CENTS) * 100}%` }}
                    className="absolute top-0 bottom-0 flex -translate-x-1/2 items-center"
                  >
                    <span className="rounded bg-soga px-1.5 text-[10px] font-bold text-di-soga tabular-nums">
                      {infoLaras.namaNada[idx]}
                    </span>
                  </span>
                ))}
              </div>
            </div>

            <dl className="mt-4 space-y-1.5 text-xs tabular-nums">
              {intervalNada.map((item, i) => (
                <div key={i} className="flex items-center justify-between gap-3 border-b border-garis/50 py-1 last:border-b-0">
                  <dt className="text-teks-redup">
                    Nada {item.dari} ke {item.ke}
                  </dt>
                  <dd className="font-mono font-semibold text-teks">{item.jarak} cents</dd>
                </div>
              ))}
            </dl>

            <p className="mt-3 text-xs leading-relaxed text-teks-redup">
              Angka ini pendekatan umum penalaan Jawa; total jarak satu oktaf genap 1200 cents.
            </p>
          </aside>
        </section>
      </main>

      <footer className="border-t border-garis bg-tanah-dua">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-6 text-xs text-teks-redup sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Sekar membunyikan nada lewat Web Audio langsung di perangkat ini.</p>
          <p className="tabular-nums">
            Pintasan: angka 1 sampai {n} menabuh bilah, Spasi memutar atau menghentikan balungan.
          </p>
        </div>
      </footer>
    </div>
  )
}
