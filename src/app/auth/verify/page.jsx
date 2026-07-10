'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function VerifyEmailPage() {
  const router = useRouter()
  const [status, setStatus] = useState('success')
  const [message, setMessage] = useState('Your email has been verified successfully. Login you in...')

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      router.push('/?verified=true')
    }, 1600)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-gray-900">Email verification</h1>
        <p className="mt-3 text-sm text-gray-600">{message}</p>

        {status === 'success' && (
          <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-900">
            Verification succeeded. Redirecting you now...
          </div>
        )}

        {status === 'error' && (
          <div className="mt-6 space-y-3">
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
              We could not complete automatic login.
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/auth/login"
                className="inline-flex justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Sign in manually
              </Link>
              <Link
                href="/"
                className="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Go to home
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
