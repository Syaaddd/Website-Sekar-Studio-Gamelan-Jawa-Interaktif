import { useState } from 'react'

const TITIK = [
  {
    id: 'bilah',
    x: 44,
    y: 52,
    judul: 'Bilah',
    teks: 'Enam bilah perunggu, satu oktaf slendro. Tiap bilah dipaku di dua titik supaya nadanya bertahan saat ditabuh.',
  },
  {
    id: 'rancakan',
    x: 52,
    y: 72,
    judul: 'Rancakan',
    teks: 'Rangka kayu berukir yang menahan bilah di atas rongga, jadi bunyi bergema tanpa peredam.',
  },
  {
    id: 'sayap',
    x: 20,
    y: 68,
    judul: 'Sayap',
    teks: 'Sayap melengkung di kiri dan kanan, tempat tabuh disandarkan di sela permainan.',
  },
]

export default function Anotasi() {
  const [aktif, setAktif] = useState('bilah')
  const terpilih = TITIK.find((t) => t.id === aktif)
  const pilih = (id) => setAktif((kini) => (kini === id ? '' : id))

  return (
    <div className="space-y-3">
      <figure className="relative mx-auto max-w-4xl overflow-hidden rounded-[2.5rem] border border-garis">
        <img
          src="/aset/saron.webp"
          width="1280"
          height="960"
          alt="Bilah saron berjajar di atas rangka kayu ukir"
          loading="lazy"
          className="aspect-[3/2] w-full object-cover [filter:sepia(0.3)_saturate(0.9)]"
        />
        {/* Titik hanya di layar cukup lebar; di 320px area 44px saling menimpa, jadi ponsel pakai tombol di bawah foto. */}
        <div
          className="absolute inset-0 hidden sm:block"
          role="group"
          aria-label="Anotasi bagian saron"
        >
          {TITIK.map((t) => {
            const ini = t.id === aktif
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => pilih(t.id)}
                aria-pressed={ini}
                aria-label={`Anotasi ${t.judul}`}
                style={{ left: `${t.x}%`, top: `${t.y}%` }}
                className="group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full border transition-[border-color,background-color,transform] duration-150 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-soga ${
                    ini
                      ? 'scale-110 border-di-soga bg-soga'
                      : 'border-di-soga bg-tanah/70 group-hover:scale-110'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-1/2 left-full h-px w-10 origin-left bg-soga transition-opacity duration-150 ${
                    ini ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            )
          })}
        </div>
      </figure>

      <div className="mx-auto flex max-w-4xl flex-wrap gap-2 sm:hidden">
        {TITIK.map((t) => {
          const ini = t.id === aktif
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => pilih(t.id)}
              aria-pressed={ini}
              className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors duration-150 ${
                ini ? 'border-soga bg-soga text-di-soga' : 'border-garis text-teks hover:border-soga'
              }`}
            >
              {t.judul}
            </button>
          )
        })}
      </div>

      <p aria-live="polite" className="mx-auto max-w-4xl text-sm">
          {terpilih ? (
            <>
              <span className="font-semibold text-soga">{terpilih.judul}.</span>{' '}
              <span className="text-teks-redup">{terpilih.teks}</span>
            </>
          ) : (
            <span className="text-teks-redup">
              Pilih titik pada foto untuk membaca bagian saron.
            </span>
          )}
      </p>
    </div>
  )
}
