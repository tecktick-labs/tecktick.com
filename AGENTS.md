# Tecktick Labs — Website

Next.js 16 (App Router) + React 19 + TypeScript ile yazılmış kurumsal site.
Bütün sayfalar derlemede statik HTML olarak basılır (`output: 'export'`,
`next.config.ts`). Paket yöneticisi **yarn 4** (corepack). Netlify üzerinde
yayınlanır: `out/` klasörü doğrudan yayın klasörüdür, Netlify'ın Next.js
eklentisi kapalıdır (`NETLIFY_NEXT_PLUGIN_SKIP`, `netlify.toml`).

```bash
corepack yarn dev        # geliştirme sunucusu (http://localhost:3000)
corepack yarn build      # next build + scripts/postbuild.mjs -> out/
corepack yarn typecheck  # tsc --noEmit
```

Sunucu bileşeni (varsayılan) ile istemci bileşeni (`'use client'`) ayrımı
hızın temelidir: metin, liste ve yapısal veri sunucuda üretilir, tarayıcıya
yalnızca etkileşim (menü, filtre, form, vitrin) için gereken kod ve metin gider.

## Mutlak kurallar

### 1. Metin yazmak yasak, çeviri anahtarı kullanılır
Arayüzde görünen **hiçbir metin** bileşenlerin veya veri dosyalarının içine
yazılmaz. Tek kaynak:

- `src/locales/tr.json` (varsayılan dil)
- `src/locales/en.json`

Bileşende kullanım:

```tsx
// Sunucu bileşeni (varsayılan)
const { t, lang } = getTranslation()          // src/i18n/server.tsx
<h2 className="multiline">{t('services.title')}</h2>

// İstemci bileşeni ('use client')
const { t, lang } = useTranslation()          // src/i18n/client.tsx
```

İstemci bileşenine çeviri dosyasının tamamı gitmez. Ya metinler sunucuda
hazırlanıp prop olarak verilir (örnek: `SiteHeader` → `Header`,
`TechShowcase` → `TechShowcaseView`) ya da bileşen gereken bölümlerle sarılır:
`<ClientMessages sections={['contact.form']}>`. Üst bar, dil ve çerez kartı
bölümleri her sayfada hazırdır (`RootDocument`). Çeviri dosyaları yalnızca
`src/i18n/messages.ts` içinde içe aktarılır; o dosya istemci bileşeninden
çağrılmaz, yoksa iki dil dosyası tarayıcı paketine girer.

Yeni metin eklerken **her iki dosyaya da** aynı anahtar eklenir. Anahtarlar
bölüm bazlı gruplanır (`hero.*`, `services.*`, `products.*`, `footer.*`).
Eksik anahtar sessizce anahtar adını basar, bu yüzden eşitlik kontrolü
önemlidir:

```bash
node -e "const tr=require('./src/locales/tr.json'),en=require('./src/locales/en.json');const k=(o,p='')=>Object.entries(o).flatMap(([a,v])=>typeof v==='object'&&v!==null?k(v,p+a+'.'):[p+a]);const A=k(tr),B=k(en);console.log('tr only:',A.filter(x=>!B.includes(x)),'en only:',B.filter(x=>!A.includes(x)))"
```

Çok satırlı başlıklar JSON içinde `\n` ile yazılır ve öğeye `multiline`
sınıfı verilir (`white-space: pre-line`). JSX içinde `<br />` kullanılmaz.

### 2. Logo üretilmez
Marka amblemi proje kökündeki **`logo.png`** dosyasıdır. Yeni SVG veya
yeniden çizilmiş logo **oluşturulmaz**. Kullanım:

```tsx
import { LogoMark, Wordmark } from './components/Logo'

<Wordmark />                  // amblem + "tecktick labs"
<LogoMark variant="light" />  // koyu zeminlerde beyaza döner
```

### 3. Yapısal veri ile metin ayrıdır
`src/data/site.ts` yalnızca teknik alanları tutar: id, i18n anahtarı, ikon
adı, bağlantı, durum, tema. Metin alanı eklenmez.

