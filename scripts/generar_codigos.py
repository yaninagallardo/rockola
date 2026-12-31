"""Descarga el Spotify Code (SVG) de cada canción y arma codigos.json por paquete.

Uso:  python generar_codigos.py            (desde la carpeta donde están los paquetes)
      python generar_codigos.py --fondo 1d1430 --color white

Resultado: <paquete>/codigos.json  ->  { "<id de canción>": "<svg ...>", ... }
Se puede volver a correr: solo descarga lo que falta.
"""
import argparse, json, os, sys, time, urllib.request, urllib.error

URL = 'https://scannables.scdn.co/uri/plain/svg/{fondo}/{color}/{ancho}/{uri}'
PAQUETES = ['rock-nacional', 'pop-latino', 'cumbia', 'urbano', 'kpop', 'rock-ingles', 'clasicos']

def bajar(uri, fondo, color, ancho, intentos=3):
    url = URL.format(fondo=fondo, color=color, ancho=ancho, uri=uri)
    for i in range(intentos):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'rockola/1.0'}), timeout=15) as r:
                svg = r.read().decode('utf-8')
                if '<svg' not in svg:
                    raise ValueError('la respuesta no es un SVG')
                return svg
        except (urllib.error.URLError, ValueError) as e:
            if i == intentos - 1:
                raise
            time.sleep(1.5 * (i + 1))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dir', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'paquetes'))
    ap.add_argument('--fondo', default='1d1430', help='color de fondo en hex, sin #')
    ap.add_argument('--color', default='white', choices=['white', 'black'], help='color de las barras')
    ap.add_argument('--ancho', default=640, type=int)
    a = ap.parse_args()
    fallas = []
    for paq in PAQUETES:
        ruta = os.path.join(a.dir, paq, 'paquete.json')
        if not os.path.exists(ruta):
            continue
        canciones = json.load(open(ruta, encoding='utf-8'))['canciones']
        destino = os.path.join(a.dir, paq, 'codigos.json')
        codigos = json.load(open(destino, encoding='utf-8')) if os.path.exists(destino) else {}
        faltan = [c for c in canciones if c['id'] not in codigos and c.get('spotifyUri')]
        print(f'{paq}: {len(canciones)} canciones, faltan {len(faltan)}')
        for n, c in enumerate(faltan, 1):
            try:
                codigos[c['id']] = bajar(c['spotifyUri'], a.fondo, a.color, a.ancho)
            except Exception as e:
                fallas.append((paq, c['id'], str(e)))
            if n % 20 == 0:
                json.dump(codigos, open(destino, 'w', encoding='utf-8'), ensure_ascii=False)
                print(f'  {n}/{len(faltan)}')
            time.sleep(0.2)
        json.dump(codigos, open(destino, 'w', encoding='utf-8'), ensure_ascii=False)
    if fallas:
        print(f'\n{len(fallas)} sin código (volvé a correr el script):')
        for f in fallas: print('  ', *f)
    else:
        print('\nListo, todos los códigos descargados.')

if __name__ == '__main__':
    main()
