import type { Estilo } from '../types'

// Estilos que cubría cada paquete, cuando la configuración elegía paquetes
const ESTILOS_DE_PAQUETE: Record<string, Estilo[]> = {
  'rock-nacional': ['rock'],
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
    c.estilos = vieja.paquetes.length === Object.keys(ESTILOS_DE_PAQUETE).length ? [] : estilos
  }
  // "heavy" pasó a ser parte de "rock". Si estaban marcados los 7 estilos de antes, quedan todos
  const estilos = c.estilos as string[]
  if (estilos.includes('heavy')) {
    c.estilos = estilos.length === 7 ? [] : [...new Set(estilos.map((e) => (e === 'heavy' ? 'rock' : e)))]
  }
  delete c.tiempo
  delete c.paquetes
  return c as T
}