### 4. Yeni proje eklemek
Site bir **bilişim çözümleri** şirketini anlatır (Aralık 2026'dan beri).
Barbaros: Kızıl Sakal (BKS) önemli bir projemizdir (Hakan, 31 Ara 2026):
projelerde öne çıkar, menüde ve ana sayfada iki ürünün altındaki geniş
şeritte (`homeGame`, `.game-banner`) görünür. Logosu
"Turkuaz Dümen"dir: şeritte yazılı logo (`wordLogo`), küçük kutularda
yalnızca dümen (`icon`), arkasında kutu olmadan saydam (`iconTheme: 'clear'`);
eski logo kullanılmaz. Aralık 2026'da kaldırılan eski
oyun notlarının adresleri `netlify.toml` içinde 301 ile yönlenir.

Bütün işler (kendi ürünlerimiz, müşteri siteleri, otomasyonlar) tek bir
`products` dizisindedir (`src/data/site.ts`); ayrı "küçük işler" listesi
yoktur, her işin kendi sayfası vardır (`/products/<id>`). Her kayıt bir i18n
anahtarı (`products.items.<key>`: name, category, tagline, description),
durum (`live` / `soon`), tür (`kind`), **hizmetler** (`services`: işin ait
olduğu hizmet kimlikleri), ikon ve bağlantı listesi tutar. Bağlantılar
`{ kind: 'web' | 'appStore' | 'playStore', url }` biçimindedir.

**Her proje sorun, çözüm ve sonuçla anlatılır:** `detail.hasCase: true` ve
`productPages.items.<key>.case.{problem,solution,result}` (tek cümle, iki
dilde). Sonuç cümlesine doğrulanmamış rakam yazılmaz. Müşteri adı yalnızca
izin verilmişse yazılır: Trader Teck müşteri adıyla **anılmaz**, Girişim
Akademi anılabilir (Hakan, 12 Ara 2026).

Birden çok parçadan oluşan ürünler (web + panel + mobil gibi) **tek ürün
olarak** listelenir; parçalar ürün sayfasındaki "Neler geliştirdik"
bölümünde `detail.platforms` ile gösterilir. Ayrı ürün olması için kendi adı,
kendi kullanıcısı ve tek başına satılabilir olması gerekir.

Bağlantı türleri: `web`, `appStore`, `playStore`. Bir ürün hem iOS hem Android
mağazasında olabilir; etiketler `src/lib/labels.ts` içindeki eşlemeden gelir,
bileşen içinde tür kontrolü yazılmaz.

Ekran görüntüleri de aynı servisten gelir (`screenshotUrls`). Ürün kaydındaki
`screenshots` alanına yazıldığında ürün sayfasında galeri olarak çıkar; URL'de
`320x480bb.jpg` yerine `600x900bb.jpg` kullanılır.

App Store ikonunu ve künyesini tahmin etmek yerine resmi servisten alın:

```bash
curl -s "https://itunes.apple.com/lookup?id=<APP_ID>&country=tr" | python3 -m json.tool
```

`artworkUrl512` alanı ikon URL'si olarak kullanılır.

### 5. Sayfalar, rotalar ve navigasyon
Site Next.js App Router ile çalışır ve **rotaların tek kaynağı
`src/lib/routes.ts`** dosyasıdır. Menü, alt bilgi, kırıntı navigasyonu ve
sitemap bu tanımdan beslenir; bağlantı yazarken yol elle yazılmaz,
`<Link to={routePath('products')}>` veya `productPath(id)` kullanılır
(`src/components/Link.tsx`). `Link` İngilizce sayfalarda `/en` önekini ve
sondaki `/` işaretini kendisi ekler.

Sayfa gövdeleri `src/views/` altındadır; `src/app/` yalnızca iki dilin ince
sayfa dosyalarını tutar: `src/app/(tr)/(site)/...` Türkçe, `src/app/(en)/en/(site)/...`
İngilizce. Her dilin kendi kök yerleşimi vardır (`<html lang>`), ortak kısım
`RootDocument` ve `SiteShell` bileşenlerindedir. Panel (`/panel`) üst bar ve
alt bilgi olmadan `src/app/(tr)/panel` altındadır.

| Rota | Sayfa |
| --- | --- |
| `/` | Ana sayfa (`src/views/Home.tsx`) |
| `/products` | Tüm ürünler (`src/views/ProductsPage.tsx`) |
| `/products/:productId` | Ürün sayfası (`src/views/ProductPage.tsx`) |
| `/services` | Hizmetler (`src/views/ServicesPage.tsx`) |
| `/services/:slug` | Hizmet sayfası (`src/views/ServiceTopicPage.tsx`) |
| `/about` | Hakkımızda (`src/views/AboutPage.tsx`) |
| `/insights` | Çalışma notları (`src/views/InsightsPage.tsx`) |
| `/contact` | İletişim ve form (`src/views/ContactPage.tsx`) |
| `/quote` | Üç adımlı teklif formu (`src/views/QuotePage.tsx`) |
| `/card/:personId` | Dijital kartvizit (`src/views/CardPage.tsx`) |
| diğer | 404 sayfası (`src/views/NotFoundPage.tsx`) |

**Yeni sayfa eklerken sırayla:**

1. `src/lib/routes.ts` içine rota kaydını ekle (`inNav` / `inFooter` menüde
   görünürlüğü belirler).
2. `src/locales/*.json` içindeki `nav` altına etiketi ekle; anahtar adı rota
   anahtarıyla aynı olmalıdır.
3. Sayfayı `src/views/` altında oluştur: sayfa bileşeni (`lang` alır, ilk
   satırda `setRequestLang(lang)` çağırır) ve `xxxMetadata(lang)` fonksiyonu.
   `pageMetadata({ lang, path, title, description })` (`src/lib/seo.tsx`)
   başlığı, açıklamayı, paylaşım etiketlerini, canonical ve hreflang
   adreslerini kurar; sayfa içinde `document.title` yazılmaz.
4. `src/app/(tr)/(site)/<yol>/page.tsx` ve `src/app/(en)/en/(site)/<yol>/page.tsx`
   dosyalarını mevcut örneklerin aynısı olarak ekle. Parametreli sayfada
   `generateStaticParams` ve `dynamicParams = false` olur; listede olmayan
   adres 404 verir. Next.js her sayfayı zaten ayrı pakete böler.
5. Alt seviye bir sayfaysa `Breadcrumbs` ekle (`path` ile; BreadcrumbList
   yapısal verisi buradan yayınlanır). Sitemap'e girmesi gerekiyorsa
   `src/lib/sitemap.ts` içine ekle.

Bölüme kaydıran `#hash` bağlantıları **kullanılmaz**: ana sayfadayken bütün
hash sekmeleri aynı anda seçili görünüyordu ve gereksiz bir ara adımdı. Menüde
`NavLink` aktif sayfayı vurgular, Next.js her geçişte sayfayı başa alır.

Adres satırındaki seçimler (`?filter=`, `?service=`) ön renderda okunmaz:
sayfa varsayılan haliyle basılır, seçim tarayıcıda `useEffect` içinde
uygulanır ve `history.replaceState` ile yazılır.

### 6. Sayfa kalıbı ve ana sayfa ilişkisi
Ana sayfa bir **vitrindir**, alt sayfalar **derinliktir**. Ana sayfadaki bölüm
aynı içeriği baştan listelemez; kısa bir özet gösterir ve ilgili sayfaya
bağlanır (örnek: ana sayfada iki ürün, `/products` sayfasında tamamı).

**Ana sayfada yalnızca iki ürün** gösterilir: Anlık Eleman ve SigortaMobil,
bu sırayla (`HOME_PRODUCT_IDS`, `src/data/site.ts`). Altlarında
geniş şeritte BKS durur. Diğer işler yalnızca `/products` sayfasındadır; ana sayfaya eklenmez. Ürünler sayfasının üst vitrini (`featured`) bundan bağımsızdır.

**Ana sayfa bölüm başlıkları** tek satırdır (`.section-title`: kicker + `h2`);
başlığın yanına açıklama paragrafı veya bağlantı konmaz. Liste içeren her
bölümün (hizmetler, ürünler, atölye) altında ortalanmış tek bir "Tümünü gör"
butonu durur (`SectionMore`, `common.viewAll`).

**Menü:** Hizmetler ve Projeler öğelerinin üzerine gelince üst barın altında
tam genişlikte tek bir panel açılır (`.mega`, `Header.tsx`); aynı anda yalnız
bir panel açık kalır, sayfa değişince ve Esc ile kapanır. Hizmetler panelinde
beş hizmet sayfası, Projeler panelinde seçili işlerin kendi sayfaları durur
(`navProducts`, `src/data/site.ts`). Mobilde aynı bağlantılar girintili liste
olarak görünür (`.nav-sublist`).

**Teknik vitrin:** ana sayfada Hero'nun hemen altında `TechShowcase` durur.
Beş hizmet sekmesi, terminal görünümünde satır satır yazılan komut, üç adım ve
o hizmetteki gerçek projeler gösterir (`techShowcase.items.<id>`). Kendiliğinden
döner, üzerine gelince durur; hareket azaltma tercihinde dönmez.

**Çalışma akışı** üç adımdır: Analiz Et → Planla → İnşa Et (`approachSteps`,
metinler `approach.steps.<key>`). Ana sayfa, Hizmetler ve Hakkımızda aynı
listeden beslenir; "Anla / Kur / Geliştir / Büyüt" kullanılmaz.

Alt sayfalar ortak iskeleti kullanır, böylece yeni sayfa tasarlamak gerekmez:

```
.page            sayfa kabı (shell genişliği)
  Breadcrumbs    konum
  .page-head     kicker + h1 + .page-lead
  .page-section  her bölüm; başlığı .section-label
```

Tasarım dili ana sayfayla aynıdır: açık zemin, ince çizgiler, nane yeşili
vurgu, `--shell` genişliği ve mevcut token'lar. Yeni renk, gölge veya yazı
boyutu uydurulmaz.

**Uzun sayfalar tek bir düzeni tekrarlamaz.** Bölümler birbirinden farklı
kurulur ve aralarına nefes alanı konur. Hizmetler sayfası bu kalıbın örneğidir:

1. Numaralı geniş satırlar (`.service-index`) — 01–05, hizmet adı, tek
   cümle ve sağda kapsadığı işler etiket olarak (`services[].capabilityKeys`).
   Ana sayfadaki hizmet kartları ve koyu panel burada **tekrarlanmaz**; bir alt
   sayfa, ana sayfadan geldiği bölümün bileşenini yeniden kullanmaz.
   Satırlar açılır (`ServiceIndex`): açılan kısımda tek cümle, üç madde ve
   hizmetin kendi sayfasına bağlantı durur (`servicesPage.details.<id>.text`
   ve `.points.p1–p3`). Eski `/services?service=<id>` adresleri hâlâ o satırı
   açık getirir (`serviceFocusPath`).
2. Tam genişlikte **slogan bandı** (`.slogan-band`) — bölümleri ayırır
3. Yoğun iki sütunlu liste (`.capability-grid`) — ikon + başlık + tek cümle
4. Dar dikey akış (`.process-steps`) + yanında koyu söz bloğu (`.promise`)
5. Kapalı gelen, tıklanınca açılan koyu satır (`.tools-disclosure`) — teknik
   ayrıntı meraklısına sunulur, sayfayı meşgul etmez. Kapalıyken bile ne
   olduğu bellidir: kısa ipucu ve araç sayısı satırda görünür.
6. Kapanış çağrısı

### Dijital kartvizit
Basılı kartvizitlerdeki QR kodları `/card/<id>` adresine yönlenir
(`cardPath(id)`). Kişiler `src/data/site.ts` içindeki `businessCards`
dizisindedir: `{ id, key, name, phone?, email? }`. Ad özel isim olduğu için
veride, unvan `card.people.<key>.role` altında iki dil dosyasındadır. Yeni kişi
için bu iki kayıt yeterlidir. Sayfa önceden basılır ama `noindex`'tir ve
sitemap'e girmez. Görünüm kod editörü penceresidir (`.code-card`, `--font-mono`);
kod satırlarındaki anahtar adları da `card.code.*` altındadır. "Rehbere ekle"
butonu vCard (`.vcf`) indirir. QR'a basılan
adres değiştirilmez; kişi ayrılırsa kayıt silinmek yerine yönlendirilir.

### Yasal sayfalar
`/legal/:id` altında üç metin vardır: `privacy` (Gizlilik Politikası), `kvkk`
(KVKK Aydınlatma Metni), `cookies` (Çerez Politikası). Kayıtlar
`src/data/site.ts` içindeki `legalPages` dizisinde, metinler
`locales/legal.pages.<key>` altındadır ve **bölümler dizi olarak** tutulur:

```json
"sections": [{ "heading": "...", "body": ["..."], "items": ["..."] }]
```

Sayfa bu diziyi `t(..., { returnObjects: true })` ile okur, yani bölüm eklemek
için yalnızca çeviri dosyasına kayıt eklemek yeterlidir. `items` isteğe
bağlıdır. Her metnin `updated` tarihi veri dosyasındadır ve içerik
değiştiğinde güncellenmelidir.

Bağlantılar alt bilgideki ayrı satırda durur. Siteye kişisel veri toplayan
yeni bir alan eklenirse (form alanı, analiz aracı, çerez) bu metinler de
güncellenir.

**Analitik:** tek giriş noktası `src/lib/analytics` ve dışarıya yalnızca
`trackEvent(ad, parametreler)` açılır. Firebase'e, `gtag`'e veya
`firebase/*` paketlerine bileşenden doğrudan erişilmez. Olaylar
`src/lib/analytics/events.ts` kataloğunda tipli tanımlanır; yeni olay için
önce oraya kayıt eklenir, parametrelere kişisel veri yazılmaz. Sayfa
görüntüleme ve dış bağlantı tıklamaları Google Analytics tarafından otomatik
ölçülür. Analitik yalnızca üretim derlemesinde ve ayrı pakette yüklenir;
yüklenene kadar gelen olaylar kuyrukta bekler.

**Çerez onayı:** onay verilene kadar analitik çerezsiz çalışır. `CookieConsent`
köşedeki kartla seçim ister; seçim `src/lib/consent.ts` üzerinden
`localStorage` (`tecktick.consent`) içinde saklanır ve analitik değişikliği
kendisi dinler. Alt bilgideki "Çerez tercihleri" kartı yeniden açar. Reklam
izinleri her zaman kapalıdır.

### Haberler (çalışma notları)
`/insights` bir haber akışıdır; her notun kendi sayfası vardır
(`/insights/<id>`). Bölümün adı her yerde **Atölyeden**'dir (EN: From the
workshop); menü, sayfa başlığı ve ana sayfa bu adı kullanır.

