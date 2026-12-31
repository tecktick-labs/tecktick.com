// Proje logoları kendi sitelerinden alınıp küçültüldü (webp); ileride veritabanından gelecek
import askadroVipLogo from '../assets/references/askadro-vip.webp'
import ekareSanatLogo from '../assets/references/ekare-sanat.svg'
import elysPrimeLogo from '../assets/references/elys-prime.webp'
import inceptionRentLogo from '../assets/references/inception-rent.webp'
import kurufasulyemLogo from '../assets/references/kurufasulyem.webp'
import veraxisHrLogo from '../assets/references/veraxis-hr.webp'
import bksLogo from '../assets/bks/logo.webp'
import bksWheel from '../assets/bks/dumen.webp'
import bksScene1 from '../assets/bks/sahne-1.webp'
import bksScene2 from '../assets/bks/sahne-2.webp'
import bksScene3 from '../assets/bks/sahne-3.webp'
import bksScene4 from '../assets/bks/sahne-4.webp'
import bksScene5 from '../assets/bks/sahne-5.webp'
import bksScene6 from '../assets/bks/sahne-6.webp'
// Ekran görüntüleri: sitelerin kendisinden ve App Store'dan alındı, küçültüldü (webp)
import askadroVipShot from '../assets/shots/askadro-vip.webp'
import astalentvipShot from '../assets/shots/astalentvip.webp'
import ekareSanatShot from '../assets/shots/ekare-sanat.webp'
import elysPrimeShot from '../assets/shots/elys-prime.webp'
import emrasKitchenShot from '../assets/shots/emras-kitchen.webp'
import inceptionRentShot from '../assets/shots/inception-rent.webp'
import kurufasulyemShot from '../assets/shots/kurufasulyem.webp'
import veraxisHrShot from '../assets/shots/veraxis-hr.webp'
import anlikHaritaShot from '../assets/shots/anlik-eleman-harita.webp'
import anlikIlanlarShot from '../assets/shots/anlik-eleman-ilanlar.webp'
import sigortaAnaSayfaShot from '../assets/shots/sigortamobil-ana-sayfa.webp'
import sigortaTeklifShot from '../assets/shots/sigortamobil-teklif.webp'
import type { InsightLanguage, InsightText } from './insightPosts'

/**
 * Yapısal içerik. Burada METİN YOKTUR; sadece i18n anahtarları ve
 * teknik alanlar (ikon, bağlantı, görsel, tema) bulunur.
 * Görünen tüm metinler src/locales/tr.json ve en.json dosyalarındadır.
 */

export type ProductLinkKind = 'web' | 'appStore' | 'playStore'

export type ProductLink = {
  kind: ProductLinkKind
  url: string
}

/**
 * Bir ürünün parçaları: web, panel, mobil gibi.
 * Tek üründen oluşan işlerde boş bırakılır.
 */
export type ProductPlatform = {
  key: string
  icon: string
  url?: string
}

/** Ürün detay sayfasında gösterilecek isteğe bağlı bölümler */
export type ProductDetail = {
  statKeys?: string[]
  highlightKeys?: string[]
  journeyKeys?: string[]
  /** "Neler geliştirdik" bölümü */
  platforms?: ProductPlatform[]
  /** Özellik listesi anahtarları */
  featureKeys?: string[]
  hasTech?: boolean
  hasStatus?: boolean
  /**
   * Vaka anlatımı: productPages.items.<key>.case.{problem,solution,result}.
   * Her proje sayfasında sorun, çözüm ve sonuç olarak görünür.
   */
  hasCase?: boolean
}

/** İşin türü: kurumsal web, mobil uygulama, çok parçalı platform, otomasyon veya oyun */
export type ProductKind = 'web' | 'app' | 'platform' | 'automation' | 'game'

/** Hizmet kimlikleri; metinler services.items.<id> ve serviceTopicsPage.items.<id> altında */
export type ServiceId = 'webPanels' | 'mobile' | 'automation' | 'aiAssistant' | 'seo'

