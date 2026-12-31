import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import type { Config, Paquete, Turno } from '../types'
import { urlCodigoSpotify, urlYoutube } from '../data/paquetes'
import { formatoTiempo, hastaSeg } from '../game/sorteo'
import { Cabecera } from '../components/Cabecera'
import { Afuera } from '../components/Iconos'

interface Props {
  config: Config
  puntos: number[]
  turno: Turno
  paquete: Paquete
  numeroTema: number
  onSalir: () => void
  onRespondio: () => void
}

export function Escuchar({ config, puntos, turno, paquete, numeroTema, onSalir, onRespondio }: Props) {
  const c = turno.cancion
  const hayVideo = !!c.youtubeId // sin video cargado, YouTube abre la búsqueda
  const [fuente, setFuente] = useState(config.fuente)
  const [qr, setQr] = useState('')
  const nombre = config.jugadores[turno.jugador]

  const hasta = hastaSeg(c, turno.desdeSeg, config.fragmento)
  const linkYoutube = c.youtubeId ? urlYoutube(c.youtubeId, turno.desdeSeg) : c.youtubeBusqueda
  const fuerte = (seg: number) => <strong className="num" style={{ color: 'var(--texto)' }}>{formatoTiempo(seg)}</strong>
  const recuadro = hasta !== null && (
    <div className="fragmento">
      Fragmento de {hasta - turno.desdeSeg} s · <b className="num">{formatoTiempo(turno.desdeSeg)} → {formatoTiempo(hasta)}</b>
    </div>
  )

  useEffect(() => {
    // Sin datos de Spotify no hay código: el QR lleva a la búsqueda de la app elegida
    if (fuente === 'spotify' && c.spotifyUri) return
    setQr('')
    QRCode.toDataURL(fuente === 'youtube' ? linkYoutube : c.spotifyUrl, { margin: 0, width: 400, color: { dark: '#0f0a1c', light: '#ffffff' } })
      .then(setQr)
      .catch(() => setQr(''))
  }, [fuente, linkYoutube, c.spotifyUri, c.spotifyUrl])

  const svg = paquete.codigos[c.id]
  const codigo = svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` : c.spotifyUri && urlCodigoSpotify(c.spotifyUri)

  return (
    <main className="pantalla">
      <div className="contenedor">
        <Cabecera jugadores={config.jugadores} puntos={puntos} actual={turno.jugador} onSalir={onSalir} />
        <div className="grilla">
          <div className="columna" style={{ paddingTop: 'clamp(0px, 2vw, 20px)' }}>
            <div className="cabecera" style={{ alignItems: 'flex-end' }}>
              <div>
                <span className="etiqueta">Turno de</span>
                <h1 className="titulo" style={{ fontSize: 'clamp(36px, 8vw, 104px)', letterSpacing: '-0.02em' }}>{nombre}</h1>
              </div>
              <span className="chip medio" style={{ height: 30, fontSize: 13 }}>{paquete.nombre} · tema {numeroTema}</span>
            </div>
            <p className="medio" style={{ margin: 0, fontSize: 'clamp(15px, 1.9vw, 24px)', lineHeight: 1.35, maxWidth: 440 }}>
              Escuchá y decí en voz alta: <strong style={{ color: 'var(--texto)' }}>canción, artista y año.</strong>
            </p>
          </div>

          <section className="card columna">
            {!c.spotifyUri ? (
              <>
                <div className="pestanas" role="group" aria-label="Búsqueda del QR" style={{ alignSelf: 'flex-start' }}>
                  <button aria-pressed={fuente === 'spotify'} onClick={() => setFuente('spotify')}>Spotify</button>
                  <button aria-pressed={fuente === 'youtube'} onClick={() => setFuente('youtube')}>YouTube</button>
                </div>
                <h2 className="titulo" style={{ fontWeight: 700, fontSize: 'clamp(22px, 2.5vw, 32px)' }}>Escaneá el QR con la cámara</h2>
                <div className="qr">{qr && <img src={qr} alt={`Código QR de la búsqueda en ${fuente === 'youtube' ? 'YouTube' : 'Spotify'}`} />}</div>
                <p className="suave ayuda">Si esta pantalla es tu celu, tocá un botón.</p>
                <a className="abrir spotify" href={c.spotifyUrl} target="_blank" rel="noopener">Escuchar en Spotify <Afuera /></a>
                <a className="abrir youtube" href={linkYoutube} target="_blank" rel="noopener">Escuchar en YouTube <Afuera /></a>
                <ol className="pasos">
                  <li><span>1</span><span>Abrí la búsqueda y elegí el tema en los resultados.</span></li>
                  <li><span>2</span><span>{hayVideo ? <>En Spotify adelantá hasta {fuerte(turno.desdeSeg)}; YouTube ya arranca ahí.</> : <>Adelantá hasta {fuerte(turno.desdeSeg)} y dale play.</>}</span></li>
                  <li><span>3</span><span>{hasta === null ? 'Pausá cuando ustedes decidan.' : <>Pausá en {fuerte(hasta)}: se corta a mano.</>}</span></li>
                </ol>
                {recuadro}
              </>
            ) : (<>
            <div className="pestanas" role="group" aria-label="Reproducir con" style={{ alignSelf: 'flex-start' }}>
              <button aria-pressed={fuente === 'spotify'} onClick={() => setFuente('spotify')}>Spotify</button>
              <button aria-pressed={fuente === 'youtube'} onClick={() => setFuente('youtube')}>YouTube</button>
            </div>

            {fuente === 'spotify' ? (
              <>
                <h2 className="titulo" style={{ fontWeight: 700, fontSize: 'clamp(22px, 2.5vw, 32px)' }}>Escaneá el código con Spotify</h2>
                <div className="codigo"><img src={codigo ?? undefined} alt="Código de Spotify de la canción" /></div>
                <a className="abrir spotify" href={c.spotifyUrl} target="_blank" rel="noopener">Escuchar en Spotify <Afuera /></a>
                <p className="suave ayuda">Si esta pantalla es tu celu, tocá para abrir la app directo.</p>
                <ol className="pasos">
                  <li><span>1</span><span>En tu celu: Spotify › Buscar › cámara › Escanear.</span></li>
                  <li><span>2</span><span>Adelantá hasta {fuerte(turno.desdeSeg)} y dale play.</span></li>
                  <li><span>3</span><span>{hasta === null ? 'Pausá cuando ustedes decidan.' : <>Pausá en {fuerte(hasta)}: en Spotify se corta a mano.</>}</span></li>
                </ol>
                {recuadro}
              </>
            ) : (
              <>
                <h2 className="titulo" style={{ fontWeight: 700, fontSize: 'clamp(22px, 2.5vw, 32px)' }}>Escaneá el QR con la cámara</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'clamp(14px, 2vw, 24px)' }}>
                  <div className="qr">{qr && <img src={qr} alt={hayVideo ? 'Código QR del video de YouTube' : 'Código QR de la búsqueda en YouTube'} />}</div>
                  <ol className="pasos" style={{ flex: '1 1 200px' }}>
                    <li><span>1</span><span>Apuntá la cámara del celu al QR y tocá el link.</span></li>
                    <li><span>2</span><span>{hayVideo ? <>Se abre YouTube ya en {fuerte(turno.desdeSeg)}.</> : <>Se abre la búsqueda: elegí el video y adelantá hasta {fuerte(turno.desdeSeg)}.</>}</span></li>
                    <li><span>3</span><span>{hasta === null ? 'Pausá cuando ustedes decidan.' : <>Pausá en {fuerte(hasta)}: en YouTube se corta a mano.</>}</span></li>
                  </ol>
                </div>
                {recuadro}
                <a className="abrir youtube" href={linkYoutube} target="_blank" rel="noopener">Escuchar en YouTube <Afuera /></a>
                <p className="suave ayuda">Si esta pantalla es tu celu, tocá para abrir la app directo.</p>
                <p className="suave" style={{ margin: 0, fontSize: 13 }}>Sin YouTube Premium puede salir un anuncio antes del tema.</p>
              </>
            )}
            </>)}
          </section>
        </div>
        <div className="pie">
          <button className="cta" onClick={onRespondio}>Ya respondió</button>
        </div>
      </div>
    </main>
  )
}