**Yeni notlar Markdown ile yazılır** ve onaydan sonra doğrudan `main`e
gönderilir (PR veya otomasyon yok, Netlify yayınlar). Her not kendi
klasöründedir, `site.ts` veya çeviri dosyasına dokunulmaz:

```
src/content/insights/<id>/tr.md   ön bilgi: project, platform, date, featured?,
                                  tag, status, title, excerpt + Markdown gövde
src/content/insights/<id>/en.md   ön bilgi: tag, status, title, excerpt + gövde
```

`<id>` adreste görünen kısa addır (küçük harf, rakam, tire). İki dil
birlikte gerekir; eksik alan, geçersiz `project`/`platform` veya hatalı
tarih derlemeyi durdurur (`src/data/insightPosts.ts`). Gövdede başlık
(`##`), liste, alıntı, kod ve görsel kullanılabilir. Görseller
`public/blog/<id>/` altına konur ve `![açıklama](/blog/<id>/dosya.jpg)` ile
eklenir; `tr.md` ön bilgisine `image: /blog/<id>/dosya.jpg` yazılırsa
paylaşım görseli olarak da kullanılır. Yeni proje için `InsightProject`
tipine ve `insightPosts.ts` içindeki `PROJECTS` listesine kayıt girilir.

Aşağıdaki adımlar eski (JSON tabanlı) notlar içindir:

