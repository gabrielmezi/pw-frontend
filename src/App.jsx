import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'

// H1 · Cuenta y acceso
import H1Inicio from './pages/H1Inicio.jsx'
import H1IniciarSesion from './pages/H1IniciarSesion.jsx'
import H1Registro from './pages/H1Registro.jsx'
import H1Invitacion from './pages/H1Invitacion.jsx'
import H1RecuperarContrasena from './pages/H1RecuperarContrasena.jsx'
import H1EnlaceEnviado from './pages/H1EnlaceEnviado.jsx'
import H1NuevaContrasena from './pages/H1NuevaContrasena.jsx'
import H1MiCuenta from './pages/H1MiCuenta.jsx'
import H1AccesoDenegado from './pages/H1AccesoDenegado.jsx'
import H1PaginaNoEncontrada from './pages/H1PaginaNoEncontrada.jsx'
import H1MensajesAcceso from './pages/H1MensajesAcceso.jsx'
// H2 · Catálogo
import H2Categorias from './pages/H2Categorias.jsx'
import H2EditarCategoria from './pages/H2EditarCategoria.jsx'
import H2Ambientes from './pages/H2Ambientes.jsx'
import H2NuevoAmbiente from './pages/H2NuevoAmbiente.jsx'
import H2TecnicosPorCategoria from './pages/H2TecnicosPorCategoria.jsx'
import H2DesactivarCategoria from './pages/H2DesactivarCategoria.jsx'
import H2CatalogoVacio from './pages/H2CatalogoVacio.jsx'
// H3 · Tickets del solicitante
import H3NuevoTicket from './pages/H3NuevoTicket.jsx'
import H3ConfirmacionTicket from './pages/H3ConfirmacionTicket.jsx'
import H3MisTickets from './pages/H3MisTickets.jsx'
import H3DetalleTicket from './pages/H3DetalleTicket.jsx'
import H3TicketCerrado from './pages/H3TicketCerrado.jsx'
import H3ReabrirTicket from './pages/H3ReabrirTicket.jsx'
import H3CancelarTicket from './pages/H3CancelarTicket.jsx'
import H3SinTickets from './pages/H3SinTickets.jsx'
// H4 · Cola y bandejas
import H4ColaAtencion from './pages/H4ColaAtencion.jsx'
import H4AsignarTecnico from './pages/H4AsignarTecnico.jsx'
import H4CambiarPrioridad from './pages/H4CambiarPrioridad.jsx'
import H4AsignacionLote from './pages/H4AsignacionLote.jsx'
import H4DevolverCola from './pages/H4DevolverCola.jsx'
import H4ColaVacia from './pages/H4ColaVacia.jsx'
import H4BandejaTecnico from './pages/H4BandejaTecnico.jsx'
import H4BandejaVacia from './pages/H4BandejaVacia.jsx'
// H5 · Atención del técnico
import H5DetalleAtencion from './pages/H5DetalleAtencion.jsx'
import H5CambiarEstado from './pages/H5CambiarEstado.jsx'
import H5CerrarTicket from './pages/H5CerrarTicket.jsx'
import H5HistorialCambios from './pages/H5HistorialCambios.jsx'

// Exige sesión iniciada (sin sesión → inicio de sesión)
function ProtectedRoute({ children }) {
  const { usuario } = useAuth()
  if (!usuario) return <Navigate to="/h1/iniciar-sesion" replace />
  return children
}

// Exige uno de los roles indicados (rol sin permiso → acceso denegado)
function RoleRoute({ roles, children }) {
  const { usuario } = useAuth()
  if (!usuario) return <Navigate to="/h1/iniciar-sesion" replace />
  if (!roles.includes(usuario.rol)) return <Navigate to="/h1/acceso-denegado" replace />
  return children
}

// Atajos para no repetir el envoltorio en cada ruta
const conSesion = (pagina) => <ProtectedRoute>{pagina}</ProtectedRoute>
const soloAdmin = (pagina) => <RoleRoute roles={["ADMIN"]}>{pagina}</RoleRoute>
const soloTecnico = (pagina) => <RoleRoute roles={["TECNICO"]}>{pagina}</RoleRoute>
const solicitanteOAdmin = (pagina) => <RoleRoute roles={["SOLICITANTE", "ADMIN"]}>{pagina}</RoleRoute>

