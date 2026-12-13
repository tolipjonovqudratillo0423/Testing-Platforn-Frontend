import { Navigate, Route, Routes } from 'react-router-dom'
import { StudentExamPage } from '@/features/student-exam/pages/StudentExamPage'
import { ROUTES } from '@/shared/constants/app'

export function AppRouter() {
  return (
    <Routes>
      <Route path={ROUTES.ROOT} element={<Navigate to={ROUTES.STUDENT_DEMO_EXAM} replace />} />
      <Route path={ROUTES.STUDENT_DEMO_EXAM} element={<StudentExamPage />} />
      <Route path="*" element={<Navigate to={ROUTES.STUDENT_DEMO_EXAM} replace />} />
    </Routes>
  )
}
