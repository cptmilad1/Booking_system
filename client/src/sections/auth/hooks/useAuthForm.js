import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { authApi } from '../api/authApi'
import { useAppStore } from '../../../shared/store/useAppStore'

export function useAuthForm() {
  const [isVerifying, setIsVerifying] = useState(false)
  const [pendingUser, setPendingUser] = useState(null)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const authView = useAppStore((state) => state.authView)
  const setUser = useAppStore((state) => state.setUser)
  const setActivePage = useAppStore((state) => state.setActivePage)
  const form = useForm({ mode: 'onTouched' })

  const submitCredentials = form.handleSubmit(async (values) => {
    setError('')
    setIsSubmitting(true)
    try {
      if (authView === 'signup') {
        const result = await authApi.signup({
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
          phone: values.phone?.trim() || undefined,
        })
        setPendingUser(result?.user ?? null)
        setIsVerifying(true)
        form.reset()
      } else {
        const result = await authApi.login({ email: values.email.trim(), password: values.password })
        setUser(result?.user ?? null)
        setActivePage('dashboard')
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  })

  const submitVerification = form.handleSubmit(async (values) => {
    setError('')
    setIsSubmitting(true)
    try {
      await authApi.verify(values.code.trim())
      setUser(pendingUser)
      setActivePage('dashboard')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  })

  const resetVerification = () => {
    setError('')
    setIsVerifying(false)
    form.reset()
  }

  return {
    ...form,
    authView,
    error,
    isSubmitting,
    isVerifying,
    resetVerification,
    submitCredentials,
    submitVerification,
  }
}
