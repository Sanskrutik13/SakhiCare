import { Navigate, Outlet } from 'react-router-dom'

export default function ProtectedRoute() {
  const user = localStorage.getItem('sakhicareUser')

  if (!user || user === 'null' || user === 'undefined') {
    return <Navigate to="/login" replace />
  }

  try {
    const parsedUser = JSON.parse(user)

    if (!parsedUser || !parsedUser.id) {
      localStorage.removeItem('sakhicareUser')
      return <Navigate to="/login" replace />
    }
  } catch {
    localStorage.removeItem('sakhicareUser')
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}