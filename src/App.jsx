import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  BALUNGAN,
  INSTRUMEN,
  LARAS,
  NADA_DASAR,
  durasiLangkah,
  hz,
  jarakCents,
  jumlahNada,
} from './lib/nada.js'
import { buatMesin, tabuh } from './lib/mesin.js'
import Papan from './components/Papan.jsx'
import Sekuen from './components/Sekuen.jsx'
import Ruang from './components/Ruang.jsx'

const LANGKAH = 16

const baris = (...indeks) => Array.from({ length: LANGKAH }, (_, i) => (indeks.includes(i) ? 1 : 0))

const BAWAAN_PRESET = {
  lancaran: { instrumen: 'saron', kempul: [3, 7, 11], gong: [15], kendhang: [0, 4, 8, 12] },
  ladrang: { instrumen: 'bonang', kempul: [7, 15], gong: [15], kendhang: [0, 3, 8, 11] },
  bubaran: { instrumen: 'peking', kempul: [7], gong: [15], kendhang: [0, 8] },
}

// Derajat nada yang melewati jumlah nada laras dilipat ke bawah.
function lipat(isi, laras) {
  const n = jumlahNada(laras)
  return isi.map((d) => (d > 0 ? ((d - 1) % n) + 1 : 0))
}

function dariPola(pola) {
  const isi = pola.balungan.slice(0, LANGKAH)
  while (isi.length < LANGKAH) isi.push(0)
  return isi
}

