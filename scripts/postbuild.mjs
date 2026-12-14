import fs from 'node:fs'
import path from 'node:path'

/**
 * Derleme sonrası: Netlify'ın gerçek 404 yanıtıyla sunduğu sayfalar.
 * out/404.html (Türkçe) ve out/en/404.html (İngilizce, netlify.toml ile)
 * site iskeletiyle basılmış "not-found-page" sayfasından kopyalanır.
 */
const out = path.resolve('out')

for (const prefix of ['', 'en']) {
  const source = path.join(out, prefix, 'not-found-page')
  const html = path.join(source, 'index.html')
  if (!fs.existsSync(html)) throw new Error(`${html} bulunamadı`)
  fs.copyFileSync(html, path.join(out, prefix, '404.html'))
  fs.rmSync(source, { recursive: true, force: true })
}

// Next.js'in kendi varsayılan 404 çıktıları kullanılmaz
for (const extra of ['404', '_not-found']) fs.rmSync(path.join(out, extra), { recursive: true, force: true })

console.log('✓ 404.html ve en/404.html hazır')
