/** Actualiza una configuración guardada por una versión anterior. */
export function migrarConfig<T extends object>(guardada: object, porDefecto: T): T {
  const c = { ...porDefecto, ...guardada } as Record<string, unknown>
  const vieja = guardada as Record<string, unknown>
  // "tiempo" (para la pregunta de riesgo) pasó a ser la duración del fragmento
  if ('tiempo' in vieja && !('fragmento' in vieja)) c.fragmento = vieja.tiempo
  delete c.tiempo
  return c as T
}