export default function App() {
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
  const [siapBunyi, setSiapBunyi] = useState(false)

  const mesinRef = useRef(null)
  const riakRef = useRef([])
  const kilatTimer = useRef(0)
  const saatMulaiRef = useRef(0)
  const langkahDetikRef = useRef(durasiLangkah(88))
  const langkahHentiRef = useRef(0)
  const langkahLihatRef = useRef(-1)

  // Pola terbaru dibaca penjadwal dari ref supaya menyunting sel tidak me-restart putaran.
  const polaRef = useRef(null)
  polaRef.current = { balungan, kempul, gong, kendhang, instrumenBalungan, laras }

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
      dorongRiak((derajat + 0.5) / n, jenis, kuat, geserPaksa === undefined ? 0 : Math.max(0, geserPaksa - m.ktx.currentTime))
      setSiapBunyi(true)
      setKilat({ jenis, derajat, n: performance.now() })
      clearTimeout(kilatTimer.current)
      kilatTimer.current = setTimeout(() => setKilat(null), 240)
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

  // Penjadwal: lihat ke depan 180 ms, jadwalkan dengan jam AudioContext.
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

  // Kepala langkah untuk gambar, dihitung dari jam audio yang sama.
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

  // Papan tik: angka menabuh, spasi putar atau hentikan.
  useEffect(() => {
    const tekan = (e) => {
      // Shortcut global tidak boleh membajak Space/angka saat kontrol native sedang fokus.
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

  const muatPreset = useCallback(
    (kunci) => {
      const pola = BALUNGAN[kunci]
      const bawaan = BAWAAN_PRESET[kunci]
      setLaras(pola.laras)
      setBalunganNada(lipat(pola.balungan.slice(0, LANGKAH), pola.laras))
      setKempul(baris(...bawaan.kempul))
      setGong(baris(...bawaan.gong))
      setKendhang(baris(...bawaan.kendhang))
      setInstrumenBalungan(bawaan.instrumen)
      setPresetAktif(kunci)
    },
    [],
  )

  const gantiLaras = useCallback(
    (kunci) => {
      setLaras(kunci)
      setBalunganNada((isi) => lipat(isi, kunci))
      setPresetAktif(null)
    },
    [],
  )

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

  const jarak = useMemo(() => jarakCents(laras), [laras])
  const n = jumlahNada(laras)

  return (
    <div id="atas" className="min-h-dvh bg-tanah text-teks">
      <a href="#isi" className="lewati-ke-isi">
        Lewati navigasi
      </a>
      <header className="sticky top-0 z-20 border-b border-garis/80 bg-tanah/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <a href="#atas" className="flex items-center gap-2.5">
            <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
              <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-perunggu" />
              <circle cx="16" cy="16" r="4" fill="currentColor" className="text-perunggu-muda" />
            </svg>
            <span className="font-display text-lg tracking-tight">Sekar</span>
          </a>
          <nav className="flex items-center gap-1 text-xs text-teks-redup">
            {[
              ['#tabuh', 'Tabuh'],
              ['#balungan', 'Balungan'],
              ['#tentang', 'Tentang'],
            ].map(([tautan, label]) => (
              <a
                key={tautan}
                href={tautan}
                className="inline-flex min-h-10 items-center rounded-md px-2.5 transition-colors duration-150 hover:text-teks"
              >
                {label}
              </a>
            ))}
          </nav>
          <p className="hidden font-mono text-[11px] tabular-nums text-teks-redup sm:block">
            {laras} · {bpm} bpm {main ? '· jalan' : '· diam'}
          </p>
        </div>
      </header>

      <main id="isi" tabIndex="-1" className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <section className="pt-[14vh] sm:pt-[18vh]">
          <p className="font-mono text-[11px] tracking-[0.12em] text-perunggu">
            Studio gamelan di peramban
          </p>
          <h1 className="mt-5 max-w-3xl text-balance font-display text-[2.6rem] leading-[1.02] tracking-tight sm:text-[4.2rem]">
            Enam instrumen gamelan, nol berkas suara.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-teks-redup">
            Sekar mensintesis saron, bonang, kempul, dan gong lewat Web Audio, lengkap dengan sekuenser
            balungan enam belas langkah.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={mulaiTabuh}
              data-uji="mulai-tabuh"
              className="min-h-11 rounded-lg bg-perunggu px-6 font-medium text-tanah transition-colors duration-150 hover:bg-perunggu-muda"
            >
              Mulai bertabuh
            </button>
            <a
              href="#balungan"
              className="inline-flex min-h-11 items-center rounded-lg border border-garis px-6 text-teks-redup transition-colors duration-150 hover:border-perunggu-tua hover:text-teks"
            >
              Lihat balungan
            </a>
          </div>
          <p className="mt-4 font-mono text-[11px] text-teks-redup">
            {siapBunyi ? 'audio aktif di peramban ini' : 'tanpa unduhan, tanpa plugin, tanpa berkas audio'}
          </p>
        </section>

        <section className="mt-10 h-[38vh] min-h-[240px] sm:h-[44vh]">
          <div className="kelir relative h-full overflow-hidden rounded-2xl border border-garis/70 p-2 sm:p-3">
            <Ruang riakRef={riakRef} langkahAktif={langkahAktif} />
          </div>
        </section>

        <div className="mt-20 space-y-20 sm:space-y-28">
          <section aria-labelledby="tabuh-title" className="space-y-5">
            <div className="max-w-md">
              <p className="font-mono text-xs tracking-[0.14em] text-perunggu">
                Tabuh
              </p>
              <h2 id="tabuh-title" className="mt-3 font-display text-[1.9rem] leading-tight tracking-tight sm:text-[2.35rem]">
                Pilih instrumen, ketuk bilahnya
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-teks-redup">
                Suara muncul saat dipukul, bukan saat halaman dibuka. Angka 1 sampai 6
                di papan tik juga bisa.
              </p>
              <ul className="mt-4 space-y-1.5 text-sm text-teks-redup">
                <li className="flex gap-2">
                  <span aria-hidden="true" className="text-perunggu">·</span>
                  <span>Peking Saron paling kecil, memainkan balungan ganda cepat.</span>
                </li>
                <li className="flex gap-2">
                  <span aria-hidden="true" className="text-perunggu">·</span>
                  <span>Gong menutup satu putaran, kendhang menjaga tempo.</span>
                </li>
              </ul>
            </div>
            <Papan
              laras={laras}
              instrumen={instrumen}
              setInstrumen={setInstrumen}
              onTabuh={tabuhPad}
              kilat={kilat}
            />
          </section>

          <section id="balungan" aria-labelledby="balungan-title" className="space-y-5">
            <div className="max-w-md">
              <p className="font-mono text-xs tracking-[0.14em] text-perunggu">
                Balungan
              </p>
              <h2 id="balungan-title" className="mt-3 font-display text-[1.9rem] leading-tight tracking-tight sm:text-[2.35rem]">
                Susun nada dan ketukan per langkah
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-teks-redup">
                Klik sel balungan untuk mengubah nada. Klik sel kempul/gong/kendhang
                untuk mengaktifkan ketukan.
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
            />
          </section>

          <section id="tentang" className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
            <div>
              <h2 className="font-display text-2xl tracking-tight">Tentang laras</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-teks-redup">
                Gamelan Jawa tidak memakai tangga nada rata dua belas. Slendro membagi satu oktaf jadi lima
                nada yang nyaris sama jarak; pelog memakai tujuh nada dengan jarak lebar di nada empat dan
                tujuh. Karena itu sepasang nada yang sama di dua gamelan berbeda bisa berbunyi sedikit
                berbeda.
              </p>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-teks-redup">
                Di studio ini tiap nada dihitung sebagai jarak cents dari tinggi dasar {NADA_DASAR} Hz, lalu
                dibentuk dari beberapa parsial tak harmonis supaya terdengar seperti logam perunggu, bukan
                gelombang sinus polos. Gong dan kempul mendapat ruang gema buatan sepanjang 2,6 detik.
              </p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {Object.entries(INSTRUMEN).map(([kunci, info]) => (
                  <li key={kunci} className="rounded-lg border border-garis/70 bg-tanah-dua/60 p-3">
                    <p className="text-sm font-medium">{info.nama}</p>
                    <p className="mt-1 text-xs leading-relaxed text-teks-redup">{info.peran}</p>
                  </li>
                ))}
              </ul>
            </div>

            <aside className="rounded-2xl border border-garis bg-tanah-dua/60 p-4">
              <p className="font-mono text-[11px] tracking-[0.12em] text-teks-redup">Jarak nada</p>
              <p className="mt-2 font-display text-lg">
                {LARAS[laras].nama} · {n} nada
              </p>
              <p className="mt-1 text-xs leading-relaxed text-teks-redup">{LARAS[laras].catatan}</p>
              <dl className="mt-4 space-y-1.5 font-mono text-xs tabular-nums">
                {jarak.map((cents, i) => (
                  <div key={i} className="flex items-center justify-between gap-3">
                    <dt className="text-teks-redup">
                      {LARAS[laras].namaNada[i]} ke {LARAS[laras].namaNada[(i + 1) % n]}
                    </dt>
                    <dd className="text-perunggu-muda">
                      {i === jarak.length - 1 ? 1200 - LARAS[laras].cents[i] : cents} cents
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 border-t border-garis pt-3 text-xs leading-relaxed text-teks-redup">
                Angka ini pendekatan umum, bukan ukuran satu gamelan tertentu.
              </p>
            </aside>
          </section>
        </div>
      </main>

      <footer className="border-t border-garis/80 bg-tanah-dua/40">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="font-display text-lg tracking-tight">Sekar</p>
            <p className="mt-1 text-xs leading-relaxed text-teks-redup">
              Nada dibuat saat dipukul di perangkat ini. Tidak ada berkas audio yang diunduh.
            </p>
          </div>
          <p className="font-mono text-[11px] leading-relaxed text-teks-redup">
            angka 1-{n} menabuh · spasi putar atau hentikan
          </p>
        </div>
      </footer>
    </div>
  )
}
