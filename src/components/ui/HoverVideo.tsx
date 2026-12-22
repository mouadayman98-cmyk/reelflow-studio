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
      { rootMargin: '300px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // auto-play once armed (muted loops are allowed) so cards are never static
  useEffect(() => {
    const el = ref.current
    if (!el || !armed) return
    const tryPlay = async () => {
      try { await el.play(); setReady(true) } catch { /* hover will retry */ }
    }
    // small delay to let src load
    const t = window.setTimeout(() => { void tryPlay() }, 150)
    return () => window.clearTimeout(t)
  }, [armed, src])

  const play = async () => {
    const el = ref.current
    if (!el) return
    if (!armed) setArmed(true)
    try {
      await el.play()
      setReady(true)
    } catch {
      // ignore
    }
  }

  const pause = () => {
    if (!autoPlayOnHover) return
    // keep playing for "alive" feel; only pause if explicitly desired
    // (no-op to avoid dead cards)
  }

  return (
    <div className={cn('relative h-full w-full overflow-hidden bg-[#0a0a12]', className)}>
      {/* animated fallback so it's never a dead black box */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_30%,rgba(139,92,246,0.35),transparent_55%),radial-gradient(ellipse_at_70%70%,rgba(34,211,238,0.18),transparent_55%),linear-gradient(135deg,#0a0a12,#17132a)]" />
      <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(139,92,246,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.12)_1px,transparent_1px)] [background-size:28px_28px]" />
      <div className="absolute -left-10 -top-10 h-32 w-32 rounded-full bg-violet-500/20 blur-2xl animate-pulse" />
      <div className="absolute -bottom-8 -right-8 h-28 w-28 rounded-full bg-cyan-400/15 blur-2xl animate-pulse" />
      <video
        ref={ref}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        poster={poster}
        onMouseEnter={() => void play()}
        onFocus={() => void play()}
        onMouseLeave={pause}
        onBlur={pause}
        onLoadedData={() => { setReady(true); void ref.current?.play().catch(() => {}) }}
        className={cn('absolute inset-0 h-full w-full object-cover transition-opacity duration-500', ready ? 'opacity-100' : 'opacity-0')}
      />
    </div>
  )
}
