'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Yüklenemeyen görsel kırık görünmez, yer tutucuya düşer.
 * Görsel sayfa tarayıcıda devralınmadan önce hata vermiş olabilir; bu yüzden
 * ilk çizimde de kontrol edilir. Tarayıcıya yalnızca adres ve sınıf gider.
 */
export function FallbackImage({ src, className, fallbackClassName }: { src: string; className: string; fallbackClassName: string }) {
  const [failed, setFailed] = useState(false)
  const ref = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const image = ref.current
    if (image?.complete && image.naturalWidth === 0) setFailed(true)
  }, [src])

  if (failed) return <span className={fallbackClassName} />
  return <img ref={ref} className={className} src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
}