export type Product = {
  id: string
  /** products.items.<key> altındaki çeviri grubu */
  key: string
  status: 'live' | 'soon'
  kind: ProductKind
  /** İşin ait olduğu hizmetler; ürünler sayfasındaki filtre ve hizmet sayfalarındaki iş listesi buradan gelir */
  services: ServiceId[]
  /** Ürünler sayfasının üst vitrininde gösterilir */
  featured?: boolean
  /** Görsel yoksa arayüz otomatik olarak yer tutucuya düşer */
  icon: string | null
  tone: 'mint' | 'ink' | 'violet'
  /** Koyu zemin için tasarlanmış logolarda ikon kutusu koyulaşır */
  iconTheme?: 'light' | 'clear'
  links: ProductLink[]
  /** App Store'dan alınan ekran görüntüleri; ürün sayfasında galeri olur */
  screenshots?: string[]
  /** Yayındaki sitenin ekran görüntüsü (1200x750); proje sayfasının başında görünür */
  webShot?: string
  /** Oyun içi görüntüler (16:9); proje sayfasında ızgara olarak görünür */
  scenes?: readonly string[]
  /** Yazılı oyun logosu (saydam); ana sayfadaki koyu şeritte görünür */
  wordLogo?: string
  /** Ana sayfa kartındaki telefon ekranları */
  phoneShots?: readonly string[]
  /** products.meta.<key> altındaki etiketler */
  metaKeys: string[]
  /** productPages.items.<key> altındaki ek bölümler */
  detail?: ProductDetail
}

/** /products/:id adresinden ürünü bulur */
export function findProduct(id: string | undefined): Product | undefined {
  return products.find((product) => product.id === id)
}

