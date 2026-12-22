import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  src: string
  poster?: string
  className?: string
  autoPlayOnHover?: boolean
}

export function HoverVideo({ src, poster, className, autoPlayOnHover = true }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const [ready, setReady] = useState(false)
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!armed) return
    el.src = src
    el.load()
  }, [src, armed])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setArmed(true)
          io.disconnect()
        }
      },
      { rootMargin: '200px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const play = async () => {
    const el = ref.current
    if (!el) return
    if (!armed) setArmed(true)
    if (!autoPlayOnHover) return
    try {
      await el.play()
      setReady(true)
    } catch {
      // ignore autoplay restrictions
    }
  }

  const pause = () => {
    const el = ref.current
    if (!el) return
    el.pause()
    el.currentTime = 0
  }

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      poster={poster}
      onMouseEnter={() => void play()}
      onFocus={() => void play()}
      onMouseLeave={pause}
      onBlur={pause}
      onLoadedData={() => setReady(true)}
      className={cn('h-full w-full object-cover', !ready && 'bg-[#0f0f11]', className)}
    />
  )
}
