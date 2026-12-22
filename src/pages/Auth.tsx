import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { Loader2, Mail, Lock, ArrowRight } from 'lucide-react'

export function AuthPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  if (!loading && user) return <Navigate to="/" replace />

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfo(null)
    setBusy(true)
    try {
      if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password })
        if (err) throw err
        navigate('/')
      } else {
        const { error: err, data } = await supabase.auth.signUp({ email, password })
        if (err) throw err
        if (data.session) {
          navigate('/')
        } else {
          setInfo("Compte créé. Vérifiez votre email pour confirmer votre inscription, puis connectez-vous.")
          setMode('login')
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur d'authentification")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-full bg-surface-bg text-zinc-100 overflow-auto">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.18),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(168,85,247,0.12),transparent_40%)]" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-6 py-12">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-surface-border bg-surface-panel/80 shadow-2xl backdrop-blur md:grid-cols-2">
          <div className="flex flex-col justify-between border-b border-surface-border p-10 md:border-b-0 md:border-r">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-brand/30 bg-brand/10 shadow-glow">
                  <svg viewBox="0 0 64 64" className="h-8 w-8" fill="none" aria-hidden="true">
                    <defs>
                      <linearGradient id="rgAuth" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#a855f7" />
                        <stop offset="100%" stopColor="#7c3aed" />
                      </linearGradient>
                    </defs>
                    <path d="M18 14 L18 50 L28 50 L28 37 L35 50 L47 50 L37 35 C42 32 45 27 45 22 C45 14 40 10 31 10 L18 14 Z M28 18 L31 17 C37 17 39 20 39 24 C39 28 36 31 31 31 L28 31 Z" fill="url(#rgAuth)"/>
                    <path d="M48 18 C53 23 53 32 48 37" stroke="#a855f7" strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                </div>
                <div>
                  <div className="text-2xl font-extrabold tracking-tight">Reel<span className="text-brand">Flow</span></div>
                  <div className="text-sm text-zinc-400">AI Video Editor SaaS</div>
                </div>
              </div>

              <h1 className="mt-10 text-4xl font-extrabold leading-tight tracking-tight text-white">
                Montez des vidéos qui <span className="bg-gradient-to-r from-brand-glow to-brand-electric bg-clip-text text-transparent">captent l'attention</span>.
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400">
                Un studio vidéo web multi-utilisateur, propulsé par l'IA. Timeline multi-pistes, transitions WebGL, assistant IA, sauvegarde cloud Supabase.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-3 text-center">
              {[
                { k: 'Multi-pistes', v: 'Timeline' },
                { k: 'WebGL', v: 'Transitions' },
                { k: 'Cloud', v: 'Supabase' },
              ].map((item) => (
                <div key={item.k} className="rounded-xl border border-surface-border bg-surface-bg/50 px-3 py-4">
                  <div className="text-sm font-semibold text-white">{item.v}</div>
                  <div className="mt-1 text-[11px] text-zinc-500">{item.k}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-10">
            <div className="mb-6 flex gap-2 rounded-xl border border-surface-border bg-surface-bg/60 p-1">
              <button onClick={() => setMode('login')} className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${mode === 'login' ? 'bg-brand text-white' : 'text-zinc-400 hover:text-white'}`}>Connexion</button>
              <button onClick={() => setMode('signup')} className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${mode === 'signup' ? 'bg-brand text-white' : 'text-zinc-400 hover:text-white'}`}>Créer un compte</button>
            </div>

            <form onSubmit={submit} className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-zinc-300">Email</span>
                <div className="relative">
                  <Mail size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-surface-border bg-surface-bg py-3 pl-10 pr-3 text-sm text-white outline-none focus:border-brand/60" placeholder="vous@exemple.com" />
                </div>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-zinc-300">Mot de passe</span>
                <div className="relative">
                  <Lock size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-surface-border bg-surface-bg py-3 pl-10 pr-3 text-sm text-white outline-none focus:border-brand/60" placeholder="••••••••" />
                </div>
              </label>

              {error && <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</div>}
              {info && <div className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs text-violet-200">{info}</div>}

              <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-electric to-brand-glow px-4 py-3 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60">
                {busy ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
                {mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
              </button>
            </form>

            <p className="mt-6 text-[11px] leading-relaxed text-zinc-500">
              En continuant, vous utilisez ReelFlow avec votre compte Supabase. Les projets sont isolés par utilisateur (RLS).
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
