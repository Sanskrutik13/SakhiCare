
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import HealthHistory from './pages/HealthHistory'
import CycleTracker from './pages/CycleTracker'
import SymptomDiary from './pages/SymptomDiary'
import SelfCare from './pages/SelfCare'
import ProtectedRoute from './ProtectedRoute'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/health-history" element={<HealthHistory />} />
          <Route path="/cycle-tracker" element={<CycleTracker />} />
          <Route path="/symptom-diary" element={<SymptomDiary />} />
          <Route path="/self-care" element={<SelfCare />} />
        </Route>

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
