# Rockola · contexto para Claude

Rockola es un minijuego de la app **Juntados**, para jugar en grupo. Suena un pedacito de una canción, el jugador de turno dice en voz alta canción, artista y año, y puede arriesgar todo en una pregunta difícil de historia argentina, sobre quien canta o de geografía.

Lo programa Yani, desarrolladora frontend (React, Angular). Hablale en español rioplatense (voseo), con explicaciones claras y sin vueltas.

## Stack y comandos

- React 19 + Vite + TypeScript, QR con `qrcode`. Es solo web: no es una app instalable (`public/sw.js` da de baja el service worker de las versiones anteriores).
- Sin router: la navegación es por estado (`pantalla` en `App.tsx`), así no hay problemas de rutas en GitHub Pages.
- `npm run dev` para desarrollar (`npm run dev -- --host` para probar desde el celu en la misma red).
- `npm run build` tiene que pasar sin errores antes de cada commit (corre `tsc -b`).
- Se publica en GitHub Pages con `.github/workflows/deploy.yml` en cada push a `main`. `base` en `vite.config.ts` = `/<nombre-del-repo>/`.

## Estructura

```
public/paquetes/<paquete>/paquete.json   canciones de cada paquete
public/paquetes/<paquete>/codigos.json   SVG del código de Spotify por id (opcional)
public/paquetes/historia.json            preguntas de riesgo
scripts/                                 Python para armar los datos (no forman parte de la app)
src/types.ts                             tipos
src/data/paquetes.ts                     carga de datos, URLs de Spotify y YouTube
src/game/filtros.ts                      filtros de estilo y época
src/game/config.ts                       migración de la configuración guardada
src/game/puntos.ts                       ranking y deshacer un turno
src/game/sorteo.ts                       sorteo de paquete y canción, pregunta de riesgo
src/game/guardado.ts                     localStorage (siempre con try/catch)
src/screens/                             Configurar, Escuchar, Marcar, Pregunta, Resultado, Final
src/components/                          Cabecera, Iconos
src/styles.css                           estilos y variables de color
App.tsx                                  flujo de la partida, puntos, turnos y desempate
```

Paquetes: `rock-nacional` (156), `rock-ingles` (133, se muestra como «Música en inglés»), `pop-latino` (191), `clasicos` (21), `cumbia` (71), `urbano` (70), `kpop` (50). Son 692 canciones en total.

Campos de cada canción: `id, spotifyUri, titulo, artista, artistaId, anio, genero, estilo, duracionSeg, youtubeId, spotifyUrl, youtubeBusqueda`. La época se calcula al cargar. `spotifyUri` y `duracionSeg` pueden ser `null` (98 de `rock-ingles`): ahí `spotifyUrl` es una búsqueda, no hay código de Spotify, la pantalla 2 muestra un QR de la búsqueda (Spotify o YouTube, a elección) y los botones de las dos, y el fragmento empieza en 1:00.

`historia.json`: `{ porAnio: { "1986": [Pregunta] }, porArtista: { "soda-stereo": [Pregunta] }, geografia: [Pregunta] }`, con `Pregunta = { id, dificultad (2 intermedia, 3 difícil), pregunta, correcta, incorrectas[3] }`. Tiene 551 preguntas por año, 420 por artista y 82 de geografía.

## Reglas del juego (no cambiar sin preguntar)

1. **Configurar:** de 2 a 20 jugadores; canciones por jugador, 10 por defecto (de 1 a 50); filtros de qué suena (estilo y época, opcionales y combinables; vacío = todos); reproducir con Spotify o YouTube; duración del fragmento de 15 s, 30 s (por defecto), 45 s o «Sin límite».
   - Estilos (campo `estilo`): Rock en español (incluye el heavy), En inglés, Pop latino, Baladas, Clásicos, Cumbia y cuarteto, Urbano y K-Pop.
   - Épocas según `anio`: Hasta los 80 (antes de 1990), 90, 2000 y 2010 en adelante.
   - El botón «Todo» marca todos los filtros, para ir quitando; con todo marcado pasa a «Ninguno», que los limpia.
   - Con menos canciones que turnos se avisa que se van a repetir; con 0 no se puede empezar.
