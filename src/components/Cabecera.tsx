import { Cerrar } from './Iconos'

interface Props {
  jugadores?: string[]
  puntos?: number[]
  actual?: number
  derecha?: React.ReactNode
  onSalir: () => void
}

export function Cabecera({ jugadores, puntos, actual, derecha, onSalir }: Props) {
  return (
    <header className="cabecera">
      <div className="cabecera-izq">
        <button className="icono" aria-label="Salir de la partida" onClick={onSalir}><Cerrar /></button>
        <span className="marca">Rockola</span>
      </div>
      {derecha ?? (jugadores && puntos && (
        <div className="chips" aria-label="Puntajes">
          {jugadores.map((j, i) =>
            // Con muchos jugadores solo se muestra el de turno, para no llenar la pantalla
            jugadores.length <= 6 || i === actual ? (
              <span key={i} className={'chip' + (i === actual ? ' activo' : '')}>{j} <b className="num">{puntos[i]}</b></span>
            ) : null,
          )}
          {jugadores.length > 6 && <span className="chip">y {jugadores.length - 1} más</span>}
        </div>
      ))}
    </header>
  )
}
