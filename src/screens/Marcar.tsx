import { useState } from 'react'
import type { Config, Marcas, Turno } from '../types'
import { Cabecera } from '../components/Cabecera'
import { Atras, Cruz, Disco, Ojo, Tilde } from '../components/Iconos'

const FILAS: { k: keyof Marcas; label: string; ayuda: string }[] = [
  { k: 'cancion', label: 'Canción', ayuda: '¿Dijo el nombre del tema?' },
  { k: 'artista', label: 'Artista', ayuda: '¿Dijo quién la canta?' },
  { k: 'anio', label: 'Año', ayuda: '¿Acertó o se acercó lo suficiente?' },
]

interface Props {
  config: Config
  puntos: number[]
  turno: Turno
  onSalir: () => void
  onVolver: (m: Marcas) => void
  onPlantarse: (m: Marcas) => void
  onArriesgar: (m: Marcas) => void
}

export function Marcar({ config, puntos, turno, onSalir, onVolver, onPlantarse, onArriesgar }: Props) {
  // Arranca oculta: si la pantalla está en la tele, nadie ve la respuesta
  const [visible, setVisible] = useState(false)
  const [m, setM] = useState<Marcas>(turno.marcas)
  const pts = Object.values(m).filter(Boolean).length
  const c = turno.cancion
  const nombre = config.jugadores[turno.jugador]

  return (
    <main className="pantalla">
      <div className="contenedor">
        <Cabecera jugadores={config.jugadores} puntos={puntos} actual={turno.jugador} onSalir={onSalir} />
        <div className="grilla">
          <div className="columna">
            <button className="volver" onClick={() => onVolver(m)}><Atras /> Volver a escuchar</button>
            <div>
              <h1 className="titulo" style={{ fontSize: 'clamp(30px, 4vw, 52px)', lineHeight: 1.05 }}>¿Qué acertó {nombre}?</h1>
              <p className="suave" style={{ margin: '4px 0 0', fontSize: 'clamp(14px, 1.4vw, 18px)' }}>Compará lo que dijo con la respuesta correcta. Ustedes deciden qué vale.</p>
            </div>
            <section className="respuesta" aria-label="Respuesta correcta">
              <div className="cabecera" style={{ flexWrap: 'nowrap' }}>
                <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.08em', color: '#ffc4b3' }}>RESPUESTA CORRECTA</span>
                <button className="ojo" aria-pressed={visible} aria-label={visible ? 'Ocultar la respuesta' : 'Mostrar la respuesta'} onClick={() => setVisible(!visible)}>
                  <Ojo abierto={visible} /> {visible ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <div className="disco"><Disco /></div>
                <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }} aria-live="polite">
                  <div className="titulo" style={{ fontSize: 'clamp(22px, 2.4vw, 30px)', lineHeight: 1.1 }}>{visible ? c.titulo : '••••••••••••'}</div>
                  <div style={{ fontSize: 'clamp(16px, 1.5vw, 19px)', fontWeight: 600 }}>{visible ? c.artista : 'Tocá el ojo para ver'}</div>
                  <div className="medio num" style={{ fontSize: 'clamp(14px, 1.3vw, 16px)' }}>{visible ? `${c.anio} · ${c.genero}` : '•••• · ••••'}</div>
                </div>
              </div>
            </section>
          </div>

          <div className="columna">
            <div className="columna" style={{ gap: 8 }}>
              {FILAS.map(({ k, label, ayuda }) => (
                <div key={k} className="marcar">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 'clamp(16px, 1.5vw, 19px)' }}>{label}</div>
                    <div className="suave" style={{ fontSize: 'clamp(13px, 1.2vw, 15px)' }}>{ayuda}</div>
                  </div>
                  <button className="si-no no" aria-pressed={!m[k]} aria-label={`${label}: no acertó`} onClick={() => setM({ ...m, [k]: false })}><Cruz /></button>
                  <button className="si-no si" aria-pressed={m[k]} aria-label={`${label}: acertó`} onClick={() => setM({ ...m, [k]: true })}><Tilde /></button>
                </div>
              ))}
            </div>
            <div className="cabecera" style={{ alignItems: 'baseline', padding: '0 4px' }}>
              <span className="medio">Puntos de este turno</span>
              <span className="titulo num" style={{ fontSize: 'clamp(28px, 3vw, 36px)', color: 'var(--coral)' }}>{pts}</span>
            </div>
            <section className="card columna" style={{ gap: 10 }}>
              <h2 className="titulo" style={{ fontWeight: 700, fontSize: 'clamp(20px, 2vw, 24px)' }}>¿{nombre} arriesga?</h2>
              <p className="suave" style={{ margin: 0, fontSize: 'clamp(14px, 1.3vw, 16px)' }}>Una pregunta difícil. Si acierta, se lleva lo de este turno y 3 más. Si falla, se queda sin nada este turno.</p>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="secundario" style={{ flex: 1, background: 'var(--borde)', minHeight: 58, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} onClick={() => onPlantarse(m)}>
                  Plantarse<span className="medio" style={{ fontWeight: 500, fontSize: 13 }}>se lleva {pts}</span>
                </button>
                <button className="cta" style={{ flex: 1.2, minHeight: 58, flexDirection: 'column', gap: 0, fontSize: 18 }} onClick={() => onArriesgar(m)}>
                  Arriesgar<span style={{ fontFamily: 'Figtree, sans-serif', fontWeight: 600, fontSize: 13 }}>{pts} + 3 = {pts + 3} o 0</span>
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}
