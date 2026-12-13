import { ChevronLeft, ChevronRight, LayoutGrid, Send } from 'lucide-react'
import { STUDENT_EXAM_COPY } from '@/features/student-exam/constants/copy'
import { Button } from '@/shared/components/ui/button'

interface ExamNavigationProps {
  currentNumber: number
  totalQuestions: number
  canGoPrev: boolean
  canGoNext: boolean
  isLocked: boolean
  onPrev: () => void
  onNext: () => void
  onOpenSubmitDialog: () => void
  onOpenMobilePalette: () => void
}

export function ExamNavigation({
  currentNumber,
  totalQuestions,
  canGoPrev,
  canGoNext,
  isLocked,
  onPrev,
  onNext,
  onOpenSubmitDialog,
  onOpenMobilePalette,
}: ExamNavigationProps) {
  return (
    <nav
      aria-label="Savollar bo‘ylab harakatlanish"
      className="flex items-center justify-between gap-2 pt-1"
    >
      <Button
        variant="outline"
        disabled={!canGoPrev}
        onClick={onPrev}
        className="h-10 px-3.5 sm:min-w-28 sm:px-4"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        <span>{STUDENT_EXAM_COPY.navigation.previous}</span>
      </Button>

      <span className="hidden text-sm font-medium text-ink-secondary tabular-nums sm:inline">
        {STUDENT_EXAM_COPY.question.counter(currentNumber, totalQuestions)}
      </span>

      <Button
        variant="outline"
        onClick={onOpenMobilePalette}
        className="h-10 px-3 lg:hidden"
      >
        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
        <span>{STUDENT_EXAM_COPY.navigation.openNavigator}</span>
      </Button>

      {canGoNext ? (
        <Button
          variant="default"
          onClick={onNext}
          className="h-10 px-3.5 sm:min-w-28 sm:px-4"
        >
          <span>{STUDENT_EXAM_COPY.navigation.next}</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      ) : !isLocked ? (
        <Button variant="default" onClick={onOpenSubmitDialog} className="h-10 px-4">
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>{STUDENT_EXAM_COPY.navigation.reviewAndSubmit}</span>
        </Button>
      ) : (
        <Button variant="default" disabled className="h-10 px-3.5 sm:min-w-28 sm:px-4">
          <span>{STUDENT_EXAM_COPY.navigation.next}</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}
    </nav>
  )
}
