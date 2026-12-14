import { Hero } from '../components/Hero'
import { Services } from '../components/Services'
import { TechShowcase } from '../components/TechShowcase'
import { Products } from '../components/Products'
import { Approach } from '../components/Approach'
import { Insights } from '../components/Insights'
import type { Language } from '../i18n/core'
import { setRequestLang } from '../i18n/server'
import { pageMetadata } from '../lib/seo'

/** Başlık vermeyen tek sayfa ana sayfadır; sekmede meta.homeTitle görünür */
export const homeMetadata = (lang: Language) => pageMetadata({ lang, path: '/' })

export function Home({ lang }: { lang: Language }) {
  setRequestLang(lang)

  return (
    <>
      <Hero />
      <TechShowcase />
      <Services />
      <Products />
      <Approach />
      <Insights />
    </>
  )
}
