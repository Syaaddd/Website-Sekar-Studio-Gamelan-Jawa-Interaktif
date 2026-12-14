import { INSTRUMEN, LARAS, hz, jumlahNada } from '../lib/nada.js'

// Bentuk pad mengikuti bentuk asli instrumennya, bukan satu bentuk seragam:
// bilah = balok memanjang (makin tinggi nadanya makin sempit), pencon = bulatan,
// gong = bulatan besar berbenjol pusat, kendhang = tabung kulit.
const BENTUK = {
  peking: 'bilah',
  saron: 'bilah',
  bonang: 'pencon',
  kempul: 'pencon',
  gong: 'gong',
  kendhang: 'kendhang',
}

const URUTAN = ['peking', 'saron', 'bonang', 'kempul', 'gong', 'kendhang']

export default function Papan({ laras, instrumen, setInstrumen, onTabuh, kilat }) {
  const n = jumlahNada(laras)
  const nada = LARAS[laras].namaNada
  const bentuk = BENTUK[instrumen]
  const info = INSTRUMEN[instrumen]

  return (
    <section aria-labelledby="tabuh-title" className="grid gap-6 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-10">
      <div>
        <p className="font-mono text-xs tracking-[0.14em] text-perunggu">Instrumen</p>
        <p className="mt-2 text-sm leading-relaxed text-teks-redup">
          Pilih instrumen, lalu ketuk bilah atau penconnya. Tombol angka 1 sampai {n} di papan tik juga bisa.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-1">
          {URUTAN.map((kunci) => {
            const aktif = kunci === instrumen
            return (
              <button
                key={kunci}
                type="button"
                onClick={() => setInstrumen(kunci)}
                aria-pressed={aktif}
                data-uji={`pilih-${kunci}`}
                className={`min-h-11 rounded-lg border px-3 py-2 text-left transition-[background-color,border-color,color] duration-150 ${
                  aktif
                    ? 'border-perunggu-tua bg-perunggu/12 text-teks'
                    : 'border-garis bg-tanah-dua text-teks-redup hover:border-perunggu-tua hover:text-teks'
                }`}
              >
                <span className="block text-sm font-medium">{INSTRUMEN[kunci].nama}</span>
                <span className="mt-0.5 block text-[11px] leading-snug text-teks-redup/80">
                  {INSTRUMEN[kunci].peran.split(';')[0]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-garis bg-tanah-dua/70 p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-display text-lg">{info.nama}</p>
          <p className="font-mono text-[11px] tracking-wide text-teks-redup">
            {laras === 'slendro' ? 'slendro' : 'pelog'} - {n} nada
          </p>
        </div>

        <div
          className={`mt-5 flex items-end gap-2 sm:gap-3 ${bentuk === 'bilah' ? '' : 'flex-wrap'}`}
          data-uji="pad"
        >
          {Array.from({ length: n }, (_, i) => {
            const aktifKilat = kilat && kilat.jenis === instrumen && kilat.derajat === i
            const dasar = `group relative cursor-pointer border transition-[transform,box-shadow,border-color,background-color] duration-150 active:translate-y-[2px] ${
              aktifKilat
                ? 'border-perunggu-muda bg-perunggu/25 shadow-[0_0_0_1px_rgba(232,181,106,0.45),0_10px_30px_-12px_rgba(232,181,106,0.7)]'
                : 'border-garis bg-asap/80 hover:border-perunggu-tua'
            }`
            const isi = (
              <>
                <span className="block font-mono text-sm text-perunggu-muda">{nada[i]}</span>
                <span className="mt-1 block font-mono text-[10px] text-teks-redup">
                  {Math.round(hz(i, laras, 220, info.oktaf))} Hz
                </span>
              </>
            )
            const label = `Tabuh ${info.nama} nada ${nada[i]}`

            if (bentuk === 'bilah' || bentuk === 'kendhang') {
              const lebar = bentuk === 'bilah' ? Math.max(46, 100 - i * 8) : 74
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => onTabuh(instrumen, i)}
                  aria-label={label}
                  data-uji={`pad-${i}`}
                  style={{ flexGrow: lebar, flexBasis: 0 }}
                  className={`${dasar} flex h-24 flex-col items-center justify-end pb-3 ${bentuk === 'kendhang' ? 'rounded-t-2xl rounded-b-md' : 'rounded-md'}`}
                >
                  {isi}
                </button>
              )
            }

            const ukuran = bentuk === 'gong' ? 'h-28 w-28 sm:h-32 sm:w-32' : 'h-20 w-20 sm:h-24 sm:w-24'
            return (
              <button
                key={i}
                type="button"
                onClick={() => onTabuh(instrumen, i)}
                aria-label={label}
                data-uji={`pad-${i}`}
                className={`${dasar} ${ukuran} flex flex-col items-center justify-center rounded-full`}
              >
                {bentuk === 'gong' && (
                  <span className="mb-1 block h-3 w-3 rounded-full border border-perunggu-tua" aria-hidden="true" />
                )}
                {isi}
              </button>
            )
          })}
        </div>

        <p className="mt-5 text-xs leading-relaxed text-teks-redup">
          Nada dihitung dari tinggi dasar 220 Hz lalu digeser sesuai jarak cents laras {LARAS[laras].nama}.
        </p>
      </div>
    </section>
  )
}
