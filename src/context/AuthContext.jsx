import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

// Lee la sesión guardada. Se usa como valor inicial de useState para que,
// al recargar la página, el usuario siga logueado desde el primer render.
function leerSesion() {
  try {
    const raw = localStorage.getItem("usuario")
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leerSesion)

  function iniciarSesion(u) {
    setUsuario(u)
    localStorage.setItem("usuario", JSON.stringify(u))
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
