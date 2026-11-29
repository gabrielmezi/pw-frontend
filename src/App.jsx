import { Navigate, Route, Routes, Link } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import LoginPage from './pages/LoginPage.jsx'
import MisTicketsPage from './pages/MisTicketsPage.jsx'
import NuevoTicketPage from './pages/NuevoTicketPage.jsx'
import DetalleTicketPage from './pages/DetalleTicketPage.jsx'
import ColaPage from './pages/ColaPage.jsx'
import BandejaTecnicoPage from './pages/BandejaTecnicoPage.jsx'
import CategoriasPage from './pages/CategoriasPage.jsx'
import Layout from './components/Layout.jsx'

// Exige sesión iniciada
function ProtectedRoute({ children }) {
  const { usuario } = useAuth()
  if (!usuario) return <Navigate to="/login" replace />
  return children
}

// Exige uno de los roles indicados
function RoleRoute({ roles, children }) {
  const { usuario } = useAuth()
  if (!usuario) return <Navigate to="/login" replace />
  if (!roles.includes(usuario.rol)) return <Navigate to="/sin-acceso" replace />
  return children
}

function SinAcceso() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-[28px] font-semibold text-danger">Acceso denegado</h1>
      <p className="text-[13px] text-muted">No tienes acceso a esta sección.</p>
      <Link to="/login" className="text-[13px] text-primary underline">Volver al inicio</Link>
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/sin-acceso" element={<SinAcceso />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/mis-tickets"
          element={
            <RoleRoute roles={["SOLICITANTE", "ADMIN"]}>
              <MisTicketsPage />
            </RoleRoute>
          }
        />
        <Route path="/tickets/nuevo" element={<NuevoTicketPage />} />
        <Route path="/tickets/:id" element={<DetalleTicketPage />} />
        <Route
          path="/cola"
          element={
            <RoleRoute roles={["ADMIN"]}>
              <ColaPage />
            </RoleRoute>
          }
        />
        <Route
          path="/bandeja"
          element={
            <RoleRoute roles={["TECNICO"]}>
              <BandejaTecnicoPage />
            </RoleRoute>
          }
        />
        <Route
          path="/categorias"
          element={
            <RoleRoute roles={["ADMIN"]}>
              <CategoriasPage />
            </RoleRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
