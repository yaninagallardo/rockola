export type Estilo = 'rock' | 'heavy' | 'pop' | 'baladas' | 'cumbia' | 'urbano' | 'kpop'
export type Epoca = '70-80' | '90' | '2000' | '2010'

export interface Cancion {
  estilo: Estilo // se calculan al cargar, no están en los JSON
  epoca: Epoca
  id: string
  spotifyUri: string
  titulo: string
  artista: string
  artistaId: string
  anio: number
  genero: string
  duracionSeg: number
  youtubeId?: string | null
}

export interface Paquete {
  id: string
  nombre: string
  canciones: Cancion[]
  codigos: Record<string, string> // id de canción → SVG del código de Spotify
}

export interface Pregunta {
  id: string
  dificultad: number
  pregunta: string
  correcta: string
  incorrectas: string[]
}

export interface Historia {
  porAnio: Record<string, Pregunta[]>
  porArtista: Record<string, Pregunta[]>
}

export type Fuente = 'spotify' | 'youtube'
export type Fragmento = 15 | 30 | 45 | null // segundos; null = sin límite

export interface Config {
  jugadores: string[]
  porJugador: number
  estilos: Estilo[] // vacío = todos
  epocas: Epoca[] // vacío = todas
  fragmento: Fragmento
  fuente: Fuente
}

export type Categoria = 'anio' | 'artista' | 'genero'

export interface PreguntaTurno {
  id: string
  categoria: Categoria
  prefijo: string
  texto: string
  opciones: string[] // ya mezcladas
  correcta: string
}

export interface Marcas {
  cancion: boolean
  artista: boolean
  anio: boolean
}

export interface Turno {
  jugador: number
  paqueteId: string
  cancion: Cancion
  desdeSeg: number
  marcas: Marcas
  pregunta: PreguntaTurno | null
  preguntaVista: string | null // la última que se vio y se descartó en este turno
  arriesgo: boolean
  acerto: boolean | null
  puntos: number
}

export interface Stats {
  arriesgo: number
  gano: number
}

export type Pantalla = 'config' | 'escuchar' | 'marcar' | 'pregunta' | 'resultado' | 'final'
