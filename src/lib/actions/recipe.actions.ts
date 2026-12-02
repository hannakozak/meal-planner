'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import {
  createUserRecipe,
  deleteUserRecipe,
  updateUserRecipe,
} from '@/lib/dal/recipes'

import { recipeSchema } from '@/lib/validators/recipe.validator'
import { GoogleGenerativeAI } from '@google/generative-ai'

type CreateRecipeState = {
  success: boolean
  message: string
  fieldErrors?: Record<string, string[]>
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

const updateRecipeSchema = recipeSchema.pick({
  title: true,
  description: true,
  cookingTime: true,
  servings: true,
  instructions: true,
})

export async function generateRecipe(ingredients: string) {
  if (!ingredients.trim() || ingredients.length > 2000) {
    throw new Error('Please provide valid ingredients')
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

  const prompt = `
You are a practical recipe assistant for a meal-planning web app.

Create one realistic, useful recipe based mainly on these ingredients:
${ingredients}

Rules:
- Use the provided ingredients as the main ingredients.
- You may add a few basic pantry ingredients if needed, such as salt, pepper, oil, water, garlic, onion, lemon juice, herbs or spices.
- Do not create unrealistic ingredient combinations.
- Use clear, simple cooking instructions.
- Use realistic quantities and units.
- Use common units only: g, kg, ml, l, tbsp, tsp, pcs, cup.
- For liquids use ml or l.
- For dry ingredients use g or kg.
- For eggs, bananas, apples, onions, garlic cloves and similar countable items use pcs.
- Cooking time should be realistic.
- Servings should be between 1 and 6.
- Instructions should be practical and easy to follow.
- Return 4 to 8 ingredients.
- Return 3 to 8 instruction steps.

Return ONLY a valid JSON object.
No markdown.
No backticks.
No explanation.

Use this exact structure:
{
  "title": "Recipe name",
  "description": "Short appetising description",
  "cookingTime": 30,
  "servings": 4,
  "ingredients": [
    {
      "name": "ingredient name",
      "quantity": 200,
      "unit": "g",
      "note": null
    }
  ],
  "instructions": [
    "Step 1...",
    "Step 2...",
    "Step 3..."
  ]
}
`

  const maxRetries = 3

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await model.generateContent(prompt)
      const text = result.response.text()
      const clean = text.replace(/```json|```/g, '').trim()
      const recipeData = JSON.parse(clean)

      const validatedRecipe = recipeSchema.parse({
        ...recipeData,
        description: recipeData.description ?? null,
        cookingTime: recipeData.cookingTime ?? null,
        servings: recipeData.servings ?? null,
        ingredients: Array.isArray(recipeData.ingredients)
          ? recipeData.ingredients.map((item: Record<string, unknown>) => ({
              ...item,
              quantity: item.quantity ?? null,
              unit: item.unit ?? null,
              note: item.note ?? null,
            }))
          : recipeData.ingredients,
      })

      const recipe = await createUserRecipe({
        ...validatedRecipe,
        imageUrl: null,
      })

      revalidatePath('/recipes')

      return recipe
    } catch (error: unknown) {
      const isLastAttempt = attempt === maxRetries
      const message = error instanceof Error ? error.message : String(error)

      const is503 = message.includes('503')

      if (is503 && !isLastAttempt) {
        await new Promise((res) => setTimeout(res, attempt * 1000))
        continue
      }

      if (is503) {
        throw new Error(
          'AI is currently overloaded. Please try again in a moment.',
        )
      }

      if (error instanceof z.ZodError) {
        throw new Error('AI generated an invalid recipe. Please try again.')
      }

      if (error instanceof SyntaxError) {
        throw new Error(
          'Could not read the generated recipe. Please try again.',
        )
      }

      throw error
    }
  }
}

export async function createRecipeAction(
  _prevState: CreateRecipeState,
  formData: FormData,
): Promise<CreateRecipeState> {
  try {
    const title = String(formData.get('title') ?? '').trim()
    const description = String(formData.get('description') ?? '').trim()
    const imageUrl = String(formData.get('imageUrl') ?? '').trim()

    const cookingTimeValue = String(formData.get('cookingTime') ?? '').trim()
    const servingsValue = String(formData.get('servings') ?? '').trim()

    const ingredientNames = formData.getAll('ingredientName')
    const ingredientQuantities = formData.getAll('ingredientQuantity')
    const ingredientUnits = formData.getAll('ingredientUnit')
    const ingredientNotes = formData.getAll('ingredientNote')

    const instructions = formData
      .getAll('instruction')
      .map((step) => String(step).trim())
      .filter(Boolean)

    const ingredients = ingredientNames
      .map((value, index) => {
        const name = String(value).trim().toLowerCase()
        const quantityValue = String(ingredientQuantities[index] ?? '').trim()

        return {
          name,
          quantity: quantityValue ? Number(quantityValue) : null,
          unit: String(ingredientUnits[index] ?? '').trim() || null,
          note: String(ingredientNotes[index] ?? '').trim() || null,
        }
      })
      .filter((ingredient) => ingredient.name.length > 0)

    const uniqueIngredients = Array.from(
      new Map(ingredients.map((item) => [item.name, item])).values(),
    )

    const validatedRecipe = recipeSchema.parse({
      title,
      description: description || null,
      cookingTime: cookingTimeValue ? Number(cookingTimeValue) : null,
      servings: servingsValue ? Number(servingsValue) : null,
      instructions,
      ingredients: uniqueIngredients,
    })

    const validatedImageUrl = imageUrl
      ? z.string().url('Invalid image URL').parse(imageUrl)
      : null

    await createUserRecipe({
      ...validatedRecipe,
      imageUrl: validatedImageUrl,
    })

    revalidatePath('/recipes')
    redirect('/recipes')
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        message: 'Please correct the errors in the form.',
        fieldErrors: error.flatten().fieldErrors as Record<string, string[]>,
      }
    }

    throw error
  }
}

export async function deleteRecipe(formData: FormData) {
  const id = String(formData.get('id') ?? '').trim()

  if (!id) {
    throw new Error('Recipe ID is required')
  }

  await deleteUserRecipe(id)

  revalidatePath('/recipes')
  redirect('/recipes')
}

export async function updateRecipe(id: string, formData: FormData) {
  const recipeId = id.trim()

  if (!recipeId) {
    throw new Error('Recipe ID is required')
  }

  const title = String(formData.get('title') ?? '').trim()
  const description = String(formData.get('description') ?? '').trim()

  const cookingTimeValue = String(formData.get('cookingTime') ?? '').trim()
  const servingsValue = String(formData.get('servings') ?? '').trim()

  const instructions = String(formData.get('instructions') ?? '')
    .split('\n')
    .map((step) => step.trim())
    .filter(Boolean)

  const validatedRecipe = updateRecipeSchema.parse({
    title,
    description: description || null,
    cookingTime: cookingTimeValue ? Number(cookingTimeValue) : null,
    servings: servingsValue ? Number(servingsValue) : null,
    instructions,
  })

  await updateUserRecipe(recipeId, validatedRecipe)

  revalidatePath('/recipes')
  revalidatePath(`/recipes/${recipeId}`)

  redirect(`/recipes/${recipeId}`)
}
