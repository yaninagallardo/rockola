import { useState } from 'react'
import type { Config, Turno } from '../types'
import { Cabecera } from '../components/Cabecera'
import { Cruz, Tilde } from '../components/Iconos'

const NOMBRE_CATEGORIA = { anio: 'Del año del tema', artista: 'Sobre quien canta', geografia: 'Geografía', genero: 'Género' }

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
  const [corroborada, setCorroborada] = useState(false) // recién ahí se muestra la correcta
  const base = Object.values(turno.marcas).filter(Boolean).length

  return (
    <main className="pantalla">
      <div className="contenedor">
        <Cabecera
          onSalir={onSalir}
          derecha={<span style={{ fontSize: 14, fontWeight: 700 }}>Turno de {config.jugadores[turno.jugador]}</span>}
        />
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
              const clase = !corroborada ? (o === elegida ? ' elegida' : '')
                : esCorrecta ? ' bien' : o === elegida ? ' mal' : ' apagada'
              return (
                <button key={o} className={'alternativa' + clase} disabled={corroborada} aria-pressed={o === elegida} onClick={() => setElegida(o)}>
                  <span className="letra">{'ABCD'[i]}</span>
                  <span style={{ flex: 1 }}>{o}</span>
                  {corroborada && esCorrecta && <Tilde />}
                  {corroborada && o === elegida && !esCorrecta && <Cruz />}
                </button>
              )
            })}
            {!corroborada && (
              <p className="suave ayuda" aria-live="polite">
                {elegida === null ? 'Elegí una respuesta. Se puede cambiar hasta corroborar.' : 'Revisá la respuesta y tocá Corroborar.'}
              </p>
            )}
          </div>
        </div>
        {corroborada ? (
          <div className="pie">
            <button className="cta" onClick={() => onResultado(elegida === p.correcta)}>
              Ver resultado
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