1. `src/data/insights.ts` içindeki `legacyInsights` dizisine kayıt ekle: `id` (adreste
   görünen kısa ad), `key` (çeviri anahtarı), `project`, `platform` ve ISO
   `date`. `platform` tür rozetidir (`web`, `mobile`, `panel`, `backend`,
   `game`, `studio`); ikonu `insightPlatformIcons`, etiketi
   `insightsPage.platforms` altındadır. Yeni tür eklenirse üçüne de kayıt
   girilir. `featured: true` olan not sayfanın başındaki tek koyu satırda
   çıkar, akışta tekrar edilmez ve yalnızca bir notta bulunur.
2. `src/locales/*.json` içindeki `insights.items.<key>` altına `tag`, `status`,
   `title`, `excerpt` ve `body.p1/p2/p3` ekle. Özet liste ve paylaşım
   açıklaması olarak kullanılır, gövde yalnızca not sayfasında görünür.
3. Ana sayfada son üç not görünür (`homeInsights`); seçim yalnızca tarihe
   göredir, en yeni üstte. Her not geniş bir kutuda tek satırdır
   (`.update-row`, köşe 12px): tarih, proje etiketi, başlık + iki satırda
   kesilen özet, "Devamını gör". Kart ızgarası kullanılmaz.

Tarihler elle yazılmaz: ISO değeri `formatDate` ile aktif dile göre
biçimlenir. Sayfada filtre veya sekme yoktur: notlar ay başlıkları altında,
yeniden eskiye bir zaman çizelgesinde akar (`insightsByDate`). İlk açılışta
5 not görünür, "Daha fazla göster" her tıklamada 5 not daha ekler
(`PAGE_SIZE`, `InsightsPage.tsx`).

