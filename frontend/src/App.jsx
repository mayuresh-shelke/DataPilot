
import { Routes, Route, Link, Navigate } from 'react-router'

import Dashboard from './pages/Dashboard'
import Datasets from './pages/Datasets'
import NotFound from './pages/NotFound'

function App() {
  return (
    <div className="min-h-screen bg-slate-100">
      <nav className="flex items-center justify-between border-b bg-white px-8 py-4">
        <h1 className="text-xl font-bold text-slate-900">
          DataPilot
        </h1>

        <div className="flex gap-6">
          <Link to="/dashboard" className="text-slate-600 hover:text-blue-600">
            Dashboard
          </Link>

          <Link to="/datasets" className="text-slate-600 hover:text-blue-600">
            Datasets
          </Link>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/datasets" element={<Datasets />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  )
}

export default App
