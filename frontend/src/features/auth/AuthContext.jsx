import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  getCurrentUser,
  login as loginService,
  logout as logoutService,
  register as registerService,
} from './authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const updateUser = useCallback((updatedUser) => {
    setUser((currentUser) => ({
      ...currentUser,
      ...updatedUser,
    }))
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutService()
    } finally {
      setUser(null)
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const authenticatedUser = await loginService(email, password)
    setUser(authenticatedUser)
    return authenticatedUser
  }, [])

  const register = useCallback(async (userData) => {
    return registerService(userData)
  }, [])

  useEffect(() => {
    let active = true

    async function restoreSession() {
      const access = localStorage.getItem('socialhub_access')
      const refresh = localStorage.getItem('socialhub_refresh')

      if (!access || !refresh) {
        setLoading(false)
        return
      }

      try {
        const currentUser = await getCurrentUser()

        if (active) {
          setUser(currentUser)
        }
      } catch {
        if (active) {
          setUser(null)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    restoreSession()

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    function handleExpiredSession() {
      setUser(null)
    }

    window.addEventListener('socialhub:session-expired', handleExpiredSession)

    return () => {
      window.removeEventListener('socialhub:session-expired', handleExpiredSession)
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout, register, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth precisa ser usado dentro de AuthProvider.')
  }

  return context
}
