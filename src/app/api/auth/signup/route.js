import { NextResponse } from 'next/server'

const BACKEND = process.env.BACKEND_URL || 'http://localhost:5000'

export async function POST(request) {
  try {
    const body = await request.json()
    const origin = request.headers.get('origin') || process.env.FRONTEND_URL

    // Forward signup request to the backend BetterAuth endpoint
    const res = await fetch(`${BACKEND}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(origin ? { Origin: origin } : {}),
      },
      body: JSON.stringify(body),
    })

    const data = await res.json()

    // Forward Set-Cookie from backend to browser so the client receives session cookie
    const nextResponse = NextResponse.json(data, { status: res.status })
    const setCookie = res.headers.get('set-cookie')
    if (setCookie) nextResponse.headers.set('set-cookie', setCookie)

    if (!res.ok) {
      return NextResponse.json(data, { status: res.status })
    }

    return nextResponse
  } catch (err) {
    console.error('Signup proxy error', err)
    return NextResponse.json(
      { error: 'Auth backend unreachable', detail: err?.message ?? 'Unknown error' },
      { status: 500 }
    )
  }
}
