import { lazy, Suspense, useState } from 'react'
import { Spinner } from '@/components/ui/Spinner'
import { GatePage } from '@/features/gate/GatePage'
import { useCountdown, useSiteSettings } from '@/lib/launch'
import { showsExperience, useExperienceAccess } from './access'

const ExperienceApp = lazy(() => import('./ExperienceApp').then((m) => ({ default: m.ExperienceApp })))

const loading = (
  <div className="grid min-h-dvh place-items-center">
    <Spinner label="Opening the archive…" />
  </div>
)

export function HomePage() {
  const { access, refresh } = useExperienceAccess()
  const { settings } = useSiteSettings()
  const countdown = useCountdown(settings?.launch_at ?? null)
  const [peeking, setPeeking] = useState(false)
  if (!access) return loading
  // Midnight has passed. Open the published archive instead of staying on "Almost ready".
  const launched = Boolean(settings && countdown?.done)
  if (showsExperience(access) || launched) {
    return (
      <Suspense fallback={loading}>
        <ExperienceApp preview={access.is_admin && !launched} live={access.live || launched} roni={access.is_roni} />
      </Suspense>
    )
  }
  if (!settings) return loading
  if (!peeking) return <GatePage access={access} onLaunch={refresh} onExplore={() => setPeeking(true)} />
  return (
    <Suspense fallback={loading}>
      <ExperienceApp
        preview={false}
        live={false}
        roni={false}
        onBack={() => {
          window.scrollTo(0, 0)
          setPeeking(false)
        }}
      />
    </Suspense>
  )
}
