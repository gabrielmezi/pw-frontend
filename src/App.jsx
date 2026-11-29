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

// Pantallas estáticas de la maqueta original (proyecto-pw), solo para demostración
import H1Inicio from './pages/_maqueta/H1Inicio.jsx'
import H1IniciarSesion from './pages/_maqueta/H1IniciarSesion.jsx'
import H1Registro from './pages/_maqueta/H1Registro.jsx'
import H1Invitacion from './pages/_maqueta/H1Invitacion.jsx'
import H1RecuperarContrasena from './pages/_maqueta/H1RecuperarContrasena.jsx'
import H1EnlaceEnviado from './pages/_maqueta/H1EnlaceEnviado.jsx'
import H1NuevaContrasena from './pages/_maqueta/H1NuevaContrasena.jsx'
import H1MiCuenta from './pages/_maqueta/H1MiCuenta.jsx'
import H1AccesoDenegado from './pages/_maqueta/H1AccesoDenegado.jsx'
import H1PaginaNoEncontrada from './pages/_maqueta/H1PaginaNoEncontrada.jsx'
import H1MensajesAcceso from './pages/_maqueta/H1MensajesAcceso.jsx'
import H2Categorias from './pages/_maqueta/H2Categorias.jsx'
import H2EditarCategoria from './pages/_maqueta/H2EditarCategoria.jsx'
import H2Ambientes from './pages/_maqueta/H2Ambientes.jsx'
import H2NuevoAmbiente from './pages/_maqueta/H2NuevoAmbiente.jsx'
import H2TecnicosPorCategoria from './pages/_maqueta/H2TecnicosPorCategoria.jsx'
import H2DesactivarCategoria from './pages/_maqueta/H2DesactivarCategoria.jsx'
import H2CatalogoVacio from './pages/_maqueta/H2CatalogoVacio.jsx'
import H3NuevoTicket from './pages/_maqueta/H3NuevoTicket.jsx'
import H3ConfirmacionTicket from './pages/_maqueta/H3ConfirmacionTicket.jsx'
import H3MisTickets from './pages/_maqueta/H3MisTickets.jsx'
import H3DetalleTicket from './pages/_maqueta/H3DetalleTicket.jsx'
import H3TicketCerrado from './pages/_maqueta/H3TicketCerrado.jsx'
import H3ReabrirTicket from './pages/_maqueta/H3ReabrirTicket.jsx'
import H3CancelarTicket from './pages/_maqueta/H3CancelarTicket.jsx'
import H3SinTickets from './pages/_maqueta/H3SinTickets.jsx'
import H4ColaAtencion from './pages/_maqueta/H4ColaAtencion.jsx'
import H4AsignarTecnico from './pages/_maqueta/H4AsignarTecnico.jsx'
import H4CambiarPrioridad from './pages/_maqueta/H4CambiarPrioridad.jsx'
import H4AsignacionLote from './pages/_maqueta/H4AsignacionLote.jsx'
import H4DevolverCola from './pages/_maqueta/H4DevolverCola.jsx'
import H4ColaVacia from './pages/_maqueta/H4ColaVacia.jsx'
import H4BandejaTecnico from './pages/_maqueta/H4BandejaTecnico.jsx'
import H4BandejaVacia from './pages/_maqueta/H4BandejaVacia.jsx'
import H5DetalleAtencion from './pages/_maqueta/H5DetalleAtencion.jsx'
import H5CambiarEstado from './pages/_maqueta/H5CambiarEstado.jsx'
import H5CerrarTicket from './pages/_maqueta/H5CerrarTicket.jsx'
import H5HistorialCambios from './pages/_maqueta/H5HistorialCambios.jsx'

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

      {/* Maqueta original (estática) */}
      <Route path="/h1/inicio" element={<H1Inicio />} />
      <Route path="/h1/iniciar-sesion" element={<H1IniciarSesion />} />
      <Route path="/h1/registro" element={<H1Registro />} />
      <Route path="/h1/invitacion" element={<H1Invitacion />} />
      <Route path="/h1/recuperar-contrasena" element={<H1RecuperarContrasena />} />
      <Route path="/h1/enlace-enviado" element={<H1EnlaceEnviado />} />
      <Route path="/h1/nueva-contrasena" element={<H1NuevaContrasena />} />
      <Route path="/h1/mi-cuenta" element={<H1MiCuenta />} />
      <Route path="/h1/acceso-denegado" element={<H1AccesoDenegado />} />
      <Route path="/h1/no-encontrada" element={<H1PaginaNoEncontrada />} />
      <Route path="/h1/mensajes-acceso" element={<H1MensajesAcceso />} />
      <Route path="/h2/categorias" element={<H2Categorias />} />
      <Route path="/h2/editar-categoria" element={<H2EditarCategoria />} />
      <Route path="/h2/ambientes" element={<H2Ambientes />} />
      <Route path="/h2/nuevo-ambiente" element={<H2NuevoAmbiente />} />
      <Route path="/h2/tecnicos-por-categoria" element={<H2TecnicosPorCategoria />} />
      <Route path="/h2/desactivar-categoria" element={<H2DesactivarCategoria />} />
      <Route path="/h2/catalogo-vacio" element={<H2CatalogoVacio />} />
      <Route path="/h3/nuevo-ticket" element={<H3NuevoTicket />} />
      <Route path="/h3/confirmacion" element={<H3ConfirmacionTicket />} />
      <Route path="/h3/mis-tickets" element={<H3MisTickets />} />
      <Route path="/h3/detalle-ticket" element={<H3DetalleTicket />} />
      <Route path="/h3/ticket-cerrado" element={<H3TicketCerrado />} />
      <Route path="/h3/reabrir-ticket" element={<H3ReabrirTicket />} />
      <Route path="/h3/cancelar-ticket" element={<H3CancelarTicket />} />
      <Route path="/h3/sin-tickets" element={<H3SinTickets />} />
      <Route path="/h4/cola" element={<H4ColaAtencion />} />
      <Route path="/h4/asignar-tecnico" element={<H4AsignarTecnico />} />
      <Route path="/h4/cambiar-prioridad" element={<H4CambiarPrioridad />} />
      <Route path="/h4/asignacion-lote" element={<H4AsignacionLote />} />
      <Route path="/h4/devolver-cola" element={<H4DevolverCola />} />
      <Route path="/h4/cola-vacia" element={<H4ColaVacia />} />
      <Route path="/h4/bandeja-tecnico" element={<H4BandejaTecnico />} />
      <Route path="/h4/bandeja-vacia" element={<H4BandejaVacia />} />
      <Route path="/h5/detalle-atencion" element={<H5DetalleAtencion />} />
      <Route path="/h5/cambiar-estado" element={<H5CambiarEstado />} />
      <Route path="/h5/cerrar-ticket" element={<H5CerrarTicket />} />
      <Route path="/h5/historial" element={<H5HistorialCambios />} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
