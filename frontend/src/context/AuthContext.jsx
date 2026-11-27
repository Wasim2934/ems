import { useCallback, useEffect, useMemo, useState } from 'react'
import AuthContext from './AuthContextValue'
import api from '../services/api'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('staffhub-token')))

  useEffect(() => {
    const token = localStorage.getItem('staffhub-token')
    if (!token) return
    api.get('/auth/me')
      .then(({ data }) => setUser(data.data))
      .catch(() => {
        localStorage.removeItem('staffhub-token')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    localStorage.setItem('staffhub-token', data.data.token)
    setUser(data.data.user)
    return data.data.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('staffhub-token')
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout])
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
