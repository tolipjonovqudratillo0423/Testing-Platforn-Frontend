import { DEMO_EXAM_ID, MOCK_DEMO_EXAM } from '@/features/student-exam/data/mockExam'
import type {
  Exam,
  SaveAnswerInput,
  SubmissionReason,
  SubmissionSummary,
} from '@/features/student-exam/model/types'

export interface SubmitAttemptOptions {
  reason?: SubmissionReason
  markedForReviewCount?: number
  answersSnapshot?: Record<string, string>
}

export interface ExamRepository {
  getExam(examId: string): Promise<Exam>
  saveAnswer(input: SaveAnswerInput): Promise<void>
  submitAttempt(
    attemptId: string,
    options?: SubmitAttemptOptions,
  ): Promise<SubmissionSummary>
}

export interface MockExamRepositoryConfig {
  simulatedDelayMs?: number
  shouldFailSave?: (input: SaveAnswerInput) => boolean
}

function delay(ms: number): Promise<void> {
  if (ms <= 0) {
    return Promise.resolve()
  }
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

/**
 * In-memory demonstration repository.
 * Replace with a FastAPI HTTP adapter implementing ExamRepository in later tasks.
 */
export class MockExamRepository implements ExamRepository {
  private readonly simulatedDelayMs: number
  private readonly shouldFailSave?: (input: SaveAnswerInput) => boolean
  private readonly attemptAnswers = new Map<string, Record<string, string>>()
  private readonly attemptExamIds = new Map<string, string>()

  constructor(config: MockExamRepositoryConfig = {}) {
    this.simulatedDelayMs = config.simulatedDelayMs ?? 180
    this.shouldFailSave = config.shouldFailSave
  }

  async getExam(examId: string): Promise<Exam> {
    await delay(Math.min(this.simulatedDelayMs, 120))
    if (examId !== DEMO_EXAM_ID) {
      throw new Error(`Demo exam "${examId}" was not found.`)
    }
    return MOCK_DEMO_EXAM
  }

  async saveAnswer(input: SaveAnswerInput): Promise<void> {
    await delay(this.simulatedDelayMs)

    if (this.shouldFailSave?.(input)) {
      throw new Error('Simulated demo save failure')
    }

    const existing = this.attemptAnswers.get(input.attemptId) ?? {}
    const updated = { ...existing }
    if (input.selectedOptionId === null) {
      delete updated[input.questionId]
    } else {
      updated[input.questionId] = input.selectedOptionId
    }
    this.attemptAnswers.set(input.attemptId, updated)
    this.attemptExamIds.set(input.attemptId, DEMO_EXAM_ID)
  }

  async submitAttempt(
    attemptId: string,
    options: SubmitAttemptOptions = {},
  ): Promise<SubmissionSummary> {
    await delay(this.simulatedDelayMs)

    const examId = this.attemptExamIds.get(attemptId) ?? DEMO_EXAM_ID
    const persistedAnswers = this.attemptAnswers.get(attemptId) ?? {}
    const answers = options.answersSnapshot ?? persistedAnswers
    const totalQuestions = MOCK_DEMO_EXAM.questions.length

    let answeredCount = 0
    for (const question of MOCK_DEMO_EXAM.questions) {
      if (answers[question.id]) {
        answeredCount += 1
      }
    }

    return {
      attemptId,
      examId,
      submittedAt: new Date().toISOString(),
      totalQuestions,
      answeredCount,
      unansweredCount: totalQuestions - answeredCount,
      markedForReviewCount: options.markedForReviewCount ?? 0,
      isDemoSubmission: true,
      reason: options.reason ?? 'user_confirmed',
    }
  }

  clearAttempt(attemptId: string): void {
    this.attemptAnswers.delete(attemptId)
    this.attemptExamIds.delete(attemptId)
  }
}

export const defaultExamRepository: ExamRepository = new MockExamRepository()
