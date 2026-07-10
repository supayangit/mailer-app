/**
 * Shared authentication utilities to avoid duplicating API calls
 * Used by both useAuth hook and AuthContext
 */

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'

/**
 * Fetch user profile from the backend
 * @param {string} token - Optional bearer token for authorization
 * @returns {Promise<Object>} User profile data
 */
export async function fetchUserProfile(token) {
  console.log('authClient.fetchUserProfile: fetching profile')
  
  const headers = { 'Content-Type': 'application/json' }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${BACKEND}/api/user/profile`, {
    method: 'GET',
    headers,
    credentials: 'include',
  })

  const data = await res.json()
  
  if (!res.ok) {
    console.warn('authClient.fetchUserProfile: fetch failed', { status: res.status, data })
    throw new Error('Failed to fetch profile')
  }

  const normalized = normalizeAuthResponse(data)
  const profile = normalized.user ?? data

  console.log('authClient.fetchUserProfile: profile fetched', profile)
  return profile
}

/**
 * Normalize authentication response to consistent format
 * Handles various response shapes from different auth methods
 */
export function normalizeAuthResponse(data) {
  if (!data || typeof data !== 'object') {
    return { token: null, user: null }
  }

  const token =
    data.token ??
    data.session?.token ??
    data.session?.session?.token ??
    null

  const user =
    data.user ??
    data.profile ??
    data.session?.user ??
    data.session?.session?.user ??
    null

  return { ...data, token, user }
}

/**
 * Helper to fetch auth response and optionally fetch profile if needed
 * @param {string} endpoint - API endpoint path (e.g., '/api/auth/signin')
 * @param {Object} body - Request body
 * @param {boolean} fetchProfileAfter - Whether to fetch profile after auth
 * @returns {Promise<Object>} Normalized auth response with user profile if requested
 */
export async function authFetch(endpoint, body, fetchProfileAfter = false) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  })

  const data = await res.json().catch(() => ({}))
  const normalized = normalizeAuthResponse(data)

  const response = {
    ...normalized,
    status: res.status,
    ok: res.ok,
    error: normalized.error ?? data?.error ?? data?.message ?? null,
  }

  console.log(`authClient: ${endpoint} response`, response)

  if (!res.ok) {
    return response
  }

  // If we have a token but no user, fetch the profile
  if (fetchProfileAfter && !normalized.user && normalized.token) {
    try {
      const profile = await fetchUserProfile(normalized.token)
      console.log(`authClient: profile after ${endpoint}`, profile)
      return { ...normalized, user: profile ?? normalized.user }
    } catch (e) {
      console.warn(`Failed to fetch profile after ${endpoint}:`, e)
    }
  }

  return normalized
}

/**
 * Sign up with email and password
 */
export async function signup(payload) {
  return authFetch(`${BACKEND}/api/auth/sign-up/email`, payload, true)
}

/**
 * Sign in with email and password
 */
export async function login(payload) {
  return authFetch(`${BACKEND}/api/auth/sign-in/email`, payload, true)
}

/**
 * Send a verification email manually
 */
export async function sendVerificationEmail(payload) {
  return authFetch(`${BACKEND}/api/auth/send-verification-email`, payload, false)
}

/**
 * Verify an email token from the frontend
 */
export async function verifyEmail(token) {
  return authFetch(`${BACKEND}/api/auth/verify-email`, { token }, false)
}

/**
 * Sign out and clear session
 */
export async function signout() {
  try {
    const res = await fetch(`${BACKEND}/api/auth/sign-out`, {
      method: 'POST',
      credentials: 'include',
    })
    const data = await res.json().catch(() => ({}))
    console.log('authClient: signout response', data)
    return data
  } catch (err) {
    console.error('authClient: signout error', err)
    throw err
  }
}

/**
 * Sign in with Google OAuth
 */
export async function signInWithGoogle() {
  const res = await fetch(`${BACKEND}/api/auth/google`, { method: 'POST', credentials: 'include' })
  const data = await res.json()
  console.log('authClient: google signin response', data)

  if (!res.ok) {
    return data
  }

  if (data?.redirectUrl) {
    window.location.href = data.redirectUrl
  }

  return data
}
