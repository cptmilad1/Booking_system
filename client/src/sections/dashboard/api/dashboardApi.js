import { request } from '../../../shared/api'

export const dashboardApi = {
  getBookings: () => request('/bookings'),
  getServices: () => request('/services'),
}
