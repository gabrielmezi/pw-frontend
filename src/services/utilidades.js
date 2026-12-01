// Utilidades compartidas por las pantallas conectadas al API.

// ============ Estados y prioridades ============
// Texto y tono (de la Etiqueta de src/estilo) para cada valor del enum del schema
export const ESTADOS = {
  ABIERTO: { texto: "Abierto", tono: "info" },
  EN_COLA: { texto: "En cola", tono: "info" },
  ASIGNADO: { texto: "Asignado", tono: "info" },
  EN_ATENCION: { texto: "En atención", tono: "warning" },
  CERRADO: { texto: "Cerrado", tono: "success" },
  CANCELADO: { texto: "Cancelado", tono: "muted" },
}

export const PRIORIDADES = {
  CRITICA: { texto: "Crítica", tono: "danger", orden: 0 },
  ALTA: { texto: "Alta", tono: "accent", orden: 1 },
  MEDIA: { texto: "Media", tono: "warning", orden: 2 },
  BAJA: { texto: "Baja", tono: "info", orden: 3 },
}

// Tiempo de atención esperado por prioridad, en horas (el mismo que publica
// la página de inicio: crítica 2 h · alta 8 h · media 24 h · baja 72 h)
export const HORAS_POR_PRIORIDAD = { CRITICA: 2, ALTA: 8, MEDIA: 24, BAJA: 72 }

// Tiempo esperado de una categoría: el suyo propio o, si no tiene, el de su prioridad
export function horasEsperadas(categoria) {
  if (!categoria) return null
  return categoria.tiempoEsperado ?? HORAS_POR_PRIORIDAD[categoria.prioridad] ?? null
}

// "Aula · Pabellón A · piso 2 · capacidad 68 · Campus Monterrico" (omite lo que falte)
export function describirAmbiente(ambiente, { conCapacidad = false, conSede = false } = {}) {
  if (!ambiente) return ""
  return [
    ambiente.tipo,
    ambiente.pabellon && `Pabellón ${ambiente.pabellon}`,
    ambiente.piso != null && `piso ${ambiente.piso}`,
    conCapacidad && ambiente.capacidad != null && `capacidad ${ambiente.capacidad}`,
    conSede && ambiente.sede,
  ].filter(Boolean).join(" · ") || ambiente.ubicacion || ""
}

// Fecha límite de atención de un ticket según su prioridad
// Si el ticket conserva la prioridad por defecto de su categoría y esta define
// un tiempo esperado propio, se usa ese; si no, el de la prioridad del ticket.
export function horasTicket(ticket) {
  const categoria = ticket.categoria
  const usaCategoria = categoria?.tiempoEsperado && categoria.prioridad === ticket.prioridad
  return usaCategoria ? categoria.tiempoEsperado : HORAS_POR_PRIORIDAD[ticket.prioridad] ?? 24
}

export function limiteAtencion(ticket) {
  const horas = horasTicket(ticket)
  return new Date(new Date(ticket.fechaCreacion).getTime() + horas * 60 * 60 * 1000)
}

// Ticket en curso que ya superó su tiempo esperado
export function fueraDePlazo(ticket) {
  return esActivo(ticket) && limiteAtencion(ticket).getTime() < Date.now()
}

// Estados en los que el ticket sigue "en curso"
export const ESTADOS_ACTIVOS = ["ABIERTO", "EN_COLA", "ASIGNADO", "EN_ATENCION"]

export function esActivo(ticket) {
  return ESTADOS_ACTIVOS.includes(ticket.estado)
}

export function textoEstado(estado) {
  return ESTADOS[estado]?.texto ?? estado
}

// ============ Roles ============
// Texto visible del rol del usuario logueado (enum Rol del schema)
export const ROLES = {
  ADMIN: "Supervisor",
  TECNICO: "Técnico",
  SOLICITANTE: "Usuario",
}

// Sin sesión (o rol desconocido) → "Visitante"
export function textoRol(usuario) {
  return ROLES[usuario?.rol] ?? "Visitante"
}

// Pantalla principal de cada rol (login, "Mi panel", acceso denegado…)
export const INICIO_POR_ROL = {
  SOLICITANTE: "/h3/mis-tickets",
  TECNICO: "/h4/bandeja-tecnico",
  ADMIN: "/h4/cola",
}

// Sin sesión se envía al inicio de sesión
export function rutaInicio(usuario) {
  return INICIO_POR_ROL[usuario?.rol] ?? "/h1/iniciar-sesion"
}

// Detalle de un ticket según quién lo abre: el técnico usa su vista de atención
export function rutaDetalle(usuario, idTicket) {
  return usuario?.rol === "TECNICO"
    ? `/h5/detalle-atencion?id=${idTicket}`
    : `/h3/detalle-ticket?id=${idTicket}`
}

// "TCK-2026-00147" (o solo "147") → 147. Devuelve null si no es un código válido
export function idDesdeCodigo(texto = "") {
  const limpio = texto.trim().toUpperCase()
  const m = limpio.match(/^(?:TCK-\d{4}-)?0*(\d+)$/)
  return m ? Number(m[1]) : null
}

// ============ Formato ============
// Código visible del ticket, como en la maqueta: TCK-2026-00147
export function codigoTicket(ticket) {
  if (!ticket) return ""
  const anio = new Date(ticket.fechaCreacion).getFullYear()
  return `TCK-${anio}-${String(ticket.id).padStart(5, "0")}`
}