**SEO ve GEO:** `pageMetadata` (`src/lib/seo.tsx`) her sayfada başlık,
açıklama, `og:`/twitter etiketleri, paylaşım görseli, canonical ve
tr/en/x-default hreflang adreslerini kurar. Canonical adresler `/` ile biter
(sayfalar `<yol>/index.html` olarak basılır). Başlık vermeyen tek sayfa ana
sayfadır ve sekmede `meta.homeTitle` görünür. Varsayılan paylaşım görseli
`public/og-cover.png` (1200x630, `logo.png` ile üretildi).

Yapısal veri (JSON-LD) `<JsonLd data={...} />` ile sayfanın içine yazılır:
- Her sayfada sayfanın dilinde kuruluş + kurucu + web sitesi (`siteSchema`,
  `src/lib/schema.ts`; hizmet kataloğu `services` dizisinden gelir)
- Kırıntı navigasyonu olan her sayfada `BreadcrumbList`
- Hizmet sayfasında `Service` + `FAQPage`, ürün sayfasında `CreativeWork`
  (sorun/çözüm/sonuç özeti), not sayfasında `BlogPosting`

Netlify'da genel `/* -> /index.html` yönlendirmesi **yoktur**: olmayan
adresler `404.html` (İngilizce adreslerde `en/404.html`) ile gerçek 404 döner.
Bu iki dosya `not-found-page` sayfasından `scripts/postbuild.mjs` ile üretilir.

`/sitemap.xml` (`src/app/sitemap.ts`), `/llms.txt` ve `/llms-full.txt`
(`src/lib/llms.ts`) elle yazılmaz; derlemede veriden ve Türkçe çeviriden
üretilir. `llms-full.txt` yapay zekâ aramalarının alıntı yapabilmesi için
hizmetlerin (SSS dahil), projelerin ve notların tam metnini içerir.
`public/robots.txt` elle yazılır.

**Sayılar uydurulmaz.** Ana sayfadaki şerit `src/data/site.ts` içindeki
`siteStats` alanından beslenir (sayılar yalnızca ana sayfada görünür); bu alan
ürün ve iş listelerinden hesaplanır (yayına alınan iş, App Store uygulaması,
web projesi, geliştirilen ürün). Yeni bir kayıt eklendiğinde rakamlar
kendiliğinden güncellenir. Çeviri dosyasında yalnızca etiketler durur, değerler
değil.