export const products: Product[] = [
  {
    id: 'anlik-eleman',
    key: 'anlikEleman',
    status: 'live',
    kind: 'platform',
    services: ['mobile', 'webPanels'],
    featured: true,
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/25/37/1c/25371c3b-bb08-275d-4fa3-55eaba68ef3d/AppIcon-0-0-1x_U007ephone-0-1-85-220.png/512x512bb.jpg',
    tone: 'mint',
    screenshots: [
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/dd/22/fa/dd22fa79-bf2f-c3e6-0298-abc25e5760c0/First_Page.png/600x900bb.jpg',
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/79/ca/98/79ca98db-3b7f-19d8-4c83-eaee8f1d37ad/Second_Page.png/600x900bb.jpg',
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/45/d6/b2/45d6b246-6bad-9e68-b9a2-9f0d5c2ee722/Thirty_Page.png/600x900bb.jpg',
    ],
    phoneShots: [anlikHaritaShot.src, anlikIlanlarShot.src],
    links: [
      { kind: 'web', url: 'https://anlikeleman.com/' },
      { kind: 'appStore', url: 'https://apps.apple.com/tr/app/id6799426020' },
    ],
    metaKeys: ['web', 'ios', 'android', 'free'],
    detail: {
      statKeys: ['apps', 'platforms', 'roles'],
      platforms: [
        { key: 'web', icon: 'web', url: 'https://anlikeleman.com/' },
        { key: 'panel', icon: 'grid', url: 'https://panel.anlikeleman.com/' },
        {
          key: 'mobile',
          icon: 'mobile',
          url: 'https://apps.apple.com/tr/app/id6799426020',
        },
        { key: 'dashboard', icon: 'people' },
        { key: 'api', icon: 'server' },
      ],
      featureKeys: [
        'location',
        'application',
        'messaging',
        'verification',
        'payment',
        'notifications',
        'locations',
        'rating',
      ],
      hasTech: true,
      hasStatus: true,
      hasCase: true,
    },
  },
  {
    id: 'sigortamobil',
    key: 'sigortaMobil',
    status: 'live',
    kind: 'app',
    services: ['mobile'],
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/83/19/e4/8319e467-c259-a03f-a3cf-6f06b78da560/AppIcon-0-0-1x_U007ephone-0-1-85-220.png/512x512bb.jpg',
    tone: 'mint',
    screenshots: [
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/24/56/dd/2456dd73-5758-4e21-246b-d901cc463ae4/6.5_-1.png/600x900bb.jpg',
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/d3/3a/f5/d33af5c7-4605-a709-4f6e-2140e837bffe/6.5_-2-1.png/600x900bb.jpg',
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/a8/16/81/a8168118-1e65-6e27-5ae2-77497f8d6f5a/6.5_-2.png/600x900bb.jpg',
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/06/0a/03/060a0357-7f87-521d-dbd8-9252611a56fc/6.5_-7.png/600x900bb.jpg',
    ],
    phoneShots: [sigortaAnaSayfaShot.src, sigortaTeklifShot.src],
    links: [
      { kind: 'appStore', url: 'https://apps.apple.com/tr/app/sigortamobil/id6739702278' },
      {
        kind: 'playStore',
        url: 'https://play.google.com/store/apps/details?id=com.sigortamobil.portal',
      },
    ],
    metaKeys: ['ios', 'android', 'free'],
    detail: { hasCase: true },
  },
  {
    id: 'bks',
    key: 'bks',
    status: 'soon',
    kind: 'game',
    services: [],
    featured: true,
    icon: bksWheel.src,
    wordLogo: bksLogo.src,
    tone: 'violet',
    iconTheme: 'clear',
    scenes: [bksScene3.src, bksScene2.src, bksScene1.src, bksScene4.src, bksScene5.src, bksScene6.src],
    links: [],
    metaKeys: ['unity', 'server', 'mmo'],
    detail: {
      statKeys: ['levels', 'ships', 'maps', 'classes', 'party'],
      highlightKeys: ['factions', 'classes', 'combat', 'ships', 'world', 'social'],
      journeyKeys: [
        'smallBoat',
        'firstQuests',
        'newShips',
        'build',
        'combat',
        'party',
        'fleet',
        'island',
        'endgame',
      ],
      hasTech: true,
      hasStatus: true,
    },
  },
  {
    id: 'askadro-vip',
    key: 'askadroVip',
    status: 'live',
    kind: 'platform',
    services: ['webPanels', 'automation', 'seo'],
    featured: true,
    icon: askadroVipLogo.src,
    tone: 'ink',
    webShot: askadroVipShot.src,
    links: [{ kind: 'web', url: 'https://askadrovip.com/' }],
    metaKeys: ['web', 'panel', 'server'],
    detail: {
      platforms: [
        { key: 'web', icon: 'web', url: 'https://askadrovip.com/' },
        { key: 'panel', icon: 'grid' },
        { key: 'personnel', icon: 'people' },
        { key: 'api', icon: 'server' },
      ],
      hasCase: true,
    },
  },
  {
    id: 'askadro-saha-qr',
    key: 'askadroQr',
    status: 'live',
    kind: 'automation',
    services: ['automation'],
    icon: askadroVipLogo.src,
    tone: 'ink',
    links: [],
    metaKeys: ['qr', 'notifications', 'server'],
    detail: { hasCase: true },
  },
  {
    id: 'girisim-akademi-whatsapp',
    key: 'girisimAkademi',
    status: 'live',
    kind: 'automation',
    services: ['automation'],
    icon: null,
    tone: 'mint',
    links: [],
    metaKeys: ['whatsapp', 'sheets', 'server'],
    detail: { hasCase: true },
  },
  {
    id: 'astalentvip',
    key: 'asTalentVip',
    status: 'live',
    kind: 'web',
    services: ['webPanels', 'seo'],
    icon: null,
    tone: 'ink',
    webShot: astalentvipShot.src,
    links: [{ kind: 'web', url: 'https://astalentvip.com/' }],
    metaKeys: ['web', 'seo'],
    detail: { hasCase: true },
  },
  {
    id: 'veraxis-hr',
    key: 'veraxisHr',
    status: 'live',
    kind: 'web',
    services: ['webPanels'],
    icon: veraxisHrLogo.src,
    tone: 'mint',
    webShot: veraxisHrShot.src,
    links: [{ kind: 'web', url: 'https://veraxishr.com/' }],
    metaKeys: ['web', 'multilingual'],
    detail: { hasCase: true },
  },
  {
    id: 'kurufasulyem',
    key: 'kurufasulyem',
    status: 'live',
    kind: 'web',
    services: ['webPanels', 'seo'],
    icon: kurufasulyemLogo.src,
    tone: 'mint',
    webShot: kurufasulyemShot.src,
    links: [{ kind: 'web', url: 'https://kurufasulyem.com/' }],
    metaKeys: ['web', 'seo'],
    detail: { hasCase: true },
  },
  {
    id: 'ekare-sanat',
    key: 'ekareSanat',
    status: 'live',
    kind: 'web',
    services: ['webPanels'],
    icon: ekareSanatLogo.src,
    tone: 'violet',
    webShot: ekareSanatShot.src,
    links: [{ kind: 'web', url: 'https://ekare-sanat.web.app/' }],
    metaKeys: ['web', 'threeD'],
    detail: { hasCase: true },
  },
  {
    id: 'inception-rent',
    key: 'inceptionRent',
    status: 'live',
    kind: 'web',
    services: ['webPanels'],
    icon: inceptionRentLogo.src,
    tone: 'ink',
    webShot: inceptionRentShot.src,
    links: [{ kind: 'web', url: 'https://belekcarrent.com/' }],
    metaKeys: ['web', 'booking'],
    detail: { hasCase: true },
  },
  {
    id: 'emras-kitchen',
    key: 'emrasKitchen',
    status: 'live',
    kind: 'web',
    services: ['webPanels'],
    icon: null,
    tone: 'mint',
    webShot: emrasKitchenShot.src,
    links: [{ kind: 'web', url: 'https://emraninmutfagi.com/' }],
    metaKeys: ['web'],
    detail: { hasCase: true },
  },
  {
    id: 'elys-prime',
    key: 'elysPrime',
    status: 'live',
    kind: 'web',
    services: ['webPanels'],
    icon: elysPrimeLogo.src,
    tone: 'ink',
    webShot: elysPrimeShot.src,
    links: [{ kind: 'web', url: 'https://elysprime.com/' }],
    metaKeys: ['web'],
    detail: { hasCase: true },
  },
  {
    id: 'ai-asistan-platformu',
    key: 'aiPlatform',
    status: 'soon',
    kind: 'platform',
    services: ['aiAssistant', 'automation'],
    icon: null,
    tone: 'mint',
    links: [],
    metaKeys: ['ai', 'web', 'server', 'inDevelopment'],
    detail: {
      statKeys: ['modes', 'connectors', 'channels'],
      platforms: [
        { key: 'widget', icon: 'chat' },
        { key: 'admin', icon: 'grid' },
        { key: 'api', icon: 'server' },
        { key: 'connectors', icon: 'plug' },
      ],
      featureKeys: [
        'rag',
        'connectors',
        'actions',
        'permissions',
        'models',
        'tenancy',
      ],
      hasTech: true,
      hasStatus: true,
      hasCase: true,
    },
  },
  {
    id: 'nappsa',
    key: 'nappsa',
    status: 'live',
    kind: 'app',
    services: ['mobile'],
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/de/64/7d/de647d90-3890-8c0a-2e01-d7fa5f4b652a/AppIcon-0-0-1x_U007ephone-0-1-85-220.png/512x512bb.jpg',
    tone: 'ink',
    screenshots: [
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/0d/85/74/0d857487-c322-4075-377d-7acfd0ee77e6/6.5_-2.png/600x900bb.jpg',
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/c0/8e/cc/c08ecc80-7e7b-2f5e-d70e-21ea6f86ea9d/6.5_-2-1.png/600x900bb.jpg',
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/9e/42/36/9e42362e-0c7d-997c-82ec-dc3e58619a94/6.5_-2-2.png/600x900bb.jpg',
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/32/6d/b7/326db7c9-0e3d-002b-c3f5-d4fb174071cf/6.5_-2-3.png/600x900bb.jpg',
    ],
    links: [
      { kind: 'appStore', url: 'https://apps.apple.com/tr/app/nappsa/id6744270311' },
    ],
    metaKeys: ['ios', 'free', 'year'],
    detail: { hasCase: true },
  },
  {
    id: 'tilo',
    key: 'tilo',
    status: 'live',
    kind: 'game',
    services: ['mobile'],
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/f0/4a/ce/f04acefc-e39b-5c1a-da06-cd2b5ac578f7/AppIcon-0-0-1x_U007epad-0-1-85-220.png/512x512bb.jpg',
    tone: 'mint',
    screenshots: [
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/ff/f1/6d/fff16daa-8381-bafb-4e8c-0decd8446c92/First_Page.png/600x900bb.jpg',
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/a7/07/2b/a7072b1c-318e-495d-2f1f-ff99ee88d764/Second_Page.png/600x900bb.jpg',
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/56/e2/7b/56e27b99-03b0-44ea-19f7-dba7e1721f21/Thirty_Page.png/600x900bb.jpg',
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/ce/f3/cc/cef3cc64-12c6-3b0b-8fd1-24c9cadee07a/Fourty_Page.png/600x900bb.jpg',
    ],
    links: [
      { kind: 'appStore', url: 'https://apps.apple.com/us/app/tilo-resimli-yapboz/id6758107357' },
    ],
    metaKeys: ['ios', 'free', 'year'],
    detail: {},
  },
  {
    id: 'grid-grin',
    key: 'gridGrin',
    status: 'live',
    kind: 'game',
    services: ['mobile'],
    icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/f8/83/fc/f883fcb2-223e-1878-56d3-41fb65b548ec/AppIcon-0-0-1x_U007epad-0-1-85-220.png/512x512bb.jpg',
    tone: 'ink',
    screenshots: [
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/d7/e7/4c/d7e74c01-27e0-88b4-0964-2f6c5fa5cd7d/Second_Page.png/600x900bb.jpg',
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/3b/3b/c1/3b3bc1a1-ac2b-c199-6257-c140dc4ed588/First_Page.png/600x900bb.jpg',
      'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/46/fb/05/46fb05ea-66bd-1010-3a4c-9cc940613193/Thirty_Page__U00281_U0029.png/600x900bb.jpg',
    ],
    links: [
      { kind: 'appStore', url: 'https://apps.apple.com/us/app/grid-grin-block-puzzle/id6758456888' },
    ],
    metaKeys: ['ios', 'free', 'year'],
    detail: {},
  },
]

