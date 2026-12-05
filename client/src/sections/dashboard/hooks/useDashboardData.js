import { useCallback, useEffect, useState } from 'react'
import { dashboardApi } from '../api/dashboardApi'

function isNotFound(error) {
  return error.status === 404
}

async function loadDashboardData(user) {
  const [bookings, services, profiles, hours, timeOff, payments, notifications, reviews] = await Promise.all([
    dashboardApi.getBookings(),
    dashboardApi.getServices(),
    dashboardApi.getProviderProfiles(),
    dashboardApi.getWorkingHours(user.id),
    ['provider', 'admin'].includes(user.role) ? dashboardApi.getTimeOff() : Promise.resolve([]),
    dashboardApi.getPayments(),
    dashboardApi.getNotifications(),
    dashboardApi.getReviews(),
  ])
  const profile = user.role === 'provider'
    ? await dashboardApi.getProviderProfile(user.id).catch((error) => {
      if (isNotFound(error)) return null
      throw error
    })
    : null
  const lists = { bookings, services, profiles, hours, timeOff, payments, notifications, reviews }
  for (const [name, value] of Object.entries(lists)) {
    if (!Array.isArray(value)) throw new Error(`پاسخ سرور برای ${name} معتبر نیست.`)
  }
  return { ...lists, profile }
}

const emptyData = {
  bookings: [],
  services: [],
  profiles: [],
  hours: [],
  timeOff: [],
  payments: [],
  notifications: [],
  reviews: [],
  profile: null,
}

export function useDashboardData(user) {
  const [data, setData] = useState(emptyData)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    setIsLoading(true)
    try {
      setData(await loadDashboardData(user))
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsLoading(false)
    }
  }, [user])

  useEffect(() => {
    let active = true
    loadDashboardData(user)
      .then((result) => {
        if (active) {
          setData(result)
          setError('')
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
  }, [user])

  return { ...data, isLoading, error, reload }
}