**Marka mottosu:** "Build. Iterate. Evolve." iki dilde de aynı kalır; çeviri
dosyasında değil `src/data/site.ts` içindeki `motto` alanındadır. Ana sayfanın
istatistik şeridi bu alandan beslenir.

### Hakkımızda sayfası
Yalnızca "biz kimiz" anlatılır; ürün listesi, çalışma akışı, sayılar ve motto
burada **tekrarlanmaz** (hepsi başka sayfalarda var). İletişim çağrısı alt
bilgide olduğu için sayfa içinde ayrıca kapanış çağrısı yoktur. Sıra:

1. Hikâye — büyük başlık + metin, altında "Arkamızda" listesi
   (`experienceKeys`, metin `aboutPage.experience.<key>`)
2. Bakış açısı — nane çizgili büyük alıntı (`.about-quote`)
3. Değerler — kartsız, numaralı üç sütun (`.about-values`)
4. Referanslar — logo duvarı (`.reference-wall`)

**Referans eklemek:** `src/data/site.ts` içindeki `references` dizisine
`{ id, name, logo, url? }` eklenir. `name` marka adıdır, çeviri dosyasına
girmez. Logo `src/assets/references/` altına konup import edilir (şimdilik
referansın kendi sitesinden alınır; ileride veritabanından gelecek). Logo yoksa
(`null`) ya da yüklenemezse `ReferenceLogo` adın baş harflerini gösterir.

**Metin tonu:** Tecktick Labs 2026'da kurulmuş yeni bir şirkettir. Uzun bir
geçmiş ima eden, doğrulanamayan ya da iddialı cümleler yazılmaz; çalışılmamış
sektör veya müşteri adı eklenmez.

**Marka yazımı:** her yerde **Tecktick** (ilk harf büyük). Küçük harfli
`tecktick` yazımı kullanılmaz; `labs` küçük kalır. Teknik yığını anlatan
açılır satır **Multi Teck** alt markasını taşır; ad olduğu için çeviri
dosyasında değil `src/data/site.ts` içindeki `stackBrand` alanında durur ve
"Teck" kısmı nane yeşiliyle vurgulanır.

Metin ölçüsü: her başlık kendini anlatır, altına tanıtım paragrafı yazılmaz.
Açıklamalar tek cümledir. Teknik terim yerine işin ne yaptığı anlatılır
(örnek: "backend" değil, "arka plan sistemleri: hesaplar, yetkiler ve iş
kuralları"). Marka ve teknoloji adları çeviri dosyasına girmez, veri olarak
`src/data/site.ts` içinde durur.

### 7. Ürünler sayfası: vitrin ve filtreler
`featured: true` işaretli işler sayfanın en üstünde **sabit** bir şeritte
durur ve filtre değişse de yerinde kalır. `FeaturedRail` bileşeni sayıya göre
davranır:

| Öne çıkan sayısı | Görünüm |
| --- | --- |
| 1 | Tek geniş vitrin |
| 2 | Yan yana iki eşit kart |
| 3 ve üzeri | İki kart görünür; oklarla veya sürükleyerek sonsuz döngü |

Döngü, listeyi üç kez basıp orta kopyadan başlatarak kurulur. Konum
düzeltmesi kaydırma **bittikten sonra** yapılır; kaydırma sırasında yapılınca
tarayıcının snap davranışıyla çakışıp konumu sıfırlıyordu.

Filtreler hizmetlere göredir (Web ve panel, Mobil, Otomasyon, Yapay zekâ,
Oyunlar) ve işin `services` alanına bakar; bir iş birden çok filtrede
çıkabilir. Filtreler `productFilters` dizisinden gelir ve seçim **adres satırında** tutulur
(`/products?filter=game`), böylece filtrelenmiş görünüm paylaşılabilir.
Yeni bir filtre eklemek için diziye bir kayıt ve `productsPage.filters`
altına etiket eklemek yeterlidir.

Metin konusunda ölçü: sayfa başlığı kendi kendini anlatır. Başlığın üstüne
bölüm etiketi, altına uzun tanıtım paragrafı yazılmaz. Menüde bu sayfanın
adı **Projeler**'dir (EN: Work); adres `/products` olarak kalır.

### Hizmet sayfaları
Beş hizmet vardır ve her birinin kendi sayfası bulunur (`/services/<slug>`,
`services` dizisi, `src/data/site.ts`): Kurumsal web ve paneller, Mobil
uygulama, Otomasyon ve entegrasyon, Yapay zekâ asistanları, SEO/GEO ve
performans. Metinler `serviceTopicsPage.items.<id>` altındadır: `title`,
`description`, `lead`, `parts.problem/approach/delivery`, `scope.i1–i4`
(neler dahil olabilir), `price.i1–i4` (fiyatı ne belirler, rakam yazılmaz),
`questions.q1–q4`.
Sayfa; bu hizmette yapılan işleri (`services` alanı o hizmeti içeren ürünler),
SSS'yi ve diğer hizmetleri gösterir; `Service` ve `FAQPage` yapısal verisi
yayınlar (`JsonLd`). Ana sayfadaki hizmet kartları doğrudan bu
sayfalara gider. Yeni hizmet için diziye kayıt ve dört çeviri grubu
(`services.items`, `servicesPage.details`, `serviceTopicsPage.items`) yeterlidir;
rota ön render listesine kendiliğinden girer.

### 8. İkon stili (değiştirilmez)
Tüm ikonlar `src/components/Icons.tsx` içindeki `paths` sözlüğünde, tek bir
çizim diliyle tanımlanır:

- `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`
- `strokeWidth="1.8"`, `strokeLinecap="round"`, `strokeLinejoin="round"`
- Sade çizgi çizim; dolgu, gölge, çok renk ve gradyan yok

Yeni ikon gerektiğinde bu sözlüğe aynı kurallarla bir kayıt eklenir.
**İkon kütüphanesi kurulmaz** (lucide, heroicons vb.), emoji veya hazır görsel
ikon kullanılmaz. Ürün logoları bunun dışındadır; onlar `src/assets/` altında
durur.

### 9. İletişim ve teklif formları
İki form vardır: `contact` (İletişim) ve `quote` (Teklif al, üç adım: ihtiyaç,
zaman ve ayrıntı, iletişim). Teklif seçenekleri `src/data/site.ts` içindeki
`quoteNeeds`, `quoteTimelines` dizilerinde, etiketleri `quote.*` altındadır.

İkisi de **AS Kadro mesaj paneline** gider (Hakan, 12 Ara 2026): `sendInquiry`
(`src/lib/inquiry.ts`) JSON'u `inquiryEndpoint` adresine (askadro-api,
`POST /website/inquiries`, `mode: "tecktick"`) yollar. Panelde "Tecktick Labs"
sekmesinde, yalnızca rolünde `inquiries.tecktick` yazılı kişilere görünür.
Teklif formunda ilk iki adım tek seçimlidir ve seçim yapılınca sıradaki adıma
geçer (buton yok); not alanı son adımdadır. Adım tarayıcı geçmişinde
(`location.state.quoteStep`) tutulur, tarayıcının geri tuşu bir önceki adıma
döner. İhtiyaç ve zaman seçimleri mesaj metnine yazılır. Sunucu
yalnızca `WEBSITE_ORIGINS` içindeki sitelerden kabul eder; yerel önizlemeden
gönderim reddedilir ve kullanıcıya hata gösterilir. Netlify Forms kullanılmaz.
Bal küpü alanının adı `website`'tır.

