import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { defaultExamRepository, type ExamRepository } from '@/features/student-exam/api/examRepository'
import { DEMO_EXAM_ID } from '@/features/student-exam/data/mockExam'
import {
  canNavigateNext,
  canNavigatePrevious,
  examSessionReducer,
  getExamCounts,
  INITIAL_EXAM_SESSION_STATE,
  isSessionLocked,
} from '@/features/student-exam/model/examState'
import type { SaveAnswerInput, SubmissionReason } from '@/features/student-exam/model/types'

export interface UseDemoExamOptions {
  examId?: string
  repository?: ExamRepository
}

function createDemoAttemptId(): string {
  return `demo-${Date.now().toString(36)}`
}

export function useDemoExam({
  examId = DEMO_EXAM_ID,
  repository = defaultExamRepository,
}: UseDemoExamOptions = {}) {
  const [state, dispatch] = useReducer(examSessionReducer, INITIAL_EXAM_SESSION_STATE)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadNonce, setReloadNonce] = useState(0)
  const [lastFailedInput, setLastFailedInput] = useState<SaveAnswerInput | null>(null)

  const saveSeqRef = useRef(0)
  const autoSubmittedRef = useRef(false)

  useEffect(() => {
    let active = true
    autoSubmittedRef.current = false

    repository
      .getExam(examId)
      .then((exam) => {
        if (!active) return
        setLastFailedInput(null)
        setLoadError(null)
        dispatch({
          type: 'INIT_EXAM',
          exam,
          attemptId: createDemoAttemptId(),
        })
        setIsLoading(false)
      })
      .catch((error: unknown) => {
        if (!active) return
        const message =
          error instanceof Error ? error.message : 'Unable to load examination data.'
        setLoadError(message)
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [examId, repository, reloadNonce])

  // Demonstration countdown interval: persists across question switches
  // and cleans up on unmount or when the attempt leaves in_progress.
  useEffect(() => {
    if (isLoading || !state.exam || state.status !== 'in_progress') {
      return
    }

    const intervalId = window.setInterval(() => {
      dispatch({ type: 'TICK_TIMER' })
    }, 1000)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [isLoading, state.exam, state.status])

  const counts = useMemo(() => {
    if (!state.exam) {
      return { total: 0, answered: 0, unanswered: 0, markedForReview: 0 }
    }
    return getExamCounts(state.exam.questions, state.answers, state.markedForReview)
  }, [state.exam, state.answers, state.markedForReview])

  const finalizeSubmission = useCallback(
    async (reason: SubmissionReason) => {
      if (!state.exam || isSessionLocked(state.status) || state.isSubmitting) {
        return
      }

      dispatch({ type: 'SET_SUBMITTING', isSubmitting: true })

      try {
        const summary = await repository.submitAttempt(state.attemptId, {
          reason,
          markedForReviewCount: counts.markedForReview,
          answersSnapshot: state.answers,
        })

        dispatch({
          type: 'MARK_SUBMITTED',
          summary,
          status: reason === 'time_expired' ? 'expired' : 'submitted',
        })
      } catch {
        dispatch({ type: 'SET_SUBMITTING', isSubmitting: false })
      }
    },
    [
      counts.markedForReview,
      repository,
      state.answers,
      state.attemptId,
      state.exam,
      state.isSubmitting,
      state.status,
    ],
  )

  // Automatically lock and summarize when demo timer reaches 00:00.
  useEffect(() => {
    if (
      !isLoading &&
      state.exam &&
      state.status === 'in_progress' &&
      state.remainingSeconds === 0 &&
      !autoSubmittedRef.current
    ) {
      autoSubmittedRef.current = true
      void finalizeSubmission('time_expired')
    }
  }, [finalizeSubmission, isLoading, state.exam, state.remainingSeconds, state.status])

  const persistAnswer = useCallback(
    async (input: SaveAnswerInput) => {
      const seq = ++saveSeqRef.current
      dispatch({
        type: 'SET_SAVE_STATE',
        saveState: 'saving',
        questionId: input.questionId,
        error: null,
      })

      try {
        await repository.saveAnswer(input)
        if (seq !== saveSeqRef.current) return
        setLastFailedInput(null)
        dispatch({
          type: 'SET_SAVE_STATE',
          saveState: 'saved',
          questionId: input.questionId,
          error: null,
        })
      } catch (error: unknown) {
        if (seq !== saveSeqRef.current) return
        setLastFailedInput(input)
        dispatch({
          type: 'SET_SAVE_STATE',
          saveState: 'error',
          questionId: input.questionId,
          error: error instanceof Error ? error.message : 'Save failed',
        })
      }
    },
    [repository],
  )

  const selectAnswer = useCallback(
    (questionId: string, optionId: string | null) => {
      if (isSessionLocked(state.status)) return
      dispatch({ type: 'SELECT_ANSWER', questionId, optionId })
      void persistAnswer({
        attemptId: state.attemptId,
        questionId,
        selectedOptionId: optionId,
      })
    },
    [persistAnswer, state.attemptId, state.status],
  )

  const retryLastSave = useCallback(() => {
    if (!lastFailedInput || isSessionLocked(state.status)) return
    void persistAnswer(lastFailedInput)
  }, [lastFailedInput, persistAnswer, state.status])

  const toggleMarkForReview = useCallback(
    (questionId: string) => {
      if (isSessionLocked(state.status)) return
      dispatch({ type: 'TOGGLE_MARK_FOR_REVIEW', questionId })
    },
    [state.status],
  )

  const goToQuestion = useCallback((index: number) => {
    dispatch({ type: 'GO_TO_QUESTION', index })
  }, [])

  const goNext = useCallback(() => {
    dispatch({ type: 'NEXT_QUESTION' })
  }, [])

  const goPrev = useCallback(() => {
    dispatch({ type: 'PREV_QUESTION' })
  }, [])

  const openSubmitDialog = useCallback(() => {
    dispatch({ type: 'OPEN_SUBMIT_DIALOG' })
  }, [])

  const closeSubmitDialog = useCallback(() => {
    dispatch({ type: 'CLOSE_SUBMIT_DIALOG' })
  }, [])

  const confirmSubmit = useCallback(() => {
    void finalizeSubmission('user_confirmed')
  }, [finalizeSubmission])

  const resetDemo = useCallback(() => {
    if (!state.exam) {
      setIsLoading(true)
      setLoadError(null)
      setReloadNonce((n) => n + 1)
      return
    }
    autoSubmittedRef.current = false
    setLastFailedInput(null)
    saveSeqRef.current += 1
    dispatch({
      type: 'RESET_DEMO',
      exam: state.exam,
      attemptId: createDemoAttemptId(),
    })
  }, [state.exam])

  const reloadExam = useCallback(() => {
    setIsLoading(true)
    setLoadError(null)
    setReloadNonce((n) => n + 1)
  }, [])

  const totalQuestions = state.exam?.questions.length ?? 0
  const currentQuestion = state.exam?.questions[state.currentQuestionIndex] ?? null
  const isLocked = isSessionLocked(state.status)

  return {
    exam: state.exam,
    attemptId: state.attemptId,
    isLoading,
    loadError,
    currentQuestion,
    currentQuestionIndex: state.currentQuestionIndex,
    totalQuestions,
    answers: state.answers,
    markedForReview: state.markedForReview,
    remainingSeconds: state.remainingSeconds,
    status: state.status,
    isLocked,
    saveState: state.saveState,
    lastSaveError: state.lastSaveError,
    canRetrySave: Boolean(lastFailedInput) && state.saveState === 'error' && !isLocked,
    counts,
    canGoPrev: canNavigatePrevious(state.currentQuestionIndex),
    canGoNext: canNavigateNext(state.currentQuestionIndex, totalQuestions),
    isSubmitDialogOpen: state.isSubmitDialogOpen,
    isSubmitting: state.isSubmitting,
    submissionSummary: state.submissionSummary,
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
  }
}
