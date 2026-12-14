import type { Metadata, Viewport } from 'next'
import { SITE_ORIGIN } from './routes'

/** Kök yerleşimlerin ortak etiketleri; sayfa etiketleri pageMetadata ile gelir */
export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  applicationName: 'Tecktick Labs',
  icons: {
    icon: [{ url: '/favicon-32.png', sizes: '32x32', type: 'image/png' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  manifest: '/site.webmanifest',
  other: {
    'geo.region': 'TR-34',
    'geo.placename': 'İstanbul, Türkiye',
  },
}

export const rootViewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0d1113',
}
