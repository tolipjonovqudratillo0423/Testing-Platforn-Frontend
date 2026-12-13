import { useEffect, useState } from 'react'
import { AlertCircle, ArrowLeft, Loader2, RotateCcw } from 'lucide-react'
import { DemoSubmissionResult } from '@/features/student-exam/components/DemoSubmissionResult'
import { ExamHeader } from '@/features/student-exam/components/ExamHeader'
import { ExamNavigation } from '@/features/student-exam/components/ExamNavigation'
import { QuestionCard } from '@/features/student-exam/components/QuestionCard'
import { QuestionPalette } from '@/features/student-exam/components/QuestionPalette'
import { SubmitDialog } from '@/features/student-exam/components/SubmitDialog'
import { STUDENT_EXAM_COPY } from '@/features/student-exam/constants/copy'
import { useDemoExam, type UseDemoExamOptions } from '@/features/student-exam/hooks/useDemoExam'
import { StudentExamLayout } from '@/layouts/StudentExamLayout'
import { BrandMark } from '@/shared/components/BrandMark'
import { ThemeToggle } from '@/shared/components/ThemeToggle'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent } from '@/shared/components/ui/card'

export function StudentExamPage(options: UseDemoExamOptions) {
  const {
    exam,
    isLoading,
    loadError,
    currentQuestion,
    currentQuestionIndex,
    totalQuestions,
    answers,
    markedForReview,
    remainingSeconds,
    status,
    isLocked,
    saveState,
    canRetrySave,
    counts,
    canGoPrev,
    canGoNext,
    isSubmitDialogOpen,
    isSubmitting,
    submissionSummary,
    selectAnswer,
    retryLastSave,
    toggleMarkForReview,
    goToQuestion,
    goNext,
    goPrev,
    openSubmitDialog,
    closeSubmitDialog,
    confirmSubmit,
    resetDemo,
    reloadExam,
  } = useDemoExam(options)

  const [isMobilePaletteOpen, setIsMobilePaletteOpen] = useState(false)
  const [isReviewingLocked, setIsReviewingLocked] = useState(false)

  useEffect(() => {
    if (!isMobilePaletteOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobilePaletteOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMobilePaletteOpen])

  const handleResetDemo = () => {
    setIsReviewingLocked(false)
    setIsMobilePaletteOpen(false)
    resetDemo()
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas px-4 text-ink">
        <BrandMark className="h-10 w-10" />
        <div className="flex items-center gap-2 text-sm font-medium text-ink-secondary">
          <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
          <span>{STUDENT_EXAM_COPY.loading.title}</span>
        </div>
      </div>
    )
  }

  if (loadError || !exam || !currentQuestion) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-ink">
        <div className="absolute right-4 top-4">
          <ThemeToggle />
        </div>
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center gap-4 pt-6 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-danger-border bg-danger-bg text-danger">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h1 className="text-base font-semibold text-ink">
                {STUDENT_EXAM_COPY.loading.errorTitle}
              </h1>
              <p className="text-sm text-ink-secondary">{loadError}</p>
            </div>
            <Button onClick={reloadExam}>{STUDENT_EXAM_COPY.loading.retryButton}</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const header = (
    <ExamHeader
      exam={exam}
      remainingSeconds={remainingSeconds}
      isExpired={status === 'expired'}
      saveState={saveState}
      canRetrySave={canRetrySave}
      onRetrySave={retryLastSave}
      answeredCount={counts.answered}
      totalQuestions={totalQuestions}
      isMobilePaletteOpen={isMobilePaletteOpen}
      onToggleMobilePalette={() => setIsMobilePaletteOpen((prev) => !prev)}
    />
  )

  if (submissionSummary && !isReviewingLocked) {
    return (
      <div className="flex min-h-screen flex-col bg-canvas text-ink">
        {header}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
          <DemoSubmissionResult
            exam={exam}
            summary={submissionSummary}
            onReviewAnswers={() => setIsReviewingLocked(true)}
            onResetDemo={handleResetDemo}
          />
        </main>
      </div>
    )
  }

  const paletteNode = (
    <QuestionPalette
      questions={exam.questions}
      currentQuestionIndex={currentQuestionIndex}
      answers={answers}
      markedForReview={markedForReview}
      counts={counts}
      isLocked={isLocked}
      onSelectQuestion={goToQuestion}
      onOpenSubmitDialog={openSubmitDialog}
    />
  )

  return (
    <>
      <StudentExamLayout
        header={header}
        main={
          <div className="flex flex-col gap-4">
            {submissionSummary && isReviewingLocked ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-edge bg-surface px-4 py-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsReviewingLocked(false)}
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{STUDENT_EXAM_COPY.submissionSummary.returnToSummaryButton}</span>
                </Button>
                <Button size="sm" onClick={handleResetDemo}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{STUDENT_EXAM_COPY.submissionSummary.resetDemoButton}</span>
                </Button>
              </div>
            ) : null}

            <QuestionCard
              question={currentQuestion}
              totalQuestions={totalQuestions}
              selectedOptionId={answers[currentQuestion.id] ?? null}
              isMarkedForReview={Boolean(markedForReview[currentQuestion.id])}
              isLocked={isLocked}
              onSelectOption={selectAnswer}
              onToggleMarkForReview={toggleMarkForReview}
            />

            <ExamNavigation
              currentNumber={currentQuestion.number}
              totalQuestions={totalQuestions}
              canGoPrev={canGoPrev}
              canGoNext={canGoNext}
              isLocked={isLocked}
              onPrev={goPrev}
              onNext={goNext}
              onOpenSubmitDialog={openSubmitDialog}
              onOpenMobilePalette={() => setIsMobilePaletteOpen(true)}
            />
          </div>
        }
        sidebar={<div className="hidden lg:block">{paletteNode}</div>}
      />

      {/* Mobile / Tablet collapsible Question Navigator drawer */}
      {isMobilePaletteOpen ? (
        <div
          id="mobile-question-navigator"
          role="dialog"
          aria-modal="true"
          aria-label={STUDENT_EXAM_COPY.palette.title}
          className="fixed inset-0 z-50 flex justify-end lg:hidden"
        >
          <button
            type="button"
            aria-label={STUDENT_EXAM_COPY.palette.closePanel}
            onClick={() => setIsMobilePaletteOpen(false)}
            className="fixed inset-0 bg-slate-950/55 cursor-pointer"
          />
          <div className="relative z-10 h-full w-full max-w-sm overflow-y-auto border-l border-edge bg-canvas p-4 shadow-xl">
            <QuestionPalette
              questions={exam.questions}
              currentQuestionIndex={currentQuestionIndex}
              answers={answers}
              markedForReview={markedForReview}
              counts={counts}
              isLocked={isLocked}
              onSelectQuestion={goToQuestion}
              onOpenSubmitDialog={() => {
                setIsMobilePaletteOpen(false)
                openSubmitDialog()
              }}
              onCloseMobile={() => setIsMobilePaletteOpen(false)}
            />
          </div>
        </div>
      ) : null}

      <SubmitDialog
        open={isSubmitDialogOpen}
        examTitle={exam.title}
        counts={counts}
        isSubmitting={isSubmitting}
        onClose={closeSubmitDialog}
        onConfirm={confirmSubmit}
      />
    </>
  )
}
