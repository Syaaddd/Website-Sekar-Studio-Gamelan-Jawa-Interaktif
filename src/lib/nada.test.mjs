// Pemeriksaan nada: jalankan dengan `npm run uji`
import test from 'node:test'
import assert from 'node:assert/strict'
import { INSTRUMEN, LARAS, durasiLangkah, hz, jarakCents, jumlahNada } from './nada.js'

test('slendro punya lima nada, pelog tujuh', () => {
  assert.equal(jumlahNada('slendro'), 5)
  assert.equal(jumlahNada('pelog'), 7)
})

test('nada dasar tepat di 220 Hz untuk oktaf 1', () => {
  assert.equal(hz(0, 'slendro'), 220)
  assert.equal(hz(0, 'pelog'), 220)
})

test('frekuensi naik monoton dan tidak melewati satu oktaf untuk nada polos', () => {
  const frekuensi = LARAS.slendro.cents.map((_, i) => hz(i, 'slendro'))
  for (let i = 1; i < frekuensi.length; i++) {
    assert.ok(frekuensi[i] > frekuensi[i - 1], `nada ${i} harus lebih tinggi`)
    assert.ok(frekuensi[i] < 440)
  }
})

test('derajat ke-n melipat ke oktaf berikutnya', () => {
  assert.equal(hz(5, 'slendro'), 440)
  assert.equal(hz(7, 'pelog'), 440)
  assert.equal(hz(10, 'slendro'), 880)
})

test('derajat negatif tetap aman', () => {
  assert.equal(hz(-5, 'slendro'), 110)
  assert.ok(Number.isFinite(hz(-7, 'pelog')))
})

test('pengali oktaf instrumen bekerja', () => {
  assert.equal(hz(0, 'slendro', 220, INSTRUMEN.gong.oktaf), 110)
  assert.equal(hz(0, 'slendro', 220, INSTRUMEN.peking.oktaf), 440)
})

test('jarak cents tiap laras menjumlah ke satu oktaf', () => {
  for (const kunci of ['slendro', 'pelog']) {
    const c = LARAS[kunci].cents
    const total = c.reduce((jumlah, nilai, i) => jumlah + (i === 0 ? nilai : nilai - c[i - 1]), 0) + (1200 - c[c.length - 1])
    assert.equal(total, 1200)
    assert.equal(jarakCents(kunci).length, c.length)
  }
})

test('langkah sekuenser mengikuti tempo', () => {
  assert.equal(durasiLangkah(60), 0.5)
  assert.equal(durasiLangkah(120), 0.25)
  assert.ok(durasiLangkah(40) > durasiLangkah(160))
})
