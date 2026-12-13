import type {
  AttemptStatus,
  Exam,
  ExamQuestion,
  SaveState,
  SubmissionSummary,
} from '@/features/student-exam/model/types'

export interface ExamCounts {
  total: number
  answered: number
  unanswered: number
  markedForReview: number
}

export interface QuestionStatusFlags {
  isCurrent: boolean
  isAnswered: boolean
  isMarkedForReview: boolean
}

export interface ExamSessionState {
  exam: Exam | null
  attemptId: string
  currentQuestionIndex: number
  answers: Record<string, string>
  markedForReview: Record<string, boolean>
  remainingSeconds: number
  status: AttemptStatus
  saveState: SaveState
  lastSaveError: string | null
  lastSavedQuestionId: string | null
  isSubmitDialogOpen: boolean
  isSubmitting: boolean
  submissionSummary: SubmissionSummary | null
}

export type ExamSessionAction =
  | { type: 'INIT_EXAM'; exam: Exam; attemptId: string }
  | { type: 'GO_TO_QUESTION'; index: number }
  | { type: 'NEXT_QUESTION' }
  | { type: 'PREV_QUESTION' }
  | { type: 'SELECT_ANSWER'; questionId: string; optionId: string | null }
  | { type: 'TOGGLE_MARK_FOR_REVIEW'; questionId: string }
  | { type: 'TICK_TIMER' }
  | {
      type: 'SET_SAVE_STATE'
      saveState: SaveState
      questionId?: string | null
      error?: string | null
    }
  | { type: 'OPEN_SUBMIT_DIALOG' }
  | { type: 'CLOSE_SUBMIT_DIALOG' }
  | { type: 'SET_SUBMITTING'; isSubmitting: boolean }
  | { type: 'MARK_SUBMITTED'; summary: SubmissionSummary; status: AttemptStatus }
  | { type: 'RESET_DEMO'; exam: Exam; attemptId: string }

export const INITIAL_EXAM_SESSION_STATE: ExamSessionState = {
  exam: null,
  attemptId: '',
  currentQuestionIndex: 0,
  answers: {},
  markedForReview: {},
  remainingSeconds: 0,
  status: 'in_progress',
  saveState: 'idle',
  lastSaveError: null,
  lastSavedQuestionId: null,
  isSubmitDialogOpen: false,
  isSubmitting: false,
  submissionSummary: null,
}

export function clampQuestionIndex(index: number, totalQuestions: number): number {
  if (totalQuestions <= 0) return 0
  return Math.max(0, Math.min(index, totalQuestions - 1))
}

export function canNavigatePrevious(currentIndex: number): boolean {
  return currentIndex > 0
}

export function canNavigateNext(currentIndex: number, totalQuestions: number): boolean {
  return totalQuestions > 0 && currentIndex < totalQuestions - 1
}

export function isSessionLocked(status: AttemptStatus): boolean {
  return status === 'submitted' || status === 'expired'
}

export function getExamCounts(
  questions: readonly ExamQuestion[],
  answers: Record<string, string>,
  markedForReview: Record<string, boolean>,
): ExamCounts {
  const total = questions.length
  let answered = 0
  let marked = 0

  for (const question of questions) {
    if (answers[question.id]) {
      answered += 1
    }
    if (markedForReview[question.id]) {
      marked += 1
    }
  }

  return {
    total,
    answered,
    unanswered: total - answered,
    markedForReview: marked,
  }
}

export function getQuestionStatusFlags(
  questionId: string,
  index: number,
  currentQuestionIndex: number,
  answers: Record<string, string>,
  markedForReview: Record<string, boolean>,
): QuestionStatusFlags {
  return {
    isCurrent: index === currentQuestionIndex,
    isAnswered: Boolean(answers[questionId]),
    isMarkedForReview: Boolean(markedForReview[questionId]),
  }
}

export function formatTimeMMSS(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safeSeconds / 60)
  const seconds = safeSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function examSessionReducer(
  state: ExamSessionState,
  action: ExamSessionAction,
): ExamSessionState {
  switch (action.type) {
    case 'INIT_EXAM':
    case 'RESET_DEMO': {
      return {
        ...INITIAL_EXAM_SESSION_STATE,
        exam: action.exam,
        attemptId: action.attemptId,
        remainingSeconds: action.exam.durationMinutes * 60,
      }
    }

    case 'GO_TO_QUESTION': {
      const total = state.exam?.questions.length ?? 0
      return {
        ...state,
        currentQuestionIndex: clampQuestionIndex(action.index, total),
      }
    }

    case 'NEXT_QUESTION': {
      const total = state.exam?.questions.length ?? 0
      if (!canNavigateNext(state.currentQuestionIndex, total)) {
        return state
      }
      return {
        ...state,
        currentQuestionIndex: state.currentQuestionIndex + 1,
      }
    }

    case 'PREV_QUESTION': {
      if (!canNavigatePrevious(state.currentQuestionIndex)) {
        return state
      }
      return {
        ...state,
        currentQuestionIndex: state.currentQuestionIndex - 1,
      }
    }

    case 'SELECT_ANSWER': {
      if (isSessionLocked(state.status)) {
        return state
      }
      const nextAnswers = { ...state.answers }
      if (action.optionId === null) {
        delete nextAnswers[action.questionId]
      } else {
        nextAnswers[action.questionId] = action.optionId
      }
      return {
        ...state,
        answers: nextAnswers,
      }
    }

    case 'TOGGLE_MARK_FOR_REVIEW': {
      if (isSessionLocked(state.status)) {
        return state
      }
      const nextMarked = { ...state.markedForReview }
      if (nextMarked[action.questionId]) {
        delete nextMarked[action.questionId]
      } else {
        nextMarked[action.questionId] = true
      }
      return {
        ...state,
        markedForReview: nextMarked,
      }
    }

    case 'TICK_TIMER': {
      if (isSessionLocked(state.status) || state.remainingSeconds <= 0) {
        return state
      }
      return {
        ...state,
        remainingSeconds: state.remainingSeconds - 1,
      }
    }

    case 'SET_SAVE_STATE': {
      return {
        ...state,
        saveState: action.saveState,
        lastSavedQuestionId:
          action.questionId !== undefined ? action.questionId : state.lastSavedQuestionId,
        lastSaveError: action.error !== undefined ? action.error : null,
      }
    }

    case 'OPEN_SUBMIT_DIALOG': {
      if (isSessionLocked(state.status)) {
        return state
      }
      return {
        ...state,
        isSubmitDialogOpen: true,
      }
    }

    case 'CLOSE_SUBMIT_DIALOG': {
      if (state.isSubmitting) {
        return state
      }
      return {
        ...state,
        isSubmitDialogOpen: false,
      }
    }

    case 'SET_SUBMITTING': {
      return {
        ...state,
        isSubmitting: action.isSubmitting,
      }
    }

    case 'MARK_SUBMITTED': {
      return {
        ...state,
        status: action.status,
        isSubmitDialogOpen: false,
        isSubmitting: false,
        submissionSummary: action.summary,
      }
    }

    default: {
      return state
    }
  }
}
