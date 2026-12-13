export type QuestionType =
  | 'single_choice'
  | 'multiple_choice'
  | 'true_false'
  | 'short_answer'
  | 'long_answer'

export interface AnswerOption {
  id: string
  label: string
  text: string
}

export interface BaseQuestion {
  id: string
  number: number
  type: QuestionType
  prompt: string
  topic?: string
  points?: number
}

export interface SingleChoiceQuestion extends BaseQuestion {
  type: 'single_choice'
  options: readonly AnswerOption[]
}

/**
 * Discriminated union designed to accommodate future question types
 * (multiple_choice, true_false, short_answer, long_answer, image_based)
 * without refactoring the surrounding exam shell.
 */
export type ExamQuestion = SingleChoiceQuestion

export interface CandidateInfo {
  id: string
  fullName: string
  studentCode: string
  gradeLabel: string
  schoolName: string
}

export interface Exam {
  id: string
  title: string
  subject: string
  grade: string
  durationMinutes: number
  totalQuestions: number
  instructions: readonly string[]
  questions: readonly ExamQuestion[]
  candidate: CandidateInfo
  isDemo: boolean
}

export type AttemptStatus = 'in_progress' | 'submitted' | 'expired'

export type SaveState = 'idle' | 'saving' | 'saved' | 'error'

export interface Attempt {
  id: string
  examId: string
  candidateId: string
  startedAt: string
  remainingSeconds: number
  answers: Record<string, string>
  markedForReview: Record<string, boolean>
  status: AttemptStatus
  submittedAt?: string
}

export interface SaveAnswerInput {
  attemptId: string
  questionId: string
  selectedOptionId: string | null
}

export type SubmissionReason = 'user_confirmed' | 'time_expired'

export interface SubmissionSummary {
  attemptId: string
  examId: string
  submittedAt: string
  totalQuestions: number
  answeredCount: number
  unansweredCount: number
  markedForReviewCount: number
  isDemoSubmission: true
  reason: SubmissionReason
}

export type PaletteFilter = 'all' | 'unanswered' | 'marked'
