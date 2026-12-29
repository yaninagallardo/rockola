"""Genera los paquete.json de Rockola a partir del CSV de Exportify."""
import csv, json, re, unicodedata, collections, os, sys

CSV = sys.argv[1]
OUT = sys.argv[2]

# artista principal -> (paquete, genero)
R, C, U, P = 'rock-nacional', 'cumbia', 'urbano', 'pop-latino'
MAPA = {
 # Rock nacional (Argentina y Uruguay)
 'Babasonicos': (R, 'Rock'), 'Bersuit Vergarabat': (R, 'Rock'), 'Soda Stereo': (R, 'Rock'),
 'Andrés Calamaro': (R, 'Rock'), 'Airbag': (R, 'Rock'), 'Los Auténticos Decadentes': (R, 'Ska'),
 'Los Abuelos De La Nada': (R, 'Rock'), 'Rata Blanca': (R, 'Heavy metal'), 'Los Enanitos Verdes': (R, 'Pop rock'),
 'Gustavo Cerati': (R, 'Rock'), 'Attaque 77': (R, 'Punk rock'), 'Viejas Locas': (R, 'Rock'),
 'Coti': (R, 'Pop rock'), 'Los Fabulosos Cadillacs': (R, 'Ska'), 'Turf': (R, 'Pop rock'),
 'Fito Paez': (R, 'Rock'), 'Los Pericos': (R, 'Reggae'), 'Estelares': (R, 'Rock'),
 'Patricio Rey y sus Redonditos de Ricota': (R, 'Rock'), 'Intoxicados': (R, 'Rock'), 'Las Pelotas': (R, 'Rock'),
 'Luis Alberto Spinetta': (R, 'Rock'), 'Los Piojos': (R, 'Rock'), 'Árbol': (R, 'Rock'),
 'Ciro y los Persas': (R, 'Rock'), 'Los Tipitos': (R, 'Rock'), 'Fabiana Cantilo': (R, 'Pop rock'),
 'Callejeros': (R, 'Rock'), 'Virus': (R, 'New wave'), 'Los Rodriguez': (R, 'Rock'),
 'La Beriso': (R, 'Rock'), 'Ratones Paranoicos': (R, 'Rock'), 'La Franela': (R, 'Rock'),
 'Charly García': (R, 'Rock'), 'Serú Girán': (R, 'Rock'), 'Indio Solari': (R, 'Rock'),
 'Catupecu Machu': (R, 'Rock'), 'Las Pastillas del Abuelo': (R, 'Rock'), 'Mancha De Rolando': (R, 'Rock'),
 'La Renga': (R, 'Rock'), 'Divididos': (R, 'Rock'), 'Jóvenes Pordioseros': (R, 'Rock'),
 'Pescado Rabioso': (R, 'Rock'), 'Pappo': (R, 'Blues rock'), 'Guasones': (R, 'Rock'),
 'No Te Va Gustar': (R, 'Rock'), 'Vicentico': (R, 'Pop rock'), 'La Mosca': (R, 'Pop rock'),
 'Dread Mar I': (R, 'Reggae'), 'WOS': (R, 'Rap'), 'Tan Bionica': (R, 'Pop rock'),
 'Vilma Palma e Vampiros': (R, 'Pop rock'),
 # Cumbia
 'Chocolate': (C, 'Cumbia'), 'Azul Azul': (C, 'Cumbia'), 'Amar Azul': (C, 'Cumbia'), '18 Kilates': (C, 'Cumbia'),
 'Roman El Original': (C, 'Cumbia'), 'Nestor En Bloque': (C, 'Cumbia'), 'La Champions Liga': (C, 'Cumbia'),
 'Los del Fuego': (C, 'Cumbia'), 'La Base': (C, 'Cumbia'), 'Eh!!! Guacho': (C, 'Cumbia'), 'El Empuje': (C, 'Cumbia'),
 'Yerba Brava': (C, 'Cumbia villera'), 'Escucha!': (C, 'Cumbia'), 'Los Chicos de la Vía': (C, 'Cumbia'),
 'Los Pibes Chorros': (C, 'Cumbia villera'), "Hernan y La Champion's Liga": (C, 'Cumbia'),
 'Nene Malo': (C, 'Cumbia villera'), 'Damas Gratis': (C, 'Cumbia villera'), 'Mala Fama': (C, 'Cumbia villera'),
 'Los Nota Lokos': (C, 'Cumbia'), 'El Polaco': (C, 'Cumbia'), 'Mc Caco': (C, 'Cumbia'),
 'Ritmos Latinos': (C, 'Cumbia'), 'Leo Mattioli': (C, 'Cumbia santafesina'),
 'Los Ángeles Azules': (C, 'Cumbia'), 'Vadi': (C, 'Cumbia'), 'Trumpmoney': (U, 'Reggaetón'),
 # Urbano
 'Héctor "El Father"': (U, 'Reggaetón'), 'J Balvin': (U, 'Reggaetón'), 'Ozuna': (U, 'Reggaetón'),
 'Maluma': (U, 'Reggaetón'), 'Don Omar': (U, 'Reggaetón'), 'Daddy Yankee': (U, 'Reggaetón'),
 'Nicky Jam': (U, 'Reggaetón'), 'Aventura': (U, 'Bachata'), 'Tego Calderón': (U, 'Reggaetón'),
 'NATTI NATASHA': (U, 'Reggaetón'), 'Nacho': (U, 'Reggaetón'), 'De La Ghetto': (U, 'Reggaetón'),
 'Wisin & Yandel': (U, 'Reggaetón'), 'Wisin': (U, 'Reggaetón'), 'Joey Montana': (U, 'Reggaetón'),
 'Alexis y Fido': (U, 'Reggaetón'), 'Zion & Lennox': (U, 'Reggaetón'), 'CNCO': (U, 'Reggaetón'),
 'Tito "El Bambino"': (U, 'Reggaetón'), 'Ñejo & Dalmata': (U, 'Reggaetón'), 'R.K.M & Ken-Y': (U, 'Reggaetón'),
 'Bad Bunny': (U, 'Reggaetón'), 'Pitbull': (U, 'Reggaetón'),
 # Pop latino y baladas
 'Thalia': (P, 'Pop latino'), 'BOM': (P, 'Pop latino'), 'Miranda!': (P, 'Electropop'),
 'Marisela': (P, 'Balada'), 'Rocío Dúrcal': (P, 'Ranchera'), 'Ana Gabriel': (P, 'Balada'),
 'Yuridia': (P, 'Balada'), 'Gloria Trevi': (P, 'Pop latino'), 'Mon Laferte': (P, 'Balada'),
 'Jesse & Joy': (P, 'Pop latino'), 'Amanda Miguel': (P, 'Balada'), 'Luis Miguel': (P, 'Balada'),
 'Reik': (P, 'Pop latino'), 'Camila': (P, 'Pop latino'), 'La Oreja de Van Gogh': (P, 'Pop latino'),
 'Alejandra Guzman': (P, 'Pop rock'), 'Natalia Jiménez': (P, 'Pop latino'), 'Ha*Ash': (P, 'Pop latino'),
 'Chayanne': (P, 'Pop latino'), 'Pimpinela': (P, 'Balada'), 'Jeanette': (P, 'Pop latino'),
 'Paquita La Del Barrio': (P, 'Ranchera'), 'Juanes': (P, 'Pop rock'), 'Shakira': (P, 'Pop latino'),
 'Camilo': (P, 'Pop latino'), 'Michel Teló': (P, 'Sertanejo'), 'Julieta Venegas': (P, 'Pop latino'),
 'Patito Feo': (P, 'Pop latino'), 'Floricienta': (P, 'Pop latino'), 'Fanny Lu': (P, 'Pop latino'),
 'Sin Bandera': (P, 'Balada'), 'Marco Antonio Solís': (P, 'Balada'), 'Maná': (P, 'Pop rock'),
 'Carlos Vives': (P, 'Vallenato'), 'Romeo Santos': (P, 'Bachata'), 'Prince Royce': (P, 'Bachata'),
 'ChiChi Peralta': (P, 'Merengue'), 'Cristian Castro': (P, 'Balada'), 'Selena': (P, 'Tejano'),
 'Alejandro Sanz': (P, 'Pop latino'), 'La Quinta Estacion': (P, 'Pop latino'), 'Il Divo': (P, 'Balada'),
 'Ricardo Montaner': (P, 'Balada'), 'Ricky Martin': (P, 'Pop latino'), 'Bacilos': (P, 'Pop latino'),
 'Nek': (P, 'Pop latino'), 'Ricardo Arjona': (P, 'Balada'), 'Café Tacvba': (P, 'Pop rock'),
 'Jarabe De Palo': (P, 'Pop rock'), 'Enrique Iglesias': (P, 'Pop latino'), 'Luis Fonsi': (P, 'Balada'),
 'Carlos Baute': (P, 'Pop latino'),
}
NOMBRES = {R: 'Rock nacional', C: 'Cumbia', U: 'Urbano y reggaetón', P: 'Pop latino y baladas'}

