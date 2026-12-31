import type { Cancion, Historia, Paquete } from '../types'

export const PAQUETES = [
  { id: 'rock-nacional', corto: 'Rock nacional' },
  { id: 'pop-latino', corto: 'Pop latino' },
  { id: 'cumbia', corto: 'Cumbia' },
  { id: 'urbano', corto: 'Urbano' },
  { id: 'kpop', corto: 'KPOP' },
] as const

const base = import.meta.env.BASE_URL

async function json<T>(ruta: string): Promise<T | null> {
  try {
    const r = await fetch(base + ruta)
    if (!r.ok) return null
    return (await r.json()) as T
  } catch {
    return null
  }
}

export async function cargarPaquetes(): Promise<Paquete[]> {
  return Promise.all(
    PAQUETES.map(async ({ id }) => {
      const datos = await json<{ nombre: string; canciones: Cancion[] }>(`paquetes/${id}/paquete.json`)
      // codigos.json es opcional: lo arma scripts/generar_codigos.py
      const codigos = (await json<Record<string, string>>(`paquetes/${id}/codigos.json`)) ?? {}
      return { id, nombre: datos?.nombre ?? id, canciones: datos?.canciones ?? [], codigos }
    }),
  )
}

export async function cargarHistoria(): Promise<Historia> {
  return (await json<Historia>('paquetes/historia.json')) ?? { porAnio: {}, porArtista: {} }
}

/** Imagen del código de Spotify desde internet, si no está en codigos.json. */
export function urlCodigoSpotify(uri: string) {
  return `https://scannables.scdn.co/uri/plain/svg/1d1430/white/640/${uri}`
}

/** Link para abrir la canción en la app o la web de Spotify. */
export function urlSpotify(uri: string) {
  return `https://open.spotify.com/track/${uri.split(':').pop()}`
}

/** Página propia con el video embebido: arranca en desdeSeg y, si hay hastaSeg, se frena solo. */
export function urlFragmento(videoId: string, desdeSeg: number, hastaSeg: number | null) {
  const fin = hastaSeg === null ? '' : `&end=${Math.floor(hastaSeg)}`
  return new URL(`${base}fragmento.html?v=${videoId}&start=${Math.floor(desdeSeg)}${fin}`, location.origin).href
}
