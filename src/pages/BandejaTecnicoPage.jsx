import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTickets, actualizarTicket } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import TituloPagina from '../estilo/TituloPagina.jsx'
import Tabla from '../estilo/Tabla.jsx'
import Aviso from '../estilo/Aviso.jsx'
import Boton from '../estilo/Boton.jsx'
import { EtiquetaEstado, EtiquetaPrioridad } from '../components/EtiquetasTicket.jsx'

export default function BandejaTecnicoPage() {
  const { usuario } = useAuth()
  const [tickets, setTickets] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [recarga, setRecarga] = useState(0)

  // GET /tickets?idTecnico=X
  useEffect(() => {
    let activo = true
    async function cargar() {
      try {
        const data = await getTickets({ idTecnico: usuario.id })
        if (activo) setTickets(data)
      } catch (err) {
        if (activo) setError(err.message)
      } finally {
        if (activo) setCargando(false)
      }
    }
    cargar()
    return () => { activo = false }
  }, [usuario.id, recarga])

  // PUT /tickets/:id → ASIGNADO → EN_ATENCION → CERRADO
  async function cambiarEstado(id, estado) {
    setError('')
    try {
      await actualizarTicket(id, { estado, idUsuario: usuario.id })
      setRecarga((r) => r + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="space-y-4">
      <TituloPagina titulo="Bandeja del técnico" descripcion="Tickets asignados a ti." />
      {cargando && <p className="text-muted">Cargando...</p>}
      {error && <Aviso tono="danger">{error}</Aviso>}
      {!cargando && tickets.length === 0 && (
        <div className="rounded-sm border border-border bg-white p-8 text-center text-muted">No tienes tickets asignados.</div>
      )}
      {tickets.length > 0 && (
        <Tabla titulo="Bandeja del técnico" prioridades>
          <thead>
            <tr>
              <th>ID</th>
              <th>TÍTULO</th>
              <th>PRIORIDAD</th>
              <th>ESTADO</th>
              <th>ACCIONES</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.id}>
                <td className="font-mono">#{t.id}</td>
                <td>{t.titulo}</td>
                <td><EtiquetaPrioridad prioridad={t.prioridad} /></td>
                <td><EtiquetaEstado estado={t.estado} /></td>
                <td>
                  <div data-acciones className="flex items-center">
                    {t.estado === 'ASIGNADO' && (
                      <Boton onClick={() => cambiarEstado(t.id, 'EN_ATENCION')}>Iniciar</Boton>
                    )}
                    {t.estado === 'EN_ATENCION' && (
                      <Boton onClick={() => cambiarEstado(t.id, 'CERRADO')}>Cerrar</Boton>
                    )}
                    <Link to={`/tickets/${t.id}`} className="px-2 text-primary underline">Ver</Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Tabla>
      )}
    </div>
  )
}
