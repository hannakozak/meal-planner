import { z } from 'zod'

export const recipeIngredientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Ingredient name is required')
    .max(100, 'Ingredient name is too long'),
  quantity: z.number().positive().nullable(),
  unit: z.string().trim().max(30).nullable(),
  note: z.string().trim().max(200).nullable(),
})

export const recipeSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must be no longer than 100 characters'),

  description: z.string().trim().max(500, 'Description is too long').nullable(),

  cookingTime: z.number().int().min(1).max(600).nullable(),

  servings: z.number().int().min(1).max(20).nullable(),

  ingredients: z
    .array(recipeIngredientSchema)
    .min(1, 'At least one ingredient is required')
    .max(50, 'Maximum 50 ingredients allowed'),

  instructions: z
    .array(
      z
        .string()
        .trim()
        .min(1, 'Instruction cannot be empty')
        .max(1000, 'Instruction is too long'),
    )
    .min(1, 'At least one instruction is required')
    .max(30, 'Maximum 30 instructions allowed'),
})
