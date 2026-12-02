'use client'

import { useState, useActionState } from 'react'
import { IngredientRow } from './ingredient-row'
import { InstructionField } from './instruction-field'
import { Plus } from 'lucide-react'
import { RecipeImageUpload } from '@/features/recipies/recipe-image-upload'
import { createRecipeAction } from '@/lib/actions/recipe.actions'

type Ingredient = {
  id: string
  name: string
  quantity: string
  unit: string
  note: string
}

type Instruction = {
  id: string
  value: string
}

const createIngredient = (): Ingredient => ({
  id: crypto.randomUUID(),
  name: '',
  quantity: '',
  unit: '',
  note: '',
})

const createInstruction = (): Instruction => ({
  id: crypto.randomUUID(),
  value: '',
})

export function NewRecipeForm() {
  const [ingredients, setIngredients] = useState([createIngredient()])
  const [instructions, setInstructions] = useState([createInstruction()])

  const [state, formAction, isPending] = useActionState(createRecipeAction, {
    success: false,
    message: '',
  })

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [cookingTime, setCookingTime] = useState('')
  const [servings, setServings] = useState('')

  function addIngredient() {
    setIngredients((current) => [...current, createIngredient()])
  }

  function removeIngredient(id: string) {
    setIngredients((current) => current.filter((item) => item.id !== id))
  }

  function updateIngredient(id: string, field: string, value: string) {
    setIngredients((current) =>
      current.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    )
  }

  function addInstruction() {
    setInstructions((current) => [...current, createInstruction()])
  }

  function removeInstruction(id: string) {
    setInstructions((current) => current.filter((item) => item.id !== id))
  }

  function updateInstruction(id: string, value: string) {
    setInstructions((current) =>
      current.map((item) => (item.id === id ? { ...item, value } : item)),
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Add Recipe</h1>
        <p className="mt-1 text-sm text-gray-500">
          Create a recipe with ingredients, quantities and instructions.
        </p>
      </div>

      <form action={formAction} className="space-y-6">
        {state.message && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <p className="font-medium">{state.message}</p>

            {state.fieldErrors &&
              Object.entries(state.fieldErrors).map(([field, errors]) => (
                <ul key={field} className="mt-2 list-inside list-disc">
                  {errors?.map((error) => (
                    <li key={error}>{error}</li>
                  ))}
                </ul>
              ))}
          </div>
        )}

        <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="space-y-2">
            <label className="text-sm font-medium">Recipe title</label>
            <input
              name="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Chocolate cake"
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-green-500"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <textarea
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description of the recipe"
              className="min-h-24 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-500"
            />
          </div>

          <div className="space-y-2">
            <RecipeImageUpload />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Cooking time</label>
              <input
                name="cookingTime"
                type="number"
                value={cookingTime}
                onChange={(e) => setCookingTime(e.target.value)}
                placeholder="Minutes"
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-green-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Servings</label>
              <input
                name="servings"
                type="number"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                placeholder="Number of servings"
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-green-500"
              />
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Ingredients</h2>
              <p className="text-sm text-gray-500">
                Add ingredient name, amount, unit and optional note.
              </p>
            </div>

            <button
              type="button"
              onClick={addIngredient}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-sm font-medium transition hover:bg-gray-50"
            >
              <Plus size={16} />
              Add
            </button>
          </div>

          <div className="space-y-3">
            {ingredients.map((ingredient) => (
              <IngredientRow
                key={ingredient.id}
                {...ingredient}
                onChange={updateIngredient}
                canRemove={ingredients.length > 1}
                onRemove={() => removeIngredient(ingredient.id)}
              />
            ))}
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Instructions</h2>
              <p className="text-sm text-gray-500">
                Add the main steps needed to prepare the recipe.
              </p>
            </div>

            <button
              type="button"
              onClick={addInstruction}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-sm font-medium transition hover:bg-gray-50"
            >
              <Plus size={16} />
              Add
            </button>
          </div>

          <div className="space-y-4">
            {instructions.map((instruction, index) => (
              <InstructionField
                key={instruction.id}
                id={instruction.id}
                step={index + 1}
                value={instruction.value}
                onChange={updateInstruction}
                canRemove={instructions.length > 1}
                onRemove={() => removeInstruction(instruction.id)}
              />
            ))}
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-xl bg-green-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-green-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? 'Saving...' : 'Save Recipe'}
          </button>
        </div>
      </form>
    </div>
  )
}