/**
 * Ürünler sayfasındaki filtre seçenekleri; sırayla gösterilir.
 * Hizmet filtreleri işin `services` alanına bakar, bir iş birden çok filtrede çıkabilir.
 */
export const productFilters = [
  { key: 'all', match: () => true },
  { key: 'web', match: (p: Product) => p.services.includes('webPanels') },
  { key: 'mobile', match: (p: Product) => p.services.includes('mobile') && p.kind !== 'game' },
  { key: 'automation', match: (p: Product) => p.services.includes('automation') },
  { key: 'ai', match: (p: Product) => p.services.includes('aiAssistant') },
  { key: 'game', match: (p: Product) => p.kind === 'game' },
] as const

export type ProductFilterKey = (typeof productFilters)[number]['key']

export function filterProducts(key: string): Product[] {
  const filter = productFilters.find((item) => item.key === key)
  if (!filter) return products
  return products.filter(filter.match)
}

/** Ürünler sayfasının üstünde sabit duran şerit */
export const featuredProducts = products.filter((product) => product.featured)

/**
 * Ana sayfada yalnızca bu iki ürün gösterilir, sırası buradaki gibidir.
 * Diğer bütün ürünler ve küçük işler /products sayfasındadır.
 */
const HOME_PRODUCT_IDS = ['anlik-eleman', 'sigortamobil'] as const

