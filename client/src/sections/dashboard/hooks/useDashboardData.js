import { useCallback, useEffect, useState } from 'react'
import { dashboardApi } from '../api/dashboardApi'

export function useDashboardData() {
  const [bookings, setBookings] = useState([])
  const [services, setServices] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      const [bookingData, serviceData] = await Promise.all([
        dashboardApi.getBookings(),
        dashboardApi.getServices(),
      ])
      if (!Array.isArray(bookingData) || !Array.isArray(serviceData)) {
        throw new Error('پاسخ سرور برای اطلاعات داشبورد معتبر نیست.')
      }
      setBookings(bookingData)
      setServices(serviceData)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([dashboardApi.getBookings(), dashboardApi.getServices()])
      .then(([bookingData, serviceData]) => {
        if (!Array.isArray(bookingData) || !Array.isArray(serviceData)) {
          throw new Error('پاسخ سرور برای اطلاعات داشبورد معتبر نیست.')
        }
        if (active) {
          setBookings(bookingData)
          setServices(serviceData)
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return { bookings, services, isLoading, error, reload: load }
}