export default function App() {
  return (
    <Routes>
      {/* Públicas */}
      <Route path="/" element={<H1Inicio />} />
      <Route path="/h1/inicio" element={<H1Inicio />} />
      <Route path="/h1/iniciar-sesion" element={<H1IniciarSesion />} />
      <Route path="/h1/registro" element={<H1Registro />} />
      <Route path="/h1/invitacion" element={<H1Invitacion />} />
      <Route path="/h1/recuperar-contrasena" element={<H1RecuperarContrasena />} />
      <Route path="/h1/enlace-enviado" element={<H1EnlaceEnviado />} />
      <Route path="/h1/nueva-contrasena" element={<H1NuevaContrasena />} />
      <Route path="/h1/acceso-denegado" element={<H1AccesoDenegado />} />
      <Route path="/h1/no-encontrada" element={<H1PaginaNoEncontrada />} />
      <Route path="/h1/mensajes-acceso" element={<H1MensajesAcceso />} />

      {/* Cualquier usuario con sesión */}
      <Route path="/h1/mi-cuenta" element={conSesion(<H1MiCuenta />)} />

      {/* Solicitante (y supervisor, que también consulta el detalle desde la cola) */}
      <Route path="/h3/nuevo-ticket" element={solicitanteOAdmin(<H3NuevoTicket />)} />
      <Route path="/h3/confirmacion" element={solicitanteOAdmin(<H3ConfirmacionTicket />)} />
      <Route path="/h3/mis-tickets" element={solicitanteOAdmin(<H3MisTickets />)} />
      <Route path="/h3/detalle-ticket" element={solicitanteOAdmin(<H3DetalleTicket />)} />
      <Route path="/h3/ticket-cerrado" element={solicitanteOAdmin(<H3TicketCerrado />)} />
      <Route path="/h3/reabrir-ticket" element={solicitanteOAdmin(<H3ReabrirTicket />)} />
      <Route path="/h3/cancelar-ticket" element={solicitanteOAdmin(<H3CancelarTicket />)} />
      <Route path="/h3/sin-tickets" element={solicitanteOAdmin(<H3SinTickets />)} />

      {/* Supervisor (ADMIN) */}
      <Route path="/h2/categorias" element={soloAdmin(<H2Categorias />)} />
      <Route path="/h2/editar-categoria" element={soloAdmin(<H2EditarCategoria />)} />
      <Route path="/h2/ambientes" element={soloAdmin(<H2Ambientes />)} />
      <Route path="/h2/nuevo-ambiente" element={soloAdmin(<H2NuevoAmbiente />)} />
      <Route path="/h2/tecnicos-por-categoria" element={soloAdmin(<H2TecnicosPorCategoria />)} />
      <Route path="/h2/desactivar-categoria" element={soloAdmin(<H2DesactivarCategoria />)} />
      <Route path="/h2/catalogo-vacio" element={soloAdmin(<H2CatalogoVacio />)} />
      <Route path="/h4/cola" element={soloAdmin(<H4ColaAtencion />)} />
      <Route path="/h4/asignar-tecnico" element={soloAdmin(<H4AsignarTecnico />)} />
      <Route path="/h4/cambiar-prioridad" element={soloAdmin(<H4CambiarPrioridad />)} />
      <Route path="/h4/asignacion-lote" element={soloAdmin(<H4AsignacionLote />)} />
      <Route path="/h4/cola-vacia" element={soloAdmin(<H4ColaVacia />)} />
      {/* El técnico devuelve a la cola desde "Cambiar estado" (H5), no desde esta pantalla */}
      <Route path="/h4/devolver-cola" element={soloAdmin(<H4DevolverCola />)} />

      {/* Técnico */}
      <Route path="/h4/bandeja-tecnico" element={soloTecnico(<H4BandejaTecnico />)} />
      <Route path="/h4/bandeja-vacia" element={soloTecnico(<H4BandejaVacia />)} />
      <Route path="/h5/detalle-atencion" element={soloTecnico(<H5DetalleAtencion />)} />
      <Route path="/h5/cambiar-estado" element={soloTecnico(<H5CambiarEstado />)} />
      <Route path="/h5/cerrar-ticket" element={soloTecnico(<H5CerrarTicket />)} />
      <Route path="/h5/historial" element={soloTecnico(<H5HistorialCambios />)} />

      <Route path="*" element={<H1PaginaNoEncontrada />} />
    </Routes>
  )
}
