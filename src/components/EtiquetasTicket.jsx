import Etiqueta from '../estilo/Etiqueta.jsx'

// Tono de la etiqueta según el estado del ticket
const TONO_ESTADO = {
  ABIERTO: 'info',
  EN_COLA: 'warning',
  ASIGNADO: 'info',
  EN_ATENCION: 'accent',
  CERRADO: 'success',
  CANCELADO: 'muted',
}

// Tono de la etiqueta según la prioridad
const TONO_PRIORIDAD = {
  BAJA: 'muted',
  MEDIA: 'info',
  ALTA: 'accent',
  CRITICA: 'danger',
}

export function EtiquetaEstado({ estado }) {
  return <Etiqueta tono={TONO_ESTADO[estado] ?? 'info'}>{estado?.replace('_', ' ')}</Etiqueta>
}

export function EtiquetaPrioridad({ prioridad }) {
  return <Etiqueta tono={TONO_PRIORIDAD[prioridad] ?? 'info'}>{prioridad}</Etiqueta>
}
