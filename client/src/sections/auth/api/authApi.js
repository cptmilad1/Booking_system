import { request } from '../../../shared/api'

export const authApi = {
  login: (values) => request('/auth/login', { method: 'POST', data: values }),
  signup: (values) => request('/auth/signup', { method: 'POST', data: values }),
  verify: (code) => request('/auth/verify', { method: 'POST', data: { code } }),
  requestPasswordReset: (email) => request('/auth/forgot-password', { method: 'POST', data: { email } }),
  resetPassword: (token, password) => request('/auth/reset-password', { method: 'POST', data: { token, password } }),
  me: () => request('/auth/me'),
  refresh: () => request('/auth/refresh-token'),
  logout: () => request('/auth/logout', { method: 'GET' }),
}
