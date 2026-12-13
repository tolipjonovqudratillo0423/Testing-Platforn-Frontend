import { AlertTriangle, Info } from 'lucide-react'
import { STUDENT_EXAM_COPY } from '@/features/student-exam/constants/copy'
import type { ExamCounts } from '@/features/student-exam/model/examState'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'

interface SubmitDialogProps {
  open: boolean
  examTitle: string
  counts: ExamCounts
  isSubmitting: boolean
  onClose: () => void
  onConfirm: () => void
}

export function SubmitDialog({
  open,
  examTitle,
  counts,
  isSubmitting,
  onClose,
  onConfirm,
}: SubmitDialogProps) {
  const hasWarnings = counts.unanswered > 0 || counts.markedForReview > 0

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{STUDENT_EXAM_COPY.submitDialog.title}</DialogTitle>
          <DialogDescription>
            {examTitle} — {STUDENT_EXAM_COPY.submitDialog.description}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-edge bg-canvas p-3">
            <div className="text-xl font-semibold tabular-nums text-ink">{counts.total}</div>
            <div className="mt-0.5 text-[13px] text-ink-secondary">
              {STUDENT_EXAM_COPY.submitDialog.totalLabel}
            </div>
          </div>
          <div className="rounded-lg border border-success-border bg-success-bg p-3">
            <div className="text-xl font-semibold tabular-nums text-success">{counts.answered}</div>
            <div className="mt-0.5 text-[13px] text-ink-secondary">
              {STUDENT_EXAM_COPY.submitDialog.answeredLabel}
            </div>
          </div>
          <div className="rounded-lg border border-edge bg-canvas p-3">
            <div className="text-xl font-semibold tabular-nums text-ink">{counts.unanswered}</div>
            <div className="mt-0.5 text-[13px] text-ink-secondary">
              {STUDENT_EXAM_COPY.submitDialog.unansweredLabel}
            </div>
          </div>
          <div className="rounded-lg border border-warning-border bg-warning-bg p-3">
            <div className="text-xl font-semibold tabular-nums text-warning">
              {counts.markedForReview}
            </div>
            <div className="mt-0.5 text-[13px] text-ink-secondary">
              {STUDENT_EXAM_COPY.submitDialog.markedLabel}
            </div>
          </div>
        </div>

        {hasWarnings ? (
          <div className="flex items-start gap-2.5 rounded-lg border border-warning-border bg-warning-bg p-3.5 text-[13px] leading-relaxed text-warning">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div className="space-y-1 font-medium">
              {counts.unanswered > 0 ? (
                <p>{STUDENT_EXAM_COPY.submitDialog.unansweredWarning(counts.unanswered)}</p>
              ) : null}
              {counts.markedForReview > 0 ? (
                <p>{STUDENT_EXAM_COPY.submitDialog.markedWarning(counts.markedForReview)}</p>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="flex items-start gap-2.5 rounded-lg border border-info-border bg-info-bg p-3.5 text-[13px] leading-relaxed text-info">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{STUDENT_EXAM_COPY.submitDialog.demoDisclaimerTitle}</p>
            <p className="mt-0.5 opacity-95">{STUDENT_EXAM_COPY.submitDialog.demoDisclaimerBody}</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            {STUDENT_EXAM_COPY.submitDialog.cancelButton}
          </Button>
          <Button onClick={onConfirm} disabled={isSubmitting}>
            {isSubmitting
              ? STUDENT_EXAM_COPY.submitDialog.submittingButton
              : STUDENT_EXAM_COPY.submitDialog.confirmButton}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
