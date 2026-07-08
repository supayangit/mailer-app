import { NextResponse } from 'next/server'

const BACKEND = process.env.BACKEND_URL || 'http://localhost:5000'

export async function POST() {
  try {
    // Ask backend for an OAuth redirect URL (backend should implement this)
    const res = await fetch(`${BACKEND}/auth/google`, {
      method: 'POST',
    })
    const data = await res.json()

    // If backend returns a redirect URL, forward it to the client
    return NextResponse.json(data, { status: res.status })
  } catch (err) {
    console.error('Google proxy error', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
