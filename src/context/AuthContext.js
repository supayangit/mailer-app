'use client'

import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Initialize auth state from localStorage and refresh profile
  useEffect(() => {
    async function initializeAuth() {
      const token = localStorage.getItem('token')
      const storedUser = localStorage.getItem('user')

      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser)
          setUser(parsed)
          setIsAuthenticated(true)
          console.log('AuthProvider: initialized from storage', { user: parsed })
        } catch (e) {
          console.error('Failed to parse stored user:', e)
          localStorage.removeItem('user')
          localStorage.removeItem('token')
        }
      }

      if (!token && !storedUser) {
        setIsLoading(false)
        return
      }

      try {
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

        if (res.ok && data) {
          setUser(data)
          setIsAuthenticated(true)
          localStorage.setItem('user', JSON.stringify(data))
          console.log('AuthProvider: profile refreshed', { user: data })
        } else {
          console.warn('AuthProvider: failed to refresh profile', data)
          localStorage.removeItem('user')
          localStorage.removeItem('token')
          setUser(null)
          setIsAuthenticated(false)
        }
      } catch (err) {
        console.error('AuthProvider: profile refresh error', err)
      } finally {
        setIsLoading(false)
      }
    }

    initializeAuth()
  }, [])

  // Log auth state changes for debugging
  useEffect(() => {
    console.log('Auth state changed', { isAuthenticated, user, isLoading })
  }, [isAuthenticated, user, isLoading])

  const login = (userData, token) => {
    setUser(userData)
    setIsAuthenticated(true)
    localStorage.setItem('user', JSON.stringify(userData))
    if (token) {
      localStorage.setItem('token', token)
    } else {
      localStorage.removeItem('token')
    }
    console.log('AuthProvider: login', { user: userData, token })
  }

  const logout = () => {
    // Call backend to clear server-side session cookie, then clear client state
    try {
      fetch('/api/auth/signout', { method: 'POST', credentials: 'same-origin' })
        .then(() => {
          setUser(null)
          setIsAuthenticated(false)
          localStorage.removeItem('user')
          localStorage.removeItem('token')
          console.log('AuthProvider: logout')
        })
        .catch((err) => {
          console.warn('Signout request failed, clearing client state anyway', err)
          setUser(null)
          setIsAuthenticated(false)
          localStorage.removeItem('user')
          localStorage.removeItem('token')
        })
    } catch (err) {
      console.warn('Logout error', err)
      setUser(null)
      setIsAuthenticated(false)
      localStorage.removeItem('user')
      localStorage.removeItem('token')
    }
  }

  const updateUser = (userData) => {
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
    console.log('AuthProvider: updateUser', { user: userData })
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider')
  }
  return context
}
