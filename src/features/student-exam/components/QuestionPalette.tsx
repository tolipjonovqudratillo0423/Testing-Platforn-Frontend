import { useMemo, useState } from 'react'
import { Bookmark, Check, X } from 'lucide-react'
import { STUDENT_EXAM_COPY } from '@/features/student-exam/constants/copy'
import {
  type ExamCounts,
  getQuestionStatusFlags,
} from '@/features/student-exam/model/examState'
import type { ExamQuestion, PaletteFilter } from '@/features/student-exam/model/types'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { cn } from '@/shared/lib/utils'

interface QuestionPaletteProps {
  questions: readonly ExamQuestion[]
  currentQuestionIndex: number
  answers: Record<string, string>
  markedForReview: Record<string, boolean>
  counts: ExamCounts
  isLocked: boolean
  onSelectQuestion: (index: number) => void
  onOpenSubmitDialog: () => void
  onCloseMobile?: () => void
}

export function QuestionPalette({
  questions,
  currentQuestionIndex,
  answers,
  markedForReview,
  counts,
  isLocked,
  onSelectQuestion,
  onOpenSubmitDialog,
  onCloseMobile,
}: QuestionPaletteProps) {
  const [filter, setFilter] = useState<PaletteFilter>('all')

  const filteredQuestions = useMemo(() => {
    return questions
      .map((question, index) => ({ question, index }))
      .filter(({ question }) => {
        if (filter === 'unanswered') return !answers[question.id]
        if (filter === 'marked') return Boolean(markedForReview[question.id])
        return true
      })
  }, [answers, filter, markedForReview, questions])

  const filterTabs: Array<{ id: PaletteFilter; label: string; count: number }> = [
    { id: 'all', label: STUDENT_EXAM_COPY.palette.filterAll, count: counts.total },
    {
      id: 'unanswered',
      label: STUDENT_EXAM_COPY.palette.filterUnanswered,
      count: counts.unanswered,
    },
    { id: 'marked', label: STUDENT_EXAM_COPY.palette.filterMarked, count: counts.markedForReview },
  ]

  return (
    <Card className="flex flex-col">
      <CardHeader className="border-b border-edge p-5 pb-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base">{STUDENT_EXAM_COPY.palette.title}</CardTitle>
          {onCloseMobile ? (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onCloseMobile}
              aria-label={STUDENT_EXAM_COPY.palette.closePanel}
              className="lg:hidden"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : null}
        </div>

        <p className="mt-1 text-[13px] text-ink-secondary tabular-nums">
          {STUDENT_EXAM_COPY.palette.progressSummary(counts.answered, counts.total)}
        </p>

        {/* Clean segmented filter bar */}
        <div
          role="tablist"
          aria-label="Savollarni filtrlash"
          className="mt-3 flex items-center gap-1 overflow-hidden rounded-lg border border-edge bg-canvas p-1"
        >
          {filterTabs.map((tab) => {
            const active = filter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  'min-w-0 flex-1 whitespace-nowrap rounded-md px-1.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-secondary hover:text-ink',
                )}
              >
                {tab.label} ({tab.count})
              </button>
            )
          })}
        </div>
      </CardHeader>

      <CardContent className="p-5 pt-4">
        {filteredQuestions.length === 0 ? (
          <p className="py-6 text-center text-sm text-ink-secondary">
            {STUDENT_EXAM_COPY.palette.emptyFilter}
          </p>
        ) : (
          <div className="max-h-72 overflow-y-auto p-1 lg:max-h-[calc(100vh-24rem)]">
            <div className="grid grid-cols-5 gap-2">
              {filteredQuestions.map(({ question, index }) => {
                const { isCurrent, isAnswered, isMarkedForReview } = getQuestionStatusFlags(
                  question.id,
                  index,
                  currentQuestionIndex,
                  answers,
                  markedForReview,
                )

                return (
                  <button
                    key={question.id}
                    type="button"
                    onClick={() => {
                      onSelectQuestion(index)
                      onCloseMobile?.()
                    }}
                    aria-current={isCurrent ? 'step' : undefined}
                    aria-label={STUDENT_EXAM_COPY.palette.questionAriaLabel(
                      question.number,
                      isCurrent,
                      isAnswered,
                      isMarkedForReview,
                    )}
                    className={cn(
                      'relative flex h-10 w-full items-center justify-center rounded-lg border text-sm font-medium tabular-nums transition-colors cursor-pointer',
                      isAnswered
                        ? 'border-success-border bg-success-bg text-success'
                        : 'border-edge bg-canvas text-ink hover:border-edge-strong hover:bg-subtle',
                      isCurrent &&
                        'ring-2 ring-primary ring-offset-2 ring-offset-surface font-semibold',
                    )}
                  >
                    <span>{question.number}</span>

                    {isAnswered ? (
                      <Check
                        className="absolute bottom-1 left-1 h-2.5 w-2.5 stroke-[3]"
                        aria-hidden="true"
                      />
                    ) : null}

                    {isMarkedForReview ? (
                      <Bookmark
                        className="absolute right-1 top-1 h-2.5 w-2.5 fill-warning text-warning"
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Readable legend with shape + color indicators */}
        <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2.5 border-t border-edge pt-4 text-[13px] text-ink-secondary">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-4 w-4 shrink-0 rounded border border-edge bg-canvas ring-2 ring-primary"
            />
            <span>{STUDENT_EXAM_COPY.palette.legendCurrent}</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border border-success-border bg-success-bg text-success"
            >
              <Check className="h-2.5 w-2.5 stroke-[3]" />
            </span>
            <span>{STUDENT_EXAM_COPY.palette.legendAnswered}</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-4 w-4 shrink-0 rounded border border-edge bg-canvas"
            />
            <span>{STUDENT_EXAM_COPY.palette.legendUnanswered}</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border border-warning-border bg-warning-bg text-warning"
            >
              <Bookmark className="h-2.5 w-2.5 fill-current" />
            </span>
            <span>{STUDENT_EXAM_COPY.palette.legendMarked}</span>
          </div>
        </div>
      </CardContent>

      {!isLocked ? (
        <CardFooter className="border-t border-edge p-5 pt-4">
          <Button className="w-full" onClick={onOpenSubmitDialog}>
            {STUDENT_EXAM_COPY.palette.submitButton}
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  )
}
