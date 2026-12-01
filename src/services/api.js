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
    const error = new Error(data.msg || `Error ${resp.status}`)
    error.status = resp.status
    // Datos extra del API (p. ej. intentosRestantes o bloqueadoHasta en /login)
    error.data = data
    throw error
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
// Incluye los técnicos habilitados (UsuarioCategoria → usuario)
export function getCategoria(id) {
  return request(`/categorias/${id}`)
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
// data: { nombre, ubicacion, tipo, pabellon, piso, sede, capacidad }
export function crearAmbiente(data) {
  return request("/ambientes", { method: "POST", body: JSON.stringify(data) })
}
// PUT /ambientes/:id (ya existe en el backend); se usa para desactivar/activar con { activo }
export function actualizarAmbiente(id, data) {
  return request(`/ambientes/${id}`, { method: "PUT", body: JSON.stringify(data) })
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
// DELETE no borra: el API pasa el ticket a CANCELADO y registra el historial
export function cancelarTicket(id, idUsuario) {
  return request(`/tickets/${id}`, { method: "DELETE", body: JSON.stringify({ idUsuario }) })
}
// Reabrir = volver el ticket al estado ABIERTO
export function reabrirTicket(id, idUsuario) {
  return actualizarTicket(id, { estado: "ABIERTO", idUsuario })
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
// Usuario completo (sin password): nombre, apellidos, teléfono, unidad, vínculo, ambiente habitual…
export function getUsuario(id) {
  return request(`/usuarios/${id}`)
}
// data: { nombre, apellidos, email, password, telefono, unidad, vinculo, ambienteHabitual, rol }
export function crearUsuario(data) {
  return request("/usuarios", { method: "POST", body: JSON.stringify(data) })
}
// Solo se actualizan los campos enviados; responde { msg, usuario }
export function actualizarUsuario(id, data) {
  return request(`/usuarios/${id}`, { method: "PUT", body: JSON.stringify(data) })
}
// PUT /usuarios/:id/categorias { idsCategorias }: REEMPLAZA todas las categorías
// habilitadas del técnico por esta lista. Responde { msg, categorias }
export function actualizarCategoriasUsuario(id, idsCategorias) {
  return request(`/usuarios/${id}/categorias`, { method: "PUT", body: JSON.stringify({ idsCategorias }) })
}
// POST /recuperar-password { email, nuevaPassword } (paso 3 de la Historia 1.5)
// 200 { msg } · 400 email vacío o contraseña débil · 404 usuario no existe
export function recuperarPassword(email, nuevaPassword) {
  return request("/recuperar-password", { method: "POST", body: JSON.stringify({ email, nuevaPassword }) })
}
// PUT /usuarios/:id/password { actual, nueva }
// 200 { msg } · 400 nueva débil · 401 actual incorrecta · 404 usuario no existe
export function cambiarPassword(id, actual, nueva) {
  return request(`/usuarios/${id}/password`, { method: "PUT", body: JSON.stringify({ actual, nueva }) })
}
