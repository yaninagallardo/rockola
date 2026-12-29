import type { Config, Stats } from '../types'
import { Revancha } from '../components/Iconos'

interface Props {
  config: Config
  puntos: number[]
  stats: Stats[]
  onRevancha: () => void
  onCambiar: () => void
}

export function Final({ config, puntos, stats, onRevancha, onCambiar }: Props) {
  const ranking = config.jugadores.map((j, i) => ({ j, p: puntos[i], s: stats[i] })).sort((a, b) => b.p - a.p)
  const ganador = ranking[0]

  return (
    <main className="pantalla">
      <div className="contenedor">
        <header className="cabecera" style={{ justifyContent: 'center' }}>
          <span className="etiqueta" style={{ letterSpacing: '.08em' }}>Rockola · Fin de la partida</span>
        </header>
        <div className="grilla" style={{ alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
            <div style={{ position: 'relative', width: 'clamp(140px, 17vw, 220px)', aspectRatio: '1' }}>
              <svg className="gira" width="100%" height="100%" viewBox="0 0 148 148" aria-hidden style={{ position: 'absolute', inset: 0 }}>
                <circle cx="74" cy="74" r="74" fill="#0f0a1c" />
                {[66, 54, 42].map((r) => <circle key={r} cx="74" cy="74" r={r} fill="none" stroke="#2a1f44" strokeWidth="1.5" />)}
                <circle cx="74" cy="74" r="28" fill="#ffd36b" />
                <path d="M74 46a28 28 0 0 1 28 28" fill="none" stroke="#fff0c2" strokeWidth="5" strokeLinecap="round" />
              </svg>
              <svg width="27%" height="27%" viewBox="0 0 24 24" fill="none" stroke="#3d2a00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ position: 'absolute', left: '36.5%', top: '36.5%' }}>
                <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
              </svg>
            </div>
            <span className="etiqueta" style={{ color: 'var(--oro)', letterSpacing: '.1em' }}>Ganó</span>
            <h1 className="titulo" style={{ fontSize: 'clamp(52px, 7.5vw, 96px)', lineHeight: .92 }}>{ganador.j}</h1>
            <p className="medio" style={{ margin: 0, fontSize: 'clamp(16px, 1.6vw, 20px)' }}>
              <strong className="titulo num" style={{ fontSize: '1.4em', color: 'var(--oro)' }}>{ganador.p}</strong> {ganador.p === 1 ? 'punto' : 'puntos'} en {config.porJugador} {config.porJugador === 1 ? 'canción' : 'canciones'}
            </p>
          </div>
          <section className="columna">
            <h2 className="etiqueta">Puntajes</h2>
            {ranking.map((r, i) => (
              <div key={r.j + i} className={'puesto' + (i === 0 ? ' primero' : '')}>
                <span className="pos">{i + 1}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 'clamp(17px, 1.6vw, 21px)' }}>{r.j}</div>
                  <div className="suave" style={{ fontSize: 13 }}>Arriesgó {r.s.arriesgo} {r.s.arriesgo === 1 ? 'vez' : 'veces'} · ganó {r.s.gano}</div>
                </div>
                <span className="titulo num" style={{ fontSize: 'clamp(26px, 2.6vw, 34px)' }}>{r.p}</span>
              </div>
            ))}
          </section>
        </div>
        <div className="pie">
          <button className="secundario" onClick={onCambiar}>Cambiar jugadores o paquetes</button>
          <button className="cta" onClick={onRevancha}><Revancha /> Revancha</button>
        </div>
      </div>
    </main>
  )
}
