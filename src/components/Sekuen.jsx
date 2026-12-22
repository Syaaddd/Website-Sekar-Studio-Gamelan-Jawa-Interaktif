import { LARAS, jumlahNada } from '../lib/nada.js'
import Ruang from './Ruang.jsx'

const BARIS = [
  { kunci: 'balungan', label: 'Balungan', singkat: 'BAL' },
  { kunci: 'kempul', label: 'Kempul', singkat: 'KMP' },
  { kunci: 'gong', label: 'Gong', singkat: 'GNG' },
  { kunci: 'kendhang', label: 'Kendhang', singkat: 'KDH' },
]

const GATRA_AWAL = [0, 4, 8, 12]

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
  riakRef,
  tema,
}) {
  const n = jumlahNada(laras)
  const nada = LARAS[laras].namaNada
  const kosong =
    !balungan.some(Boolean) && !kempul.some(Boolean) && !gong.some(Boolean) && !kendhang.some(Boolean)

  const peta = {
    balungan: [balungan, setBalungan],
    kempul: [kempul, setKempul],
    gong: [gong, setGong],
    kendhang: [kendhang, setKendhang],
  }

  return (
    <div className="rounded-[1.75rem] border border-garis bg-tanah p-4 transition-colors duration-200 hover:border-soga/50 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-b border-garis pb-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setMain(!main)}
            aria-pressed={main}
            aria-keyshortcuts="Space" 
            data-uji="tombol-main"
            className={`inline-flex min-h-11 items-center gap-2.5 rounded-full border px-5 text-sm font-semibold transition-[background-color,color,border-color,transform] duration-150 active:translate-y-px ${
              main
                ? 'border-soga bg-soga-lembut text-soga'
                : 'border-transparent bg-soga text-di-soga hover:bg-soga-tekan'
            }`}
          >
            <svg viewBox="0 0 12 12" className="h-3 w-3 shrink-0" aria-hidden="true">
              {main ? (
                <rect x="1.5" y="1.5" width="9" height="9" rx="1.5" fill="currentColor" />
              ) : (
                <path d="M2.5 1.2 10.5 6l-8 4.8z" fill="currentColor" />
              )}
            </svg>
            {main ? 'Hentikan' : 'Putar balungan'}
          </button>

          <p
            className="font-mono text-[11px] text-teks-redup tabular-nums"
            role="status"
            aria-live="polite"
          >
            <span
              className={`mr-2 inline-block h-1.5 w-1.5 rounded-full align-middle ${
                main ? 'bg-soga' : 'bg-garis'
              }`}
              aria-hidden="true"
            />
            {main && langkahAktif >= 0
              ? `Ketukan ${langkahAktif + 1}/16`
              : main
                ? 'Berjalan'
                : kosong
                  ? 'Kosong, siap diisi'
                  : 'Siap (Spasi)'}
          </p>
        </div>

        <label className="flex items-center gap-3">
          <span className="text-sm font-medium text-teks-redup">Tempo</span>
          <input
            id="tempo-balungan"
            type="range"
            min="40"
            max="160"
            step="1"
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            aria-label="Tempo dalam ketukan per menit"
            className="h-11 w-32 sm:w-40"
          />
          <output
            htmlFor="tempo-balungan"
            className="w-16 font-mono text-sm font-semibold tabular-nums text-teks"
          >
            {bpm} bpm
          </output>
        </label>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <span className="font-mono text-[11px] text-teks-redup">Laras</span>
            <div className="flex flex-wrap items-center gap-1 rounded-full border border-garis bg-asap p-1" role="group" aria-label="Pilih laras">
              {[
                ['slendro', 'Slendro'],
                ['pelog', 'Pelog'],
              ].map(([kunci, label]) => (
                <button
                  key={kunci}
                  type="button"
                  onClick={() => setLaras(kunci)}
                  aria-pressed={laras === kunci}
                  data-uji={`laras-${kunci}`}
                  className={`min-h-11 rounded-full px-4 text-sm font-medium transition-[background-color,color] duration-150 ${
                    laras === kunci
                      ? 'bg-soga text-di-soga'
                      : 'text-teks-redup hover:text-teks'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <span className="font-mono text-[11px] text-teks-redup">Pembawa</span>
            <div className="flex flex-wrap items-center gap-1 rounded-full border border-garis bg-asap p-1" role="group" aria-label="Pilih instrumen pembawa balungan">
              {[
                ['peking', 'Peking'],
                ['saron', 'Saron'],
                ['bonang', 'Bonang'],
              ].map(([kunci, label]) => (
                <button
                  key={kunci}
                  type="button"
                  onClick={() => setInstrumenBalungan(kunci)}
                  aria-pressed={instrumenBalungan === kunci}
                  data-uji={`bawa-${kunci}`}
                  className={`min-h-11 rounded-full px-3 text-sm font-medium transition-[background-color,color] duration-150 sm:px-3.5 ${
                    instrumenBalungan === kunci
                      ? 'bg-soga text-di-soga'
                      : 'text-teks-redup hover:text-teks'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <div className="flex flex-wrap items-center gap-2">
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
                className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-[background-color,border-color,color] duration-150 ${
                  presetAktif === kunci
                    ? 'border-soga bg-soga text-di-soga'
                    : 'border-garis bg-tanah-dua text-teks hover:border-soga/60'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 border-garis pl-1 sm:border-l sm:pl-3">
            <button
              type="button"
              onClick={onAcak}
              data-uji="acak"
              className="min-h-11 rounded-full border border-garis bg-tanah-dua px-4 text-sm text-teks transition-[border-color,color] duration-150 hover:border-soga/60"
            >
              Acak
            </button>
            <button
              type="button"
              onClick={onKosongkan}
              data-uji="kosongkan"
              className="min-h-11 rounded-full border border-garis bg-tanah-dua px-4 text-sm text-teks transition-[border-color,color] duration-150 hover:border-soga/60"
            >
              Kosongkan
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <div className="w-8 shrink-0 text-[11px] font-medium text-teks-redup sm:w-20">
          Riak
        </div>
        <div className="h-20 flex-1 overflow-hidden rounded-xl border border-garis bg-asap/70">
          <Ruang
            riakRef={riakRef}
            langkahAktif={langkahAktif}
            tema={tema}
            balungan={balungan}
            kempul={kempul}
            gong={gong}
            kendhang={kendhang}
          />
        </div>
      </div>

      <div className="mt-4 space-y-2" data-uji="kisi">
        <div className="hidden items-end gap-2 sm:flex">
          <div className="w-8 shrink-0 sm:w-20" aria-hidden="true" />
          <div className="grid flex-1 grid-cols-2 gap-5 lg:grid-cols-4">
            {GATRA_AWAL.map((awal, gIdx) => (
              <div key={awal} className="space-y-1">
                <p className="text-[11px] font-medium text-teks-redup">Gatra {gIdx + 1}</p>
                <div className="grid grid-cols-4 gap-1">
                  {[0, 1, 2, 3].map((offset) => {
                    const i = awal + offset
                    return (
                      <div
                        key={i}
                        aria-hidden="true"
                        className={`text-center text-xs font-medium tabular-nums ${
                          langkahAktif === i
                            ? 'font-bold text-soga'
                            : offset === 3
                              ? 'text-teks'
                              : 'text-teks-redup'
                        }`}
                      >
                        {i + 1}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {BARIS.map((baris) => {
          const [isi, setNilai] = peta[baris.kunci]
          return (
            <div key={baris.kunci} className="flex items-center gap-2">
              <div className="w-8 shrink-0 sm:w-20">
                <span className="hidden text-xs font-semibold text-teks sm:inline">{baris.label}</span>
                <span className="text-xs font-semibold text-teks sm:hidden">{baris.singkat}</span>
              </div>

              <div className="grid flex-1 grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
                {GATRA_AWAL.map((awal) => (
                  <div key={awal} className="grid grid-cols-4 gap-1.5 sm:gap-1">
                    {[0, 1, 2, 3].map((offset) => {
                      const i = awal + offset
                      const menyala = Boolean(isi[i])
                      const derajat = isi[i]
                      const label =
                        baris.kunci === 'balungan'
                          ? `Balungan langkah ${i + 1}: ${menyala ? `nada ${nada[derajat - 1]}` : 'kosong'}`
                          : `${baris.label} langkah ${i + 1}: ${menyala ? 'menyala' : 'mati'}`
                      const simbol =
                        baris.kunci === 'balungan'
                          ? menyala
                            ? nada[derajat - 1]
                            : '·'
                          : baris.kunci === 'gong'
                            ? menyala
                              ? '◯'
                              : '·'
                            : baris.kunci === 'kempul'
                              ? menyala
                                ? '◡'
                                : '·'
                              : menyala
                                ? '◆'
                                : '·'

                      return (
                        <button
                          key={i}
                          type="button"
                          aria-label={label}
                          aria-pressed={baris.kunci === 'balungan' ? undefined : menyala}
                          data-uji={`sel-${baris.kunci}-${i}`}
                          onClick={() => {
                            const baru = isi.slice()
                            if (baris.kunci === 'balungan') baru[i] = (derajat + 1) % (n + 1)
                            else baru[i] = menyala ? 0 : 1
                            setNilai(baru)
                          }}
                          className={`h-12 rounded-lg border font-semibold tabular-nums transition-[background-color,border-color,color,transform] duration-100 active:translate-y-px ${
                            baris.kunci === 'balungan' ? 'text-sm' : 'text-base leading-none'
                          } ${
                            langkahAktif === i
                              ? 'border-soga ring-2 ring-soga'
                              : offset === 3
                                ? 'border-garis'
                                : 'border-garis/80'
                          } ${
                            baris.kunci === 'balungan'
                              ? menyala
                                ? 'bg-perunggu text-perunggu-teks hover:border-soga'
                                : 'bg-asap text-teks hover:bg-tanah'
                              : menyala
                                ? 'bg-soga-lembut text-soga hover:border-soga'
                                : 'bg-asap/85 text-teks-redup hover:bg-tanah'
                          }`}
                        >
                          {simbol}
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-teks-redup">
        Ketuk angka untuk mengubah nada. Simbol: ◡ kempul, ◯ gong, ◆ kendhang.
      </p>
    </div>
  )
}