# Años originales conocidos para temas que vienen de compilados o reediciones
ANIO_ORIGINAL = {
 # (artista principal, título limpio): año original confirmado
 ('Soda Stereo', 'De Música Ligera'): 1990, ('Soda Stereo', 'Cuando Pase El Temblor'): 1985,
 ('Serú Girán', 'Seminare'): 1978, ('Los Abuelos De La Nada', 'Mil Horas'): 1983,
 ('Los Abuelos De La Nada', 'Lunes Por La Madrugada'): 1984, ('Rata Blanca', 'Mujer Amante'): 1990,
 ('Bersuit Vergarabat', 'Un Pacto'): 1998, ('Bersuit Vergarabat', 'Perro Amor Explota'): 1998,
 ('Don Omar', 'Conteo'): 2006, ('Don Omar', 'Cuéntale'): 2006, ('Michel Teló', 'Ai Se Eu Te Pego'): 2011,
 ('Patito Feo', 'Las Divinas'): 2007, ('Ricky Martin', 'Pégate'): 2006,
 ('Ricky Martin', 'Asignatura Pendiente'): 2003, ('Ricky Martin', 'A Medio Vivir'): 1995,
 ('Los Enanitos Verdes', 'Por el Resto'): 1987, ('Rocío Dúrcal', 'La Gata Bajo la Lluvia'): 1981,
 ('Marisela', 'Tu Dama de Hierro'): 1986, ('Marisela', 'Enamorada y Herida'): 1985,
 ('Marisela', 'Si No Te Hubieras Ido'): 1984, ('Marco Antonio Solís', 'Si No Te Hubieras Ido'): 1999,
 ('Alejandra Guzman', 'Día De Suerte'): 2010, ('Pimpinela', 'A Esa'): 1997,
 ('Miranda!', 'Don'): 2004, ('Miranda!', 'Yo Te Diré'): 2004, ('Miranda!', 'Mentía'): 2009,
 ('Fanny Lu', 'Tú No Eres Para Mi'): 2008, ('Carlos Baute', 'Colgando en tus manos'): 2008,
 ('Los Pibes Chorros', 'Llegamos Los Pibes Chorros'): 2002, ('Yerba Brava', 'Naty Boom Boom'): 2003,
}