Alanlar (Hakan, 12 Ara 2026): `name` (zorunlu), `phone` (zorunlu,
`type="tel"`), `message` (zorunlu). E-posta, şirket ve konu sorulmaz. Form
kod editörü penceresi görünümündedir (`.dev-window`, `.dev-form`,
`.dev-line`) ve sayfanın ortasında durur; altında WhatsApp, arama, e-posta ve
teklif kısayolları (`.contact-quick`) vardır. Teklif formu aynı pencereyi
kullanır. Sağ altta sabit WhatsApp butonu durur (`WhatsAppButton`, numara
`contactWhatsApp`, adres `whatsAppUrl()`, `src/data/site.ts`). Toplanan alanlar değişirse
Gizlilik Politikası ve KVKK metnindeki veri listesi ile `updated` tarihi de
güncellenir. Form alanları `--line-strong` çerçeveli ve dolguludur; beyaz
kart üzerinde net görünmesi için soluk gri tonlara geri dönülmez.

Yeni bir alan eklemek API'de de değişiklik ister: kurallar
`askadrovip.com/functions/src/inquiry-rules.ts` içindeki `tecktick` türündedir.

İletişim bilgileri (`contactEmail`, `contactPhone`) `src/data/site.ts`
içindedir, metin değil veri oldukları için çeviri dosyalarında tutulmaz.

Ürün sayfasının içeriği `productPages.items.<key>` altındadır.
`overview.p1` ve `overview.p2` her ürün için zorunludur. Ek bölümler
(sayılar, öne çıkanlar, yolculuk, perde arkası, durum) yalnızca üründeki
`detail` alanında anahtarları verildiğinde görünür; örnek için Anlık Eleman
kaydına bakın. Böylece her ürün sayfası açılır, içerik derinliği ürüne göre
değişir.

### 10. Eksik görseller kırık göstermez
Ürün ikonu `ProductIcon` bileşeninden geçer: kayıtta ikon yoksa **veya**
dosya yüklenemezse otomatik olarak yer tutucuya düşer. Bu yüzden henüz
yüklenmemiş bir görselin yolu veriye yazılabilir.

Proje görselleri `src/assets/` altında durur ve veri dosyasına `import`
edilir (örnek: `src/assets/references/kurufasulyem.webp`). Böylece
Next.js dosyayı işler ve eksik dosya derlemede hata verir. İçe aktarılan
görsel bir nesnedir; adres için `.src` kullanılır (`logo: kurufasulyemLogo.src`). Görseller eklenmeden
önce küçültülür (en fazla ~480px, webp); yüzlerce KB'lık PNG eklenmez.

