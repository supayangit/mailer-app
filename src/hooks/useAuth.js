export function useAuth() {
  async function signup(payload) {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    return res.json()
  }

  async function login(payload) {
    const res = await fetch('/api/auth/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    return res.json()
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

  return { signup, login, signInWithGoogle }
}

export default useAuth
