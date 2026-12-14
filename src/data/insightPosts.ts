import fs from 'node:fs'
import path from 'node:path'
import type { Insight, InsightPlatform, InsightProject } from './site'

/**
 * Markdown ile yazılan çalışma notları.
 *
 * Her not kendi klasöründedir: src/content/insights/<id>/tr.md ve en.md.
 * Yapısal alanlar (project, platform, date, featured) tr.md'nin ön
 * bilgisindedir; metin alanları (tag, status, title, excerpt) her iki
 * dosyada da bulunur, gövde ön bilginin altındaki Markdown'dır.
 * Eksik alan veya dil derlemeyi durdurur.
 */
export type InsightLanguage = 'tr' | 'en'

export type InsightText = {
  tag: string
  status: string
  title: string
  excerpt: string
  /** Markdown gövde */
  body: string
}

const PLATFORMS: InsightPlatform[] = ['web', 'mobile', 'panel', 'backend', 'game', 'studio', 'ai']
const PROJECTS: InsightProject[] = ['anlikEleman', 'studio', 'aiPlatform', 'askadro']
const TEXT_FIELDS = ['tag', 'status', 'title', 'excerpt'] as const

/** src/content/insights/<id>/<dil>.md dosyaları; derlemede okunur */
function readFiles(): Record<string, string> {
  const root = path.join(process.cwd(), 'src', 'content', 'insights')
  const files: Record<string, string> = {}
  for (const id of fs.readdirSync(root)) {
    const dir = path.join(root, id)
    if (!fs.statSync(dir).isDirectory()) continue
    for (const name of fs.readdirSync(dir)) {
      if (name.endsWith('.md')) files[`insights/${id}/${name}`] = fs.readFileSync(path.join(dir, name), 'utf-8')
    }
  }
  return files
}

const files = readFiles()

function parse(file: string, raw: string) {
  const match = raw.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!match) throw new Error(`${file}: ön bilgi (---) bulunamadı`)
  const meta: Record<string, string> = {}
  for (const line of match[1].split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue
    const at = line.indexOf(':')
    if (at < 1) throw new Error(`${file}: okunamayan satır "${line}"`)
    const value = line.slice(at + 1).trim()
    meta[line.slice(0, at).trim()] = value.replace(/^(["'])([\s\S]*)\1$/, '$2')
  }
  return { meta, body: match[2].trim() }
}

function text(file: string, meta: Record<string, string>, body: string): InsightText {
  for (const field of TEXT_FIELDS) {
    if (!meta[field]) throw new Error(`${file}: "${field}" alanı eksik`)
  }
  if (!body) throw new Error(`${file}: gövde boş`)
  return { tag: meta.tag, status: meta.status, title: meta.title, excerpt: meta.excerpt, body }
}

const byId = new Map<string, Partial<Record<InsightLanguage, { file: string; raw: string }>>>()
for (const [file, raw] of Object.entries(files)) {
  const [, id, lang] = file.match(/insights\/([^/]+)\/([^/]+)\.md$/) ?? []
  if (lang !== 'tr' && lang !== 'en') throw new Error(`${file}: dosya adı tr.md veya en.md olmalı`)
  byId.set(id, { ...byId.get(id), [lang]: { file, raw } })
}

export const markdownInsights: Insight[] = [...byId].map(([id, sources]) => {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`${id}: klasör adı küçük harf, rakam ve tire olmalı`)
  if (!sources.tr || !sources.en) throw new Error(`${id}: tr.md ve en.md birlikte gerekli`)
  const tr = parse(sources.tr.file, sources.tr.raw)
  const en = parse(sources.en.file, sources.en.raw)
  const { project, platform, date, featured, image } = tr.meta
  if (image && !/^\/blog\/[a-z0-9-]+\/[\w.-]+\.(jpe?g|png|webp)$/.test(image)) {
    throw new Error(`${id}: image /blog/<id>/dosya.jpg biçiminde olmalı`)
  }
  if (!PROJECTS.includes(project as InsightProject)) {
    throw new Error(`${id}: project şunlardan biri olmalı: ${PROJECTS.join(', ')}`)
  }
  if (!PLATFORMS.includes(platform as InsightPlatform)) {
    throw new Error(`${id}: platform şunlardan biri olmalı: ${PLATFORMS.join(', ')}`)
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) throw new Error(`${id}: date YYYY-AA-GG olmalı`)
  return {
    id,
    key: id,
    project: project as InsightProject,
    platform: platform as InsightPlatform,
    date,
    featured: featured === 'true' || undefined,
    image: image || undefined,
    text: {
      tr: text(sources.tr.file, tr.meta, tr.body),
      en: text(sources.en.file, en.meta, en.body),
    },
  }
})
