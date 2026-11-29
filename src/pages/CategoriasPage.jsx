import { useEffect, useState } from 'react'
import { getCategorias, crearCategoria, actualizarCategoria, desactivarCategoria } from '../services/api.js'
import TituloPagina from '../estilo/TituloPagina.jsx'
import Tabla from '../estilo/Tabla.jsx'
import Aviso from '../estilo/Aviso.jsx'
import Boton from '../estilo/Boton.jsx'
import Etiqueta from '../estilo/Etiqueta.jsx'

const VACIA = { nombre: '', descripcion: '' }
const claseCampo = "min-h-10 w-full rounded-sm border border-border bg-white px-3 py-2 text-[15px] text-ink"
const claseLabel = "flex flex-col gap-2 text-[12px] text-muted"

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState([])
  const [form, setForm] = useState(VACIA)
  const [editando, setEditando] = useState(null) // id de la categoría en edición
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [recarga, setRecarga] = useState(0)

  // GET /categorias
  useEffect(() => {
    let activo = true
    async function cargar() {
      try {
        const data = await getCategorias()
        if (activo) setCategorias(data)
      } catch (err) {
        if (activo) setError(err.message)
      } finally {
        if (activo) setCargando(false)
      }
    }
    cargar()
    return () => { activo = false }
  }, [recarga])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // POST /categorias o PUT /categorias/:id
  async function guardar(e) {
    e.preventDefault()
    setError('')
    try {
      if (editando) await actualizarCategoria(editando, form)
      else await crearCategoria(form)
      setForm(VACIA)
      setEditando(null)
      setRecarga((r) => r + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  function editar(c) {
    setEditando(c.id)
    setForm({ nombre: c.nombre, descripcion: c.descripcion ?? '' })
  }

  function cancelarEdicion() {
    setEditando(null)
    setForm(VACIA)
  }

  // DELETE /categorias/:id (desactivación lógica)
  async function desactivar(id) {
    if (!confirm('¿Desactivar esta categoría?')) return
    setError('')
    try {
      await desactivarCategoria(id)
      setRecarga((r) => r + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  // Reactivar con PUT /categorias/:id { activa: true }
  async function reactivar(id) {
    setError('')
    try {
      await actualizarCategoria(id, { activa: true })
      setRecarga((r) => r + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="space-y-4">
      <TituloPagina titulo="Categorías" descripcion="Catálogo de categorías de servicio." />
      {error && <Aviso tono="danger">{error}</Aviso>}

      <form onSubmit={guardar} className="space-y-4 rounded-sm border border-border bg-white p-6">
        <h2 className="text-xl font-semibold">{editando ? `Editar categoría #${editando}` : 'Nueva categoría'}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={claseLabel}>
            <span>Nombre</span>
            <input name="nombre" value={form.nombre} onChange={handleChange} required className={claseCampo} />
          </label>
          <label className={claseLabel}>
            <span>Descripción</span>
            <input name="descripcion" value={form.descripcion} onChange={handleChange} className={claseCampo} />
          </label>
        </div>
        <div className="flex justify-end gap-2">
          {editando && <Boton variante="secundario" onClick={cancelarEdicion}>Cancelar</Boton>}
          <Boton type="submit">{editando ? 'Guardar cambios' : 'Crear categoría'}</Boton>
        </div>
      </form>

      {cargando && <p className="text-muted">Cargando...</p>}
      {!cargando && categorias.length === 0 && (
        <div className="rounded-sm border border-border bg-white p-8 text-center text-muted">No hay categorías registradas.</div>
      )}
      {categorias.length > 0 && (
        <Tabla titulo="Categorías">
          <thead>
            <tr>
              <th>ID</th>
              <th>NOMBRE</th>
              <th>DESCRIPCIÓN</th>
              <th>ESTADO</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {categorias.map((c) => (
              <tr key={c.id}>
                <td className="font-mono">#{c.id}</td>
                <td>{c.nombre}</td>
                <td className="text-muted">{c.descripcion}</td>
                <td>{c.activa ? <Etiqueta tono="success">ACTIVA</Etiqueta> : <Etiqueta tono="muted">INACTIVA</Etiqueta>}</td>
                <td>
                  <div data-acciones className="flex justify-end">
                    <Boton variante="secundario" onClick={() => editar(c)}>Editar</Boton>
                    {c.activa
                      ? <Boton variante="peligro" onClick={() => desactivar(c.id)}>Desactivar</Boton>
                      : <Boton variante="secundario" onClick={() => reactivar(c.id)}>Reactivar</Boton>}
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
