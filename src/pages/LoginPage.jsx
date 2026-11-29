import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { login } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import Boton from '../estilo/Boton.jsx'
import Aviso from '../estilo/Aviso.jsx'

// Ruta inicial según el rol del usuario
function rutaPorRol(rol) {
  if (rol === 'ADMIN') return '/cola'
  if (rol === 'TECNICO') return '/bandeja'
  return '/mis-tickets'
}

const claseCampo = "min-h-10 w-full rounded-sm border border-border bg-white px-3 py-2 text-[15px] text-ink"

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const navigate = useNavigate()
  const { usuario, iniciarSesion } = useAuth()

  // Si ya hay sesión, ir directo a su página
  if (usuario) return <Navigate to={rutaPorRol(usuario.rol)} replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      const resp = await login(email, password)
      if (!resp.usuario) {
        setError(resp.msg || 'Credenciales inválidas')
        return
      }
      iniciarSesion(resp.usuario)
      navigate(rutaPorRol(resp.usuario.rol))
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-5 rounded-sm border border-border bg-white p-8">
        <div className="text-center">
          <h1 className="text-[28px] leading-8 font-semibold">Mesa de Ayuda</h1>
          <p className="mt-1 text-[13px] text-muted">Campus Ulima</p>
        </div>

        <label className="flex flex-col gap-2 text-[12px] text-muted">
          <span>Correo institucional</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={claseCampo} />
        </label>

        <label className="flex flex-col gap-2 text-[12px] text-muted">
          <span>Contraseña</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className={claseCampo} />
        </label>

        {error && <Aviso tono="danger">{error}</Aviso>}

        <div className="[&>button]:w-full">
          <Boton type="submit" disabled={cargando}>
            {cargando ? 'Ingresando...' : 'Ingresar'}
          </Boton>
        </div>

        <div className="space-y-1 border-t border-border pt-3 text-center font-mono text-[11px] text-muted">
          <p>admin@ulima.edu.pe / admin123</p>
          <p>carlos@ulima.edu.pe / tecnico123</p>
          <p>juan@ulima.edu.pe / user123</p>
        </div>
      </form>
    </main>
  )
}
