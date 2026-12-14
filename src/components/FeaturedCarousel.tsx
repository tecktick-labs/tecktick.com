'use client'

import { Fragment, useCallback, useEffect, useRef, type ReactNode } from 'react'
import { Icon } from './Icons'

/**
 * 3 ve daha fazla öne çıkan işte: aynı boyutta iki kart görünür, sürükleyerek
 * veya oklarla sonsuz döngü halinde kayar.
 */
type Props = {
  /** Sunucuda hazırlanmış kartlar */
  cards: ReactNode[]
  prevLabel: string
  nextLabel: string
}

export function FeaturedCarousel({ cards, prevLabel, nextLabel }: Props) {
  const trackRef = useRef<HTMLDivElement>(null)
  const settleTimer = useRef<number>(0)
  // Sonsuz his için liste üç kez basılır, orta kopyadan başlanır.
  const loop = [...cards, ...cards, ...cards]

  /**
   * Kaydırma durduğunda orta kopyaya geri alınır. Kaydırma sırasında
   * değil bittikten sonra yapılır; aksi halde snap ile çakışıp
   * konumu sıfıra düşürüyor.
   */
  const normalize = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const section = track.scrollWidth / 3
    if (section === 0) return
    if (track.scrollLeft < section * 0.5) {
      track.scrollLeft += section
    } else if (track.scrollLeft > section * 1.5) {
      track.scrollLeft -= section
    }
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    track.scrollLeft = track.scrollWidth / 3
    return () => window.clearTimeout(settleTimer.current)
  }, [cards.length])

  const scheduleNormalize = useCallback(
    (delay: number) => {
      window.clearTimeout(settleTimer.current)
      settleTimer.current = window.setTimeout(normalize, delay)
    },
    [normalize],
  )

  const handleScroll = () => scheduleNormalize(140)

  const step = (direction: 1 | -1) => {
    const track = trackRef.current
    if (!track) return
    // Kaydırmadan önce ortala; kenardayken de tam bir adım atılabilsin.
    normalize()
    const slide = track.firstElementChild as HTMLElement | null
    const amount = slide ? slide.offsetWidth + 16 : track.clientWidth / 2
    track.scrollBy({ left: amount * direction, behavior: 'smooth' })
    scheduleNormalize(500)
  }

  // Fare ile sürükleme; dokunmatik tarayıcının kendi kaydırmasını kullanır.
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false })

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    const track = trackRef.current
    if (!track) return
    drag.current = {
      active: true,
      startX: event.clientX,
      startScroll: track.scrollLeft,
      moved: false,
    }
    track.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current
    if (!track || !drag.current.active) return
    const delta = event.clientX - drag.current.startX
    if (Math.abs(delta) > 4) drag.current.moved = true
    track.scrollLeft = drag.current.startScroll - delta
  }

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current
    if (!track || !drag.current.active) return
    drag.current.active = false
    if (track.hasPointerCapture(event.pointerId)) {
      track.releasePointerCapture(event.pointerId)
    }
    scheduleNormalize(60)
  }

  // Sürükleme sonrası kartın bağlantısı tetiklenmesin
  const onClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (drag.current.moved) {
      event.preventDefault()
      event.stopPropagation()
      drag.current.moved = false
    }
  }

  return (
    <section className="featured-rail">
      <div
        className="featured-track"
        ref={trackRef}
        onScroll={handleScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
      >
        {loop.map((card, index) => (
          <Fragment key={index}>{card}</Fragment>
        ))}
      </div>

      <div className="rail-controls">
        <button
          type="button"
          className="rail-button"
          aria-label={prevLabel}
          onClick={() => step(-1)}
        >
          <Icon name="arrowLeft" />
        </button>
        <button
          type="button"
          className="rail-button"
          aria-label={nextLabel}
          onClick={() => step(1)}
        >
          <Icon name="arrow" />
        </button>
      </div>
    </section>
  )
}