fix = lambda s: s.encode('latin-1').decode('utf-8')

def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

LIMPIAR = [r'\s*-\s*Remaster(izado|ed)?\s*\d{4}.*$', r'\s*-\s*\d{4} Remasterizado$', r'\s*-\s*Live In.*$',
           r'\s*-\s*Vivo en.*$', r'\s*-\s*HA-ASH Primera Fila.*$', r'\s*-\s*MTV Unplugged Version$',
           r'\s*\(MTV Unplugged Version\)\[Radio Edit\]$', r'\s*-\s*Spanish Version$', r'\s*-\s*English Version$',
           r'\s*-\s*Remix$', r'\s*\((feat|with|con)\.? [^)]*\)', r'\s*-\s*Featuring .*$']
def limpiar(t):
    for p in LIMPIAR:
        t = re.sub(p, '', t, flags=re.I)
    return t.strip()

RAROS = re.compile(r'grandes [eé]xitos|originales|hits|greatest|completo|antolog|obras cumbres|'
                   r'discograf|en vivo|live|aniversario|sucesso|edici[oó]n|super hits|10 años', re.I)

rows = list(csv.reader(open(CSV, encoding='utf-8')))[1:]
vistos, canciones, duplicados, revisar = {}, [], [], []
for r in rows:
    uri, titulo, artistas, album, fecha, dur, pop, isrc = r[0], fix(r[1]), fix(r[3]), fix(r[5]), r[8], int(r[12]), int(r[15]), r[16]
    principal = artistas.split(', ')[0]
    clave = isrc or uri
    if clave in vistos:
        duplicados.append((titulo, principal))
        if pop <= vistos[clave]['_pop']:
            continue
        canciones.remove(vistos[clave])
    paq, genero = MAPA[principal]
    t = limpiar(titulo)
    anio_album = int(fecha[:4])
    anio = ANIO_ORIGINAL.get((principal, t), anio_album)
    motivos = []
    if anio != anio_album:
        motivos.append(f'año original; el álbum de Spotify dice {anio_album}')
    elif (principal, t) in ANIO_ORIGINAL:
        pass
    elif RAROS.search(album):
        motivos.append(f'no encontré el año original; quedó el del álbum "{album}"')
    try:
        anio_isrc = int(isrc[5:7]); anio_isrc += 1900 if anio_isrc > 30 else 2000
        if 1960 <= anio_isrc <= anio - 4 and not motivos and (principal, t) not in ANIO_ORIGINAL:
            motivos.append(f'no encontré el año original; quedó el del álbum (la grabación está registrada en {anio_isrc})')
    except ValueError:
        pass
    c = {
        'id': slug(f'{principal}-{t}'),
        'spotifyUri': uri,
        'archivo': slug(f'{principal}-{t}') + '.mp3',
        'titulo': t,
        'artista': artistas,
        'artistaId': slug(principal),
        'anio': anio,
        'genero': genero,
        'duracionSeg': round(dur / 1000),
        '_pop': pop, '_paq': paq,
    }
    if motivos:
        revisar.append((NOMBRES[paq], t, artistas, anio, '; '.join(motivos)))
    vistos[clave] = c
    canciones.append(c)

os.makedirs(OUT, exist_ok=True)
resumen = {}
for paq, nombre in NOMBRES.items():
    lista = sorted([c for c in canciones if c['_paq'] == paq], key=lambda c: (c['artista'], c['titulo']))
    lista = [{k: v for k, v in c.items() if not k.startswith('_')} for c in lista]
    os.makedirs(f'{OUT}/{paq}', exist_ok=True)
    json.dump({'nombre': nombre, 'canciones': lista}, open(f'{OUT}/{paq}/paquete.json', 'w', encoding='utf-8'),
              ensure_ascii=False, indent=2)
    anios = collections.Counter(c['anio'] for c in lista)
    arts = collections.Counter(c['artistaId'] for c in lista)
    resumen[nombre] = (len(lista), len(anios), len(arts), min(anios), max(anios), arts.most_common(3))

json.dump({'duplicados': duplicados, 'revisar': revisar, 'resumen': resumen},
          open(f'{OUT}/_informe.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('canciones', len(canciones), 'duplicados', len(duplicados), 'revisar', len(revisar))
for k, v in resumen.items(): print(k, v)