export const homeProducts = HOME_PRODUCT_IDS.map((id) => findProduct(id)).filter(
  (product): product is Product => product !== undefined,
)

/** Ana sayfada iki ürünün altında geniş şeritte öne çıkan kendi oyunumuz */
export const homeGame = findProduct('bks')

/** Menüdeki Projeler açılır panelinde görünen işler; her biri kendi sayfasını açar */
const NAV_PRODUCT_IDS = [
  'anlik-eleman',
  'sigortamobil',
  'askadro-vip',
  'bks',
  'girisim-akademi-whatsapp',
  'ai-asistan-platformu',
  'kurufasulyem',
] as const

export const navProducts = NAV_PRODUCT_IDS.map((id) => findProduct(id)).filter(
  (product): product is Product => product !== undefined,
)

/** Hero'daki gerçek ürün ekranları: tarayıcıda AS Kadro, telefonlarda iki uygulama */
export const heroShots = {
  browser: { key: 'askadroVip', src: askadroVipShot.src },
  phones: [
    { key: 'anlikEleman', src: anlikHaritaShot.src },
    { key: 'sigortaMobil', src: sigortaAnaSayfaShot.src },
  ],
} as const

/**
 * Hakkımızda sayfasındaki referans duvarı.
 * Ad marka adıdır, çevrilmez. Logo yoksa veya yüklenemezse adın baş harfleri
 * yer tutucu olarak gösterilir; logo dosyaları src/assets/ altına konup
 * buraya import edilir. Liste sırası duvardaki sıradır.
 */
