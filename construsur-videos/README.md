# ConstruSur · Videos animados (Remotion)

Videos verticales 1080×1920, 30 fps, H.264 yuv420p, con **voz en off** (AAC). La música se agrega en CapCut.
Estilo tomado del sitio constru-sur.vercel.app: Archivo 800 en titulares, fotos/video del sitio con degradado,
marca S de agua, etiquetas naranjas en paralelogramo, contador «01 / 05» y paneles crema.

## Voz en off
- Guiones por bloques en `voz/guiones.json`. Cada video toma sus tiempos de la voz (`src/data/tiempos.json`).
- Voz: Kokoro (modelo abierto, Apache 2.0) · voz masculina `em_alex` · español latino.
```bash
pip install kokoro-onnx soundfile   # + espeak-ng
# descargar kokoro-v1.0.onnx y voices-v1.0.bin en una carpeta (ver scripts/voz.py)
python scripts/voz.py --modelos <carpeta>          # regenera public/voz/*.wav y los tiempos
npm run render:all
```
- **Voz actual: ElevenLabs (voz de Josué).** Los audios originales están en `voz/elevenlabs/<video>.mp3`
  (todas las frases del guion en orden). `scripts/voz_grabada.py` corta cada frase alineándola palabra por
  palabra con el guion (Whisper) y regenera la pista y los tiempos:
```bash
pip install faster-whisper soundfile
python scripts/voz_grabada.py            # o: python scripts/voz_grabada.py mitos-y-realidades
npm run render:all
```


## Comandos
```bash
npm install
npx remotion browser ensure      # una sola vez
npm run studio                   # vista previa (prop showSafeZone para ver la zona segura)
npm run render:all               # todo → out/<nombre>.mp4 + out/<nombre>-portada.png
npm run render:casa-por-etapas
npm run render:a-donde-va-su-dinero
npm run render:anteproyecto-a-entrega   # incluye la versión -verde (chroma)
npm run render:mitos-y-realidades
npm run render:reel -- --id=avance-de-obra
npm run qa -- <id>               # 5–7 fotos con guía de zona segura → out/qa/
```

## Estructura
- `src/theme.ts` · colores, easing, fuentes locales (Inter Tight / Inter en `public/fonts`).
- `src/components` · Fondo, Titular, BotonCTA, TarjetaFinal, Logo, Etiqueta «Ilustración», GuiaZonaSegura, Trazo.
- `src/data/*.ts` · **todos los textos** editables.
- `src/videos` · una composición por video; `ReelReal` es la plantilla para grabaciones reales.
- `references/` · logo oficial, animaciones HTML originales y el documento de prompts.

## Tomas reales
Los clips `public/clips/obra-cimientos-a.mp4`, `obra-cimientos-b.mp4` y `avance-de-obra.mp4` salen del video
de dron `2026-12-09-13-42-54-709.mp4` (no se versionan por peso):
```bash
V=2026-12-09-13-42-54-709.mp4
ffmpeg -ss 8 -t 12 -i $V -an -c:v libx264 -crf 18 -pix_fmt yuv420p public/clips/obra-cimientos-a.mp4
ffmpeg -ss 172 -t 12 -i $V -an -c:v libx264 -crf 18 -pix_fmt yuv420p public/clips/obra-cimientos-b.mp4
ffmpeg -i public/clips/obra-cimientos-a.mp4 -i public/clips/obra-cimientos-b.mp4 -filter_complex "[0:v]trim=0:6,setpts=PTS-STARTPTS[a];[1:v]trim=0:6,setpts=PTS-STARTPTS[b];[a][b]xfade=transition=fade:duration=0.5:offset=5.5[v]" -map "[v]" -c:v libx264 -crf 18 -pix_fmt yuv420p public/clips/avance-de-obra.mp4
```

## Plantilla ReelReal
Agregue el clip en `public/clips/<nombre>.mp4` (o foto en `public/fotos`), los subtítulos en
`public/subs/<nombre>.srt` o `.json` (`[{start, end, text}]`), y la configuración en `src/data/reels.ts`.
Si el clip es horizontal: `encuadre: "recorte"` (centro 9:16) o `"ajustar"` (completo sobre fondo difuminado).

## Música
`scripts/musica.py` compone música original para cada video (sin derechos de terceros), con estilo propio:
construcción (Re mayor, crece por etapas), dinero (La menor, pulso de reloj), recorrido (Fa mayor, secuencia en
movimiento) y mitos (Sol mayor, marimba con swing). Las capas entran siguiendo los bloques de la voz y la música
baja sola cuando habla Josué. Mezcla final a −14 LUFS.
```bash
python scripts/musica.py      # public/musica/<id>.wav (solo música) + public/audio/<id>.wav (voz + música)
```

## Imágenes
`public/sitio/` contiene fotos y el video del hero de constru-sur.vercel.app. Son **imágenes referenciales**
(renders), por eso los videos llevan la etiqueta «Imagen referencial». La toma de dron es real y se rotula «Video real».

## Pendiente de confirmar con ConstruSur
- Video 1: qué obra se muestra en la versión «con obra».
- Video 2: que entregan presupuesto por etapas y reportes de avance (antes de pautar).
- Video 3: nombres y orden reales de las etapas («Planos y permisos»).
- Video 4: validar cada «realidad» con los socios (mitos 1 y 3).
- Reels: autorización firmada de testimonios; cargo de Josué y Kenneth; clips reales a cámara.
- Logo en SVG para mejor calidad (el PNG funciona).

## Bitácora de obra · Josué en San Ramón (`obra-josue-san-ramon`)

- Clip: `public/clips/img-6434.mp4` (convertido del IMG_6434.mov del iPhone, no se sube a git). Se corta en 44,6 s, antes del detrás de cámaras.
- Subtítulos: `src/data/subs-img-6434.json` (palabra por palabra) y `public/subs/img-6434.srt`. Son solo lo que Josué dice; no se agregan frases.
- Textos editables (super, rótulos técnicos, día, lugar, cierre): `src/data/obraJosue.ts`.
- Audio: `bash scripts/audio_obra.sh` limpia la voz original y luego `python3 scripts/musica.py obra-josue-san-ramon` le agrega la música.
