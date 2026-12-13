import { describe, expect, it } from 'vitest'
import { MockExamRepository } from '@/features/student-exam/api/examRepository'
import { DEMO_EXAM_ID } from '@/features/student-exam/data/mockExam'

describe('MockExamRepository', () => {
  it('loads the demo exam with 20 distinct questions and 4 options each', async () => {
    const repo = new MockExamRepository({ simulatedDelayMs: 0 })
    const exam = await repo.getExam(DEMO_EXAM_ID)

    expect(exam.id).toBe(DEMO_EXAM_ID)
    expect(exam.questions).toHaveLength(20)
    expect(exam.durationMinutes).toBe(60)

    const ids = new Set(exam.questions.map((q) => q.id))
    expect(ids.size).toBe(20)

    for (const question of exam.questions) {
      expect(question.options).toHaveLength(4)
    }
  })

  it('persists answers and computes submission summary locally', async () => {
    const repo = new MockExamRepository({ simulatedDelayMs: 0 })

    await repo.saveAnswer({
      attemptId: 'att-test',
      questionId: 'q-01',
      selectedOptionId: 'q-01-b',
    })
    await repo.saveAnswer({
      attemptId: 'att-test',
      questionId: 'q-02',
      selectedOptionId: 'q-02-c',
    })
    await repo.saveAnswer({
      attemptId: 'att-test',
      questionId: 'q-02',
      selectedOptionId: null,
    })

    const summary = await repo.submitAttempt('att-test', {
      markedForReviewCount: 2,
      reason: 'user_confirmed',
    })

    expect(summary.answeredCount).toBe(1)
    expect(summary.unansweredCount).toBe(19)
    expect(summary.markedForReviewCount).toBe(2)
    expect(summary.isDemoSubmission).toBe(true)
  })

  it('propagates simulated save failures cleanly', async () => {
    const repo = new MockExamRepository({
      simulatedDelayMs: 0,
      shouldFailSave: () => true,
    })

    await expect(
      repo.saveAnswer({
        attemptId: 'att-fail',
        questionId: 'q-01',
        selectedOptionId: 'q-01-a',
      }),
    ).rejects.toThrow('Simulated demo save failure')
  })
})
