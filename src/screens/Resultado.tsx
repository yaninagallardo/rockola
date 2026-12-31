import type { Config, Paquete, Turno } from '../types'
import { ranking } from '../game/puntos'
import { Cabecera } from '../components/Cabecera'
import { Atras, Cruz, Disco, Flecha, Tilde } from '../components/Iconos'

interface Props {
  config: Config
  puntos: number[]
  turno: Turno
  paquete: Paquete
  quedan: number
  total: number
  siguiente: string
  onVolver: () => void
  onSalir: () => void
  onSiguiente: () => void
}

export function Resultado({ config, puntos, turno, paquete, quedan, total, siguiente, onVolver, onSalir, onSiguiente }: Props) {
  const c = turno.cancion
  const nombre = config.jugadores[turno.jugador]
  const bien = !turno.arriesgo || turno.acerto
  const titulo = !turno.arriesgo ? 'Se plantó' : turno.acerto ? '¡Correcto!' : 'No era esa'
  const detalle = !turno.arriesgo
    ? `${nombre} se lleva ${turno.puntos} ${turno.puntos === 1 ? 'punto' : 'puntos'}`
    : turno.acerto ? `${nombre} arriesgó y ganó: +${turno.puntos} puntos` : `${nombre} arriesgó y se quedó sin puntos este turno`
  const dato = (label: string, ok: boolean) => (
    <div className={'dato' + (ok ? ' bien' : '')} style={ok ? undefined : { background: 'var(--card)' }}>
      <small>{label}</small><b className="num">{ok ? '+1' : '0'}</b>
    </div>
  )

  return (
    <main className="pantalla">
      <div className="contenedor">
        <Cabecera onSalir={onSalir} derecha={<span className="suave" style={{ fontSize: 13 }}>Quedan {quedan} de {total} temas</span>} />
        <div className="grilla">
          <div className="columna">
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span className="disco" style={{ width: 'clamp(56px, 6vw, 76px)', borderRadius: 18, background: bien ? 'var(--verde)' : 'var(--rojo)', color: bien ? '#0b2a1d' : '#3a0a12' }}>
                {bien ? <Tilde /> : <Cruz />}
              </span>
              <div>
                <h1 className="titulo" style={{ fontSize: 'clamp(34px, 4.6vw, 60px)' }}>{titulo}</h1>
                <p className="suave" style={{ margin: '4px 0 0', fontSize: 'clamp(15px, 1.5vw, 20px)' }}>{detalle}</p>
              </div>
            </div>
            <section className="card columna">
              <span className="etiqueta">Era esta canción</span>
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <div className="disco"><Disco tam={52} /></div>
                <div style={{ minWidth: 0 }}>
                  <div className="titulo" style={{ fontWeight: 700, fontSize: 'clamp(22px, 2.5vw, 32px)', lineHeight: 1.12 }}>{c.titulo}</div>
                  <div className="medio" style={{ fontSize: 'clamp(15px, 1.5vw, 19px)', marginTop: 2 }}>{c.artista}</div>
                </div>
              </div>
              <div className="fila-opciones" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
                <div className="dato"><small>Año</small><b className="num">{c.anio}</b></div>
                <div className="dato"><small>Género</small><b>{c.genero}</b></div>
                <div className="dato"><small>Paquete</small><b>{paquete.nombre}</b></div>
              </div>
            </section>
            <section className="fila-opciones" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }} aria-label="Puntos del turno">
              {dato('Canción', turno.marcas.cancion)}
              {dato('Artista', turno.marcas.artista)}
              {dato('Año', turno.marcas.anio)}
              <div className="dato riesgo"><small style={{ color: '#ffc4b3' }}>Riesgo</small>
                <b className="num">{!turno.arriesgo ? '—' : turno.acerto ? '+3' : 'Perdió'}</b>
              </div>
            </section>
          </div>
          <section className="columna" style={{ gap: 8 }}>
            <h2 className="etiqueta">Puntajes hasta ahora</h2>
            {ranking(puntos).map((r) => (
              <div key={r.jugador} className={'fila-puntaje' + (r.jugador === turno.jugador ? ' actual' : '')}>
                <span className="pos num">{r.posicion}</span>
                <span className="quien">{config.jugadores[r.jugador]}</span>
                {r.jugador === turno.jugador && <span className="sumo num">+{turno.puntos}</span>}
                <span className="titulo num" style={{ fontSize: 'clamp(20px, 2vw, 26px)' }}>{r.puntos}</span>
              </div>
            ))}
            <p className="suave ayuda">Si algo se marcó mal, volvé a la pantalla anterior y corregilo antes de seguir.</p>
          </section>
        </div>
        <div className="pie-doble resultado">
          <button className="borde" aria-label="Volver a marcar" onClick={onVolver}><Atras /> Volver</button>
          <button className="cta" onClick={onSiguiente}><span className="corta">{siguiente}</span> <Flecha /></button>
        </div>
      </div>
    </main>
  )
}