2. **Sorteo:** solo entre las canciones que pasan los dos filtros. Primero el paquete, con peso según las canciones que le quedan, y después la canción. Las reproducidas se guardan entre partidas y no se repiten hasta que se terminan.
3. **Escuchar:** la app NO reproduce música. Muestra el código de Spotify o un QR de YouTube, y quien controla lo escanea con su celu, o, si la pantalla es su propio celu, toca «Escuchar en Spotify» / «Escuchar en YouTube». El segundo de inicio se sortea salteando los primeros 10 s y dejando al final 30 s, o el fragmento si es más largo. El fin es inicio + fragmento, sin pasarse de la canción. El link de YouTube es `watch?v=…&t=<segundo>`; si no hay `youtubeId`, es `youtubeBusqueda`, y hay que elegir el video y adelantar a mano. En los dos casos la pantalla indica en qué segundo cortar y la pausa es a mano.
4. **Marcar:** quien controla ve la respuesta, oculta por defecto con un ojo porque la pantalla puede estar en la tele, y marca ✓ o ✗ en canción, artista y año. El grupo decide qué vale, incluido el margen del año. Cada acierto vale 1 punto. Con «Volver a escuchar» se regresa a Escuchar con la misma canción y el mismo segundo, sin perder las marcas.
5. **Arriesgar (opcional):** pregunta de opción múltiple. Si acierta, se lleva los puntos del turno + 3. Si falla, 0 ese turno; lo acumulado no se toca. Tocar una opción solo la selecciona: se puede cambiar hasta tocar «Corroborar», y recién ahí se muestra la correcta. Con «Cancelar» se vuelve a Marcar sin arriesgar y sin sumar estadísticas; la pregunta queda como usada. La pregunta no tiene límite de tiempo.
6. **Pregunta de riesgo:** se sortea entre «por año», «por artista» y «geografía» (no depende de la canción), entre las que tengan preguntas sin usar. Las usadas se descartan como las canciones, y la que se acaba de ver en el turno no vuelve a salir. Si no hay ninguna, se arma una de género. Arriba se muestra la categoría: «Del año del tema», «Sobre quien canta» o «Geografía». La pregunta nunca dice el año ni la banda: la app le pone adelante «El año en que salió este tema…» o «La banda o quien canta este tema…».
7. **Resultado:** muestra los puntajes de mayor a menor (los empatados comparten posición). Los puntos no se corrigen a mano: si algo se marcó mal, «Volver» descuenta los puntos del turno, revierte las estadísticas de riesgo y regresa a Marcar con las marcas que tenía. Si se vuelve a arriesgar, sale otra pregunta.
8. **Fin:** gana el que tiene más puntos. Si hay empate en el primer puesto, se juega muerte súbita: una canción más para cada empatado, hasta que uno saque más.

## Diseño

El aviso «Solo quien controla» ya no existe.

Hay un diseño de referencia en Claude Design, «Juntados – Rockola», con las 6 pantallas en celu (390 × 844) y en notebook o tele (1280 × 800).

- Hay una sola versión responsive: una columna en el celu y dos desde unos 850 px, con `grid-template-columns: repeat(auto-fit, minmax(min(100%, 400px), 1fr))`.
- Fondo oscuro `#1d1430`, tarjetas `#2a1f44`, acento coral `#ff7a59`, verde `#4fd69c`, rojo `#ff6b7d`, celeste `#7cc6ff`, oro `#ffd36b` (variables en `styles.css`).
- Tipografías: Bricolage Grotesque para los títulos y Figtree para el texto.
- Botones de al menos 44 px. Se usan `<button>` reales con `aria-label` en los botones que solo tienen ícono. Hay que respetar `prefers-reduced-motion`.
- Los textos de la interfaz van en español rioplatense: «Tocá», «Escaneá», «Arriesgá».

## Límites

- No agregar descarga ni conversión de audio de Spotify o YouTube.
- No reproducir YouTube dentro de la app con el video oculto, porque lo prohíben las reglas de YouTube. Solo se usa el QR o el link que abre el video en el celu de quien controla.
- El repo es público: cualquiera puede ver las respuestas en los JSON. Está aceptado.
- Si una canción no tiene `youtubeId`, el QR y el botón de YouTube abren la búsqueda (`youtubeBusqueda`).

## Pendiente

- Probar el escaneo de códigos de Spotify con cuenta gratis, desde la tele y en un iPhone.
- Correr `scripts/generar_codigos.py` para guardar los códigos de Spotify (sin `codigos.json`, se piden por internet).
- Revisar las preguntas de `scripts/historia-revisar.md` y sumar preguntas para los artistas de Cumbia y Urbano que no tienen.
- Más adelante, si hace falta: modo por equipos para más de 20 jugadores y modo de dos pantallas sincronizadas (tele y celular).

## Forma de trabajar

- Antes de cambios grandes, contá el plan en pocas líneas y esperá el OK.
- La lógica del juego va en `src/game/`, sin React, para poder testearla.
- Después de cada cambio, corré `npm run build` y avisá si algo falla.
- Commits chicos, con mensajes en español.
