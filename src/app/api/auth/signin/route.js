import { NextResponse } from 'next/server'

const BACKEND = process.env.BACKEND_URL || 'http://localhost:5000'

export async function POST(request) {
  try {
    const body = await request.json()

    // Forward signin request to backend
    const res = await fetch(`${BACKEND}/auth/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    const data = await res.json()
    return NextResponse.json(data, { status: res.status })
  } catch (err) {
    console.error('Signin proxy error', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
