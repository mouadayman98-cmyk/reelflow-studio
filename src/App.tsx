import type { ReactNode } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/lib/auth'
import { AuthPage } from '@/pages/Auth'
import { DashboardPage } from '@/pages/Dashboard'
import { StudioPage } from '@/pages/Studio'
import { HomePage } from '@/pages/Home'
import { MotionsLabPage } from '@/pages/MotionsLab'
import { HyperEffectsPage } from '@/pages/HyperEffects'
import { ViralClonePage } from '@/pages/ViralClone'
import { BrandKitsPage } from '@/pages/BrandKits'
import { InspirationsPage } from '@/pages/Inspirations'
import { PublishPage } from '@/pages/Publish'
import { CommunityPage } from '@/pages/Community'
import { ProjectsPage } from '@/pages/Projects'
import { AppShell } from '@/components/shell/AppShell'
import { Loader2 } from 'lucide-react'

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading, configured } = useAuth()
  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-surface-bg text-zinc-300">
        <div className="flex items-center gap-3 text-sm"><Loader2 className="animate-spin text-brand" size={18} /> Chargement...</div>
      </div>
    )
  }
  if (!configured) return <>{children}</>
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function HomeRedirect() {
  const { user, loading, configured } = useAuth()
  if (loading) return <div className="h-full bg-surface-bg" />
  if (!configured) return <Navigate to="/studio/local" replace />
  return <Navigate to={user ? '/app/home' : '/login'} replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<AuthPage />} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/studio/:projectId" element={<ProtectedRoute><StudioPage /></ProtectedRoute>} />
      <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
        <Route path="/" element={<Navigate to="/app/home" replace />} />
        <Route path="/app/home" element={<HomePage />} />
        <Route path="/app/brand-kits" element={<BrandKitsPage />} />
        <Route path="/app/inspirations" element={<InspirationsPage />} />
        <Route path="/app/publish" element={<PublishPage />} />
        <Route path="/app/projects" element={<ProjectsPage />} />
        <Route path="/app/hyper-effects" element={<HyperEffectsPage />} />
        <Route path="/app/motions-lab" element={<MotionsLabPage />} />
        <Route path="/app/viral-clone" element={<ViralClonePage />} />
        <Route path="/app/community" element={<CommunityPage />} />
        <Route path="/app/studio/:projectId" element={<StudioPage />} />
        <Route path="/app/editor/:projectId" element={<StudioPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
