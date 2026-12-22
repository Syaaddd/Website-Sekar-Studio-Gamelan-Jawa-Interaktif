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
import Anotasi from './components/Anotasi.jsx'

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
  const [bagianAktif, setBagianAktif] = useState('')
  const [galatBunyi, setGalatBunyi] = useState('')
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
    if (meta) meta.setAttribute('content', tema === 'gelap' ? '#261003' : '#B8A889')
    window.localStorage.setItem('sekar-tema', tema)
  }, [tema])

  useEffect(() => {
    const seksi = [...document.querySelectorAll('main section[id]')]
    if (!seksi.length) return undefined
    const pengintai = new IntersectionObserver(
      (entri) => {
        const lewat = entri.filter((e) => e.isIntersecting)
        if (lewat.length) setBagianAktif(`#${lewat[0].target.id}`)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    seksi.forEach((el) => pengintai.observe(el))
    return () => pengintai.disconnect()
  }, [])

  useEffect(() => {
    const bagian = [...document.querySelectorAll('[data-tampak]')]
    if (!bagian.length) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      bagian.forEach((el) => el.classList.add('tampak'))
      return undefined
    }
    const pengamat = new IntersectionObserver(
      (entri) => {
        entri.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('tampak')
            pengamat.unobserve(e.target)
          }
        })
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    bagian.forEach((el) => pengamat.observe(el))
    return () => pengamat.disconnect()
  }, [])

  const dapatkanMesin = useCallback(() => {
    if (!mesinRef.current) {
      try {
        mesinRef.current = buatMesin()
      } catch {
        setGalatBunyi(
          'Peramban ini belum mendukung Web Audio, jadi bunyi tidak bisa dimainkan. Coba peramban lain.',
        )
        return null
      }
    }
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
      if (!m) return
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
    if (!m) {
      setMain(false)
      return undefined
    }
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

      <header className="sticky top-0 z-20 border-b border-garis bg-tanah-dua/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 px-4 py-2 sm:flex-nowrap sm:px-6 sm:py-2.5">
          <a href="#atas" className="inline-flex min-h-11 items-center gap-2.5 pr-2">
            <svg viewBox="0 0 32 32" className="h-6 w-6 shrink-0" aria-hidden="true">
              <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-soga" />
              <circle cx="16" cy="16" r="4" fill="currentColor" className="text-soga" />
            </svg>
            <span className="text-base font-bold tracking-tight">Sekar</span>
          </a>

          <nav aria-label="Navigasi utama" className="order-3 flex w-full items-center justify-center gap-1 border-t border-garis/60 pt-1 sm:order-none sm:w-auto sm:justify-start sm:border-0 sm:pt-0">
            {[
              ['#tabuh', 'Tabuh'],
              ['#balungan', 'Balungan'],
              ['#tentang', 'Laras'],
            ].map(([tautan, label]) => (
              <a
                key={tautan}
                href={tautan}
                aria-current={bagianAktif === tautan ? 'location' : undefined}
                className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-2 text-xs font-medium transition-colors duration-150 hover:text-teks sm:px-3 sm:text-sm ${
                  bagianAktif === tautan ? 'text-teks underline decoration-soga decoration-2 underline-offset-[6px]' : 'text-teks-redup'
                }`}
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

      <main id="isi" tabIndex="-1" className="mx-auto max-w-6xl space-y-14 px-4 pb-16 pt-2 sm:space-y-20 sm:px-6">
        <section
          aria-labelledby="judul-utama"
          className="blok-gelap relative rounded-[2.5rem] border border-garis bg-tanah px-5 py-10 text-teks sm:px-10 sm:py-14"
        >
          <p className="label masuk">Studio gamelan · Web Audio</p>
          <svg
            aria-hidden="true"
            viewBox="0 0 200 120"
            className="kilau masuk pointer-events-none absolute right-4 top-6 hidden h-24 w-44 sm:block lg:right-10"
            style={{ '--jeda': 2 }}
          >
            <path d="M24 18 C26 27 29 30 38 32 C29 34 26 37 24 46 C22 37 19 34 10 32 C19 30 22 27 24 18 Z" fill="var(--sekar-soga)" opacity="0.9" />
            <path d="M92 8 C93.4 14 95 15.6 101 17 C95 18.4 93.4 20 92 26 C90.6 20 89 18.4 83 17 C89 15.6 90.6 14 92 8 Z" fill="var(--sekar-perunggu-tepi)" opacity="0.85" />
            <path d="M168 44 C169.6 51 171.6 53 178.6 54.6 C171.6 56.2 169.6 58.2 168 65.2 C166.4 58.2 164.4 56.2 157.4 54.6 C164.4 53 166.4 51 168 44 Z" fill="var(--sekar-teks)" opacity="0.55" />
            <path d="M132 88 C133.2 93 134.4 94.2 139.4 95.4 C134.4 96.6 133.2 97.8 132 102.8 C130.8 97.8 129.6 96.6 124.6 95.4 C129.6 94.2 130.8 93 132 88 Z" fill="var(--sekar-soga)" opacity="0.7" />
            <circle cx="52" cy="86" r="1.6" fill="var(--sekar-perunggu-tepi)" opacity="0.7" />
            <circle cx="176" cy="16" r="1.4" fill="var(--sekar-teks)" opacity="0.4" />
          </svg>
          <div className="mt-5 grid gap-9 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-center lg:gap-12">
            <div className="space-y-6">
            <h1
              id="judul-utama"
              className="masuk max-w-3xl text-[clamp(3.1rem,8.6vw,6.4rem)] font-semibold leading-[0.9] tracking-[-0.015em]"
              style={{ '--jeda': 1 }}
            >
              Meja tabuh dan <em className="font-medium italic text-soga">sekuenser</em> gamelan
            </h1>
            <div className="masuk space-y-5" style={{ '--jeda': 2 }}>
              <p className="max-w-[26rem] text-[0.975rem] leading-relaxed text-teks-redup">
                Bunyikan enam instrumen sintesis atau susun satu putaran balungan dalam laras slendro dan pelog.
              </p>
              {galatBunyi && (
                <p
                  role="alert"
                  className="max-w-[26rem] rounded-xl border border-soga/60 bg-soga-lembut px-3 py-2 text-xs leading-relaxed text-teks"
                >
                  {galatBunyi}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={mulaiTabuh}
                  data-uji="mulai-tabuh"
                  className="min-h-11 rounded-full bg-soga px-6 text-sm font-semibold text-di-soga transition-[background-color,transform] duration-150 hover:bg-soga-tekan active:translate-y-px"
                >
                  Ketuk gong
                </button>
                <a
                  href="#balungan"
                  className="inline-flex min-h-11 items-center rounded-full border border-garis px-5 text-sm font-medium text-teks transition-colors duration-150 hover:border-soga"
                >
                  Susun balungan
                </a>
              </div>
            </div>
            </div>
            <figure className="masuk relative mx-auto w-52 sm:w-60 lg:mx-0 lg:justify-self-end" style={{ '--jeda': 3 }}>
              <img
                src="/aset/wayang.webp"
                width="1280"
                height="853"
                alt="Dalang memegang wayang kulit di depan layar kelir yang menyala"
                className="aspect-[4/5] w-full -rotate-3 rounded-[1.75rem] border border-perunggu-tepi/40 object-cover shadow-[0_20px_44px_rgba(0,0,0,0.5)]"
              />
            </figure>
          </div>

          <dl
            className="masuk mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-[1.75rem] border border-garis bg-garis sm:mt-14 sm:grid-cols-4"
            style={{ '--jeda': 3 }}
          >
            {[
              ['Instrumen', '6', 'peking sampai kendhang'],
              ['Langkah', '16', 'empat gatra'],
              ['Laras', '2', 'slendro dan pelog'],
              ['Berkas audio', '0', 'disintesis langsung'],
            ].map(([istilah, nilai, catatan]) => (
              <div key={istilah} className="bg-tanah-dua px-4 py-4 sm:px-5 sm:py-5">
                <dt className="font-mono text-[11px] font-medium tracking-[0.12em] text-teks-redup">{istilah}</dt>
                <dd className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="text-[1.6rem] font-semibold leading-none tracking-[-0.02em] tabular-nums">
                    {nilai}
                  </span>
                  <span className="text-xs leading-snug text-teks-redup">{catatan}</span>
                </dd>
              </div>
            ))}
          </dl>
              </section>

        <div className="pita-tumpuk -mx-4 overflow-hidden border-y border-garis py-3 sm:-mx-6" aria-hidden="true">
          <div className="pita flex w-max">
            {[0, 1].map((salinan) => (
              <div key={salinan} className="flex shrink-0 items-center gap-10 pr-10 text-2xl [font-family:var(--font-display)] text-teks-redup italic sm:text-3xl">
                {['Peking', 'Saron', 'Bonang', 'Kempul', 'Gong', 'Kendhang', 'Slendro', 'Pelog', 'Balungan', 'Gatra'].map((kata) => (
                  <span key={kata} className="flex shrink-0 items-center gap-10 whitespace-nowrap">
                    {kata}
                    <span className="h-1.5 w-1.5 rounded-full bg-soga/50" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <Anotasi />

        <section id="tabuh" aria-labelledby="tabuh-title" data-tampak className="blok-gelap space-y-6 rounded-[2.5rem] border border-garis bg-tanah-dua p-5 text-teks sm:p-8">
          <div className="mx-auto max-w-xl space-y-3 text-center">
            <h2 id="tabuh-title" className="text-4xl font-semibold tracking-[-0.01em] sm:text-5xl">
              Meja tabuh
            </h2>
            <p className="text-sm leading-relaxed text-teks-redup">
              Ketuk bilah, atau tekan angka 1–{n} untuk bilah dari kiri.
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

        <section id="balungan" aria-labelledby="balungan-title" data-tampak className="blok-gelap space-y-6 rounded-[2.5rem] border border-garis bg-tanah-dua p-5 text-teks sm:p-8">
          <div className="mx-auto max-w-xl space-y-3 text-center">
            <h2 id="balungan-title" className="text-4xl font-semibold tracking-[-0.01em] sm:text-5xl">
              Balungan 16 langkah
            </h2>
            <p className="text-sm leading-relaxed text-teks-redup">
              Empat gatra pengiring dengan kepatihan kempul, gong, dan kendhang.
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

        <section
          id="tentang"
          aria-labelledby="tentang-title"
          data-tampak
          className="space-y-8 rounded-[2.5rem] border border-garis bg-tanah-dua p-6 text-teks sm:p-10"
        >
          <div className="mx-auto max-w-xl space-y-3 text-center">
            <h2 id="tentang-title" className="text-4xl font-semibold tracking-[-0.01em] sm:text-5xl">
              Laras dan sintesis
            </h2>
          </div>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,23rem)] lg:gap-12">
          <div className="space-y-4">
            <p className="max-w-2xl text-sm leading-relaxed text-teks-redup">
              Gamelan Jawa tidak memakai jarak rata dua belas seperti piano. Slendro membagi oktaf jadi lima langkah yang hampir setara, berkisar 231 sampai 245 cents. Pelog lain lagi. Tujuh tingkatnya melompat lebar menjelang nada 4 dan 7, jadi sepasang perangkat gamelan sering membawa rasa tala yang agak berbeda walau memakai nama laras yang sama.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <figure className="overflow-hidden rounded-[1.75rem] border border-garis">
                <img
                  src="/aset/kendang.webp"
                  width="1280"
                  height="960"
                  alt="Kendang ageng berukir di atas stand kayu"
                  loading="lazy"
                  className="h-40 w-full object-cover [filter:sepia(0.25)] sm:h-56"
                />
              </figure>
              <figure className="overflow-hidden rounded-[1.75rem] border border-garis">
                <img
                  src="/aset/slenthem.webp"
                  width="1280"
                  height="960"
                  alt="Slenthem berbilah logam dalam rangka kayu ukir"
                  loading="lazy"
                  className="h-40 w-full object-cover [filter:sepia(0.25)] sm:h-56"
                />
              </figure>
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-teks-redup">
              Semua bunyi lahir langsung di peramban tanpa berkas rekaman. Untuk bilah perunggu dan pencon, osilator sinus menumpuk parsial tak harmonis di atas patokan {NADA_DASAR} Hz, lalu derau pita sempit meniru sentuhan pemukul yang singkat. Kendang memakai sapuan frekuensi membran yang jatuh cepat dalam 120 milidetik, dan seluruh keluaran berbagi ruang gema konvolusi 2,6 detik plus penekan dinamik -14 dB.
            </p>
          </div>

          <aside className="h-fit rounded-[1.75rem] border border-garis bg-tanah-dua p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-xl font-semibold tracking-[-0.015em] text-teks">
                Skala {infoLaras.nama}
              </h3>
              <span className="font-mono text-xs font-medium text-teks-redup tabular-nums">
                {n} nada / 1200 cents
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-teks-redup">{infoLaras.catatan}</p>

            <div className="mt-5 rounded-xl border border-garis bg-asap px-3 py-2" aria-hidden="true">
              <div className="relative h-5">
                {infoLaras.cents.map((c, idx) => (
                  <span
                    key={idx}
                    style={{ left: `${(c / OKTAF_CENTS) * 100}%` }}
                    className="absolute top-0 bottom-0 flex -translate-x-1/2 items-center"
                  >
                    <span className="rounded bg-soga px-1.5 font-mono text-[10px] font-semibold text-di-soga tabular-nums">
                      {infoLaras.namaNada[idx]}
                    </span>
                  </span>
                ))}
              </div>
              <div className="relative mt-2 h-4 border-t border-garis/80">
                {[0, 600, 1200].map((c) => (
                  <span
                    key={c}
                    style={{ left: `${(c / OKTAF_CENTS) * 100}%` }}
                    className={`absolute top-1 font-mono text-[10px] leading-none text-teks-redup tabular-nums ${
                      c === 0 ? '' : c === 1200 ? '-translate-x-full' : '-translate-x-1/2'
                    }`}
                  >
                    {c}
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
              Angka ini pendekatan penalaan Jawa dengan total jarak satu oktaf genap 1200 cents.
              Nomor nada mengikuti penamaan Jawa, jadi slendro melompati 4.
            </p>
          </aside>
          </div>
        </section>

        <section
          aria-labelledby="penutup-title"
          className="blok-gelap overflow-hidden rounded-[2.5rem] border border-garis bg-tanah-dua px-5 py-10 text-teks sm:px-10 sm:py-14"
        >
          <div className="grid items-center gap-8 sm:grid-cols-[minmax(0,1fr)_11rem]">
            <div className="space-y-4">
              <h2
                id="penutup-title"
                className="text-4xl font-semibold leading-[1.05] tracking-[-0.01em] sm:text-5xl"
              >
                Coba tabuh sendiri
              </h2>
              <p className="max-w-[26rem] text-sm leading-relaxed text-teks-redup">
                Tanpa unduhan, tanpa berkas audio. Semua nada disintesis di peramban, jadi cukup
                tekan satu bilah untuk mulai, lalu susun balungan di sekuenser.
              </p>
              <a
                href="#tabuh"
                className="inline-flex min-h-11 items-center rounded-full bg-soga px-6 text-sm font-semibold text-di-soga transition-[background-color,transform] duration-150 hover:bg-soga-tekan active:translate-y-px"
              >
                Buka meja tabuh
              </a>
            </div>
            <svg
              aria-hidden="true"
              viewBox="0 0 200 200"
              className="mx-auto w-40 text-soga sm:w-full"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            >
              <circle cx="100" cy="100" r="62" />
              <circle cx="100" cy="100" r="54" opacity="0.6" />
              <circle cx="100" cy="100" r="22" />
              <circle cx="100" cy="100" r="8" />
              <path d="M100 38v14M100 148v14M38 100h14M148 100h14" opacity="0.5" />
              <path d="M74 168h52M84 160l6 8M116 160l-6 8" opacity="0.7" />
            </svg>
          </div>
        </section>
      </main>

      <footer className="border-t border-garis bg-tanah-dua">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-teks-redup sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            Tanpa berkas audio eksternal; sintesis berjalan langsung di Web Audio. Foto wayang oleh
            FaizAttariqi, foto saron, kendang, dan slenthem oleh Culturehistory, lisensi CC BY-SA 4.0, Wikimedia
            Commons.
          </p>
          <p className="font-mono text-[11px] tabular-nums">
            Pintasan: angka 1 sampai {n} menabuh bilah, Spasi memutar atau menghentikan balungan.
          </p>
        </div>
      </footer>
    </div>
  )
}
