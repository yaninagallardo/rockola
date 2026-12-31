import type { Estilo } from '../types'
import { ESTILOS } from './filtros'

// Estilos que cubría cada paquete, cuando la configuración elegía paquetes
const ESTILOS_DE_PAQUETE: Record<string, Estilo[]> = {
  'rock-nacional': ['rock', 'heavy'],
  'pop-latino': ['pop', 'baladas'],
  cumbia: ['cumbia'],
  urbano: ['urbano'],
  kpop: ['kpop'],
}

/** Actualiza una configuración guardada por una versión anterior. */
export function migrarConfig<T extends object>(guardada: object, porDefecto: T): T {
  const c = { ...porDefecto, ...guardada } as Record<string, unknown>
  const vieja = guardada as Record<string, unknown>
  // "tiempo" (para la pregunta de riesgo) pasó a ser la duración del fragmento
  if ('tiempo' in vieja && !('fragmento' in vieja)) c.fragmento = vieja.tiempo
  // "paquetes" pasó a ser el filtro de estilos. Con todos los estilos queda vacío
  if (Array.isArray(vieja.paquetes) && !('estilos' in vieja)) {
    const estilos = vieja.paquetes.flatMap((p: string) => ESTILOS_DE_PAQUETE[p] ?? [])
    c.estilos = estilos.length === ESTILOS.length ? [] : estilos
  }
  delete c.tiempo
  delete c.paquetes
  return c as T
}
