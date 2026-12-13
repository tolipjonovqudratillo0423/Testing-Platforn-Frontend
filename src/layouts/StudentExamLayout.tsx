import type { ReactNode } from 'react'

interface StudentExamLayoutProps {
  header: ReactNode
  main: ReactNode
  sidebar?: ReactNode
}

/**
 * Chalg'ituvchi yon menyularsiz tinch imtihon sahifasi qolipi.
 */
export function StudentExamLayout({ header, main, sidebar }: StudentExamLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {header}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-7">
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_21.5rem] lg:items-start lg:gap-7">
          <section aria-label="Imtihon ishchi maydoni" className="min-w-0">
            {main}
          </section>
          {sidebar ? (
            <aside aria-label="Savollar xaritasi" className="min-w-0 lg:sticky lg:top-20">
              {sidebar}
            </aside>
          ) : null}
        </div>
      </main>
    </div>
  )
}
