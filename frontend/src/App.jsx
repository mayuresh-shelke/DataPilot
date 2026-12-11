
import { Routes, Route, Navigate } from 'react-router'

import CopilotProvider from './context/CopilotProvider'
import AppLayout from './components/layout/AppLayout'
import ProtectedRoute from './components/auth/ProtectedRoute'

import Login from './pages/Login'
import Signup from './pages/Signup'

import Dashboard from './pages/Dashboard'
import Datasets from './pages/Datasets'
import Copilot from './pages/Copilot'
import Approvals from './pages/Approvals'
import NotFound from './pages/NotFound'

function App() {
  return (
    <CopilotProvider>
      <Routes>
        {/* Public authentication pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Protected application pages */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/datasets" element={<Datasets />} />
            <Route path="/copilot" element={<Copilot />} />
            <Route path="/approvals" element={<Approvals />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </CopilotProvider>
  )
}

export default App
