import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getTicket, getHistorial, crearComentario, actualizarTicket } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import Boton from '../estilo/Boton.jsx'
import Aviso from '../estilo/Aviso.jsx'
import Tarjeta from '../estilo/Tarjeta.jsx'
import { EtiquetaEstado, EtiquetaPrioridad } from '../components/EtiquetasTicket.jsx'

export default function DetalleTicketPage() {
  const { id } = useParams()
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const [ticket, setTicket] = useState(null)
  const [historial, setHistorial] = useState([])
  const [comentario, setComentario] = useState('')
  const [errorCarga, setErrorCarga] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [recarga, setRecarga] = useState(0) // se incrementa para volver a pedir los datos

  // GET /tickets/:id + GET /tickets/:id/historial
  useEffect(() => {
    let activo = true
    async function cargar() {
      try {
        const [t, h] = await Promise.all([getTicket(id), getHistorial(id)])
        if (activo) { setTicket(t); setHistorial(h) }
      } catch (err) {
        if (activo) setErrorCarga(err.message)
      } finally {
        if (activo) setCargando(false)
      }
    }
    cargar()
    return () => { activo = false }
  }, [id, recarga])

  // POST /tickets/:id/comentarios
  async function enviarComentario(e) {
    e.preventDefault()
    if (!comentario.trim()) return
    setError('')
    try {
      await crearComentario(id, { idUsuario: usuario.id, texto: comentario.trim() })
      setComentario('')
      setRecarga((r) => r + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  // PUT /tickets/:id con estado CANCELADO
  async function cancelarTicket() {
    if (!confirm('¿Cancelar este ticket?')) return
    setError('')
    try {
      await actualizarTicket(id, { estado: 'CANCELADO', idUsuario: usuario.id })
      setRecarga((r) => r + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  if (cargando) return <p className="text-muted">Cargando...</p>
  if (errorCarga) return <Aviso tono="danger">{errorCarga}</Aviso>
  if (!ticket) return null

  const puedeCancelar = ticket.estado !== 'CERRADO' && ticket.estado !== 'CANCELADO' && usuario.rol !== 'TECNICO'

  return (
    <div className="space-y-4">
      <Boton variante="terciario" onClick={() => navigate(-1)}>← Volver</Boton>

      {error && <Aviso tono="danger">{error}</Aviso>}

      <section className="space-y-3 rounded-sm border border-border bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-[28px] leading-8 font-semibold">{ticket.titulo}</h1>
            <p className="mt-1 font-mono text-[12px] text-muted">
              Ticket #{ticket.id} · {new Date(ticket.fechaCreacion).toLocaleString()}
            </p>
          </div>
          <EtiquetaEstado estado={ticket.estado} />
        </div>
        <p className="whitespace-pre-wrap">{ticket.descripcion}</p>
        <div className="grid gap-3 border-t border-border pt-3 text-[13px] text-muted sm:grid-cols-2">
          <p><span className="font-medium text-ink">Solicitante:</span> {ticket.solicitante?.nombre}</p>
          <p><span className="font-medium text-ink">Categoría:</span> {ticket.categoria?.nombre}</p>
          <p><span className="font-medium text-ink">Ambiente:</span> {ticket.ambiente?.nombre ?? '—'}</p>
          <p><span className="font-medium text-ink">Técnico:</span> {ticket.tecnico?.nombre ?? 'Sin asignar'}</p>
          <p><span className="font-medium text-ink">Prioridad:</span> <EtiquetaPrioridad prioridad={ticket.prioridad} /></p>
        </div>
        {puedeCancelar && (
          <div className="border-t border-border pt-3">
            <Boton variante="peligro" onClick={cancelarTicket}>Cancelar ticket</Boton>
          </div>
        )}
      </section>

      <Tarjeta titulo="Historial">
        {historial.length === 0 && <p className="text-[13px] text-muted">Sin cambios registrados.</p>}
        <ul className="space-y-2 text-[13px]">
          {historial.map((h) => (
            <li key={h.id} className="text-muted">
              <span className="font-mono text-[12px]">{new Date(h.fecha).toLocaleString()}</span>
              {' · '}{h.usuario?.nombre}{' · '}
              {h.estadoAnterior ?? '—'} → <span className="font-medium text-ink">{h.estadoNuevo}</span>
            </li>
          ))}
        </ul>
      </Tarjeta>

      <Tarjeta titulo="Comentarios">
        <ul className="space-y-3">
          {ticket.comentarios?.map((c) => (
            <li key={c.id} className="text-[13px]">
              <p className="font-medium">
                {c.usuario?.nombre}{' '}
                <span className="font-mono text-[11px] font-normal text-muted">{new Date(c.fecha).toLocaleString()}</span>
              </p>
              <p className="whitespace-pre-wrap">{c.texto}</p>
            </li>
          ))}
          {(!ticket.comentarios || ticket.comentarios.length === 0) && <p className="text-[13px] text-muted">Sin comentarios.</p>}
        </ul>
        <form onSubmit={enviarComentario} className="flex gap-2">
          <input value={comentario} onChange={(e) => setComentario(e.target.value)} placeholder="Escribe un comentario..."
            className="min-h-10 flex-1 rounded-sm border border-border bg-white px-3 py-2 text-[15px] text-ink" />
          <Boton type="submit">Enviar</Boton>
        </form>
      </Tarjeta>
    </div>
  )
}
