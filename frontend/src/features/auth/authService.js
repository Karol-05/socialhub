import api, { clearTokens, setTokens } from '../../services/api'

export async function login(email, password) {
  const { data } = await api.post('/auth/token/', {
    email,
    password,
  })

  setTokens(data.access, data.refresh)

  try {
    const user = await getCurrentUser()
    return user
  } catch (error) {
    clearTokens()
    throw error
  }
}

export async function register(userData) {
  const { data } = await api.post('/auth/register/', userData)
  return data
}

export async function getCurrentUser() {
  const { data } = await api.get('/auth/me/')
  return data
}

export async function logout() {
  const refresh = localStorage.getItem('socialhub_refresh')

  try {
    if (refresh) {
      await api.post('/auth/token/blacklist/', { refresh })
    }
  } finally {
    clearTokens()
  }
}
