import { NextResponse } from 'next/server'

const BACKEND = process.env.BACKEND_URL || 'http://localhost:5000'

export async function POST(request) {
  try {
    const body = await request.json()

    // Forward signup request to backend
    const res = await fetch(`${BACKEND}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    const data = await res.json()

    if (!res.ok) {
      return NextResponse.json(data, { status: res.status })
    }

    // After successful signup, trigger welcome email on backend (best-effort)
    try {
      await fetch(`${BACKEND}/send-welcome-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: body.email, name: body.name }),
      })
    } catch (e) {
      // swallow email errors; signup already succeeded
      console.warn('Failed to send welcome email:', e)
    }

    return NextResponse.json(data, { status: res.status })
  } catch (err) {
    console.error('Signup proxy error', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
