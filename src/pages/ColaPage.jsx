import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTickets, actualizarTicket, getUsuarios } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import TituloPagina from '../estilo/TituloPagina.jsx'
import Tabla from '../estilo/Tabla.jsx'
import Aviso from '../estilo/Aviso.jsx'
import { EtiquetaPrioridad } from '../components/EtiquetasTicket.jsx'

export default function ColaPage() {
  const { usuario } = useAuth()
  const [tickets, setTickets] = useState([])
  const [tecnicos, setTecnicos] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [recarga, setRecarga] = useState(0)

  // GET /tickets?estado=EN_COLA + GET /usuarios (para listar técnicos)
  useEffect(() => {
    let activo = true
    async function cargar() {
      try {
        const [ts, us] = await Promise.all([getTickets({ estado: 'EN_COLA' }), getUsuarios()])
        if (activo) {
          setTickets(ts)
          setTecnicos(us.filter((u) => u.rol === 'TECNICO' && u.activo))
        }
      } catch (err) {
        if (activo) setError(err.message)
      } finally {
        if (activo) setCargando(false)
      }
    }
    cargar()
    return () => { activo = false }
  }, [recarga])

  // PUT /tickets/:id → asigna técnico y pasa a ASIGNADO
  async function asignar(idTicket, idTecnico) {
    setError('')
    try {
      await actualizarTicket(idTicket, { idTecnico: Number(idTecnico), estado: 'ASIGNADO', idUsuario: usuario.id })
      setRecarga((r) => r + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="space-y-4">
      <TituloPagina titulo="Cola de atención" descripcion="Tickets en cola pendientes de asignar a un técnico." />
      {cargando && <p className="text-muted">Cargando...</p>}
      {error && <Aviso tono="danger">{error}</Aviso>}
      {!cargando && tickets.length === 0 && (
        <div className="rounded-sm border border-border bg-white p-8 text-center text-muted">No hay tickets en cola.</div>
      )}
      {tickets.length > 0 && (
        <Tabla titulo="Cola de atención" prioridades>
          <thead>
            <tr>
              <th>ID</th>
              <th>TÍTULO</th>
              <th>CATEGORÍA</th>
              <th>PRIORIDAD</th>
              <th>SOLICITANTE</th>
              <th>ASIGNAR A</th>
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
                <td>{t.solicitante?.nombre}</td>
                <td>
                  <select defaultValue="" onChange={(e) => { if (e.target.value) asignar(t.id, e.target.value) }}
                    className="rounded-sm border border-border bg-white px-2 py-1 text-[13px]">
                    <option value="">Selecciona...</option>
                    {tecnicos.map((tec) => <option key={tec.id} value={tec.id}>{tec.nombre}</option>)}
                  </select>
                </td>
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
