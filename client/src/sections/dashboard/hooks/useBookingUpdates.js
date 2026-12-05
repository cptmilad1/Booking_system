import { useEffect, useRef, useState } from 'react'
import { authApi } from '../../auth/api/authApi'
import { createBookingSocket } from '../api/realtime'

export function useBookingUpdates(onBookingChange) {
  const [connectionError, setConnectionError] = useState('')
  const callbackRef = useRef(onBookingChange)

  useEffect(() => {
    callbackRef.current = onBookingChange
  }, [onBookingChange])

  useEffect(() => {
    const socket = createBookingSocket()
    const refresh = () => callbackRef.current()
    let hasRefreshed = false
    let isRefreshing = false
    const onConnect = () => {
      hasRefreshed = false
      setConnectionError('')
    }
    const onError = async () => {
      if (hasRefreshed || isRefreshing) return
      hasRefreshed = true
      isRefreshing = true
      setConnectionError('در حال بازیابی اتصال زنده...')
      try {
        await authApi.refresh()
        socket.connect()
      } catch (error) {
        setConnectionError(error.status === 401
          ? 'نشست کاربری منقضی شده است؛ دوباره وارد حساب شو.'
          : error.message)
      } finally {
        isRefreshing = false
      }
    }

    socket.on('booking:created', refresh)
    socket.on('booking:updated', refresh)
    socket.on('connect', onConnect)
    socket.on('connect_error', onError)
    socket.connect()

    return () => socket.disconnect()
  }, [])

  return connectionError
}
