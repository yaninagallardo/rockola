import type { Cancion, Categoria, Fragmento, Historia, Paquete, Pregunta, PreguntaTurno } from '../types'

export const azar = <T,>(lista: readonly T[]) => lista[Math.floor(Math.random() * lista.length)]

export function mezclar<T>(lista: T[]): T[] {
  const a = [...lista]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Sortea primero un paquete y después una canción dentro de él.
 * Con peso: el paquete se elige según cuántas canciones le quedan, así cada canción tiene la misma chance.
 * Si no queda ninguna sin sonar, vacía la lista de reproducidas y vuelve a sortear.
 */
export function siguienteCancion(paquetes: Paquete[], reproducidas: Set<string>, conPeso = true) {
  let disponibles = paquetes
    .map((p) => ({ p, quedan: p.canciones.filter((c) => !reproducidas.has(c.id)) }))
    .filter((x) => x.quedan.length > 0)

  if (disponibles.length === 0) {
    paquetes.forEach((p) => p.canciones.forEach((c) => reproducidas.delete(c.id)))
    disponibles = paquetes.map((p) => ({ p, quedan: p.canciones })).filter((x) => x.quedan.length > 0)
    if (disponibles.length === 0) return null
  }

  let elegido = disponibles[0]
  if (conPeso) {
    const total = disponibles.reduce((s, x) => s + x.quedan.length, 0)
    let r = Math.random() * total
    elegido = disponibles.find((x) => (r -= x.quedan.length) < 0) ?? disponibles[disponibles.length - 1]
  } else {
    elegido = azar(disponibles)
  }

  const cancion = azar(elegido.quedan)
  reproducidas.add(cancion.id)
  return { paquete: elegido.p, cancion }
}

/** Segundo desde el que adelantar: saltea 10 s al principio y deja al final 30 s, o el fragmento si es más largo. */
export function desdeAlAzar(c: Cancion, fragmento: Fragmento) {
  if (c.duracionSeg === null) return 60 // sin duración no se puede sortear: arranca en 1:00
  const largo = Math.max(c.duracionSeg, 60)
  const margen = Math.max(30, fragmento ?? 30)
  return Math.round(10 + Math.random() * Math.max(0, largo - 10 - margen))
}

/** Segundo en el que termina el fragmento, sin pasarse de la canción. null = sin límite. */
export function hastaSeg(c: Cancion, desdeSeg: number, fragmento: Fragmento) {
  return fragmento === null ? null : Math.min(desdeSeg + fragmento, c.duracionSeg ?? Infinity)
}

export function formatoTiempo(seg: number) {
  return `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`
}

const PREFIJO = {
  anio: 'El año en que salió este tema…',
  artista: 'La banda o quien canta este tema…',
  geografia: '',
  genero: '',
}

/**
 * Elige la pregunta de riesgo: sortea entre las categorías que tienen preguntas sin usar
 * para esta canción. Si ya se usaron todas, las libera y vuelve a empezar.
 * Si no hay ninguna cargada, arma la de género.
 */
export function elegirPregunta(
  cancion: Cancion,
  historia: Historia,
  usadas: Set<string>,
  todasLasCanciones: Cancion[],
  evitar: string | null = null, // la que se acaba de ver: no puede volver a salir
): PreguntaTurno {
  const fuentes: [Categoria, Pregunta[]][] = [
    ['anio', (historia.porAnio[String(cancion.anio)] ?? []).filter((p) => p.id !== evitar)],
    ['artista', (historia.porArtista[cancion.artistaId] ?? []).filter((p) => p.id !== evitar)],
    ['geografia', (historia.geografia ?? []).filter((p) => p.id !== evitar)],
  ]
  let conLibres = fuentes.filter(([, l]) => l.some((p) => !usadas.has(p.id)))
  if (conLibres.length === 0 && fuentes.some(([, l]) => l.length > 0)) {
    fuentes.forEach(([, l]) => l.forEach((p) => usadas.delete(p.id)))
    conLibres = fuentes.filter(([, l]) => l.length > 0)
  }

  if (conLibres.length > 0) {
    const [categoria, lista] = azar(conLibres)
    const p = azar(lista.filter((q) => !usadas.has(q.id)))
    usadas.add(p.id)
    return {
      id: p.id,
      categoria,
      prefijo: PREFIJO[categoria],
      texto: p.pregunta,
      correcta: p.correcta,
      opciones: mezclar([p.correcta, ...p.incorrectas]),
    }
  }

  // Respaldo: pregunta de género con géneros de la biblioteca
  const otros = mezclar([...new Set(todasLasCanciones.map((c) => c.genero))].filter((g) => g !== cancion.genero)).slice(0, 3)
  return {
    id: `genero-${cancion.id}`,
    categoria: 'genero',
    prefijo: '',
    texto: '¿De qué género es este tema?',
    correcta: cancion.genero,
    opciones: mezclar([cancion.genero, ...otros]),
  }
}
