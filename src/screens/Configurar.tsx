import { useState } from 'react'
import { MAX_NOMBRE } from '../game/config'
import { EPOCAS, ESTILOS, filtrar, idsDe } from '../game/filtros'
import type { Config, Epoca, Estilo, Fuente, Paquete, Fragmento } from '../types'
import { Atras, Play } from '../components/Iconos'

const COLORES = ['#ff7a59', '#7cc6ff', '#4fd69c', '#ffd36b', '#c79bff', '#ff9ec7']
const FRAGMENTOS: { v: Fragmento; label: string }[] = [
  { v: 15, label: '15 s' }, { v: 30, label: '30 s' }, { v: 45, label: '45 s' }, { v: null, label: 'Sin límite' },
]
const MAX_JUGADORES = 20
const MIN_POR_TURNO = 1.5

export function duracionEstimada(turnos: number) {
  const min = turnos * MIN_POR_TURNO
  return min >= 90 ? `${(Math.round(min / 30) / 2).toString().replace('.', ',')} h` : `${Math.round(min)} min`
}

interface Props {
  inicial: Config
  paquetes: Paquete[]
  onEmpezar: (c: Config) => void
}

export function Configurar({ inicial, paquetes, onEmpezar }: Props) {
  const [c, setC] = useState<Config>(inicial)
  const [nuevo, setNuevo] = useState('')
  const set = (cambio: Partial<Config>) => setC((v) => ({ ...v, ...cambio }))

  const agregar = () => {
    const n = nuevo.trim()
    if (!n || c.jugadores.length >= MAX_JUGADORES) return
    set({ jugadores: [...c.jugadores, n] })
    setNuevo('')
  }
  const renombrar = (i: number, nombre: string) =>
    setC((v) => ({ ...v, jugadores: v.jugadores.map((j, k) => (k === i ? nombre : j)) }))
  const alternar = <T,>(lista: T[], v: T) => (lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v])
  const cuantas = (estilos: Estilo[], epocas: Epoca[]) => idsDe(filtrar(paquetes, estilos, epocas)).size

  const temas = cuantas(c.estilos, c.epocas)
  const turnos = c.porJugador * c.jugadores.length
  const sugerencia = c.jugadores.length > 8 && c.porJugador > 3
  const puede = c.jugadores.length >= 2 && temas > 0
  const todoMarcado = c.estilos.length === ESTILOS.length && c.epocas.length === EPOCAS.length

  const elegidos = ESTILOS.filter((e) => c.estilos.includes(e.id)).map((e) => e.label).join(', ')
  const anios = EPOCAS.filter((e) => c.epocas.includes(e.id)).map((e) => e.label).join(', ')
  // Con todo marcado o nada marcado suenan todas: se resume igual
  const todosEstilos = c.estilos.length === 0 || c.estilos.length === ESTILOS.length
  const todasEpocas = c.epocas.length === 0 || c.epocas.length === EPOCAS.length
  const resumen = `${todosEstilos ? 'Todos los estilos' : elegidos} · ${todasEpocas ? 'Todas las épocas' : `Años ${anios}`}`
  const aviso = temas === 0 ? 'No hay canciones con esa combinación'
    : temas < turnos ? 'Son pocas para la partida: algunas se van a repetir' : ''

  const chip = (label: string, elegido: boolean, n: number, onClick: () => void) => (
    <button key={label} className="filtro" aria-pressed={elegido} onClick={onClick}>
      {label} <span className={'num' + (n === 0 ? ' cero' : '')}>{n}</span>
    </button>
  )

  return (
    <main className="pantalla">
      <div className="contenedor">
        <header className="cabecera">
          <div className="cabecera-izq">
            <a className="icono" href="../" aria-label="Volver a Juntados"><Atras /></a>
            <span className="etiqueta" style={{ letterSpacing: '.08em' }}>Juntados</span>
          </div>
        </header>

        <div className="grilla">
          <div className="columna" style={{ paddingTop: 'clamp(0px, 2vw, 24px)' }}>
            <h1 className="titulo" style={{ fontSize: 'clamp(52px, 9vw, 120px)', color: 'var(--coral)', letterSpacing: '-0.03em', lineHeight: .92 }}>Rockola</h1>
            <p className="medio" style={{ margin: 0, fontSize: 'clamp(15px, 1.7vw, 22px)', lineHeight: 1.35, maxWidth: 440 }}>
              Suena un pedacito. Respondé sobre el tema, la banda, su año o lo que pasaba en Argentina.
            </p>
          </div>

          <div className="card columna">
            <section className="columna" style={{ gap: 10 }}>
              <div className="cabecera">
                <h2 className="etiqueta">Jugadores</h2>
                <span className="suave" style={{ fontSize: 13 }}>{c.jugadores.length} de {MAX_JUGADORES}</span>
              </div>
              <div className="chips" style={{ gap: 8 }}>
                {c.jugadores.map((j, i) => (
                  <span key={i} className="jugador">
                    <span className="inicial" style={{ background: COLORES[i % COLORES.length] }}>{j[0]?.toUpperCase()}</span>
                    <input
                      className="nombre"
                      value={j}
                      aria-label={`Nombre del jugador ${i + 1}`}
                      maxLength={MAX_NOMBRE}
                      style={{ width: `${Math.max(j.length, 3) + 1}ch` }}
                      onChange={(e) => renombrar(i, e.target.value)}
                      onFocus={(e) => e.target.select()}
                      // Si queda vacío, vuelve el nombre por defecto
                      onBlur={() => renombrar(i, j.trim() || `Jugador ${i + 1}`)}
                      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
                    />
                    <button className="quitar" aria-label={`Quitar a ${j}`} onClick={() => set({ jugadores: c.jugadores.filter((_, k) => k !== i) })}>×</button>
                  </span>
                ))}
              </div>
              {c.jugadores.length < MAX_JUGADORES && (
                <form className="agregar" onSubmit={(e) => { e.preventDefault(); agregar() }}>
                  <label className="sr" htmlFor="nuevo">Nombre del jugador</label>
                  <input id="nuevo" value={nuevo} onChange={(e) => setNuevo(e.target.value)} placeholder="Nombre" maxLength={MAX_NOMBRE} />
                  <button type="submit">+ Agregar</button>
                </form>
              )}
            </section>

            <section className="columna" style={{ gap: 10 }} aria-labelledby="que-suena">
              <div className="cabecera" style={{ minHeight: 44 }}>
                <h2 className="etiqueta" id="que-suena">Qué suena</h2>
                <button className="filtro" onClick={() => set(todoMarcado
                  ? { estilos: [], epocas: [] }
                  : { estilos: ESTILOS.map((e) => e.id), epocas: EPOCAS.map((e) => e.id) })}>
                  {todoMarcado ? 'Ninguno' : 'Todo'}
                </button>
              </div>
              <div className="columna" style={{ gap: 6 }} role="group" aria-label="Estilo">
                <span style={{ fontWeight: 600 }}>Estilo</span>
                <div className="chips" style={{ gap: 8 }}>
                  {ESTILOS.map((e) => chip(e.label, c.estilos.includes(e.id), cuantas([e.id], c.epocas),
                    () => set({ estilos: alternar(c.estilos, e.id) })))}
                </div>
              </div>
              <div className="columna" style={{ gap: 6 }} role="group" aria-label="Época">
                <span style={{ fontWeight: 600 }}>Época</span>
                <div className="chips" style={{ gap: 8 }}>
                  {EPOCAS.map((e) => chip(e.label, c.epocas.includes(e.id), cuantas(c.estilos, [e.id]),
                    () => set({ epocas: alternar(c.epocas, e.id) })))}
                </div>
              </div>
              <div className={'resumen' + (temas === 0 ? ' vacio' : aviso ? ' pocas' : '')} role="status">
                <span>{resumen}</span>
                <b className="num">{temas} {temas === 1 ? 'canción' : 'canciones'}</b>
                {aviso && <span>{aviso}</span>}
              </div>
            </section>

            <div className="separador" />

            <div className="cabecera">
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600 }}>Canciones por jugador</div>
                <div className="suave" style={{ fontSize: 13 }}>{turnos} canciones · unos {duracionEstimada(turnos)}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <button className="paso" aria-label="Una canción menos por jugador" onClick={() => set({ porJugador: Math.max(1, c.porJugador - 1) })}>−</button>
                <span className="titulo num" style={{ width: 42, textAlign: 'center', fontSize: 22, color: 'var(--coral)' }}>{c.porJugador}</span>
                <button className="paso" aria-label="Una canción más por jugador" onClick={() => set({ porJugador: Math.min(50, c.porJugador + 1) })}>+</button>
              </div>
            </div>
            {sugerencia && (
              <button className="secundario" style={{ maxWidth: 'none', fontSize: 14 }} onClick={() => set({ porJugador: 3 })}>
                Son muchos: con 3 canciones cada uno son unos {duracionEstimada(3 * c.jugadores.length)}. Usar 3
              </button>
            )}

            <div className="opciones-juego">
              <div className="columna" style={{ gap: 8 }}>
                <span style={{ fontWeight: 600 }}>Reproducir con</span>
                <div className="fila-opciones" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                  {(['spotify', 'youtube'] as Fuente[]).map((f) => (
                    <button key={f} className="opcion" aria-pressed={c.fuente === f} onClick={() => set({ fuente: f })}>
                      {f === 'spotify' ? 'Spotify' : 'YouTube'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="columna" style={{ gap: 8 }}>
                <span style={{ fontWeight: 600 }}>Duración del fragmento</span>
                <div className="fila-opciones" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
                  {FRAGMENTOS.map((f) => (
                    <button key={f.label} className="opcion" aria-pressed={c.fragmento === f.v} onClick={() => set({ fragmento: f.v })}>{f.label}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pie">
          {!puede && <p className="suave" style={{ margin: 0, alignSelf: 'center' }}>{c.jugadores.length < 2 ? 'Hacen falta 2 jugadores.' : 'Cambiá los filtros para empezar.'}</p>}
          <button className="cta" disabled={!puede} onClick={() => onEmpezar(c)}><Play /> Empezar</button>
        </div>
      </div>
    </main>
  )
}
