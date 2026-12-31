import { migrarConfig } from './config'

// Lo que se guarda entre partidas en el navegador.
const K = {
  reproducidas: 'rockola.reproducidas',
  preguntasUsadas: 'rockola.preguntasUsadas',
  config: 'rockola.config',
}

function leer<T>(clave: string, porDefecto: T): T {
  try {
    const v = localStorage.getItem(clave)
    return v ? (JSON.parse(v) as T) : porDefecto
  } catch {
    return porDefecto
  }
}

function escribir(clave: string, valor: unknown) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor))
  } catch {
    /* modo privado o sin espacio: se juega igual */
  }
}

export const guardado = {
  reproducidas: () => new Set(leer<string[]>(K.reproducidas, [])),
  guardarReproducidas: (s: Set<string>) => escribir(K.reproducidas, [...s]),
  preguntasUsadas: () => new Set(leer<string[]>(K.preguntasUsadas, [])),
  guardarPreguntasUsadas: (s: Set<string>) => escribir(K.preguntasUsadas, [...s]),
  config: <T extends object>(porDefecto: T) => migrarConfig(leer<object>(K.config, {}), porDefecto),
  guardarConfig: (c: unknown) => escribir(K.config, c),
}
