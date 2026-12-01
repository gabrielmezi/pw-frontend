import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

// Roles válidos del enum Rol del schema
const ROLES_VALIDOS = ["SOLICITANTE", "TECNICO", "ADMIN"]

// Solo se guardan los datos públicos del usuario: { id, nombre, apellidos, email, rol }
function datosSesion(u) {
  return { id: u.id, nombre: u.nombre, apellidos: u.apellidos ?? null, email: u.email, rol: u.rol }
}

// Una sesión es válida si tiene id numérico y un rol conocido
function esSesionValida(u) {
  return Boolean(u) && Number.isInteger(u.id) && ROLES_VALIDOS.includes(u.rol)
}

// Lee la sesión guardada. Se usa como valor inicial de useState para que,
// al recargar la página, el usuario siga logueado desde el primer render.
// Si lo guardado está corrupto o tiene un rol inválido, se limpia.
function leerSesion() {
  try {
    const raw = localStorage.getItem("usuario")
    if (!raw) return null
    const u = JSON.parse(raw)
    if (!esSesionValida(u)) {
      localStorage.removeItem("usuario")
      return null
    }
    return datosSesion(u)
  } catch {
    localStorage.removeItem("usuario")
    return null
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leerSesion)

  function iniciarSesion(u) {
    const sesion = datosSesion(u)
    setUsuario(sesion)
    localStorage.setItem("usuario", JSON.stringify(sesion))
  }

  function cerrarSesion() {
    setUsuario(null)
    localStorage.removeItem("usuario")
  }

  return (
    <AuthContext.Provider value={{ usuario, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
