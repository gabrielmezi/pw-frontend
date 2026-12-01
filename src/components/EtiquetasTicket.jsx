import Etiqueta from '../estilo/Etiqueta.jsx'
import { ESTADOS, PRIORIDADES } from '../services/utilidades.js'

// Etiqueta de estado con el texto y tono que usa la maqueta
export function EtiquetaEstado({ estado }) {
  const info = ESTADOS[estado] ?? { texto: estado, tono: 'info' }
  return <Etiqueta tono={info.tono}>{info.texto}</Etiqueta>
}

// Etiqueta de prioridad con el texto y tono que usa la maqueta
export function EtiquetaPrioridad({ prioridad }) {
  const info = PRIORIDADES[prioridad] ?? { texto: prioridad, tono: 'info' }
  return <Etiqueta tono={info.tono}>{info.texto}</Etiqueta>
}
