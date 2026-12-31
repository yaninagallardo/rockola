import { useEffect, useState } from 'react'
import type { Config, Turno } from '../types'
import { Cabecera } from '../components/Cabecera'
import { Cruz, Tilde } from '../components/Iconos'

const NOMBRE_CATEGORIA = { anio: 'historia', artista: 'la banda', genero: 'género' }

interface Props {
  config: Config
  turno: Turno
  onSalir: () => void
  onCancelar: () => void
  onResultado: (acerto: boolean) => void
}

export function Pregunta({ config, turno, onSalir, onCancelar, onResultado }: Props) {
  const p = turno.pregunta!
  const [elegida, setElegida] = useState<string | null>(null)
  const [corroborada, setCorroborada] = useState(false)
  const [quedan, setQuedan] = useState(config.tiempo ?? 0)
  const sinTiempo = !corroborada && config.tiempo !== null && quedan <= 0
  const terminada = corroborada || sinTiempo
  const base = Object.values(turno.marcas).filter(Boolean).length

  useEffect(() => {
    if (config.tiempo === null || terminada) return
    const t = setInterval(() => setQuedan((q) => q - 1), 1000)
    return () => clearInterval(t)
  }, [config.tiempo, terminada])

  return (
    <main className="pantalla">
      <div className="contenedor">
        <Cabecera
          onSalir={onSalir}
          derecha={
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 14, fontWeight: 700 }}>Turno de {config.jugadores[turno.jugador]}</span>
              {config.tiempo !== null && (
                <span className="icono titulo num" style={{ width: 52, color: 'var(--celeste)', fontSize: 19 }} aria-live="polite">{Math.max(quedan, 0)}</span>
              )}
            </div>
          }
        />
        {config.tiempo !== null && (
          <div className="barra" role="img" aria-label={`Quedan ${Math.max(quedan, 0)} de ${config.tiempo} segundos`}>
            <div style={{ width: `${(Math.max(quedan, 0) / config.tiempo) * 100}%` }} />
          </div>
        )}
        <div className="grilla">
          <div className="columna">
            <span className="aviso">Pregunta de riesgo · {NOMBRE_CATEGORIA[p.categoria]}</span>
            <div className="fila-opciones" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
              <div className="dato bien"><small>Si acertás</small><b>{base} + 3 = {base + 3} puntos</b></div>
              <div className="dato" style={{ background: '#3e1a24' }}><small style={{ color: '#ffc9d1' }}>Si fallás</small><b>0 puntos</b></div>
            </div>
            {p.prefijo && <p className="suave" style={{ margin: 0, fontSize: 'clamp(16px, 1.7vw, 22px)' }}>{p.prefijo}</p>}
            <h1 className="titulo" style={{ fontWeight: 700, fontSize: 'clamp(26px, 3.4vw, 44px)', lineHeight: 1.12 }}>{p.texto}</h1>
          </div>
          <div className="columna" style={{ gap: 10 }}>
            {p.opciones.map((o, i) => {
              const esCorrecta = o === p.correcta
              const clase = !terminada ? (o === elegida ? ' elegida' : '')
                : esCorrecta ? ' bien' : corroborada && o === elegida ? ' mal' : ' apagada'
              return (
                <button key={o} className={'alternativa' + clase} disabled={terminada} aria-pressed={o === elegida} onClick={() => setElegida(o)}>
                  <span className="letra">{'ABCD'[i]}</span>
                  <span style={{ flex: 1 }}>{o}</span>
                  {terminada && esCorrecta && <Tilde />}
                  {corroborada && o === elegida && !esCorrecta && <Cruz />}
                </button>
              )
            })}
            {!terminada && (
              <p className="suave ayuda" aria-live="polite">
                {elegida === null ? 'Elegí una respuesta. Se puede cambiar hasta corroborar.' : 'Revisá la respuesta y tocá Corroborar.'}
              </p>
            )}
          </div>
        </div>
        {terminada ? (
          <div className="pie">
            <button className="cta" onClick={() => onResultado(corroborada && elegida === p.correcta)}>
              {sinTiempo ? 'Se acabó el tiempo · Ver resultado' : 'Ver resultado'}
            </button>
          </div>
        ) : (
          <div className="pie-doble pregunta">
            <button className="borde" onClick={onCancelar}><Cruz /> Cancelar</button>
            <button className="cta" disabled={elegida === null} onClick={() => setCorroborada(true)}>
              {elegida === null ? 'Corroborar' : `Corroborar ${'ABCD'[p.opciones.indexOf(elegida)]}`}
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
