import { useEffect, useRef } from 'react'
import { HoverVideo } from './HoverVideo'
import { pickVideo } from '@/lib/mediaAssets'

type Props = {
  name: string
  title: string
  tags?: string[]
  index: number
  className?: string
  videoSrc?: string
}

type Mode = 'cursor' | 'money' | 'bars' | 'chat' | 'ascii' | 'arc' | 'waveform' | 'leaderboard' | 'showcase' | 'kinetic' | 'globe' | 'generic'

function pickMode(name: string, tags: string[] = []): Mode {
  const n = (name + ' ' + tags.join(' ')).toLowerCase()
  if (n.includes('cursor') || n.includes('click')) return 'cursor'
  if (n.includes('money') || n.includes('counter') || n.includes('count') || n.includes('price')) return 'money'
  if (n.includes('bar') || n.includes('chart') || n.includes('graph') || n.includes('stat')) return 'bars'
  if (n.includes('chat') || n.includes('typewriter') || n.includes('answer') || n.includes('terminal') || n.includes('ai-')) return 'chat'
  if (n.includes('ascii') || n.includes('matrix') || n.includes('glitch') || n.includes('hacker')) return 'ascii'
  if (n.includes('arc') || n.includes('path') || n.includes('orbit') || n.includes('motion')) return 'arc'
  if (n.includes('audio') || n.includes('wave') || n.includes('voice') || n.includes('music') || n.includes('spectrum')) return 'waveform'
  if (n.includes('rank') || n.includes('leader') || n.includes('list') || n.includes('poll')) return 'leaderboard'
  if (n.includes('showcase') || n.includes('phone') || n.includes('device') || n.includes('app') || n.includes('mockup')) return 'showcase'
  if (n.includes('kinetic') || n.includes('title') || n.includes('text') || n.includes('caption') || n.includes('headline')) return 'kinetic'
  if (n.includes('globe') || n.includes('map') || n.includes('world')) return 'globe'
  return 'generic'
}

function hash(s: string) { let h = 0; for (let i = 0; i < s.length; i++) h = ((h << 5) - h) + s.charCodeAt(i) | 0; return Math.abs(h) }

const PALETTES = [
  ['#8b5cf6', '#22d3ee', '#f472b6'],
  ['#10b981', '#34d399', '#a7f3d0'],
  ['#f59e0b', '#fb7185', '#fde68a'],
  ['#3b82f6', '#8b5cf6', '#22d3ee'],
  ['#ef4444', '#f97316', '#fde047'],
]

