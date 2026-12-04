import { request } from '../../../shared/api'

export const authApi = {
  login: (values) => request('/auth/login', { method: 'POST', data: values }),
  signup: (values) => request('/auth/signup', { method: 'POST', data: values }),
  verify: (code) => request('/auth/verify', { method: 'POST', data: { code } }),
  logout: () => request('/auth/logout', { method: 'GET' }),
}
