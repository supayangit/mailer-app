import { NextResponse } from 'next/server'

const BACKEND = process.env.BACKEND_URL || 'http://localhost:5000'

export async function GET(request) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    const cookie = request.headers.get('cookie')
    const origin = request.headers.get('origin') || process.env.FRONTEND_URL

    // Ensure backend receives Host/X-Forwarded headers required by BetterAuth
    const backendHost = new URL(BACKEND).host
    const forwardedHost = request.headers.get('host') || ''
    const forwardedProto = request.headers.get('x-forwarded-proto') || request.headers.get('x-forwarded-protocol') || 'http'

    const headers = {
      'Content-Type': 'application/json',
      Host: backendHost,
      'X-Forwarded-Host': forwardedHost,
      'X-Forwarded-Proto': forwardedProto,
      ...(origin ? { Origin: origin } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    }

    // Fetch user profile from backend
    const res = await fetch(`${BACKEND}/api/user/profile`, {
      method: 'GET',
      headers,
    })

    const data = await res.json()

    if (!res.ok) {
      return NextResponse.json(data, { status: res.status })
    }

    return NextResponse.json(data, { status: 200 })
  } catch (err) {
    console.error('Profile fetch error', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    const body = await request.json()

    if (!token) {
      return NextResponse.json(
        { error: 'No authorization token provided' },
        { status: 401 }
      )
    }

    // Update user profile on backend
    const res = await fetch(`${BACKEND}/api/user/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    })

    const data = await res.json()

    if (!res.ok) {
      return NextResponse.json(data, { status: res.status })
    }

    return NextResponse.json(data, { status: 200 })
  } catch (err) {
    console.error('Profile update error', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