function dosDigitos(n) {
  return String(n).padStart(2, "0")
}

// dd/mm/aaaa
export function formatearFecha(iso) {
  if (!iso) return "—"
  const d = new Date(iso)
  return `${dosDigitos(d.getDate())}/${dosDigitos(d.getMonth() + 1)}/${d.getFullYear()}`
}

// hh:mm
export function formatearHora(iso) {
  if (!iso) return ""
  const d = new Date(iso)
  return `${dosDigitos(d.getHours())}:${dosDigitos(d.getMinutes())}`
}

// dd/mm/aaaa hh:mm
export function formatearFechaHora(iso) {
  if (!iso) return "—"
  return `${formatearFecha(iso)} ${formatearHora(iso)}`
}

// Duración legible: "18 min", "1 h 10 min", "2 d 3 h"
export function formatearDuracion(ms) {
  const minutos = Math.max(0, Math.floor(ms / 60000))
  if (minutos < 60) return `${minutos} min`
  const horas = Math.floor(minutos / 60)
  if (horas < 24) return `${horas} h ${dosDigitos(minutos % 60)} min`
  const dias = Math.floor(horas / 24)
  return `${dias} d ${horas % 24} h`
}

// Plazo de atención de un ticket en curso: "Vence en 1 h 42 min" o "Vencido hace 20 min"
export function textoPlazo(ticket) {
  const restante = limiteAtencion(ticket).getTime() - Date.now()
  return restante >= 0
    ? { texto: `Vence en ${formatearDuracion(restante)}`, vencido: false }
    : { texto: `Vencido hace ${formatearDuracion(-restante)}`, vencido: true }
}

// Tiempo transcurrido desde una fecha hasta ahora
export function antiguedad(iso) {
  return formatearDuracion(Date.now() - new Date(iso).getTime())
}

export function esHoy(iso) {
  if (!iso) return false
  return new Date(iso).toDateString() === new Date().toDateString()
}

// Nombre visible: nombres + apellidos (los usuarios antiguos tienen todo en "nombre")
export function nombreCompleto(usuario) {
  if (!usuario) return ""
  return [usuario.nombre, usuario.apellidos].filter(Boolean).join(" ")
}

// "Juan Solicitante" → "JS"
export function iniciales(nombre = "") {
  return nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("")
}

// ============ Datos de la cuenta (HU-1) ============
// Opciones de los formularios de registro y Mi cuenta
export const UNIDADES = ["Ingeniería de Sistemas", "Ingeniería Industrial", "Derecho"]
export const VINCULOS = ["Alumna", "Alumno", "Docente", "Personal administrativo"]

// Validaciones compartidas: devuelven el mensaje de error o "" si el valor es válido
export function validarTelefono(telefono) {
  if (!telefono) return "El teléfono es obligatorio."
  return /^\d{9}$/.test(telefono.replace(/\s/g, "")) ? "" : "Debe tener 9 dígitos."
}
export function validarPassword(clave) {
  if (!clave) return "La contraseña es obligatoria."
  if (clave.length < 8 || !/[A-Z]/.test(clave) || !/\d/.test(clave)) {
    return "Mínimo 8 caracteres, con una mayúscula y un número."
  }
  return ""
}
export function esCorreoInstitucional(email) {
  return /^[^\s@]+@([a-z0-9-]+\.)*ulima\.edu\.pe$/i.test(email)
}

// ============ Paginación ============
export const TAM_PAGINA = 10

// Total de páginas para una lista (mínimo 1)
export function totalPaginas(cantidad, tam = TAM_PAGINA) {
  return Math.max(1, Math.ceil(cantidad / tam))
}

// Filas de la página indicada (las páginas empiezan en 1)
export function paginar(lista, pagina, tam = TAM_PAGINA) {
  return lista.slice((pagina - 1) * tam, pagina * tam)
}

// ============ Notas internas ============
// El schema de Comentario no tiene un campo "interno"; las notas internas del
// técnico se guardan como comentario con este prefijo y se ocultan al solicitante.
export const PREFIJO_NOTA_INTERNA = "[NOTA INTERNA] "

export function esNotaInterna(comentario) {
  return comentario.texto.startsWith(PREFIJO_NOTA_INTERNA)
}

export function textoComentario(comentario) {
  return esNotaInterna(comentario)
    ? comentario.texto.slice(PREFIJO_NOTA_INTERNA.length)
    : comentario.texto
}

// ============ Lectura de campos de la maqueta ============
// Los componentes de src/estilo/ (Campo, AreaTexto, Selector, BuscadorAmbiente)
// son no controlados (defaultValue) y no reciben onChange. Para no modificar su
// diseño, leemos su valor desde el DOM buscando el <label> por su título.
export function leerCampo(contenedor, titulo) {
  if (!contenedor) return ""
  for (const label of contenedor.querySelectorAll("label")) {
    const span = label.querySelector("span")
    if (span && span.textContent.trim() === titulo) {
      const campo = label.querySelector("input, select, textarea")
      return campo ? campo.value.trim() : ""
    }
  }
  return ""
}

// Título del campo que disparó un evento onChange (React propaga onChange hacia
// los contenedores, así un div padre puede escuchar a los campos de estilo/)
export function tituloDelCampo(elemento) {
  return elemento.closest("label")?.querySelector("span")?.textContent.trim() ?? ""
}
