import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTickets } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import TituloPagina from '../estilo/TituloPagina.jsx'
import Tabla from '../estilo/Tabla.jsx'
import Aviso from '../estilo/Aviso.jsx'
import { EtiquetaEstado, EtiquetaPrioridad } from '../components/EtiquetasTicket.jsx'

export default function MisTicketsPage() {
  const { usuario } = useAuth()
  const [tickets, setTickets] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // GET /tickets?idSolicitante=X
  useEffect(() => {
    let activo = true
    async function cargar() {
      try {
        const data = await getTickets({ idSolicitante: usuario.id })
        if (activo) setTickets(data)
      } catch (err) {
        if (activo) setError(err.message)
      } finally {
        if (activo) setCargando(false)
      }
    }
    cargar()
    return () => { activo = false }
  }, [usuario.id])

  return (
    <div className="space-y-4">
      <TituloPagina titulo="Mis tickets" descripcion="Solicitudes que registraste en la mesa de ayuda.">
        <Link to="/tickets/nuevo" className="inline-flex min-h-10 items-center rounded-sm border border-primary bg-primary px-4 text-[13px] font-medium text-white hover:bg-primary-dark">
          + Nuevo ticket
        </Link>
      </TituloPagina>

      {cargando && <p className="text-muted">Cargando...</p>}
      {error && <Aviso tono="danger">{error}</Aviso>}
      {!cargando && !error && tickets.length === 0 && (
        <div className="rounded-sm border border-border bg-white p-8 text-center text-muted">
          No tienes tickets registrados.
        </div>
      )}

      {tickets.length > 0 && (
        <Tabla titulo="Mis tickets">
          <thead>
            <tr>
              <th>ID</th>
              <th>TÍTULO</th>
              <th>CATEGORÍA</th>
              <th>PRIORIDAD</th>
              <th>ESTADO</th>
              <th>FECHA</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.id}>
                <td className="font-mono">#{t.id}</td>
                <td>{t.titulo}</td>
                <td>{t.categoria?.nombre}</td>
                <td><EtiquetaPrioridad prioridad={t.prioridad} /></td>
                <td><EtiquetaEstado estado={t.estado} /></td>
                <td className="text-muted">{new Date(t.fechaCreacion).toLocaleDateString()}</td>
                <td className="text-right">
                  <Link to={`/tickets/${t.id}`} className="text-primary underline">Ver</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </Tabla>
      )}
    </div>
  )
}
