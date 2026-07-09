export function useAuth() {
  async function fetchProfile(token) {
    console.log('useAuth.fetchProfile: fetching profile')
    const res = await fetch('/api/user/profile', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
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
    console.log('useAuth.signup: response', data)

    // If signup successful, fetch profile
    if (res.ok && data?.token) {
      try {
        const profile = await fetchProfile(data.token)
        console.log('useAuth.signup: profile after signup', profile)
        return { ...data, profile }
      } catch (e) {
        console.warn('Failed to fetch profile after signup:', e)
        return data
      }
    }

    return data
  }

  async function login(payload) {
    const res = await fetch('/api/auth/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const data = await res.json()
    console.log('useAuth.login: response', data)

    // If login successful, fetch profile
    if (res.ok && data?.token) {
      try {
        const profile = await fetchProfile(data.token)
        console.log('useAuth.login: profile after login', profile)
        return { ...data, profile }
      } catch (e) {
        console.warn('Failed to fetch profile after login:', e)
        return data
      }
    }

    return data
  }

  async function signInWithGoogle() {
    const res = await fetch('/api/auth/google', { method: 'POST' })
    const data = await res.json()
    if (data?.redirectUrl) {
      // redirect the browser to backend OAuth URL
      window.location.href = data.redirectUrl
    }
    return data
  }

  return { signup, login, signInWithGoogle, fetchProfile }
}

export default useAuth