export type Reference = {
  id: string
  name: string
  logo: string | null
  url?: string
}

export const references: Reference[] = [
  {
    id: 'askadro-vip',
    name: 'AS Kadro VIP',
    logo: askadroVipLogo.src,
    url: 'https://askadrovip.com/',
  },
  {
    id: 'veraxis-hr',
    name: 'Veraxis HR',
    logo: veraxisHrLogo.src,
    url: 'https://veraxishr.com/',
  },
  {
    id: 'inception-rent',
    name: 'Inception Rent a Car',
    logo: inceptionRentLogo.src,
    url: 'https://belekcarrent.com/',
  },
  { id: 'elys-prime', name: 'Elys Prime', logo: elysPrimeLogo.src, url: 'https://elysprime.com/' },
  { id: 'girisim-akademi', name: 'Girişim Akademi', logo: null },
]

/**
 * Sayılar elle yazılmaz; ürün ve iş listelerinden hesaplanır.
 * Yeni bir kayıt eklendiğinde rakamlar kendiliğinden güncellenir.
 */
export const siteStats = {
  shipped: products.filter((product) => product.status === 'live').length,
  apps: products.filter((product) =>
    product.links.some(
      (link) => link.kind === 'appStore' || link.kind === 'playStore',
    ),
  ).length,
  web: products.filter((product) => product.services.includes('webPanels')).length,
  building: products.filter((product) => product.status === 'soon').length,
}

export const statKeys = ['shipped', 'apps', 'web', 'building'] as const

/** Marka mottosu; iki dilde de aynı kalır, bu yüzden çeviri dosyasında değil. */
export const motto = 'Build. Iterate. Evolve.'

/** Hakkımızda sayfasındaki geçmiş alanları */
export const experienceKeys = [
  'corporate',
  'multilingual',
  'platforms',
  'realtime',
] as const

export const valueKeys = ['clarity', 'ownership', 'craft'] as const

/**
 * Hizmetler: her biri kendi sayfasındadır (/services/<slug>).
 * Metinler: kısa kart services.items.<id>, açılır satır servicesPage.details.<id>,
 * ayrıntı sayfası serviceTopicsPage.items.<id> (giriş, üç bölüm, SSS).
 * `capabilityKeys` Hizmetler sayfasındaki satırda etiket olarak görünür.
 * O hizmette yapılan işler ürünlerin `services` alanından bulunur.
 */
