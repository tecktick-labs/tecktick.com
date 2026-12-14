import type { ReactNode } from 'react'
import { ClientBoot } from './ClientBoot'
import { MessagesProvider } from '../i18n/client'
import { LANGUAGE_STORAGE_KEY, type Language } from '../i18n/core'
import { pickMessages } from '../i18n/messages'
import { getTranslation, setRequestLang } from '../i18n/server'
import { siteSchema } from '../lib/schema'
import { JsonLd } from '../lib/seo'
import '../styles.css'

/** Her sayfada istemciye giden çeviri bölümleri (üst bar, dil, çerez kartı) */
const SHELL_SECTIONS = ['nav', 'navMenu', 'common', 'language', 'consent'] as const

/**
 * İlk açılışta dil sırası: ?lng=en → localStorage (tecktick.lang) → adresin dili.
 * Sayfa çizilmeden önce çalışır; seçilen dil adresle uyuşmuyorsa yönlendirir.
 * Tarayıcı dili bilerek kullanılmaz: site ziyaretçinin dili ne olursa olsun Türkçe açılır.
 */
const languageScript = `(function(){try{var u=new URL(location.href),p=u.pathname;if(p.indexOf('/panel')===0)return;
var q=u.searchParams.get('lng'),s=localStorage.getItem('${LANGUAGE_STORAGE_KEY}'),en=/^\\/en(\\/|$)/.test(p);
var d=q==='en'||q==='tr'?q:(s==='en'||s==='tr'?s:(en?'en':'tr'));
if(q===d)localStorage.setItem('${LANGUAGE_STORAGE_KEY}',d);
if((d==='en')!==en||q){u.searchParams.delete('lng');var b=en?(p.slice(3)||'/'):p;var t=d==='en'?'/en'+b:b;location.replace(t+u.search+u.hash);return}
localStorage.setItem('${LANGUAGE_STORAGE_KEY}',en?'en':'tr')}catch(e){}})()`

/** İki dilin kök yerleşimi (<html lang>) bu bileşeni kullanır. */
export function RootDocument({ lang, children }: { lang: Language; children: ReactNode }) {
  setRequestLang(lang)
  const { t } = getTranslation()

  return (
    <html lang={lang}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: languageScript }} />
        {/* Inter sitenin kendi sunucusundan gelir (public/fonts, OFL); dış bağlantı yoktur */}
        <link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/inter-latin-ext.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM Context" />
        <JsonLd data={siteSchema(t, lang)} />
      </head>
      <body>
        <MessagesProvider lang={lang} messages={pickMessages(lang, SHELL_SECTIONS)}>
          {children}
        </MessagesProvider>
        <ClientBoot />
      </body>
    </html>
  )
}
