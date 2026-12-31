export type Estilo = 'rock' | 'ingles' | 'pop' | 'baladas' | 'clasicos' | 'cumbia' | 'urbano' | 'kpop'
export type Epoca = '70-80' | '90' | '2000' | '2010'

export interface Cancion {
  estilo: Estilo
  epoca: Epoca // se calcula al cargar, no está en los JSON
  id: string
  spotifyUri: string | null // null: sin datos de Spotify; spotifyUrl es una búsqueda
  titulo: string
  artista: string
  artistaId: string
  anio: number
  genero: string
  duracionSeg: number | null
  youtubeId?: string | null
  spotifyUrl: string
  youtubeBusqueda: string // búsqueda en YouTube, para las que no tienen youtubeId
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
  geografia: Pregunta[] // no dependen de la canción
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

export type Categoria = 'anio' | 'artista' | 'geografia' | 'genero'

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
