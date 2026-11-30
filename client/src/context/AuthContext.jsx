import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)
const TOKEN_KEY = 'library_token'

function decode(token) {
  try {
    const payload = JSON.parse(
      atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')),
    )
    if (payload.exp && payload.exp * 1000 < Date.now()) return null
    return { id: payload.sub, email: payload.email, role: payload.role }
  } catch {
    return null
  }
}

function applyToken(token) {
  if (token) axios.defaults.headers.common.Authorization = `Bearer ${token}`
  else delete axios.defaults.headers.common.Authorization
}

function saveToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* storage unavailable */
  }
}

function readToken() {
  try {
    const token = localStorage.getItem(TOKEN_KEY)
    return token && decode(token) ? token : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const saved = readToken()
    applyToken(saved)
    return saved
  })

  const login = useCallback((newToken) => {
    applyToken(newToken)
    saveToken(newToken)
    setToken(newToken)
  }, [])

  const logout = useCallback(() => {
    applyToken(null)
    saveToken(null)
    setToken(null)
  }, [])

  const value = useMemo(
    () => ({
      token,
      user: token ? decode(token) : null,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [token, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}