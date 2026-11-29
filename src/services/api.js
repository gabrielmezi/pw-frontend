// Servicio centralizado para consumir el API REST (fetch + async/await).
// En producción se usa VITE_API_URL (.env.production); en local, el backend en el puerto 3000.
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000"

// Hace la petición, parsea el JSON y lanza un Error con el msg del API si falla
async function request(path, options = {}) {
  let resp
  try {
    resp = await fetch(`${BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    })
  } catch {
    throw new Error("No se pudo conectar con el servidor")
  }
  const data = await resp.json().catch(() => ({}))
  if (!resp.ok) {
    throw new Error(data.msg || `Error ${resp.status}`)
  }
  return data
}

// ============ Auth ============
export function login(email, password) {
  return request("/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  })
}

// ============ Categorías ============
export function getCategorias() {
  return request("/categorias")
}
export function crearCategoria(data) {
  return request("/categorias", { method: "POST", body: JSON.stringify(data) })
}
export function actualizarCategoria(id, data) {
  return request(`/categorias/${id}`, { method: "PUT", body: JSON.stringify(data) })
}
export function desactivarCategoria(id) {
  return request(`/categorias/${id}`, { method: "DELETE" })
}

// ============ Ambientes ============
export function getAmbientes() {
  return request("/ambientes")
}

// ============ Tickets ============
// filtros: { idSolicitante, idTecnico, estado, idCategoria } → query string
export function getTickets(filtros = {}) {
  const params = new URLSearchParams()
  Object.entries(filtros).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") params.append(k, v)
  })
  const qs = params.toString()
  return request(`/tickets${qs ? `?${qs}` : ""}`)
}
export function getTicket(id) {
  return request(`/tickets/${id}`)
}
export function crearTicket(data) {
  return request("/tickets", { method: "POST", body: JSON.stringify(data) })
}
export function actualizarTicket(id, data) {
  return request(`/tickets/${id}`, { method: "PUT", body: JSON.stringify(data) })
}
export function getHistorial(id) {
  return request(`/tickets/${id}/historial`)
}
export function crearComentario(id, data) {
  return request(`/tickets/${id}/comentarios`, { method: "POST", body: JSON.stringify(data) })
}

// ============ Usuarios ============
export function getUsuarios() {
  return request("/usuarios")
}
export function crearUsuario(data) {
  return request("/usuarios", { method: "POST", body: JSON.stringify(data) })
}
