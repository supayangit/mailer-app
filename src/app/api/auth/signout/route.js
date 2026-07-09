import { NextResponse } from 'next/server'

const BACKEND = process.env.BACKEND_URL || 'http://localhost:5000'

export async function POST(request) {
  try {
    const origin = request.headers.get('origin') || process.env.FRONTEND_URL
    const cookie = request.headers.get('cookie')

    const res = await fetch(`${BACKEND}/auth/signout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(origin ? { Origin: origin } : {}),
        ...(cookie ? { Cookie: cookie } : {}),
      },
    })

    const data = await res.json().catch(() => ({}))

    // Forward Set-Cookie from backend to browser so cookie is cleared
    const nextResponse = NextResponse.json(data, { status: res.status })
    const setCookie = res.headers.get('set-cookie')
    if (setCookie) nextResponse.headers.set('set-cookie', setCookie)

    return nextResponse
  } catch (err) {
    console.error('Signout proxy error', err)
    return NextResponse.json({ error: 'Signout failed' }, { status: 500 })
  }
}
