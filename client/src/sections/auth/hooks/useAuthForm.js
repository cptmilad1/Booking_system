import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../api/authApi'
import { useAppStore } from '../../../shared/store/useAppStore'

export function useAuthForm() {
  const [isVerifying, setIsVerifying] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()
  const authView = useAppStore((state) => state.authView)
  const setUser = useAppStore((state) => state.setUser)
  const setAuthError = useAppStore((state) => state.setAuthError)
  const form = useForm({ mode: 'onTouched' })

  const submitCredentials = form.handleSubmit(async (values) => {
    setError('')
    setIsSubmitting(true)
    try {
      if (authView === 'signup') {
        await authApi.signup({
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
          phone: values.phone?.trim() || undefined,
        })
        setIsVerifying(true)
        form.reset()
      } else {
        const result = await authApi.login({ email: values.email.trim(), password: values.password })
        setUser(result?.user ?? null)
        setAuthError('')
        navigate('/dashboard')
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
      const result = await authApi.verify(values.code.trim())
      setUser(result?.user ?? null)
      setAuthError('')
      navigate('/dashboard')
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
