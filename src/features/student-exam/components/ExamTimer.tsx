import { Clock } from 'lucide-react'
import { STUDENT_EXAM_COPY } from '@/features/student-exam/constants/copy'
import { formatTimeMMSS } from '@/features/student-exam/model/examState'
import { cn } from '@/shared/lib/utils'

interface ExamTimerProps {
  remainingSeconds: number
  isExpired?: boolean
}

export function ExamTimer({ remainingSeconds, isExpired = false }: ExamTimerProps) {
  const isCritical = isExpired || remainingSeconds <= 60
  const isWarning = !isCritical && remainingSeconds <= 300

  return (
    <div
      role="timer"
      aria-label={`${STUDENT_EXAM_COPY.timer.ariaLabel}: ${formatTimeMMSS(remainingSeconds)}`}
      title={STUDENT_EXAM_COPY.timer.demoHint}
      className={cn(
        'inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-semibold tabular-nums transition-colors',
        isCritical
          ? 'border-danger-border bg-danger-bg text-danger'
          : isWarning
            ? 'border-warning-border bg-warning-bg text-warning'
            : 'border-edge bg-canvas text-ink',
      )}
    >
      <Clock className="h-4 w-4 shrink-0 text-ink-secondary" aria-hidden="true" />
      <span className="tracking-tight">{formatTimeMMSS(remainingSeconds)}</span>
      {isExpired ? (
        <span className="hidden text-xs font-medium xl:inline">
          · {STUDENT_EXAM_COPY.timer.expiredLabel}
        </span>
      ) : null}
    </div>
  )
}