### 11. Görsel yer tutucuları
Gerçek görseller henüz yok. Görsel alanları `mock-image` sınıfıyla CSS
yer tutucusuna düşer (`mock-office`, `mock-globe`, `mock-gradient`,
`mock-thumb`). Gerçek görsel geldiğinde bu `div` bir `img` ile değiştirilir;
ürün ikonları için `src/data/site.ts` içindeki `icon` alanı doldurulur.

**Hero gerçek ürün ekranları gösterir** (`heroShots`, `src/data/site.ts`):
tarayıcı çerçevesinde yayındaki bir site, önünde iki uygulama ekranı. Uçuşan
parçacık veya büyük logo animasyonu eklenmez. Başlık ne yaptığımızı söyler,
"Teck tick atın" slogan olarak butonların altındadır (`hero.slogan`).

**Site ekran görüntüleri** `src/assets/shots/<id>.webp` (1200x750) altındadır
ve ürün kaydındaki `webShot` alanına yazılınca proje sayfasının başında
tarayıcı çerçevesinde görünür. Görüntü yayındaki siteden alınır, çerez kartı
ve sohbet butonu görüntüye girmez. Ana sayfa kartlarındaki telefon ekranları
`phoneShots` alanındadır (480px geniş webp).

## Dizin düzeni

```
next.config.ts        statik çıktı (output: 'export'), trailingSlash
logo.png              tek marka varlığı
scripts/postbuild.mjs 404.html ve en/404.html
src/
  app/(tr)/...        Türkçe sayfa dosyaları ve kök yerleşim
  app/(en)/en/...     İngilizce sayfa dosyaları ve kök yerleşim
  app/sitemap.ts      sitemap.xml
  app/llms*.txt/      llms.txt ve llms-full.txt
  views/              sayfa gövdeleri ve metadata fonksiyonları
  lib/routes.ts       rotaların tek kaynağı
  lib/seo.tsx         pageMetadata, JsonLd
  lib/schema.ts       kuruluş ve kırıntı yapısal verisi
  i18n/               core (t fonksiyonu), server, client, messages
  locales/tr.json     çeviriler (varsayılan)
  locales/en.json     çeviriler
  data/site.ts        yapısal içerik, metin içermez
  data/insights.ts    notların tam listesi (yalnızca sunucuda)
  components/         Header, Hero, Services, Products, Approach, Insights,
                      Footer, Logo, Icons, ProductIcon, Breadcrumbs, Link,
                      LanguageSwitcher, RootDocument, SiteShell
  assets/             logo-512.webp (logo.png'nin küçük kopyası), proje logoları
  styles.css          tasarım token'ları ve tüm stiller
```

## Hız

- Sayfalar derlemede HTML olarak basılır ve tarayıcıda devralınır (baştan
  çizilmez). Bu yüzden ön render ile istemcinin ilk çizimi aynı olmalıdır:
  `localStorage`, `window` gibi yalnızca tarayıcıda olan değerler `useEffect`
  içinde okunur (örnek: `CookieConsent`, `ProductsBrowser`).
- İstemci bileşenine ürün kaydının tamamı gibi büyük nesneler verilmez;
  gereken alanlar seçilir (örnek: `ProductIcon` → `FallbackImage` yalnızca
  adres alır). Her prop HTML'e gömülü sayfa verisine yazılır.
- Analitik `ClientBoot` içinde, sayfa açıldıktan sonra ayrı pakette yüklenir.
- Inter yazı tipi `public/fonts/` altından gelir (değişken, latin +
  latin-ext); Google Fonts'a bağlantı yoktur.
- Logo bileşeni `src/assets/logo-512.webp` kullanır; kaynak yine `logo.png`.

## Tasarım sistemi

Kompakt, açık zeminli, nane yeşili vurgulu. Token'lar `src/styles.css`
içindeki `:root` bloğundadır: `--ink`, `--muted`, `--mint`, `--surface`,
`--radius-*`, `--shell` (içerik genişliği). Yeni renk veya ölçü doğrudan
yazılmaz, token üzerinden kullanılır.

Kırılım noktaları: 1080px, 900px, 720px. Değişiklikten sonra 390px
genişlikte yatay taşma olmadığı kontrol edilir.

## Dil davranışı

Varsayılan dil **Türkçe**; İngilizce sayfalar `/en/...` altındadır. İlk
açılışta sıra: `?lng=en` sorgu parametresi → `localStorage` (`tecktick.lang`)
→ adresin dili. Bu seçim sayfa çizilmeden önce `RootDocument` içindeki küçük
betikle yapılır. Tarayıcı dili bilerek kullanılmaz, çünkü ziyaretçinin
dili ne olursa olsun site Türkçe açılır. Üst bardaki TR/EN değiştirici seçimi
`localStorage` içinde saklar.
