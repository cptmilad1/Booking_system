import { Navigate } from 'react-router-dom'
import {
  AuthRoute,
  DashboardRoute,
  ForgotPasswordRoute,
  HomeRoute,
  IntroRoute,
  ResetPasswordRoute,
} from '../pages/RoutePages'

const router = [
  { path: '/', element: <HomeRoute /> },
  { path: '/intro', element: <IntroRoute /> },
  { path: '/auth', element: <AuthRoute /> },
  { path: '/forgot-password', element: <ForgotPasswordRoute /> },
  { path: '/reset-password', element: <ResetPasswordRoute /> },
  { path: '/dashboard', element: <DashboardRoute /> },
  { path: '*', element: <Navigate to="/" replace /> },
]

export default router
