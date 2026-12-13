import { CheckCircle2, Clock, Eye, Info, RotateCcw } from 'lucide-react'
import { STUDENT_EXAM_COPY } from '@/features/student-exam/constants/copy'
import type { Exam, SubmissionSummary } from '@/features/student-exam/model/types'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/shared/components/ui/card'

interface DemoSubmissionResultProps {
  exam: Exam
  summary: SubmissionSummary
  onReviewAnswers: () => void
  onResetDemo: () => void
}

export function DemoSubmissionResult({
  exam,
  summary,
  onReviewAnswers,
  onResetDemo,
}: DemoSubmissionResultProps) {
  const isExpired = summary.reason === 'time_expired'
  const formattedTime = new Date(summary.submittedAt).toLocaleTimeString('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader className="border-b border-edge pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={
                isExpired
                  ? 'flex h-10 w-10 items-center justify-center rounded-xl border border-warning-border bg-warning-bg text-warning'
                  : 'flex h-10 w-10 items-center justify-center rounded-xl border border-success-border bg-success-bg text-success'
              }
            >
              {isExpired ? (
                <Clock className="h-5 w-5" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <CardTitle>
                {isExpired
                  ? STUDENT_EXAM_COPY.submissionSummary.titleExpired
                  : STUDENT_EXAM_COPY.submissionSummary.titleSubmitted}
              </CardTitle>
              <p className="mt-0.5 text-sm text-ink-secondary">
                {exam.title} · {exam.subject} · {exam.grade}
              </p>
            </div>
          </div>

          <Badge variant="neutral">{STUDENT_EXAM_COPY.platform.demoModeBadge}</Badge>
        </div>

        <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
          {isExpired
            ? STUDENT_EXAM_COPY.submissionSummary.subtitleExpired
            : STUDENT_EXAM_COPY.submissionSummary.subtitleSubmitted}
        </p>
      </CardHeader>

      <CardContent className="space-y-5 pt-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-edge bg-canvas p-3.5">
            <div className="text-xl font-semibold tabular-nums text-ink">
              {summary.totalQuestions}
            </div>
            <div className="mt-0.5 text-[13px] text-ink-secondary">
              {STUDENT_EXAM_COPY.submitDialog.totalLabel}
            </div>
          </div>
          <div className="rounded-lg border border-success-border bg-success-bg p-3.5">
            <div className="text-xl font-semibold tabular-nums text-success">
              {summary.answeredCount}
            </div>
            <div className="mt-0.5 text-[13px] text-ink-secondary">
              {STUDENT_EXAM_COPY.submitDialog.answeredLabel}
            </div>
          </div>
          <div className="rounded-lg border border-edge bg-canvas p-3.5">
            <div className="text-xl font-semibold tabular-nums text-ink">
              {summary.unansweredCount}
            </div>
            <div className="mt-0.5 text-[13px] text-ink-secondary">
              {STUDENT_EXAM_COPY.submitDialog.unansweredLabel}
            </div>
          </div>
          <div className="rounded-lg border border-warning-border bg-warning-bg p-3.5">
            <div className="text-xl font-semibold tabular-nums text-warning">
              {summary.markedForReviewCount}
            </div>
            <div className="mt-0.5 text-[13px] text-ink-secondary">
              {STUDENT_EXAM_COPY.submitDialog.markedLabel}
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-3 rounded-xl border border-edge bg-canvas p-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-[13px] text-ink-secondary">
              {STUDENT_EXAM_COPY.submissionSummary.attemptIdLabel}
            </dt>
            <dd className="mt-0.5 font-mono text-[13px] font-medium text-ink">
              {summary.attemptId}
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-ink-secondary">
              {STUDENT_EXAM_COPY.submissionSummary.submittedAtLabel}
            </dt>
            <dd className="mt-0.5 font-medium tabular-nums text-ink">{formattedTime}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-ink-secondary">
              {STUDENT_EXAM_COPY.submissionSummary.statusLabel}
            </dt>
            <dd className="mt-0.5 font-medium text-ink">
              {isExpired
                ? STUDENT_EXAM_COPY.submissionSummary.statusTimeExpired
                : STUDENT_EXAM_COPY.submissionSummary.statusUserConfirmed}
            </dd>
          </div>
        </dl>

        <div className="flex items-start gap-2.5 rounded-xl border border-info-border bg-info-bg p-4 text-[13px] leading-relaxed text-info">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{STUDENT_EXAM_COPY.submissionSummary.localNoticeTitle}</p>
            <p className="mt-0.5 opacity-95">
              {STUDENT_EXAM_COPY.submissionSummary.localNoticeBody}
            </p>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex-wrap justify-between gap-3 border-t border-edge pt-5">
        <Button variant="outline" onClick={onReviewAnswers}>
          <Eye className="h-4 w-4" aria-hidden="true" />
          <span>{STUDENT_EXAM_COPY.submissionSummary.reviewReadOnlyButton}</span>
        </Button>
        <Button onClick={onResetDemo}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{STUDENT_EXAM_COPY.submissionSummary.resetDemoButton}</span>
        </Button>
      </CardFooter>
    </Card>
  )
}
