"""Busca el video de YouTube de cada canción y guarda su id en paquete.json (campo youtubeId).

Necesita una clave de la YouTube Data API v3 (gratis, desde Google Cloud Console).
Uso:
    set YOUTUBE_API_KEY=tu_clave        (Windows)   |   export YOUTUBE_API_KEY=tu_clave   (Linux/Mac)
    python generar_youtube.py

Cada búsqueda gasta 100 de las 10.000 unidades diarias: unas 100 canciones por día.
Se puede correr varios días seguidos: solo busca las que todavía no tienen youtubeId.
Las que no encuentra quedan en youtube-revisar.md para completarlas a mano.
"""
import json, os, sys, time, urllib.parse, urllib.request, urllib.error

API = 'https://www.googleapis.com/youtube/v3/search'
PAQUETES = ['rock-nacional', 'pop-latino', 'cumbia', 'urbano', 'kpop', 'rock-ingles', 'clasicos']
DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'paquetes')

def buscar(clave, cancion):
    q = f"{cancion['titulo']} {cancion['artista'].split(',')[0]}"
    params = urllib.parse.urlencode({'part': 'snippet', 'q': q, 'type': 'video', 'maxResults': 3,
                                     'videoCategoryId': '10', 'videoEmbeddable': 'true', 'key': clave})
    with urllib.request.urlopen(f'{API}?{params}', timeout=15) as r:
        items = json.load(r).get('items', [])
    if not items:
        return None
    # Prefiere el video oficial o el del canal del artista ("- Topic" o VEVO)
    artista = cancion['artista'].split(',')[0].lower()
    def puntos(it):
        s = it['snippet']; t = (s['title'] + ' ' + s['channelTitle']).lower()
        return ('official' in t or 'oficial' in t) * 2 + (artista in s['channelTitle'].lower()) * 2 + ('topic' in t or 'vevo' in t)
    return max(items, key=puntos)['id']['videoId']

def main():
    clave = os.environ.get('YOUTUBE_API_KEY')
    if not clave:
        sys.exit('Falta la variable YOUTUBE_API_KEY.')
    faltan = []
    for paq in PAQUETES:
        ruta = os.path.join(DIR, paq, 'paquete.json')
        if not os.path.exists(ruta):
            continue
        datos = json.load(open(ruta, encoding='utf-8'))
        for c in datos['canciones']:
            if c.get('youtubeId'):
                continue
            try:
                c['youtubeId'] = buscar(clave, c)
            except urllib.error.HTTPError as e:
                if e.code == 403:
                    print('Se terminó la cuota del día. Volvé a correrlo mañana.')
                    json.dump(datos, open(ruta, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
                    return escribir_revisar(faltan)
                raise
            if not c['youtubeId']:
                faltan.append((paq, c['titulo'], c['artista']))
            print(f"{paq}: {c['titulo']} → {c['youtubeId']}")
            json.dump(datos, open(ruta, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
            time.sleep(0.2)
    escribir_revisar(faltan)
    print('Listo.')

def escribir_revisar(faltan):
    lineas = ['# Canciones sin video de YouTube', '', 'Completá youtubeId a mano en el paquete.json (el código después de watch?v=).', '']
    lineas += [f'- {p}: {t} · {a}' for p, t, a in faltan] or ['Ninguna.']
    open(os.path.join(DIR, 'youtube-revisar.md'), 'w', encoding='utf-8').write('\n'.join(lineas) + '\n')

if __name__ == '__main__':
    main()
