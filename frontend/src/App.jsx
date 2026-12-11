import { Routes, Route, Navigate } from 'react-router'

import CopilotProvider from './context/CopilotProvider'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'
import Datasets from './pages/Datasets'
import Copilot from './pages/Copilot'
import Approvals from './pages/Approvals'
import NotFound from './pages/NotFound'

function App() {
  return (
    // The provider sits above the routes so the AI Copilot conversation and
    // pending approvals survive navigation between pages.
    <CopilotProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/datasets" element={<Datasets />} />
          <Route path="/copilot" element={<Copilot />} />
          <Route path="/approvals" element={<Approvals />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </CopilotProvider>
  )
}

export default App
