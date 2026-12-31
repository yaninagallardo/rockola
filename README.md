# Rockola

Minijuego de Juntados: suena un pedacito de una canción, el jugador de turno dice canción, artista y año, y puede arriesgar todo en una pregunta difícil de historia argentina, sobre quien canta o de geografía.

Web instalable (PWA), pensada primero para el celu y que se acomoda a notebook o tele. La música no suena en la app: se escanea un código de Spotify o un QR de YouTube desde el celular de quien controla.

## Correr en tu compu

```bash
npm install
npm run dev
```

Abrí la dirección que muestra la terminal. Para probar desde el celu en la misma red: `npm run dev -- --host`.

## Publicar en GitHub Pages

1. En `vite.config.ts`, `base` tiene que ser el nombre del repositorio (`/rockola/`).
2. En GitHub: **Settings › Pages › Source › GitHub Actions**.
3. Cada `git push` a `main` publica solo (`.github/workflows/deploy.yml`).

Queda en `https://TU_USUARIO.github.io/rockola/`.

## Estructura

```
public/paquetes/          datos del juego (se cachean para jugar sin internet)
  <paquete>/paquete.json  canciones
  <paquete>/codigos.json  códigos de Spotify (opcional, lo arma scripts/generar_codigos.py)
  historia.json           preguntas de riesgo (por año, por artista y de geografía)
scripts/                  scripts de Python para armar los datos
src/
  types.ts                tipos
  data/paquetes.ts        carga de datos y links de Spotify y YouTube
  game/sorteo.ts          sorteo de paquete y canción, pregunta de riesgo
  game/guardado.ts        canciones y preguntas usadas en localStorage
  screens/                las 6 pantallas
  components/             cabecera e íconos
  App.tsx                 flujo de la partida, puntos, turnos y desempate
```

## Scripts de datos

Se corren desde la raíz del proyecto con Python 3:

- `python scripts/generar_codigos.py`: baja el código de Spotify de cada canción a `codigos.json`. Sin estos archivos, la app pide el código a Spotify por internet.
- `python scripts/generar_youtube.py`: busca el video de YouTube de cada canción y lo guarda en `youtubeId`. Necesita la variable `YOUTUBE_API_KEY` y busca unas 100 canciones por día.

## Reglas

- Canción, artista y año: 1 punto cada uno.
- Arriesgar: si acierta, lo del turno + 3. Si falla, 0 en ese turno.
- Empate al final: muerte súbita, una canción más para cada empatado.
- Las canciones y preguntas usadas no se repiten hasta que se terminan.
