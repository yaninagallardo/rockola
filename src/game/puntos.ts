import type { Stats, Turno } from '../types'

/** Deshace un turno ya cerrado: descuenta sus puntos y, si había arriesgado, también las estadísticas. */
export function deshacerTurno(puntos: number[], stats: Stats[], turno: Turno) {
  return {
    puntos: puntos.map((v, i) => (i === turno.jugador ? v - turno.puntos : v)),
    stats: stats.map((v, i) =>
      i === turno.jugador && turno.arriesgo ? { arriesgo: v.arriesgo - 1, gano: v.gano - (turno.acerto ? 1 : 0) } : v,
    ),
    turno: {
      ...turno,
      preguntaVista: turno.pregunta?.id ?? turno.preguntaVista,
      pregunta: null,
      arriesgo: false,
      acerto: null,
      puntos: 0,
    } satisfies Turno,
  }
}

/** Puntajes de mayor a menor. Los empatados comparten posición. */
export function ranking(puntos: number[]) {
  return puntos
    .map((p, jugador) => ({ jugador, puntos: p, posicion: 1 + puntos.filter((otro) => otro > p).length }))
    .sort((a, b) => b.puntos - a.puntos)
}
