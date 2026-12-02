type IngredientRowProps = {
  id: string
  name: string
  quantity: string
  unit: string
  note: string
  onChange: (id: string, field: string, value: string) => void
  onRemove: () => void
  canRemove: boolean
}

export function IngredientRow({
  id,
  name,
  quantity,
  unit,
  note,
  onChange,
  onRemove,
  canRemove,
}: IngredientRowProps) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.5fr_0.8fr_0.8fr_1.2fr_auto]">
      <input
        name="ingredientName"
        value={name}
        onChange={(e) => onChange(id, 'name', e.target.value)}
        placeholder="Ingredient name"
        className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-green-500"
      />

      <input
        name="ingredientQuantity"
        type="number"
        step="0.01"
        value={quantity}
        onChange={(e) => onChange(id, 'quantity', e.target.value)}
        placeholder="Qty"
        className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-green-500"
      />

      <input
        name="ingredientUnit"
        value={unit}
        onChange={(e) => onChange(id, 'unit', e.target.value)}
        placeholder="Unit"
        className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-green-500"
      />

      <input
        name="ingredientNote"
        value={note}
        onChange={(e) => onChange(id, 'note', e.target.value)}
        placeholder="Note"
        className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-green-500"
      />

      <button
        type="button"
        onClick={onRemove}
        disabled={!canRemove}
        className="rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-500 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Remove
      </button>
    </div>
  )
}
