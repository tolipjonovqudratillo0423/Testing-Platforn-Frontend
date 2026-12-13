import { AlertCircle, Check, LayoutGrid, Loader2, RotateCw, User } from 'lucide-react'
import { ExamTimer } from '@/features/student-exam/components/ExamTimer'
import { STUDENT_EXAM_COPY } from '@/features/student-exam/constants/copy'
import type { Exam, SaveState } from '@/features/student-exam/model/types'
import { BrandMark } from '@/shared/components/BrandMark'
import { ThemeToggle } from '@/shared/components/ThemeToggle'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'

interface ExamHeaderProps {
  exam: Exam
  remainingSeconds: number
  isExpired: boolean
  saveState: SaveState
  canRetrySave: boolean
  onRetrySave: () => void
  answeredCount: number
  totalQuestions: number
  isMobilePaletteOpen: boolean
  onToggleMobilePalette: () => void
}

function SaveStatusIndicator({
  saveState,
  canRetrySave,
  onRetrySave,
}: {
  saveState: SaveState
  canRetrySave: boolean
  onRetrySave: () => void
}) {
  if (saveState === 'saving') {
    return (
      <span
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-info"
      >
        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        <span>{STUDENT_EXAM_COPY.saveStatus.saving}</span>
      </span>
    )
  }

  if (saveState === 'saved') {
    return (
      <span
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-success"
      >
        <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
        <span>{STUDENT_EXAM_COPY.saveStatus.saved}</span>
      </span>
    )
  }

  if (saveState === 'error') {
    return (
      <span
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-1.5 rounded-md border border-danger-border bg-danger-bg px-2 py-0.5 text-[13px] font-medium text-danger"
      >
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{STUDENT_EXAM_COPY.saveStatus.error}</span>
        {canRetrySave ? (
          <button
            type="button"
            onClick={onRetrySave}
            className="ml-1 inline-flex items-center gap-1 font-semibold underline hover:opacity-80 cursor-pointer"
          >
            <RotateCw className="h-3 w-3" aria-hidden="true" />
            {STUDENT_EXAM_COPY.saveStatus.retryAction}
          </button>
        ) : null}
      </span>
    )
  }

  return (
    <span
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-1.5 text-[13px] text-ink-secondary"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-ink-secondary/60" aria-hidden="true" />
      <span>{STUDENT_EXAM_COPY.saveStatus.idle}</span>
    </span>
  )
}

export function ExamHeader({
  exam,
  remainingSeconds,
  isExpired,
  saveState,
  canRetrySave,
  onRetrySave,
  answeredCount,
  totalQuestions,
  isMobilePaletteOpen,
  onToggleMobilePalette,
}: ExamHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-edge bg-surface">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Platform brand + Exam identity */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <BrandMark className="h-9 w-9 shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-[15px] font-semibold tracking-tight text-ink sm:hidden">
                {exam.subject}
              </span>
              <span className="hidden truncate text-base font-semibold tracking-tight text-ink sm:inline">
                {exam.title}
              </span>
              <Badge
                variant="neutral"
                className="hidden sm:inline-flex"
                title={STUDENT_EXAM_COPY.platform.demoModeTooltip}
              >
                {STUDENT_EXAM_COPY.platform.demoModeBadge}
              </Badge>
            </div>
            <p className="truncate text-[13px] text-ink-secondary">
              <span className="hidden md:inline">{STUDENT_EXAM_COPY.platform.name} · </span>
              <span className="hidden sm:inline">
                {exam.subject} ·{' '}
              </span>
              <span>{exam.grade}</span>
            </p>
          </div>
        </div>

        {/* Right: Candidate, Save Status, Timer, Mobile Navigator, Theme */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
          <div
            className="hidden items-center gap-2 text-[13px] text-ink-secondary xl:flex"
            title={`${exam.candidate.fullName} (${exam.candidate.studentCode}) — ${exam.candidate.schoolName}`}
          >
            <User className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="font-medium text-ink">{exam.candidate.fullName}</span>
            <span>· {exam.candidate.studentCode}</span>
          </div>

          <div className="hidden h-4 w-px bg-edge xl:block" aria-hidden="true" />

          <div className="hidden md:flex">
            <SaveStatusIndicator
              saveState={saveState}
              canRetrySave={canRetrySave}
              onRetrySave={onRetrySave}
            />
          </div>

          <ExamTimer remainingSeconds={remainingSeconds} isExpired={isExpired} />

          <Button
            variant="outline"
            size="sm"
            onClick={onToggleMobilePalette}
            aria-expanded={isMobilePaletteOpen}
            aria-controls="mobile-question-navigator"
            aria-label={STUDENT_EXAM_COPY.header.paletteToggleLabel}
            className="h-9 gap-1.5 px-2.5 lg:hidden"
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            <span className="text-[13px] font-semibold tabular-nums">
              {answeredCount}/{totalQuestions}
            </span>
          </Button>

          <ThemeToggle
            lightLabel={STUDENT_EXAM_COPY.header.themeToggleLight}
            darkLabel={STUDENT_EXAM_COPY.header.themeToggleDark}
          />
        </div>
      </div>

      {/* Secondary clean status strip on mobile/tablet */}
      <div className="flex items-center justify-between gap-3 border-t border-edge bg-canvas px-4 py-2 text-[13px] md:hidden sm:px-6">
        <div className="flex min-w-0 items-center gap-2 text-ink-secondary">
          <span className="truncate font-medium text-ink">{exam.candidate.fullName}</span>
          <span
            className="shrink-0 rounded border border-edge bg-surface px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-ink-secondary"
            title={STUDENT_EXAM_COPY.platform.demoModeTooltip}
          >
            DEMO
          </span>
        </div>
        <SaveStatusIndicator
          saveState={saveState}
          canRetrySave={canRetrySave}
          onRetrySave={onRetrySave}
        />
      </div>
    </header>
  )
}
