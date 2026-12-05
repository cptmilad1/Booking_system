import axios from 'axios'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

http.interceptors.response.use(
  (response) => response.data?.data ?? response.data,
  (error) => {
    const message = error.response?.data?.msg
      || error.response?.data?.message
      || 'درخواست انجام نشد. دوباره تلاش کنید.'
    return Promise.reject(Object.assign(new Error(message), { status: error.response?.status }))
  },
)

export function request(path, options = {}) {
  return http.request({ url: path, ...options })
}
