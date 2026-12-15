import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

let accessToken = localStorage.getItem('socialhub_access')
let refreshToken = localStorage.getItem('socialhub_refresh')
let refreshRequest = null

export function setTokens(access, refresh) {
  accessToken = access
  refreshToken = refresh

  if (access) {
    localStorage.setItem('socialhub_access', access)
  } else {
    localStorage.removeItem('socialhub_access')
  }

  if (refresh) {
    localStorage.setItem('socialhub_refresh', refresh)
  } else {
    localStorage.removeItem('socialhub_refresh')
  }
}

export function clearTokens() {
  setTokens(null, null)
}

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  // FormData precisa que o navegador defina o multipart boundary.
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type']
    delete config.headers['content-type']
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes('/auth/token/')
    ) {
      return Promise.reject(error)
    }

    if (!refreshToken) {
      clearTokens()
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      if (!refreshRequest) {
        refreshRequest = api
          .post('/auth/token/refresh/', {
            refresh: refreshToken,
          })
          .then(({ data }) => {
            setTokens(data.access, data.refresh || refreshToken)
            return data.access
          })
          .finally(() => {
            refreshRequest = null
          })
      }

      const newAccessToken = await refreshRequest

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

      return api(originalRequest)
    } catch (refreshError) {
      clearTokens()
      window.dispatchEvent(new Event('socialhub:session-expired'))
      return Promise.reject(refreshError)
    }
  },
)

export default api
