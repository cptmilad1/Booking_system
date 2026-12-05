import { io } from 'socket.io-client'

export function createBookingSocket() {
  return io(import.meta.env.VITE_API_URL || window.location.origin, {
    withCredentials: true,
    autoConnect: false,
  })
}
