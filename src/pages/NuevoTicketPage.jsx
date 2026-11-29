import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCategorias, getAmbientes, crearTicket } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import TituloPagina from '../estilo/TituloPagina.jsx'
import Boton from '../estilo/Boton.jsx'
import Aviso from '../estilo/Aviso.jsx'

const claseCampo = "min-h-10 w-full rounded-sm border border-border bg-white px-3 py-2 text-[15px] text-ink"
const claseLabel = "flex flex-col gap-2 text-[12px] text-muted"

export default function NuevoTicketPage() {
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const [categorias, setCategorias] = useState([])
  const [ambientes, setAmbientes] = useState([])
  const [form, setForm] = useState({ titulo: '', descripcion: '', prioridad: 'MEDIA', idCategoria: '', idAmbiente: '' })
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  // Carga categorías y ambientes para los selects
  useEffect(() => {
    async function cargar() {
      try {
        const [cats, ambs] = await Promise.all([getCategorias(), getAmbientes()])
        setCategorias(cats.filter((c) => c.activa))
        setAmbientes(ambs.filter((a) => a.activo))
      } catch (err) {
        setError(err.message)
      }
    }
    cargar()
  }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // POST /tickets
  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      const resp = await crearTicket({
        ...form,
        idCategoria: Number(form.idCategoria),
        idAmbiente: form.idAmbiente ? Number(form.idAmbiente) : null,
        idSolicitante: usuario.id,
      })
      navigate(`/tickets/${resp.ticket.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <TituloPagina titulo="Nuevo ticket" descripcion="Describe el problema para que la mesa de ayuda lo atienda." />
      <form onSubmit={handleSubmit} className="space-y-4 rounded-sm border border-border bg-white p-6">
        <label className={claseLabel}>
          <span>Título</span>
          <input name="titulo" value={form.titulo} onChange={handleChange} required className={claseCampo} />
        </label>
        <label className={claseLabel}>
          <span>Descripción</span>
          <textarea name="descripcion" rows={4} value={form.descripcion} onChange={handleChange} required className={claseCampo} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={claseLabel}>
            <span>Categoría</span>
            <select name="idCategoria" value={form.idCategoria} onChange={handleChange} required className={claseCampo}>
              <option value="">Selecciona...</option>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </label>
          <label className={claseLabel}>
            <span>Ambiente</span>
            <select name="idAmbiente" value={form.idAmbiente} onChange={handleChange} className={claseCampo}>
              <option value="">(opcional)</option>
              {ambientes.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
            </select>
          </label>
        </div>
        <label className={claseLabel}>
          <span>Prioridad</span>
          <select name="prioridad" value={form.prioridad} onChange={handleChange} className={claseCampo}>
            <option value="BAJA">Baja</option>
            <option value="MEDIA">Media</option>
            <option value="ALTA">Alta</option>
            <option value="CRITICA">Crítica</option>
          </select>
        </label>
        {error && <Aviso tono="danger">{error}</Aviso>}
        <div className="flex justify-end gap-2">
          <Boton variante="secundario" onClick={() => navigate(-1)}>Cancelar</Boton>
          <Boton type="submit" disabled={cargando}>{cargando ? 'Creando...' : 'Crear ticket'}</Boton>
        </div>
      </form>
    </div>
  )
}