export function RichPreview({ name, title, tags, index, className, videoSrc }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mode = pickMode(name, tags)
  const pal = PALETTES[hash(name) % PALETTES.length]
  const src = videoSrc || pickVideo(index)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let raf = 0
    let running = true

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(r.width * dpr))
      canvas.height = Math.max(1, Math.floor(r.height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const W = () => canvas.getBoundingClientRect().width
    const H = () => canvas.getBoundingClientRect().height

    const drawBg = (t: number) => {
      const w = W(), h = H()
      const g = ctx.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, '#0a0a12')
      g.addColorStop(1, '#141225')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      // grid
      ctx.strokeStyle = 'rgba(139,92,246,0.08)'
      ctx.lineWidth = 1
      for (let x = 0; x < w; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke() }
      for (let y = 0; y < h; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke() }
      // glow orb
      const ox = w * (0.3 + 0.2 * Math.sin(t * 0.0006 + index))
      const oy = h * (0.35 + 0.15 * Math.cos(t * 0.0008))
      const rg = ctx.createRadialGradient(ox, oy, 0, ox, oy, w * 0.45)
      rg.addColorStop(0, pal[0] + '55')
      rg.addColorStop(1, 'transparent')
      ctx.fillStyle = rg
      ctx.fillRect(0, 0, w, h)
    }

    const drawCursor = (t: number) => {
      const w = W(), h = H(); drawBg(t)
      // mock UI cards
      for (let i = 0; i < 3; i++) {
        const x = w * 0.12 + i * w * 0.28, y = h * 0.28, bw = w * 0.2, bh = h * 0.28
        ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.strokeStyle = 'rgba(255,255,255,0.12)'
        roundRect(ctx, x, y, bw, bh, 8); ctx.fill(); ctx.stroke()
        ctx.fillStyle = i === 1 ? pal[0] : 'rgba(255,255,255,0.12)'; roundRect(ctx, x + 8, y + 10, bw - 16, 8, 4); ctx.fill()
      }
      // cursor path
      const p = (t * 0.0005) % 1
      const cx = w * (0.2 + 0.55 * (0.5 - 0.5 * Math.cos(p * Math.PI * 2)))
      const cy = h * (0.3 + 0.35 * Math.sin(p * Math.PI * 2))
      // click ripple
      const clickPhase = (p * 3) % 1
      if (clickPhase < 0.25) {
        ctx.strokeStyle = pal[0]; ctx.globalAlpha = 1 - clickPhase * 4
        ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 8 + clickPhase * 60, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1
      }
      // cursor
      ctx.fillStyle = '#fff'; ctx.beginPath()
      ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + 22); ctx.lineTo(cx + 6, cy + 16); ctx.lineTo(cx + 11, cy + 26); ctx.lineTo(cx + 15, cy + 24); ctx.lineTo(cx + 10, cy + 14); ctx.lineTo(cx + 18, cy + 14); ctx.closePath(); ctx.fill()
      ctx.fillStyle = pal[0]; ctx.fillRect(w * 0.1, h * 0.72, w * 0.8 * (0.3 + 0.7 * ((Math.sin(t * 0.002) + 1) / 2)), 4)
      label(ctx, w, h, 'AGENT CURSOR')
    }

    const drawMoney = (t: number) => {
      const w = W(), h = H(); drawBg(t)
      const v = Math.floor((t * 0.01) % 10000)
      const txt = '$' + v.toLocaleString('en-US')
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.font = `bold ${Math.floor(h * 0.26)}px Inter, system-ui, sans-serif`
      ctx.fillStyle = '#22c55e'; ctx.shadowColor = '#22c55e'; ctx.shadowBlur = 30
      ctx.fillText(txt, w / 2, h * 0.48)
      ctx.shadowBlur = 0
      ctx.font = `600 ${Math.floor(h * 0.08)}px Inter, system-ui, sans-serif`
      ctx.fillStyle = '#a7f3d0'; ctx.fillText('REVENUE', w / 2, h * 0.72)
      // particles
      for (let i = 0; i < 12; i++) {
        const px = (w * 0.15) + (i / 12) * w * 0.7
        const py = h * 0.25 + ((t * 0.03 + i * 40) % (h * 0.5))
        ctx.fillStyle = 'rgba(34,197,94,0.25)'; ctx.fillRect(px, h * 0.75 - py + h * 0.25, 3, 10)
      }
      label(ctx, w, h, 'MONEY COUNTER')
    }

    const drawBars = (t: number) => {
      const w = W(), h = H(); drawBg(t)
      const bars = 7
      const baseY = h * 0.78, maxH = h * 0.5
      for (let i = 0; i < bars; i++) {
        const bh = (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 0.002 + i * 0.9))) * maxH
        const x = w * 0.12 + i * (w * 0.76 / bars)
        const bw = (w * 0.76 / bars) * 0.55
        const grad = ctx.createLinearGradient(0, baseY - bh, 0, baseY)
        grad.addColorStop(0, pal[0]); grad.addColorStop(1, pal[1] + '55')
        ctx.fillStyle = grad; roundRect(ctx, x, baseY - bh, bw, bh, 6); ctx.fill()
        ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = `bold ${Math.floor(h * 0.06)}px Inter, system-ui`; ctx.textAlign = 'center'
        ctx.fillText(`${Math.round(bh / maxH * 100)}%`, x + bw / 2, baseY - bh - 8)
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.moveTo(w * 0.1, baseY); ctx.lineTo(w * 0.9, baseY); ctx.stroke()
      label(ctx, w, h, 'ANIMATED CHART')
    }

    const drawChat = (t: number) => {
      const w = W(), h = H(); drawBg(t)
      const lines = ['Analyzing your footage...', 'Applying viral hook pattern', 'Adding bold captions + cuts', 'Ready to export.']
      const total = Math.floor((t * 0.008) % 80)
      ctx.font = `500 ${Math.floor(h * 0.075)}px Inter, system-ui, sans-serif`
      ctx.textAlign = 'left'; ctx.textBaseline = 'top'
      let shown = 0
      for (let i = 0; i < lines.length; i++) {
        const y = h * 0.2 + i * h * 0.16
        ctx.fillStyle = 'rgba(255,255,255,0.06)'; roundRect(ctx, w * 0.08, y - 6, w * 0.84, h * 0.12, 8); ctx.fill()
        const take = Math.max(0, Math.min(lines[i].length, total - shown))
        ctx.fillStyle = i === 0 ? pal[1] : '#e4e4e7'
        ctx.fillText(lines[i].slice(0, take), w * 0.12, y)
        shown += lines[i].length + 6
        if (take < lines[i].length) break
      }
      // cursor blink
      if (Math.floor(t / 400) % 2 === 0) { ctx.fillStyle = pal[0]; ctx.fillRect(w * 0.12 + (total % 20) * 7, h * 0.78, 8, 14) }
      label(ctx, w, h, 'AI CHAT REVEAL')
    }

    const drawAscii = (t: number) => {
      const w = W(), h = H()
      ctx.fillStyle = 'rgba(5,8,5,0.25)'; ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#061006'; ctx.globalAlpha = 0.15; ctx.fillRect(0,0,w,h); ctx.globalAlpha = 1
      ctx.font = `${Math.floor(h * 0.08)}px monospace`; ctx.textAlign = 'left'; ctx.textBaseline = 'top'
      const chars = '01アイウエオカキクケコ#$%*+'
      const cols = Math.floor(w / 14)
      for (let i = 0; i < cols; i++) {
        const x = i * 14
        const y = ((t * 0.08 + i * 37) % (h + 40)) - 20
        ctx.fillStyle = i % 3 === 0 ? '#86efac' : '#22c55e'
        ctx.globalAlpha = 0.35 + 0.65 * ((Math.sin(i * 13.7) + 1) / 2)
        ctx.fillText(chars[Math.floor((t * 0.01 + i * 7) % chars.length)], x, y)
        ctx.fillStyle = '#052e16'; ctx.globalAlpha = 0.5
        ctx.fillText(chars[Math.floor((t * 0.01 + i * 7 + 3) % chars.length)], x, y - 18)
      }
      ctx.globalAlpha = 1
      label(ctx, w, h, 'ASCII RENDER')
    }

    const drawArc = (t: number) => {
      const w = W(), h = H(); drawBg(t)
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6])
      ctx.beginPath(); ctx.moveTo(w * 0.1, h * 0.75); ctx.quadraticCurveTo(w * 0.5, h * 0.05, w * 0.9, h * 0.75); ctx.stroke(); ctx.setLineDash([])
      const p = ((t * 0.0006) % 1)
      const x = (1-p)*(1-p)*(w*0.1) + 2*(1-p)*p*(w*0.5) + p*p*(w*0.9)
      const y = (1-p)*(1-p)*(h*0.75) + 2*(1-p)*p*(h*0.05) + p*p*(h*0.75)
      // trail
      for (let i = 1; i < 12; i++) {
        const pp = Math.max(0, p - i * 0.02)
        const tx = (1-pp)*(1-pp)*(w*0.1) + 2*(1-pp)*pp*(w*0.5) + pp*pp*(w*0.9)
        const ty = (1-pp)*(1-pp)*(h*0.75) + 2*(1-pp)*pp*(h*0.05) + pp*pp*(h*0.75)
        ctx.fillStyle = pal[1]; ctx.globalAlpha = (12-i)/20; ctx.beginPath(); ctx.arc(tx,ty,4,0,Math.PI*2); ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.fillStyle = pal[0]; ctx.shadowColor = pal[0]; ctx.shadowBlur = 20
      roundRect(ctx, x-28, y-16, 56, 32, 16); ctx.fill(); ctx.shadowBlur=0
      ctx.fillStyle='#fff'; ctx.font='bold 12px Inter, system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('NEW', x, y)
      label(ctx, w, h, 'ARC MOTION')
    }

    const drawWave = (t: number) => {
      const w = W(), h = H(); drawBg(t)
      const bars = 40
      for (let i = 0; i < bars; i++) {
        const v = 0.15 + 0.85 * Math.abs(Math.sin(t * 0.003 + i * 0.45) * Math.cos(t * 0.001 + i * 0.2))
        const bh = v * h * 0.55
        const x = w * 0.08 + i * (w * 0.84 / bars)
        const bw = (w * 0.84 / bars) * 0.6
        const grad = ctx.createLinearGradient(0, h/2-bh/2, 0, h/2+bh/2)
        grad.addColorStop(0, pal[1]); grad.addColorStop(0.5, pal[0]); grad.addColorStop(1, pal[1])
        ctx.fillStyle = grad; roundRect(ctx, x, h/2 - bh/2, bw, bh, 3); ctx.fill()
      }
      label(ctx, w, h, 'AUDIO WAVE')
    }

    const drawLeaderboard = (t: number) => {
      const w = W(), h = H(); drawBg(t)
      const rows = [
        { name: 'ReelFlow AI', v: 98, c: pal[0] },
        { name: 'Manual Edit', v: 72, c: '#64748b' },
        { name: 'Template', v: 54, c: '#64748b' },
      ]
      rows.forEach((r, i) => {
        const y = h * 0.22 + i * h * 0.2
        const anim = Math.min(1, Math.max(0, (Math.sin(t * 0.0015) + 1) / 2 * 0.3 + 0.7))
        ctx.fillStyle = 'rgba(255,255,255,0.08)'; roundRect(ctx, w*0.1, y, w*0.8, h*0.14, 8); ctx.fill()
        ctx.fillStyle = r.c; roundRect(ctx, w*0.1, y, w*0.8 * (r.v/100) * anim, h*0.14, 8); ctx.fill()
        ctx.fillStyle='#fff'; ctx.font=`bold ${Math.floor(h*0.065)}px Inter, system-ui`; ctx.textAlign='left'; ctx.textBaseline='middle'
        ctx.fillText(`${i+1}. ${r.name}`, w*0.14, y + h*0.07)
        ctx.textAlign='right'; ctx.fillText(`${r.v}`, w*0.86, y + h*0.07)
      })
      label(ctx, w, h, 'AI RANK')
    }

    const drawShowcase = (t: number) => {
      const w = W(), h = H(); drawBg(t)
      const px = w/2, py = h/2, pw = w*0.28, ph = h*0.7
      const rot = Math.sin(t*0.001)*0.08
      ctx.save(); ctx.translate(px,py); ctx.rotate(rot); ctx.translate(-px,-py)
      ctx.fillStyle='#1f1f2e'; ctx.strokeStyle=pal[0]; ctx.lineWidth=2
      roundRect(ctx, px-pw/2, py-ph/2, pw, ph, 18); ctx.fill(); ctx.stroke()
      ctx.fillStyle='#0f172a'; roundRect(ctx, px-pw/2+6, py-ph/2+18, pw-12, ph-30, 10); ctx.fill()
      // screen content
      ctx.fillStyle=pal[0]+'33'; roundRect(ctx, px-pw/2+14, py-ph/2+30, pw-28, 24, 6); ctx.fill()
      for(let i=0;i<3;i++){ ctx.fillStyle='rgba(255,255,255,0.1)'; roundRect(ctx, px-pw/2+14, py-ph/2+64+i*26, pw-28-(i*10), 14, 5); ctx.fill() }
      ctx.fillStyle=pal[0]; roundRect(ctx, px-pw/2+20, py+ph/2-44, pw-40, 22, 11); ctx.fill()
      ctx.restore()
      // floating sparkles
      for(let i=0;i<6;i++){ const a=t*0.001+i; ctx.fillStyle=pal[i%pal.length]; ctx.globalAlpha=0.6; ctx.beginPath(); ctx.arc(px+Math.cos(a)*pw*0.9, py+Math.sin(a*1.3)*ph*0.45, 3,0,Math.PI*2); ctx.fill() }
      ctx.globalAlpha=1
      label(ctx, w, h, 'APP SHOWCASE')
    }

    const drawKinetic = (t: number) => {
      const w = W(), h = H(); drawBg(t)
      const words = title.toUpperCase().split(' ').slice(0,3)
      ctx.textAlign='center'; ctx.textBaseline='middle'
      words.forEach((word, i) => {
        const y = h*(0.35 + i*0.18)
        const x = w/2 + Math.sin(t*0.002 + i)*w*0.05
        const s = 1 + 0.05*Math.sin(t*0.003 + i)
        ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
        ctx.font=`900 ${Math.floor(h*0.16)}px Inter, system-ui, sans-serif`
        ctx.fillStyle = i===1 ? pal[0] : '#ffffff'
        ctx.shadowColor = i===1 ? pal[0] : 'transparent'; ctx.shadowBlur = i===1 ? 25 : 0
        ctx.fillText(word, 0, 0)
        ctx.restore()
      })
      // underline wipe
      const ww = w*0.6*(0.5+0.5*Math.sin(t*0.002))
      ctx.fillStyle=pal[1]; ctx.fillRect(w/2-ww/2, h*0.82, ww, 4)
      label(ctx, w, h, 'KINETIC TEXT')
    }

    const drawGlobe = (t: number) => {
      const w=W(), h=H(); drawBg(t)
      const cx=w/2, cy=h*0.5, r=Math.min(w,h)*0.28
      ctx.strokeStyle=pal[1]+'88'; ctx.lineWidth=1.5
      ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.stroke()
      for(let i=-2;i<=2;i++){ ctx.beginPath(); ctx.ellipse(cx,cy,r*Math.cos(i*0.35),r,0,0,Math.PI*2); ctx.stroke() }
      for(let i=-1;i<=1;i++){ ctx.beginPath(); ctx.ellipse(cx,cy+i*r*0.35,r*Math.cos(i*0.35),r*0.25,0,0,Math.PI*2); ctx.stroke() }
      // dots
      for(let i=0;i<18;i++){ const a=t*0.0008+i*0.7; const lat=Math.sin(i*1.9)*0.8; const x=cx+Math.cos(a)*r*Math.cos(lat); const y=cy+Math.sin(lat)*r*0.6; if(Math.sin(a)>-0.2){ ctx.fillStyle=pal[0]; ctx.beginPath(); ctx.arc(x,y,3,0,Math.PI*2); ctx.fill() } }
      label(ctx,w,h,'GLOBAL MOTION')
    }

    const drawGeneric = (t: number) => {
      const w=W(), h=H(); drawBg(t)
      // floating shapes
      for(let i=0;i<5;i++){
        const x = w*(0.15 + 0.7*((i*0.37 + t*0.00015)%1))
        const y = h*(0.2 + 0.6*(0.5+0.5*Math.sin(t*0.001 + i*1.7)))
        const s = 18 + i*8
        ctx.save(); ctx.translate(x,y); ctx.rotate(t*0.001*(i%2?1:-1)+i)
        ctx.fillStyle = pal[i%pal.length] + '55'; ctx.strokeStyle = pal[i%pal.length]
        ctx.lineWidth=1.5
        roundRect(ctx,-s,-s,s*2,s*2,8); ctx.fill(); ctx.stroke()
        ctx.restore()
      }
      // center title
      ctx.textAlign='center'; ctx.textBaseline='middle'
      ctx.font=`800 ${Math.floor(h*0.14)}px Inter, system-ui, sans-serif`
      ctx.fillStyle='#fff'; ctx.shadowColor=pal[0]; ctx.shadowBlur=20
      const words = title.split(' ').slice(0,2).join(' ').toUpperCase()
      ctx.fillText(words || 'EFFECT', w/2, h*0.5)
      ctx.shadowBlur=0
      ctx.font=`600 ${Math.floor(h*0.065)}px Inter, system-ui, sans-serif`
      ctx.fillStyle=pal[1]; ctx.fillText(mode.toUpperCase(), w/2, h*0.68)
      label(ctx,w,h,'LIVE PREVIEW')
    }

    const draw = (t: number) => {
      if (!running) return
      ctx.setTransform(1,0,0,1,0,0)
      const dpr = Math.min(window.devicePixelRatio||1,2)
      ctx.setTransform(dpr,0,0,dpr,0,0)
      switch (mode) {
        case 'cursor': drawCursor(t); break
        case 'money': drawMoney(t); break
        case 'bars': drawBars(t); break
        case 'chat': drawChat(t); break
        case 'ascii': drawAscii(t); break
        case 'arc': drawArc(t); break
        case 'waveform': drawWave(t); break
        case 'leaderboard': drawLeaderboard(t); break
        case 'showcase': drawShowcase(t); break
        case 'kinetic': drawKinetic(t); break
        case 'globe': drawGlobe(t); break
        default: drawGeneric(t); break
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => { running = false; cancelAnimationFrame(raf); ro.disconnect() }
  }, [mode, name, title, index, pal])

  return (
    <div className={className} style={{ position: 'relative', width: '100%', height: '100%', background: '#0a0a12' }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
      {/* video layer on top when it can play (adds realism) */}
      <div className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ mixBlendMode: 'screen' }}>
        <HoverVideo src={src} className="absolute inset-0 h-full w-full" />
      </div>
      {/* always-visible subtle moving sheen */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.18),transparent_60%)]" />
    </div>
  )
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w/2, h/2)
  ctx.beginPath(); ctx.moveTo(x+rr,y); ctx.arcTo(x+w,y,x+w,y+h,rr); ctx.arcTo(x+w,y+h,x,y+h,rr); ctx.arcTo(x,y+h,x,y,rr); ctx.arcTo(x,y,x+w,y,rr); ctx.closePath()
}
function label(ctx: CanvasRenderingContext2D, w: number, h: number, text: string) {
  ctx.save()
  ctx.font = `700 ${Math.max(9, Math.floor(h*0.06))}px Inter, system-ui, sans-serif`
  ctx.fillStyle = 'rgba(255,255,255,0.22)'
  ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'
  ctx.fillText(text, w - 10, h - 8)
  ctx.restore()
}