export type Service = {
  id: ServiceId
  slug: string
  icon: string
  featured: boolean
  capabilityKeys: readonly string[]
}

export const services: Service[] = [
  { id: 'webPanels', slug: 'kurumsal-web-ve-panel', icon: 'web', featured: true, capabilityKeys: ['web', 'services', 'integration'] },
  { id: 'mobile', slug: 'mobil-uygulama-gelistirme', icon: 'mobile', featured: false, capabilityKeys: ['mobile', 'product', 'services'] },
  { id: 'automation', slug: 'is-akisi-otomasyonu', icon: 'plug', featured: false, capabilityKeys: ['integration', 'services', 'cloud'] },
  { id: 'aiAssistant', slug: 'kurumsal-yapay-zeka-asistani', icon: 'chat', featured: false, capabilityKeys: ['chatbot', 'ai', 'integration'] },
  { id: 'seo', slug: 'seo-geo-performans', icon: 'search', featured: false, capabilityKeys: ['seo', 'geo', 'web'] },
]

export function findServiceBySlug(slug: string | undefined): Service | undefined {
  return services.find((service) => service.slug === slug)
}

export function findService(id: string | null | undefined): Service | undefined {
  return services.find((service) => service.id === id)
}

/** Bir hizmette yapılan işler; ürün listesindeki sırayla */
export function productsForService(id: ServiceId): Product[] {
  return products.filter((product) => product.services.includes(id))
}

/**
 * Hizmetler sayfasındaki yetenek listesi.
 * Metinler locales/servicesPage.capabilities altındadır; burada yalnızca
 * sıra ve ikon adı tutulur.
 */
export const capabilities = [
  { key: 'mobile', icon: 'mobile' },
  { key: 'web', icon: 'web' },
  { key: 'chatbot', icon: 'chat' },
  { key: 'seo', icon: 'search' },
  { key: 'geo', icon: 'sparkle' },
  { key: 'services', icon: 'server' },
  { key: 'integration', icon: 'plug' },
  { key: 'product', icon: 'rocket' },
  { key: 'ai', icon: 'compass' },
] as const

/** Süreç bölümünün yanındaki değişmez söz listesi */
export const promiseKeys = ['team', 'scope', 'build'] as const

/** Teknik yığını anlatan alt marka; ad olduğu için çevrilmez. */
export const stackBrand = { first: 'Multi', second: 'Teck' }

/** Araç adları marka adıdır, çevrilmez; grup başlıkları i18n'den gelir. */
export const toolGroups = [
  { key: 'mobile', items: ['React Native', 'Expo'] },
  { key: 'web', items: ['Next.js', 'React'] },
  { key: 'backend', items: ['NestJS', 'Node.js', 'Express'] },
  { key: 'ai', items: ['OpenAI', 'Anthropic', 'LangChain', 'LangGraph', 'pgvector'] },
  { key: 'data', items: ['PostgreSQL', 'MongoDB', 'Redis', 'Prisma', 'Supabase', 'Firebase'] },
  { key: 'cloud', items: ['Docker', 'Nginx', 'AWS', 'Firebase Hosting'] },
] as const

/** Çalışma akışı: Analiz Et → Planla → İnşa Et; metinler approach.steps.<key> */
export const approachSteps = [
  { key: 'analyze', step: '01' },
  { key: 'plan', step: '02' },
  { key: 'build', step: '03' },
] as const

/**
 * Çalışma notları / haberler. Her notun kendi sayfası vardır: /insights/<id>
 * Yeni notlar Markdown olarak src/content/insights/<id>/ altına yazılır
 * (bkz. insightPosts.ts). Aşağıdaki eski notların metinleri
 * locales/insights.items.<key> altındadır.
 */
export type InsightProject = 'anlikEleman' | 'studio' | 'aiPlatform' | 'askadro'

