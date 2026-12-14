import { LARAS, jumlahNada } from '../lib/nada.js'

const BARIS = [
  { kunci: 'balungan', label: 'Balungan', singkat: 'BAL' },
  { kunci: 'kempul', label: 'Kempul', singkat: 'KMP' },
  { kunci: 'gong', label: 'Gong', singkat: 'GNG' },
  { kunci: 'kendhang', label: 'Kendhang', singkat: 'KDH' },
]

export default function Sekuen({
  laras,
  setLaras,
  bpm,
  setBpm,
  balungan,
  setBalungan,
  kempul,
  setKempul,
  gong,
  setGong,
  kendhang,
  setKendhang,
  instrumenBalungan,
  setInstrumenBalungan,
  main,
  setMain,
  langkahAktif,
  presetAktif,
  onPreset,
  onAcak,
  onKosongkan,
}) {
  const n = jumlahNada(laras)
  const nada = LARAS[laras].namaNada

  const peta = {
    balungan: [balungan, setBalungan],
    kempul: [kempul, setKempul],
    gong: [gong, setGong],
    kendhang: [kendhang, setKendhang],
  }

  return (
    <section aria-labelledby="balungan-title" className="rounded-xl border border-garis bg-tanah-dua/60 p-4 sm:p-6 shadow-ambient">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.14em] text-perunggu">Sekuen</p>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-teks-redup" role="status" aria-live="polite">
            {main ? 'Sekuenser jalan. Ketuk sel untuk mengubah nada atau ketukan.' : 'Balungan berhenti. Ketuk tombol untuk mulai lagi.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMain(!main)}
          aria-pressed={main}
          data-uji="tombol-main"
          className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium transition-[background-color,color,box-shadow] duration-150 ${
            main
              ? 'bg-perunggu/15 text-perunggu-muda shadow-[inset_0_0_0_1px_rgba(201,138,60,0.5)]'
              : 'bg-perunggu text-tanah hover:bg-perunggu-muda'
          }`}
        >
          {main ? 'Hentikan' : 'Putar'}
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
        <label className="flex items-center gap-3">
          <span className="font-mono text-[11px] tracking-wide text-teks-redup">Tempo</span>
          <input
            type="range"
            min="40"
            max="160"
            step="1"
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            aria-label="Tempo dalam ketukan per menit"
            className="h-11 w-40"
          />
          <output className="font-mono text-sm tabular-nums text-teks">{bpm}</output>
          <span className="font-mono text-[11px] text-teks-redup">bpm</span>
        </label>

        <div className="flex items-center gap-1 rounded-lg border border-garis p-1" role="group" aria-label="Pilih laras">
          {['slendro', 'pelog'].map((kunci) => (
            <button
              key={kunci}
              type="button"
              onClick={() => setLaras(kunci)}
              aria-pressed={laras === kunci}
              data-uji={`laras-${kunci}`}
              className={`min-h-11 rounded-md px-3 font-mono text-[11px] tracking-wide transition-colors duration-150 ${
                laras === kunci ? 'bg-perunggu/20 text-perunggu-muda' : 'text-teks-redup hover:text-teks'
              }`}
            >
              {kunci}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-garis p-1" role="group" aria-label="Pilih instrumen balungan">
          {['peking', 'saron', 'bonang'].map((kunci) => (
            <button
              key={kunci}
              type="button"
              onClick={() => setInstrumenBalungan(kunci)}
              aria-pressed={instrumenBalungan === kunci}
              data-uji={`bawa-${kunci}`}
              className={`min-h-11 rounded-md px-3 font-mono text-[11px] tracking-wide transition-colors duration-150 ${
                instrumenBalungan === kunci ? 'bg-perunggu/20 text-perunggu-muda' : 'text-teks-redup hover:text-teks'
              }`}
            >
              {kunci}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] tracking-wide text-teks-redup">Contoh</span>
        {[
          ['lancaran', 'Lancaran'],
          ['ladrang', 'Ladrang'],
          ['bubaran', 'Bubaran'],
        ].map(([kunci, label]) => (
          <button
            key={kunci}
            type="button"
            onClick={() => onPreset(kunci)}
            aria-pressed={presetAktif === kunci}
            data-uji={`preset-${kunci}`}
            className={`min-h-11 rounded-md border px-3 text-xs transition-colors duration-150 ${
              presetAktif === kunci
                ? 'border-perunggu-tua bg-perunggu/12 text-perunggu-muda'
                : 'border-garis text-teks-redup hover:border-perunggu-tua hover:text-teks'
            }`}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={onAcak}
          data-uji="acak"
          className="min-h-11 rounded-md border border-garis px-3 text-xs text-teks-redup transition-colors duration-150 hover:border-perunggu-tua hover:text-teks"
        >
          Acak nada
        </button>
        <button
          type="button"
          onClick={onKosongkan}
          data-uji="kosongkan"
          className="min-h-11 rounded-md border border-garis px-3 text-xs text-teks-redup transition-colors duration-150 hover:border-perunggu-tua hover:text-teks"
        >
          Kosongkan
        </button>
      </div>

      <div className="mt-5 space-y-2 sm:space-y-[3px]" data-uji="kisi">
        <div className="flex gap-[2px] sm:gap-[3px]">
          <div className="w-[1.4rem] shrink-0 sm:w-[2.4rem]" aria-hidden="true" />
          <div className="flex flex-1 flex-wrap gap-[2px] sm:gap-[3px]">
            {Array.from({ length: 16 }, (_, i) => (
              <div
                key={i}
                aria-hidden="true"
                className={`basis-[calc((100%-14px)/8)] pb-1 text-center font-mono text-[10px] tabular-nums sm:basis-[calc((100%-45px)/16)] ${
                  langkahAktif === i ? 'text-perunggu-muda' : i % 4 === 0 ? 'text-perunggu/70' : 'text-teks-redup/50'
                }`}
              >
                {i + 1}
              </div>
            ))}
          </div>
        </div>

        {BARIS.map((baris) => {
          const isi = isiBaris[baris.kunci]
          const [, setNilai] = peta[baris.kunci]
          return (
            <div key={baris.kunci} className="flex gap-[2px] sm:gap-[3px]">
              <div className="flex w-[1.4rem] shrink-0 items-center sm:w-[2.4rem]">
                <span className="hidden font-mono text-[10px] tracking-wide text-teks-redup sm:block">
                  {baris.singkat}
                </span>
                <span className="font-mono text-[10px] tracking-wide text-teks-redup sm:hidden">
                  {baris.singkat.slice(0, 1)}
                </span>
              </div>
              <div className="flex flex-1 flex-wrap gap-[2px] sm:gap-[3px]">
                {Array.from({ length: 16 }, (_, i) => {
                  const menyala = Boolean(isi[i])
                  const derajat = isi[i]
                  const label =
                    baris.kunci === 'balungan'
                      ? `Balungan langkah ${i + 1}: ${menyala ? `nada ${nada[derajat - 1]}` : 'kosong'}`
                      : `${baris.label} langkah ${i + 1}: ${menyala ? 'menyala' : 'mati'}`
                  return (
                    <button
                      key={i}
                      type="button"
                      aria-label={label}
                      aria-pressed={baris.kunci === 'balungan' ? undefined : menyala}
                      data-uji={`sel-${baris.kunci}-${i}`}
                      onClick={() => {
                        const baru = isi.slice()
                        if (baris.kunci === 'balungan') baru[i] = putarNada(derajat)
                        else baru[i] = !menyala
                        setNilai(baru)
                      }}
                      className={`h-11 basis-[calc((100%-14px)/8)] rounded-[5px] border font-mono text-[11px] tabular-nums transition-[background-color,border-color,color] duration-150 sm:basis-[calc((100%-45px)/16)] ${
                        langkahAktif === i ? 'border-perunggu/60' : 'border-garis/70'
                      } ${
                        baris.kunci === 'balungan'
                          ? menyala
                            ? 'bg-perunggu/30 text-perunggu-muda'
                            : 'bg-asap/60 text-teks-redup/40 hover:bg-asap'
                          : menyala
                            ? 'bg-perunggu/15 text-perunggu-muda'
                            : 'bg-asap/40 text-teks-redup/30 hover:bg-asap'
                      }`}
                    >
                      {baris.kunci === 'balungan' ? (menyala ? nada[derajat - 1] : '·') : menyala ? '●' : '·'}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-teks-redup">
        Gong menutup satu putaran, kempul menandai tengah kalimat, kendhang menjaga tempo. Nada balungan
        dimainkan oleh instrumen yang dipilih di atas.
      </p>
    </section>
  )
}
