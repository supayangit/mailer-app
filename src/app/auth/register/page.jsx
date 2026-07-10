'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Eye, EyeOff, CheckCircle2, XCircle } from 'lucide-react'
import { FcGoogle } from 'react-icons/fc'
import { useAuth } from '@/hooks/useAuth'
import { useAuthContext } from '@/context/AuthContext'
import toast from 'react-hot-toast'

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    image: z.string().url('Must be a valid URL').optional().or(z.literal('')),
    email: z.email('Enter a valid email address'),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters')
      .regex(/[A-Z]/, 'Must include at least one uppercase letter')
      .regex(/[a-z]/, 'Must include at least one lowercase letter'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

function PasswordRule({ met, label }) {
  return (
    <li className={`flex items-center gap-1.5 text-xs ${met ? 'text-blue-600' : 'text-gray-500'}`}>
      {met ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
      {label}
    </li>
  )
}

export default function RegisterPage() {
  const router = useRouter()
  const { signup, signInWithGoogle } = useAuth()
  const { login: contextLogin } = useAuthContext()
  
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [watchedPassword, setWatchedPassword] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(registerSchema) })

  const onSubmit = async ({ name, email, password, image }) => {
    setLoading(true)
    try {
      const frontendOrigin = process.env.NEXT_PUBLIC_FRONTEND_URL || window.location.origin
      const callbackURL = `${frontendOrigin}/auth/verify?redirect=/`
      const result = await signup({ name, email, password, image, callbackURL })
      if (result?.error) {
        const errorMessage =
          typeof result.error === 'string'
            ? result.error
            : result.error.message || result.error.detail || 'Registration failed'
        console.error('Signup error response', result)
        toast.error(errorMessage)
      } else if (result && !result?.error) {
        const authenticatedUser =
          result.user ??
          result.profile ??
          result.session?.user ??
          result.session?.session?.user
        const token =
          result.token ??
          result.session?.token ??
          result.session?.session?.token

        const isVerified = authenticatedUser?.emailVerified === true

        // Send welcome email request to backend with name/email as URL params
        try {
          const backend = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'
          const params = new URLSearchParams({ name: name || '', email: email || '' })
          fetch(`${backend}/api/send-welcome-mail?${params.toString()}`, {
            method: 'GET',
            credentials: 'include',
          }).catch((e) => console.warn('welcome-mail API call failed', e))
        } catch (e) {
          console.warn('welcome-mail call construction failed', e)
        }

        if (isVerified) {
          contextLogin(authenticatedUser, token)
          toast.success('Account created! Welcome to Mailer App.')
          router.push('/')
        } else {
          toast.success('Account created! Please verify your email before signing in.')
          router.push('/auth/login')
        }
      } else {
        console.error('Signup missing user response', result)
        toast.error('Registration succeeded but could not load user profile')
      }
    } catch {
      toast.error('Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setGoogleLoading(true)
    try {
      await signInWithGoogle()
    } catch {
      toast.error('Google sign up failed.')
      setGoogleLoading(false)
    }
  }

  const hasUppercase = /[A-Z]/.test(watchedPassword)
  const hasLowercase = /[a-z]/.test(watchedPassword)
  const hasMinLength = watchedPassword.length >= 6

  const handleFormKeyDown = (event) => {
    if (event.key !== 'Enter') return

    const target = event.target
    if (!(target instanceof HTMLInputElement) && !(target instanceof HTMLTextAreaElement)) return
    if (event.metaKey || event.ctrlKey || event.altKey) return

    event.preventDefault()
    event.stopPropagation()

    const form = event.currentTarget
    if (form instanceof HTMLFormElement && !loading) {
      form.requestSubmit()
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 group">
            <div className="w-10 h-10 bg-linear-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
              <span className="text-white font-bold text-lg">M</span>
            </div>
            <span className="text-2xl font-semibold text-gray-900">Mailer App</span>
          </Link>
          <h1 className="mt-6 text-2xl font-bold text-foreground">Create your account</h1>
          <p className="mt-2 text-sm text-muted-foreground">Start testing emails with Mailer App today</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
          {/* Google */}
          <button
            className="w-full flex items-center justify-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            type="button"
          >
            <FcGoogle className="h-4 w-4" />
            {googleLoading ? 'Redirecting...' : 'Continue with Google'}
          </button>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-500">or</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4" onKeyDown={handleFormKeyDown}>
            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1.5">
                Full name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="John Doe"
                {...register('name')}
                aria-describedby={errors.name ? 'name-error' : undefined}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.name && (
                <p id="name-error" className="mt-1.5 text-xs text-destructive" role="alert">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Avatar URL */}
            <div>
              <label htmlFor="image" className="block text-sm font-medium text-foreground mb-1.5">
                Avatar URL (optional)
              </label>
              <input
                id="image"
                type="url"
                autoComplete="image"
                placeholder="https://example.com/avatar.jpg"
                {...register('image')}
                aria-describedby={errors.image ? 'image-error' : undefined}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.image && (
                <p id="image-error" className="mt-1.5 text-xs text-destructive" role="alert">
                  {errors.image.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register('email')}
                aria-describedby={errors.email ? 'email-error' : undefined}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.email && (
                <p id="email-error" className="mt-1.5 text-xs text-destructive" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  {...register('password', {
                    onChange: (e) => setWatchedPassword(e.target.value),
                  })}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {/* Password rules */}
              <ul className="mt-2 space-y-1 pl-0.5">
                <PasswordRule met={hasMinLength} label="At least 6 characters" />
                <PasswordRule met={hasUppercase} label="One uppercase letter" />
                <PasswordRule met={hasLowercase} label="One lowercase letter" />
              </ul>
              {errors.password && (
                <p className="mt-1 text-xs text-destructive" role="alert">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-foreground mb-1.5">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                {...register('confirmPassword')}
                aria-describedby={errors.confirmPassword ? 'confirm-error' : undefined}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.confirmPassword && (
                <p id="confirm-error" className="mt-1.5 text-xs text-destructive" role="alert">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-md bg-blue-600 text-white px-3 py-2 text-sm hover:bg-blue-700 disabled:opacity-60"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-sm text-gray-500">
          {'Already have an account? '}
          <Link href="/auth/login" className="text-blue-600 font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
