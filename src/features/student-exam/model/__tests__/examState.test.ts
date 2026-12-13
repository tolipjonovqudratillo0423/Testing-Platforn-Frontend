import { describe, expect, it } from 'vitest'
import { MOCK_DEMO_EXAM } from '@/features/student-exam/data/mockExam'
import {
  canNavigateNext,
  canNavigatePrevious,
  clampQuestionIndex,
  examSessionReducer,
  formatTimeMMSS,
  getExamCounts,
  getQuestionStatusFlags,
  INITIAL_EXAM_SESSION_STATE,
} from '@/features/student-exam/model/examState'

describe('examState utilities', () => {
  it('formats remaining seconds as MM:SS', () => {
    expect(formatTimeMMSS(3600)).toBe('60:00')
    expect(formatTimeMMSS(305)).toBe('05:05')
    expect(formatTimeMMSS(59)).toBe('00:59')
    expect(formatTimeMMSS(0)).toBe('00:00')
    expect(formatTimeMMSS(-12)).toBe('00:00')
  })

  it('clamps question index and checks navigation boundaries', () => {
    expect(clampQuestionIndex(-5, 20)).toBe(0)
    expect(clampQuestionIndex(25, 20)).toBe(19)
    expect(clampQuestionIndex(4, 20)).toBe(4)
    expect(clampQuestionIndex(2, 0)).toBe(0)

    expect(canNavigatePrevious(0)).toBe(false)
    expect(canNavigatePrevious(1)).toBe(true)
    expect(canNavigateNext(18, 20)).toBe(true)
    expect(canNavigateNext(19, 20)).toBe(false)
  })

  it('computes answered, unanswered, and marked counts accurately', () => {
    const counts = getExamCounts(
      MOCK_DEMO_EXAM.questions,
      { 'q-01': 'q-01-b', 'q-02': 'q-02-c' },
      { 'q-02': true, 'q-05': true },
    )

    expect(counts).toEqual({
      total: 20,
      answered: 2,
      unanswered: 18,
      markedForReview: 2,
    })

    expect(
      getQuestionStatusFlags(
        'q-02',
        1,
        1,
        { 'q-02': 'q-02-c' },
        { 'q-02': true },
      ),
    ).toEqual({
      isCurrent: true,
      isAnswered: true,
      isMarkedForReview: true,
    })
  })
})

describe('examSessionReducer', () => {
  it('initializes exam duration and preserves remaining time across question navigation', () => {
    let state = examSessionReducer(INITIAL_EXAM_SESSION_STATE, {
      type: 'INIT_EXAM',
      exam: MOCK_DEMO_EXAM,
      attemptId: 'att-1',
    })

    expect(state.remainingSeconds).toBe(3600)
    expect(state.currentQuestionIndex).toBe(0)

    state = examSessionReducer(state, { type: 'TICK_TIMER' })
    state = examSessionReducer(state, { type: 'TICK_TIMER' })
    expect(state.remainingSeconds).toBe(3598)

    state = examSessionReducer(state, { type: 'NEXT_QUESTION' })
    expect(state.currentQuestionIndex).toBe(1)
    expect(state.remainingSeconds).toBe(3598)

    state = examSessionReducer(state, { type: 'GO_TO_QUESTION', index: 19 })
    expect(state.currentQuestionIndex).toBe(19)
    expect(state.remainingSeconds).toBe(3598)

    state = examSessionReducer(state, { type: 'PREV_QUESTION' })
    expect(state.currentQuestionIndex).toBe(18)
  })

  it('locks answer changes and review marks once submitted', () => {
    let state = examSessionReducer(INITIAL_EXAM_SESSION_STATE, {
      type: 'INIT_EXAM',
      exam: MOCK_DEMO_EXAM,
      attemptId: 'att-2',
    })

    state = examSessionReducer(state, {
      type: 'SELECT_ANSWER',
      questionId: 'q-01',
      optionId: 'q-01-b',
    })
    expect(state.answers['q-01']).toBe('q-01-b')

    state = examSessionReducer(state, {
      type: 'TOGGLE_MARK_FOR_REVIEW',
      questionId: 'q-01',
    })
    expect(state.markedForReview['q-01']).toBe(true)

    state = examSessionReducer(state, {
      type: 'MARK_SUBMITTED',
      status: 'submitted',
      summary: {
        attemptId: 'att-2',
        examId: MOCK_DEMO_EXAM.id,
        submittedAt: '2026-12-12T12:00:00.000Z',
        totalQuestions: 20,
        answeredCount: 1,
        unansweredCount: 19,
        markedForReviewCount: 1,
        isDemoSubmission: true,
        reason: 'user_confirmed',
      },
    })

    const lockedSelect = examSessionReducer(state, {
      type: 'SELECT_ANSWER',
      questionId: 'q-02',
      optionId: 'q-02-a',
    })
    expect(lockedSelect.answers['q-02']).toBeUndefined()

    const lockedMark = examSessionReducer(state, {
      type: 'TOGGLE_MARK_FOR_REVIEW',
      questionId: 'q-02',
    })
    expect(lockedMark.markedForReview['q-02']).toBeUndefined()
  })
})
