'use server'
import { signInSchema, signUpSchema } from '@/lib/validators'
import { signIn, signOut } from '../../auth'
import { hash } from 'bcrypt-ts-edge'
import { isRedirectError } from 'next/dist/client/components/redirect-error'
import { formatError } from '@/lib/utils'
import { createUser } from '@/lib/dal/auth'

export async function signInWithCredentials(
  prevState: { success: boolean; message: string },
  formData: FormData,
) {
  try {
    const user = signInSchema.parse({
      email: formData.get('email'),
      password: formData.get('password'),
    })
    await signIn('credentials', {
      ...user,
      redirectTo: '/dashboard',
    })
    return { success: true, message: 'Signed in successfully' }
  } catch (error) {
    if (isRedirectError(error)) {
      throw error
    }
    return { success: false, message: 'Invalid email or password' }
  }
}

export async function signUpUser(
  prevState: { success: boolean; message: string },
  formData: FormData,
) {
  try {
    const user = signUpSchema.parse({
      name: formData.get('name'),
      email: formData.get('email'),
      password: formData.get('password'),
      confirmPassword: formData.get('confirmPassword'),
    })

    const plainPassword = user.password
    const hashedPassword = await hash(user.password, 10)

    await createUser({
      name: user.name,
      email: user.email,
      password: hashedPassword,
    })

    await signIn('credentials', {
      email: user.email,
      password: plainPassword,
      redirectTo: '/dashboard',
    })

    return { success: true, message: 'User created and signed in successfully' }
  } catch (error) {
    if (isRedirectError(error)) {
      throw error
    }
    return { success: false, message: formatError(error) }
  }
}

export async function signOutUser() {
  await signOut()
}
