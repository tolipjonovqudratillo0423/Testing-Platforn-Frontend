import type { AnswerOption as AnswerOptionModel } from '@/features/student-exam/model/types'
import { cn } from '@/shared/lib/utils'

interface AnswerOptionProps {
  groupName: string
  option: AnswerOptionModel
  isSelected: boolean
  disabled?: boolean
  onSelect: (optionId: string) => void
}

export function AnswerOption({
  groupName,
  option,
  isSelected,
  disabled = false,
  onSelect,
}: AnswerOptionProps) {
  return (
    <label
      className={cn(
        'group flex min-h-14 w-full items-center gap-3.5 rounded-xl border px-4 py-3 text-left transition-colors',
        'focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-surface',
        disabled ? 'cursor-not-allowed opacity-75' : 'cursor-pointer',
        isSelected
          ? 'border-primary bg-primary-soft'
          : 'border-edge bg-surface hover:border-edge-strong hover:bg-subtle/60',
      )}
    >
      <input
        type="radio"
        name={groupName}
        value={option.id}
        checked={isSelected}
        disabled={disabled}
        onChange={() => onSelect(option.id)}
        className="sr-only"
      />

      <span
        aria-hidden="true"
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-sm font-semibold transition-colors',
          isSelected
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-edge-strong bg-canvas text-ink-secondary group-hover:text-ink',
        )}
      >
        {option.label}
      </span>

      <span className="flex-1 text-[15px] leading-relaxed text-ink sm:text-base">
        {option.text}
      </span>
    </label>
  )
}
