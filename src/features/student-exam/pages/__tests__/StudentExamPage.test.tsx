import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AppProviders } from '@/app/providers/AppProviders'
import { MockExamRepository } from '@/features/student-exam/api/examRepository'
import { StudentExamPage } from '@/features/student-exam/pages/StudentExamPage'

function renderExamPage(repository: MockExamRepository) {
  return render(
    <AppProviders>
      <StudentExamPage repository={repository} />
    </AppProviders>,
  )
}

describe('StudentExamPage', () => {
  it('loads exam, saves answers, toggles review flag, navigates, and submits in demo mode', async () => {
    const user = userEvent.setup()
    const repo = new MockExamRepository({ simulatedDelayMs: 0 })

    renderExamPage(repo)

    expect(await screen.findByText('Semestr monitoring testi')).toBeInTheDocument()
    expect(screen.getAllByText('DEMO REJIM').length).toBeGreaterThan(0)
    expect(screen.getAllByText('1-savol / 20').length).toBeGreaterThan(0)
    expect(screen.getByText('60:00')).toBeInTheDocument()

    // Select an answer on Question 1
    await user.click(screen.getByLabelText(/x = 6/i))
    await waitFor(() => {
      expect(screen.getAllByText('Saqlandi (demo)').length).toBeGreaterThan(0)
    })

    // Mark Question 1 for review
    await user.click(screen.getByRole('button', { name: /^Belgilab qo‘yish$/i }))
    expect(screen.getByRole('button', { name: /^Belgilangan$/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    // Navigate to Question 2 via Next
    await user.click(screen.getByRole('button', { name: /^Keyingi$/i }))
    expect(screen.getAllByText('2-savol / 20').length).toBeGreaterThan(0)

    // Navigate directly via Question Palette button
    await user.click(screen.getByRole('button', { name: /^5-savol, javobsiz$/i }))
    expect(screen.getAllByText('5-savol / 20').length).toBeGreaterThan(0)

    // Open Submit Dialog and confirm
    await user.click(screen.getByRole('button', { name: /Testni yakunlash/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText(/Mahalliy namoyish eslatmasi/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Yakunlashni tasdiqlash \(demo\)/i }))

    expect(await screen.findByText('Demo urinish yakunlandi')).toBeInTheDocument()
    expect(
      screen.getByText(/Javoblar FastAPI serveriga yuborilmadi/i),
    ).toBeInTheDocument()

    // Enter read-only review and verify inputs are locked
    await user.click(screen.getByRole('button', { name: /Javoblarni ko'rish \(faqat o'qish\)/i }))
    expect(
      screen.getByText(/Ushbu demo urinish yakunlangani sababli javoblarni o'zgartirish yopilgan/i),
    ).toBeInTheDocument()
  })

  it('surfaces save failure state and allows retrying', async () => {
    const user = userEvent.setup()
    let failNext = true
    const repo = new MockExamRepository({
      simulatedDelayMs: 0,
      shouldFailSave: () => failNext,
    })

    renderExamPage(repo)

    await screen.findAllByText('1-savol / 20')
    await user.click(screen.getByLabelText(/x = 6/i))

    await waitFor(() => {
      expect(screen.getAllByText('Saqlashda xato (demo)').length).toBeGreaterThan(0)
    })

    failNext = false
    const retryButtons = screen.getAllByRole('button', { name: /Qayta urinish/i })
    await user.click(retryButtons[0]!)

    await waitFor(() => {
      expect(screen.getAllByText('Saqlandi (demo)').length).toBeGreaterThan(0)
    })
  })
})
