
import { Navigate, Outlet } from 'react-router'
import { isAuthenticated } from '../../utils/auth'

function ProtectedRoute() {
  return isAuthenticated()
    ? <Outlet />
    : <Navigate to="/login" replace />
}

export default ProtectedRoute
