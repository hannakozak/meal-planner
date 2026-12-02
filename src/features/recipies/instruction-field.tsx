type InstructionFieldProps = {
  id: string
  step: number
  value: string
  onChange: (id: string, value: string) => void
  onRemove: () => void
  canRemove: boolean
}

export function InstructionField({
  id,
  step,
  value,
  onChange,
  onRemove,
  canRemove,
}: InstructionFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium">
          Step {step}
        </label>

        <button
          type="button"
          onClick={onRemove}
          disabled={!canRemove}
          className="text-sm text-gray-500 transition hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Remove
        </button>
      </div>

      <textarea
        id={id}
        name="instruction"
        value={value}
        onChange={(e) => onChange(id, e.target.value)}
        placeholder={`Describe step ${step}`}
        className="min-h-24 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-500"
      />
    </div>
  )
}
