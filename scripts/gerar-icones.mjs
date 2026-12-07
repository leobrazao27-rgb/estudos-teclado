// Gera os ícones PNG do app (teclado estilizado) sem dependências externas.
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(td))
  return Buffer.concat([len, td, crc])
}
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))

function icone(S) {
  const px = Buffer.alloc(S * S * 3)
  const topo = hex('#2b2f6b'), base = hex('#14161f')
  const branca = hex('#f4f1ea'), preta = hex('#14161f'), acento = hex('#8b7bff')
  const kx0 = S * 0.17, kx1 = S * 0.83, ky0 = S * 0.3, ky1 = S * 0.74
  const n = 5, gap = S * 0.018, kw = (kx1 - kx0 - gap * (n - 1)) / n
  const pretas = [1, 2, 4] // pretas entre as teclas 1-2, 2-3, 4-5
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      let cor = mix(topo, base, y / S)
      if (x >= kx0 && x <= kx1 && y >= ky0 - S * 0.05 && y < ky0 - S * 0.02) cor = acento
      if (x >= kx0 && x <= kx1 && y >= ky0 && y <= ky1) {
        const rel = x - kx0, i = Math.floor(rel / (kw + gap)), dentro = rel - i * (kw + gap)
        if (dentro <= kw) cor = branca
        if (y <= ky0 + (ky1 - ky0) * 0.58) {
          for (const p of pretas) {
            const cx = kx0 + p * (kw + gap) - gap / 2
            if (Math.abs(x - cx) <= kw * 0.3) cor = preta
          }
        }
      }
      px.set(cor, (y * S + x) * 3)
    }
  }
  const raw = Buffer.alloc(S * (S * 3 + 1))
  for (let y = 0; y < S; y++) px.copy(raw, y * (S * 3 + 1) + 1, y * S * 3, (y + 1) * S * 3)
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(S, 0); ihdr.writeUInt32BE(S, 4); ihdr[8] = 8; ihdr[9] = 2
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

for (const [nome, s] of [['icon-512.png', 512], ['icon-192.png', 192], ['apple-touch-icon.png', 180]]) {
  writeFileSync(new URL(`../public/${nome}`, import.meta.url), icone(s))
}
console.log('Ícones gerados em public/')
