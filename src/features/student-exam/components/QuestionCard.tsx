import { useId } from 'react'
import { Bookmark, Lock, RotateCcw } from 'lucide-react'
import { AnswerOption } from '@/features/student-exam/components/AnswerOption'
import { STUDENT_EXAM_COPY } from '@/features/student-exam/constants/copy'
import type { ExamQuestion } from '@/features/student-exam/model/types'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader } from '@/shared/components/ui/card'
import { cn } from '@/shared/lib/utils'

interface QuestionCardProps {
  question: ExamQuestion
  totalQuestions: number
  selectedOptionId: string | null
  isMarkedForReview: boolean
  isLocked: boolean
  onSelectOption: (questionId: string, optionId: string | null) => void
  onToggleMarkForReview: (questionId: string) => void
}

function SingleChoiceRenderer({
  question,
  promptId,
  selectedOptionId,
  isLocked,
  onSelectOption,
}: {
  question: Extract<ExamQuestion, { type: 'single_choice' }>
  promptId: string
  selectedOptionId: string | null
  isLocked: boolean
  onSelectOption: (questionId: string, optionId: string | null) => void
}) {
  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-ink-secondary">
          {STUDENT_EXAM_COPY.question.singleChoiceHint}
        </span>

        {selectedOptionId && !isLocked ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSelectOption(question.id, null)}
            className="h-8 px-2.5 text-[13px] text-ink-secondary hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{STUDENT_EXAM_COPY.question.clearSelection}</span>
          </Button>
        ) : null}
      </div>

      <div role="radiogroup" aria-labelledby={promptId} className="flex flex-col gap-3">
        {question.options.map((option) => (
          <AnswerOption
            key={option.id}
            groupName={`question-${question.id}`}
            option={option}
            isSelected={selectedOptionId === option.id}
            disabled={isLocked}
            onSelect={(optionId) => onSelectOption(question.id, optionId)}
          />
        ))}
      </div>
    </div>
  )
}

export function QuestionCard({
  question,
  totalQuestions,
  selectedOptionId,
  isMarkedForReview,
  isLocked,
  onSelectOption,
  onToggleMarkForReview,
}: QuestionCardProps) {
  const promptId = useId()

  const renderQuestionBody = () => {
    switch (question.type) {
      case 'single_choice':
        return (
          <SingleChoiceRenderer
            question={question}
            promptId={promptId}
            selectedOptionId={selectedOptionId}
            isLocked={isLocked}
            onSelectOption={onSelectOption}
          />
        )
      default:
        return (
          <div className="rounded-lg border border-edge bg-subtle p-4 text-sm text-ink-secondary">
            <p className="font-medium text-ink">
              {STUDENT_EXAM_COPY.question.unsupportedTypeTitle}
            </p>
            <p className="mt-1">{STUDENT_EXAM_COPY.question.unsupportedTypeDescription}</p>
          </div>
        )
    }
  }

  return (
    <Card>
      <CardHeader className="border-b border-edge px-5 py-4 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-[15px] font-semibold text-ink sm:text-base">
              {STUDENT_EXAM_COPY.question.counter(question.number, totalQuestions)}
            </span>
            {question.topic ? (
              <span className="text-sm text-ink-secondary">· {question.topic}</span>
            ) : null}
          </div>

          <Button
            variant={isMarkedForReview ? 'warning' : 'outline'}
            size="sm"
            disabled={isLocked}
            aria-pressed={isMarkedForReview}
            onClick={() => onToggleMarkForReview(question.id)}
            className="h-9 text-[13px]"
          >
            <Bookmark
              className={cn('h-4 w-4', isMarkedForReview ? 'fill-current' : '')}
              aria-hidden="true"
            />
            <span>
              {isMarkedForReview
                ? STUDENT_EXAM_COPY.question.markedForReview
                : STUDENT_EXAM_COPY.question.markForReview}
            </span>
          </Button>
        </div>

        {isLocked ? (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-edge bg-subtle px-3.5 py-2.5 text-[13px] font-medium text-ink-secondary">
            <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{STUDENT_EXAM_COPY.question.lockedBanner}</span>
          </div>
        ) : null}
      </CardHeader>

      <CardContent className="px-5 py-6 sm:px-7 sm:py-7">
        <div className="max-w-3xl space-y-6">
          <h1
            id={promptId}
            className="text-lg font-medium leading-[1.6] text-ink sm:text-[20px]"
          >
            {question.prompt}
          </h1>

          {renderQuestionBody()}
        </div>
      </CardContent>
    </Card>
  )
}
