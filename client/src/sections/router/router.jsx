import { Route, Routes } from 'react-router-dom'
import router from './utils/routeBox'

export default function Routers() {
  return (
    <Routes>
      {router.map((route) => (
        <Route key={route.path} path={route.path} element={route.element} />
      ))}
    </Routes>
  )
}