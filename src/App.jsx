import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useState } from 'react'
import PinScreen from './pages/PinScreen'
import Dashboard from './pages/Dashboard'
import PatientDetail from './pages/PatientDetail'
import { isAuthenticated } from './lib/auth'

function ProtectedRoute({ children }) {
  if (!isAuthenticated()) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const [authed, setAuthed] = useState(isAuthenticated())

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            authed
              ? <Navigate to="/pacientes" replace />
              : <PinScreen onSuccess={() => setAuthed(true)} />
          }
        />
        <Route
          path="/pacientes"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/paciente/:id"
          element={
            <ProtectedRoute>
              <PatientDetail />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
