function normalizeAuthResponse(data) {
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

export function useAuth() {
  async function fetchProfile(token) {
    console.log('useAuth.fetchProfile: fetching profile')
    const headers = { 'Content-Type': 'application/json' }
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    const res = await fetch('/api/user/profile', {
      method: 'GET',
      headers,
      credentials: 'same-origin',
    })
    const data = await res.json()
    if (!res.ok) {
      console.warn('useAuth.fetchProfile: fetch failed', { status: res.status, data })
      throw new Error('Failed to fetch profile')
    }
    console.log('useAuth.fetchProfile: profile fetched', data)
    return data
  }

  async function signup(payload) {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const data = await res.json()
    const normalized = normalizeAuthResponse(data)
    console.log('useAuth.signup: response', normalized)

    if (!res.ok) {
      return normalized
    }

    if (!normalized.user && normalized.token) {
      try {
        const profile = await fetchProfile(normalized.token)
        console.log('useAuth.signup: profile after signup', profile)
        return { ...normalized, user: profile ?? normalized.user }
      } catch (e) {
        console.warn('Failed to fetch profile after signup:', e)
      }
    }

    return normalized
  }

  async function login(payload) {
    const res = await fetch('/api/auth/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const data = await res.json()
    const normalized = normalizeAuthResponse(data)
    console.log('useAuth.login: response', normalized)

    if (!res.ok) {
      return normalized
    }

    if (!normalized.user && normalized.token) {
      try {
        const profile = await fetchProfile(normalized.token)
        console.log('useAuth.login: profile after login', profile)
        return { ...normalized, user: profile ?? normalized.user }
      } catch (e) {
        console.warn('Failed to fetch profile after login:', e)
      }
    }

    return normalized
  }

  async function signInWithGoogle() {
    const res = await fetch('/api/auth/google', { method: 'POST' })
    const data = await res.json()
    if (data?.redirectUrl) {
      window.location.href = data.redirectUrl
    }
    return data
  }

  return { signup, login, signInWithGoogle, fetchProfile }
}

export default useAuth
