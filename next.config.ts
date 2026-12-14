import type { NextConfig } from 'next'

/**
 * Site tamamen statik basılır (output: 'export') ve Netlify CDN'inden sunulur.
 * - trailingSlash: her sayfa <yol>/index.html olarak çıkar; canonical adresler
 *   de "/" ile biter, böylece Netlify'ın yönlendirmesiyle çakışmaz.
 * - Sunucu gerektiren özellikler (middleware, ISR, next/image optimizasyonu)
 *   kullanılmaz; yönlendirmeler ve başlıklar netlify.toml içindedir.
 */
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
}

export default nextConfig
