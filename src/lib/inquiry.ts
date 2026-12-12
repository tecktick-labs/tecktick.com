import { inquiryEndpoint } from '../data/site'

/** Sunucunun döndürdüğü alan hataları: required, phone, tooShort, tooLong */
export type InquiryFieldErrors = Partial<Record<'name' | 'phone' | 'message', string>>

export type InquiryResult =
  | { ok: true }
  | { ok: false; fields?: InquiryFieldErrors }

type Inquiry = {
  /** Aynı gönderimin tekrarı (çift tıklama, yeniden deneme) tek kayıt olur */
  submissionId: string
  name: string
  phone: string
  message: string
  /** Gizli bal küpü alanı; botlar doldurur, sunucu kaydetmez */
  website: string
  language: 'tr' | 'en'
  /** Formun bulunduğu sayfa: /contact, /quote */
  page: string
}

/**
 * Form mesajını mesaj paneline gönderir (askadro-api, tür "tecktick").
 * Panelde yalnızca Tecktick mesajlarını görme yetkisi olan kişiler görür.
 */
export async function sendInquiry(inquiry: Inquiry): Promise<InquiryResult> {
  const response = await fetch(inquiryEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      submissionId: inquiry.submissionId,
      mode: 'tecktick',
      locale: inquiry.language,
      // Sunucu sayfayı dil önekiyle bekler: /tr/contact, /en/contact
      page: `/${inquiry.language}${inquiry.page}`,
      consent: true,
      website: inquiry.website,
      name: inquiry.name.trim(),
      phone: inquiry.phone.trim(),
      message: inquiry.message.trim(),
    }),
  })
  const body = (await response.json().catch(() => ({}))) as {
    ok?: boolean
    fields?: InquiryFieldErrors
  }
  if (response.ok && body.ok) return { ok: true }
  return { ok: false, fields: body.fields }
}

/** Her gönderim için yeni kimlik (UUID v4) */
export const newSubmissionId = () => crypto.randomUUID()
