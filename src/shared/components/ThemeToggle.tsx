import { useSyncExternalStore } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/shared/components/ui/button'

interface ThemeToggleProps {
  lightLabel?: string
  darkLabel?: string
  toggleLabel?: string
}

const emptySubscribe = () => () => {}

export function ThemeToggle({
  lightLabel = "Yorug' rejimga o'tish",
  darkLabel = "Qorong'i rejimga o'tish",
  toggleLabel = 'Mavzuni almashtirish',
}: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  )

  if (!mounted) {
    return (
      <Button variant="outline" size="icon-sm" aria-label={toggleLabel} disabled>
        <Sun className="h-4 w-4 opacity-50" aria-hidden="true" />
      </Button>
    )
  }

  const isDark = resolvedTheme === 'dark'

  return (
    <Button
      variant="outline"
      size="icon-sm"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? lightLabel : darkLabel}
      title={isDark ? lightLabel : darkLabel}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-warning" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
      )}
    </Button>
  )
}
