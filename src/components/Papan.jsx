import { INSTRUMEN, LARAS, NADA_DASAR, hz, jumlahNada } from '../lib/nada.js'

const BENTUK = {
  peking: 'bilah',
  saron: 'bilah',
  bonang: 'bonang',
  kempul: 'kempul',
  gong: 'gong',
  kendhang: 'kendhang',
}

const URUTAN = ['peking', 'saron', 'bonang', 'kempul', 'gong', 'kendhang']

export default function Papan({ laras, instrumen, setInstrumen, onTabuh, kilat }) {
  const n = jumlahNada(laras)
  const nada = LARAS[laras].namaNada
  const bentuk = BENTUK[instrumen]
  const info = INSTRUMEN[instrumen]

  const renderTombol = (i, ekstraKelas = '', gayaInline = undefined) => {
    const aktifKilat = kilat && kilat.jenis === instrumen && kilat.derajat === i
    const frekuensi = Math.round(hz(i, laras, NADA_DASAR, info.oktaf))
    const label = `Tabuh ${info.nama} nada ${nada[i]} (${frekuensi} Hz)`

    const warnaPad = aktifKilat
      ? 'border-soga bg-soga text-di-soga shadow-sm'
      : 'border-perunggu-tepi/70 bg-perunggu text-perunggu-teks hover:border-soga'

    return (
      <button
        key={i}
        type="button"
        onClick={() => onTabuh(instrumen, i)}
        aria-label={label}
        aria-keyshortcuts={String(i + 1)}
        data-uji={`pad-${i}`}
        style={gayaInline}
        className={`relative flex cursor-pointer flex-col items-center justify-center border transition-[background-color,border-color,color,box-shadow,transform] duration-100 active:translate-y-px ${warnaPad} ${ekstraKelas}`}
      >
        {(bentuk === 'bonang' || bentuk === 'kempul' || bentuk === 'gong') && (
          <span
            aria-hidden="true"
            className={`mb-1 block rounded-full border ${
              bentuk === 'gong' ? 'h-4 w-4' : 'h-2.5 w-2.5'
            } ${aktifKilat ? 'border-di-soga bg-di-soga/30' : 'border-perunggu-teks/55 bg-perunggu-teks/15'}`}
          />
        )}
        <span className="text-base font-bold tabular-nums leading-none">{nada[i]}</span>
        <span
          className={`mt-1 font-mono text-[11px] tabular-nums leading-none ${
            aktifKilat ? 'text-di-soga/90' : 'text-perunggu-teks/80'
          }`}
        >
          {frekuensi} Hz
        </span>
      </button>
    )
  }

  const barisAtas = Math.ceil(n / 2)

  return (
    <div className="space-y-4">
      <div
        className="grid grid-cols-3 gap-x-1 border-b border-garis sm:flex sm:flex-wrap"
        role="group"
        aria-label="Pilih instrumen gamelan"
      >
        {URUTAN.map((kunci) => {
          const aktif = kunci === instrumen
          return (
            <button
              key={kunci}
              type="button"
              aria-pressed={aktif}
              onClick={() => setInstrumen(kunci)}
              data-uji={`pilih-${kunci}`}
              className={`-mb-px min-h-11 border-b-2 px-3 pb-3 pt-2 text-sm transition-[color,border-color] duration-150 ${
                aktif
                  ? 'border-soga font-semibold text-teks'
                  : 'border-transparent font-medium text-teks-redup hover:text-teks'
              }`}
            >
              {INSTRUMEN[kunci].nama}
            </button>
          )
        })}
      </div>

      <div className="rounded-[1.75rem] border border-garis bg-tanah p-4 transition-colors duration-200 hover:border-soga/50 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-5">
          <div>
            <p className="text-lg font-semibold tracking-[-0.01em] text-teks">{info.nama}</p>
            <p className="mt-0.5 text-sm text-teks-redup">{info.peran}</p>
          </div>
          <p className="font-mono text-xs font-medium text-teks-redup tabular-nums">
            Laras {LARAS[laras].nama} / {n} nada / papan tik 1–{n}
          </p>
        </div>

        <div
          className="rounded-xl border border-garis/70 bg-asap p-3 sm:p-5"
          data-uji="pad"
        >
        {bentuk === 'bilah' && (
          <div className="grid grid-cols-3 gap-2 sm:flex sm:items-end sm:gap-2.5">
            {Array.from({ length: n }, (_, i) => {
              const lebar = Math.max(48, 100 - i * 8)
              const tinggiKelas =
                i === 0 ? 'h-22 sm:h-28' : i === 1 ? 'h-22 sm:h-26' : i === 2 ? 'h-22 sm:h-24' : 'h-22'
              return renderTombol(i, `${tinggiKelas} rounded-md`, {
                flexGrow: lebar,
                flexBasis: 0,
              })
            })}
          </div>
        )}

        {bentuk === 'bonang' && (
          <div className="space-y-3">
            <div className="flex flex-wrap justify-center gap-3">
              {Array.from({ length: barisAtas }, (_, i) =>
                renderTombol(i, 'h-20 w-20 rounded-full sm:h-22 sm:w-22'),
              )}
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {Array.from({ length: n - barisAtas }, (_, idx) =>
                renderTombol(barisAtas + idx, 'h-20 w-20 rounded-full sm:h-22 sm:w-22'),
              )}
            </div>
          </div>
        )}

        {bentuk === 'kempul' && (
          <div className="border-t-4 border-perunggu-tepi/70 pt-3">
            <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
              {Array.from({ length: n }, (_, i) =>
                renderTombol(i, 'h-22 w-22 rounded-full sm:h-24 sm:w-24'),
              )}
            </div>
          </div>
        )}

        {bentuk === 'gong' && (
          <div className="flex flex-wrap items-center justify-center gap-4">
            {Array.from({ length: n }, (_, i) =>
              renderTombol(
                i,
                i === 0
                  ? 'h-32 w-32 rounded-full sm:h-36 sm:w-36'
                  : 'h-24 w-24 rounded-full sm:h-26 sm:w-26',
              ),
            )}
          </div>
        )}

        {bentuk === 'kendhang' && (
          <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:justify-center sm:gap-3">
            {Array.from({ length: n }, (_, i) =>
              renderTombol(i, 'h-22 min-w-[5.25rem] rounded-xl px-3'),
            )}
          </div>
        )}
        </div>
      </div>
    </div>
  )
}
