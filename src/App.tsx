import { useEffect, useRef, useState } from 'react'
import { cargarHistoria, cargarPaquetes, PAQUETES } from './data/paquetes'
import { guardado } from './game/guardado'
import { deshacerTurno } from './game/puntos'
import { desdeAlAzar, elegirPregunta, siguienteCancion } from './game/sorteo'
import type { Config, Historia, Marcas, Paquete, Pantalla, Stats, Turno } from './types'
import { Configurar } from './screens/Configurar'
import { Escuchar } from './screens/Escuchar'
import { Marcar } from './screens/Marcar'
import { Pregunta } from './screens/Pregunta'
import { Resultado } from './screens/Resultado'
import { Final } from './screens/Final'

const CONFIG_INICIAL: Config = {
  jugadores: ['Jugador 1', 'Jugador 2'],
  porJugador: 10,
  paquetes: PAQUETES.map((p) => p.id),
  fragmento: 30,
  fuente: 'spotify',
}

const aciertos = (m: Marcas) => Object.values(m).filter(Boolean).length

export default function App() {
  const [paquetes, setPaquetes] = useState<Paquete[] | null>(null)
  const [historia, setHistoria] = useState<Historia | null>(null)
  const [pantalla, setPantalla] = useState<Pantalla>('config')
  const [config, setConfig] = useState<Config>(() => guardado.config(CONFIG_INICIAL))
  const [puntos, setPuntos] = useState<number[]>([])
  const [stats, setStats] = useState<Stats[]>([])
  const [turno, setTurno] = useState<Turno | null>(null)
  const [turnoN, setTurnoN] = useState(0) // turnos jugados en la partida normal
  const [desempate, setDesempate] = useState<{ jugadores: number[]; i: number } | null>(null)

  const reproducidas = useRef(guardado.reproducidas())
  const usadas = useRef(guardado.preguntasUsadas())

  useEffect(() => {
    cargarPaquetes().then(setPaquetes)
    cargarHistoria().then(setHistoria)
  }, [])

  if (!paquetes || !historia) {
    return <main className="pantalla" style={{ alignItems: 'center', justifyContent: 'center' }}><p className="suave">Cargando canciones…</p></main>
  }

  const activos = paquetes.filter((p) => config.paquetes.includes(p.id))
  const todas = paquetes.flatMap((p) => p.canciones)
  const total = config.porJugador * config.jugadores.length
  const paqueteDe = (id: string) => paquetes.find((p) => p.id === id)!
  const quedanTemas = activos.reduce((s, p) => s + p.canciones.filter((c) => !reproducidas.current.has(c.id)).length, 0)
  const temasActivos = activos.reduce((s, p) => s + p.canciones.length, 0)

  function nuevoTurno(jugador: number) {
    const s = siguienteCancion(activos, reproducidas.current)
    if (!s) return
    guardado.guardarReproducidas(reproducidas.current)
    setTurno({
      jugador, paqueteId: s.paquete.id, cancion: s.cancion, desdeSeg: desdeAlAzar(s.cancion, config.fragmento),
      marcas: { cancion: false, artista: false, anio: false }, pregunta: null, preguntaVista: null, arriesgo: false, acerto: null, puntos: 0,
    })
    setPantalla('escuchar')
  }

  function empezar(c: Config) {
    setConfig(c)
    guardado.guardarConfig(c)
    setPuntos(c.jugadores.map(() => 0))
    setStats(c.jugadores.map(() => ({ arriesgo: 0, gano: 0 })))
    setTurnoN(0)
    setDesempate(null)
    // config todavía no se actualizó en este render: se sortea con los paquetes nuevos
    const act = paquetes!.filter((p) => c.paquetes.includes(p.id))
    const s = siguienteCancion(act, reproducidas.current)
    if (!s) return
    guardado.guardarReproducidas(reproducidas.current)
    setTurno({
      jugador: 0, paqueteId: s.paquete.id, cancion: s.cancion, desdeSeg: desdeAlAzar(s.cancion, c.fragmento),
      marcas: { cancion: false, artista: false, anio: false }, pregunta: null, preguntaVista: null, arriesgo: false, acerto: null, puntos: 0,
    })
    setPantalla('escuchar')
  }

  function sumar(jugador: number, delta: number) {
    setPuntos((p) => p.map((v, i) => (i === jugador ? v + delta : v)))
  }

  // Misma canción y mismo segundo, sin perder lo que ya estaba marcado
  function volverAEscuchar(m: Marcas) {
    setTurno({ ...turno!, marcas: m })
    setPantalla('escuchar')
  }

  function plantarse(m: Marcas) {
    const pts = aciertos(m)
    setTurno({ ...turno!, marcas: m, puntos: pts })
    sumar(turno!.jugador, pts)
    setPantalla('resultado')
  }

  function arriesgar(m: Marcas) {
    const pregunta = elegirPregunta(turno!.cancion, historia!, usadas.current, todas, turno!.preguntaVista)
    guardado.guardarPreguntasUsadas(usadas.current)
    setTurno({ ...turno!, marcas: m, pregunta, arriesgo: true })
    setPantalla('pregunta')
  }

  // Vuelve a Marcar sin arriesgar. La pregunta queda como usada
  function cancelarRiesgo() {
    setTurno({ ...turno!, pregunta: null, preguntaVista: turno!.pregunta!.id, arriesgo: false })
    setPantalla('marcar')
  }

  function responder(acerto: boolean) {
    const pts = acerto ? aciertos(turno!.marcas) + 3 : 0
    setTurno({ ...turno!, acerto, puntos: pts })
    sumar(turno!.jugador, pts)
    setStats((s) => s.map((v, i) => (i === turno!.jugador ? { arriesgo: v.arriesgo + 1, gano: v.gano + (acerto ? 1 : 0) } : v)))
    setPantalla('resultado')
  }

  function volverAMarcar() {
    const antes = deshacerTurno(puntos, stats, turno!)
    setPuntos(antes.puntos)
    setStats(antes.stats)
    setTurno(antes.turno)
    setPantalla('marcar')
  }

  /** Quién juega después, o null si se termina. Calcula el desempate (muerte súbita) cuando hace falta. */
  function proximo(): { jugador: number; desempate: typeof desempate; turnoN: number } | null {
    if (desempate) {
      if (desempate.i + 1 < desempate.jugadores.length) {
        return { jugador: desempate.jugadores[desempate.i + 1], desempate: { ...desempate, i: desempate.i + 1 }, turnoN }
      }
      const max = Math.max(...desempate.jugadores.map((j) => puntos[j]))
      const siguenEmpatados = desempate.jugadores.filter((j) => puntos[j] === max)
      return siguenEmpatados.length > 1 ? { jugador: siguenEmpatados[0], desempate: { jugadores: siguenEmpatados, i: 0 }, turnoN } : null
    }
    const n = turnoN + 1
    if (n < total) return { jugador: n % config.jugadores.length, desempate: null, turnoN: n }
    const max = Math.max(...puntos)
    const empatados = puntos.map((p, i) => (p === max ? i : -1)).filter((i) => i >= 0)
    return empatados.length > 1 ? { jugador: empatados[0], desempate: { jugadores: empatados, i: 0 }, turnoN: n } : null
  }

  function siguiente() {
    const p = proximo()
    if (!p) return setPantalla('final')
    setTurnoN(p.turnoN)
    setDesempate(p.desempate)
    nuevoTurno(p.jugador)
  }

  const salir = () => {
    if (confirm('¿Salir de la partida? Se pierden los puntos.')) setPantalla('config')
  }

  const p = pantalla === 'resultado' ? proximo() : null
  const textoSiguiente = !p ? 'Ver el ganador' : p.desempate && !desempate ? 'Hay empate: muerte súbita' : `Siguiente: ${config.jugadores[p.jugador]}`

  switch (pantalla) {
    case 'config':
      return <Configurar inicial={config} paquetes={paquetes} onEmpezar={empezar} />
    case 'escuchar':
      return <Escuchar config={config} puntos={puntos} turno={turno!} paquete={paqueteDe(turno!.paqueteId)}
        numeroTema={temasActivos - quedanTemas} onSalir={salir} onRespondio={() => setPantalla('marcar')} />
    case 'marcar':
      return <Marcar key={turno!.cancion.id} config={config} puntos={puntos} turno={turno!} onSalir={salir} onVolver={volverAEscuchar} onPlantarse={plantarse} onArriesgar={arriesgar} />
    case 'pregunta':
      return <Pregunta key={turno!.pregunta!.id} config={config} turno={turno!} onSalir={salir} onCancelar={cancelarRiesgo} onResultado={responder} />
    case 'resultado':
      return <Resultado config={config} puntos={puntos} turno={turno!} paquete={paqueteDe(turno!.paqueteId)}
        quedan={quedanTemas} total={temasActivos} siguiente={textoSiguiente} onVolver={volverAMarcar} onSalir={salir} onSiguiente={siguiente} />
    case 'final':
      return <Final config={config} puntos={puntos} stats={stats} onRevancha={() => empezar(config)} onCambiar={() => setPantalla('config')} />
  }
}
