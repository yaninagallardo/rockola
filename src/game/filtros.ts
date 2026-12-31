import type { Cancion, Epoca, Estilo, Paquete } from '../types'

export const ESTILOS: { id: Estilo; label: string }[] = [
  { id: 'rock', label: 'Rock nacional' },
  { id: 'heavy', label: 'Heavy nacional' },
  { id: 'pop', label: 'Pop latino' },
  { id: 'baladas', label: 'Baladas' },
  { id: 'cumbia', label: 'Cumbia' },
  { id: 'urbano', label: 'Urbano' },
  { id: 'kpop', label: 'K-Pop' },
]

export const EPOCAS: { id: Epoca; label: string }[] = [
  { id: '70-80', label: '70 y 80' },
  { id: '90', label: '90' },
  { id: '2000', label: '2000' },
  { id: '2010', label: '2010 en adelante' },
]

export function estiloDe(paqueteId: string, genero: string): Estilo {
  if (paqueteId === 'rock-nacional') return genero === 'Heavy metal' ? 'heavy' : 'rock'
  if (paqueteId === 'pop-latino') return genero === 'Balada' ? 'baladas' : 'pop'
  return paqueteId as Estilo // cumbia, urbano y kpop
}

export function epocaDe(anio: number): Epoca {
  if (anio < 1990) return '70-80'
  if (anio < 2000) return '90'
  return anio < 2010 ? '2000' : '2010'
}

/** Una lista vacía quiere decir «todos». */
export function pasa(c: Cancion, estilos: Estilo[], epocas: Epoca[]) {
  return (estilos.length === 0 || estilos.includes(c.estilo)) && (epocas.length === 0 || epocas.includes(c.epoca))
}

/** Los paquetes, solo con las canciones que pasan los dos filtros. */
export function filtrar(paquetes: Paquete[], estilos: Estilo[], epocas: Epoca[]): Paquete[] {
  return paquetes
    .map((p) => ({ ...p, canciones: p.canciones.filter((c) => pasa(c, estilos, epocas)) }))
    .filter((p) => p.canciones.length > 0)
}

/** Ids distintos: hay temas repetidos en dos paquetes y suenan una sola vez. */
export function idsDe(paquetes: Paquete[]) {
  return new Set(paquetes.flatMap((p) => p.canciones.map((c) => c.id)))
}