/** Notun hangi parçayla ilgili olduğu; listede rozet olarak görünür */
export type InsightPlatform = 'web' | 'mobile' | 'panel' | 'backend' | 'game' | 'studio' | 'ai'

/** Rozet ikonları; etiketler locales/insightsPage.platforms altındadır */
export const insightPlatformIcons: Record<InsightPlatform, string> = {
  web: 'web',
  mobile: 'mobile',
  panel: 'grid',
  backend: 'server',
  game: 'gamepad',
  studio: 'compass',
  ai: 'sparkle',
}

export type Insight = {
  id: string
  key: string
  project: InsightProject
  platform: InsightPlatform
  /** ISO tarih; görüntüleme dile göre biçimlendirilir */
  date: string
  featured?: boolean
  /** Paylaşım görseli (yalnızca Markdown notlarda, isteğe bağlı) */
  image?: string
  /** Yalnızca Markdown notlarda: iki dilin metni ve gövdesi */
  text?: Record<InsightLanguage, InsightText>
}


/**
 * Yasal sayfalar. Metinler locales/legal.pages.<key> altındadır;
 * her sayfanın bölümleri orada dizi olarak tutulur.
 */
export const legalPages = [
  { id: 'privacy', key: 'privacy', updated: '2026-12-31' },
  { id: 'kvkk', key: 'kvkk', updated: '2026-12-12' },
  { id: 'cookies', key: 'cookies', updated: '2026-10-07' },
] as const

export function findLegalPage(id: string | undefined) {
  return legalPages.find((page) => page.id === id)
}

/**
 * Teklif formu seçenekleri; etiketler locales/quote altındadır.
 * İhtiyaç etiketleri iletişim formunun konu listesini (contact.form.subjects) paylaşır.
 */
export const quoteNeeds = ['web', 'app', 'automation', 'chatbot', 'seo', 'project', 'other'] as const
export const quoteTimelines = ['asap', 'quarter', 'half', 'flexible'] as const
export const quoteSteps = ['read', 'call', 'offer'] as const

export const contactEmail = 'hakan.dursun@tecktick.com'

/**
 * İletişim ve teklif formlarının gönderildiği adres (askadro-api, tür "tecktick").
 * Mesajlar panelde "Tecktick Labs" sekmesinde görünür. Sunucu yalnızca izinli
 * sitelerden kabul eder (WEBSITE_ORIGINS); yerel önizlemeden gönderim reddedilir.
 */
export const inquiryEndpoint = 'https://api.askadrovip.com/website/inquiries'

/** Görünen biçim ve tel: bağlantısı için ham numara */
export const contactPhone = {
  display: '0534 317 55 65',
  href: 'tel:+905343175565',
}

/**
 * WhatsApp: aynı numara. Hazır mesaj metni çeviri dosyasındadır
 * (whatsapp.message), bağlantı whatsAppUrl(metin) ile kurulur.
 */
export const contactWhatsApp = '905343175565'

export const whatsAppUrl = (text?: string) =>
  `https://wa.me/${contactWhatsApp}${text ? `?text=${encodeURIComponent(text)}` : ''}`

/**
 * Dijital kartvizitler: /card/<id> (QR kodları bu adrese yönlenir).
 * Ad özel isimdir ve veride durur; unvan çeviri dosyasındadır
 * (`card.people.<key>.role`). Yeni kişi için buraya bir kayıt ve iki dil
 * dosyasına unvanı eklemek yeterlidir.
 */
export type BusinessCard = {
  id: string
  key: string
  name: string
  phone?: { display: string; href: string }
  email?: string
}

export const businessCards: BusinessCard[] = [
  {
    id: 'hakan-dursun',
    key: 'hakanDursun',
    name: 'Hakan Dursun',
    phone: contactPhone,
    email: 'hakan.dursun@tecktick.com',
  },
]

export function findBusinessCard(id: string | undefined) {
  return businessCards.find((card) => card.id === id)
}
