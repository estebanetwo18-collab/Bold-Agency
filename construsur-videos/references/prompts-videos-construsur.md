# Prompts para Claude Code · Videos animados ConstruSur

**Cómo usarlos**
1. Cree una carpeta vacía (por ejemplo `construsur-videos`) y ábrala con Claude Code.
2. Dentro, cree la carpeta `references/` y copie ahí estos archivos:
   - `logo-construsur-blanco.png` (el logo que le envío junto a este documento)
   - `animacion-casa-por-etapas.html` y `animacion-a-donde-va-su-dinero.html` (las animaciones que ya tiene)
3. Pegue el **Prompt 0 (maestro)** y espere el plan. Después pegue un prompt de video a la vez (1 → 5).
4. Cada video sale como MP4 vertical, sin música, listo para CapCut.

Fechas del calendario: Video 1 → mié 9 dic · Video 2 → mié 16 dic · Video 3 → lun 21 dic · Video 4 → lun 28 dic.

---

## Prompt 0 · Maestro (pegar primero)

```
Rol: sos un desarrollador senior de motion graphics con criterio de diseño de agencia. Vas a crear en esta carpeta un proyecto que genera videos animados verticales para ConstruSur S.A., constructora residencial en Costa Rica (Gran Área Metropolitana). Los videos se publican en Instagram y Facebook (Reels y Stories), en orgánico y en pauta.

## Stack
- Remotion (React + TypeScript) para componer y renderizar a MP4 sin interfaz. Instalá lo necesario con npm.
- Si Remotion no se puede renderizar en este equipo, plan B: cada video como página HTML/CSS con animaciones controladas por tiempo, capturada cuadro por cuadro con Playwright y unida con ffmpeg. Avisame antes de cambiar al plan B.
- Fuentes: Inter Tight 800 para titulares e Inter 400/600 para textos (con @remotion/google-fonts o archivos locales en /public/fonts). Nada debe depender de internet al renderizar.

## Formato de todos los videos
- 1080 × 1920 px, 30 fps, 15 s (450 cuadros) salvo que el prompt diga otra cosa.
- MP4 H.264, yuv420p, sin audio (la música se agrega en CapCut).
- Zona segura de Reels: ningún texto importante en los 250 px de arriba, los 420 px de abajo ni a menos de 70 px de los lados. Dibujá una guía de zona segura activable con una prop (showSafeZone) que NO salga en el render final.
- Además del MP4, exportá una portada PNG (cuadro elegido en cada prompt) para usar como miniatura.

## Identidad visual (tokens en /src/theme.ts)
- Negro fondo #121010 · superficie #1b1812 · tarjeta #2a1f18
- Marrón #4a3426 (base) · #6b4a32 (líneas y detalles)
- Naranja ConstruSur #e0925f (acento, botones, palabras clave) · hover/sombra #c97a47
- Crema #f4f0e8 (textos sobre negro) · gris cálido #8a8178 (textos secundarios)
- Fondo: cuadrícula tenue de plano arquitectónico (líneas de 1 px en #2a1f18 cada 60 px).
- Ilustraciones de línea fina, estilo plano arquitectónico, en marrón y naranja. Formas planas, sin degradados fuertes ni 3D.
- Botón de llamado a la acción: paralelogramo naranja (corte diagonal con clip-path o polígono) con texto negro en negrita y flecha «›».
- Titulares grotescos en negrita, tracking apretado (−0,03 em), 2–3 líneas cortas, palabra clave en naranja.
- Easing de entradas: cubic-bezier(0.16, 1, 0.3, 1). Movimiento con intención: entradas que suben y se desvanecen, trazos que se dibujan (stroke-dashoffset), barras que crecen. Nada que tiemble o distraiga.
- Logo: usá SOLO el archivo references/logo-construsur-blanco.png, sin redibujarlo, deformarlo ni recolorearlo (salvo opacidad). Va en la tarjeta final de cada video, centrado, ~200 px de ancho.

## Reglas de contenido
- Español de Costa Rica, trato de usted. Llamados a la acción directos: «Conversemos hoy» o «Cotice hoy». Nunca «Escriba [palabra]».
- No inventes cifras, precios, plazos, garantías, obras ni testimonios. Los textos marcados [CONFIRMAR] van en el archivo de datos como texto editable y se muestran tal cual hasta que ConstruSur los confirme; listalos al final.
- Las animaciones son ilustraciones: cada video lleva en una esquina, discreto (24 px, gris cálido), el texto «Ilustración». Nunca presentes una ilustración como obra real de ConstruSur.
- Todos los textos de cada video van en /src/data/<video>.ts para poder editarlos sin tocar los componentes.

## Estructura
- /src/components: Fondo (cuadrícula), Titular, BotonCTA, TarjetaFinal (titular + botón + logo), Etiqueta «Ilustración», GuiaZonaSegura.
- /src/videos: una composición por video.
- Scripts: `npm run studio` (vista previa), `npm run render:<video>` y `npm run render:all` → /out/<nombre>.mp4 y /out/<nombre>-portada.png.

## Calidad antes de entregar cada video
- Renderizá fotos fijas en 5 momentos clave y revisalas: nada cortado, nada fuera de la zona segura, nada superpuesto, buen contraste, acentos bien escritos (á, é, í, ó, ú, ñ, ¿, ¡, ₡).
- Confirmá con ffprobe: 1080×1920, 30 fps, duración correcta, sin audio.
- Mostrame las fotos fijas y la ruta del MP4.

## Forma de trabajo
1. Antes de programar, devolveme un plan corto (estructura, componentes, cómo vas a renderizar). Esperá mi OK.
2. Primero dejá el proyecto base con los componentes compartidos y un video de prueba de 3 s con la tarjeta final.
3. Después te voy a pasar un prompt por video. Hacé uno a la vez.
```

---

## Prompt 1 · «Así se construye una casa» (casa por etapas)

```
Video 1: «Así se construye una casa». Nombre de archivo: casa-por-etapas. Duración 14 s (420 cuadros). Portada: cuadro del segundo 11 (casa completa).

Referencia: references/animacion-casa-por-etapas.html ya tiene esta idea en HTML. Recreala en Remotion, mejorando el acabado, el ritmo y las ilustraciones; mantené la estructura.

Ilustración central: una casa de una planta en línea fina, centrada, sobre una línea de suelo a ~y 1300. Se construye por etapas, cada una con su rótulo grande abajo (ETAPA N en naranja pequeño + nombre en crema grande) y una barra de progreso de 5 segmentos que se va llenando.

| Tiempo | Texto en pantalla | Movimiento |
|---|---|---|
| 0,0–1,5 s | «Así se construye» / «una casa.» (segunda línea en naranja) | Titular sube y aparece; se dibuja la línea del suelo y un sol en línea fina |
| 1,5–3,5 s | ETAPA 1 · Cimientos | Losa gris crece de izquierda a derecha |
| 3,5–5,5 s | ETAPA 2 · Estructura | Cuatro columnas naranjas suben escalonadas; viga superior se extiende |
| 5,5–7,5 s | ETAPA 3 · Paredes | Paredes marrones se rellenan de abajo hacia arriba |
| 7,5–9,5 s | ETAPA 4 · Techo | Techo baja desde arriba y encaja con un leve rebote |
| 9,5–11,5 s | ETAPA 5 · Acabados | Aparecen ventanas y puerta; las ventanas se encienden con luz naranja cálida |
| 11,5–14 s | «¿Empezamos» / «la suya?» + botón «Conversemos hoy ›» + logo | La casa se desvanece; tarjeta final entra; el botón aparece con un pequeño pop |

Datos editables (/src/data/casaPorEtapas.ts): titular, nombres de las 5 etapas, texto final, CTA.
Nota para el equipo: en CapCut se agregan 3 s de video real de una obra de ConstruSur al final [CONFIRMAR qué obra].
```

---

## Prompt 2 · «¿Sabe a dónde va su dinero?»

```
Video 2: «¿Sabe a dónde va su dinero?». Nombre de archivo: a-donde-va-su-dinero. Duración 14 s (420 cuadros). Portada: cuadro del segundo 6 (barra llena con etiquetas).

Referencia: references/animacion-a-donde-va-su-dinero.html. Recreala en Remotion con mejor acabado; mantené la estructura.

IMPORTANTE: es un ejemplo ilustrativo. NO muestres porcentajes, montos ni proporciones reales: los 5 segmentos de la barra tienen la misma altura. Abajo de la barra, en gris: «Ejemplo ilustrativo · sin montos reales».

| Tiempo | Texto en pantalla | Movimiento |
|---|---|---|
| 0,0–2,0 s | «¿Sabe a dónde va» / «su dinero?» (segunda línea en naranja) | Titular sube; tres monedas en línea naranja caen dentro de una barra vertical vacía (borde punteado marrón) |
| 2,0–7,5 s | Etiquetas a la derecha de cada segmento: Diseño y permisos · Obra gris · Techo · Acabados · Entrega | La barra se llena de abajo hacia arriba, un segmento por segundo, cada uno en un tono de la paleta (marrón → naranja); la etiqueta entra con una línea guía que se dibuja |
| 7,5–10,5 s | «ANTES DE FIRMAR, PIDA:» + ✓ Presupuesto por etapas · ✓ Avance verificable · ✓ Reportes claros | La barra sale; tres casillas naranjas con check aparecen una por una |
| 10,5–14 s | «Pida que se lo» / «expliquen antes» / «de firmar.» + botón «Cotice hoy ›» + logo | Tarjeta final |

Datos editables (/src/data/aDondeVaSuDinero.ts): titular, nombres de las 5 etapas, los 3 puntos de control, cierre y CTA.
[CONFIRMAR] con ConstruSur que entregan presupuesto por etapas y reportes de avance antes de publicarlo en pauta.
```

---

## Prompt 3 · «Del anteproyecto a la entrega»

```
Video 3: «Del anteproyecto a la entrega». Nombre de archivo: anteproyecto-a-entrega. Duración 15 s (450 cuadros). Portada: cuadro del segundo 7.

Concepto: un recorrido vertical tipo línea de tiempo. Una línea naranja baja por la pantalla conectando 5 paradas; en cada parada aparece un ícono de línea fina que se dibuja y su nombre. El encuadre hace un paneo suave hacia abajo para seguir la línea.

| Tiempo | Texto en pantalla | Movimiento |
|---|---|---|
| 0–2 s | «¿Cuántos pasos hay» / «entre una idea» / «y sus llaves?» | Texto aparece palabra por palabra; ícono de bombillo se dibuja |
| 2–4 s | 1 · Idea y anteproyecto | La línea arranca; un boceto de casa a lápiz se dibuja con stroke |
| 4–6 s | 2 · Planos y permisos [CONFIRMAR] | Una hoja de plano se despliega; aparece un sello circular |
| 6–8 s | 3 · Presupuesto | Lista con 4 renglones que se marcan uno por uno |
| 8–11 s | 4 · Obra | Recuadro vertical con el texto «VIDEO REAL DE OBRA» en gris punteado: es un espacio reservado para insertar 3 s de video real en CapCut. Exportá también una versión del video con ese recuadro en verde #00FF00 sólido para poder recortarlo (chroma) |
| 11–13 s | 5 · Entrega | Una llave gira; la casa ilustrada se ilumina con luz naranja |
| 13–15 s | «¿En qué paso» / «está usted?» + botón «Conversemos hoy ›» + logo | Tarjeta final |

Datos editables (/src/data/anteproyectoAEntrega.ts): titular, las 5 etapas, texto final, CTA.
Salidas: anteproyecto-a-entrega.mp4 y anteproyecto-a-entrega-verde.mp4.
[CONFIRMAR] con ConstruSur el nombre y el orden real de sus etapas (su proceso es: conversación inicial → anteproyecto → contrato con cronograma por hitos → obra con reportes semanales y entrega).
```

---

## Prompt 4 · «3 mitos de construir su casa»

```
Video 4: «3 mitos de construir su casa». Nombre de archivo: mitos-y-realidades. Duración 15 s (450 cuadros). Portada: cuadro del segundo 4 (primera tarjeta volteada).

Concepto: tres tarjetas grandes que se voltean en 3D sobre su eje vertical. Frente de la tarjeta: «MITO» en etiqueta marrón + frase entre comillas. Reverso: «REALIDAD» en etiqueta naranja + respuesta. Cada tarjeta tiene un ícono de línea fina que se dibuja al voltear.

| Tiempo | Texto en pantalla | Movimiento |
|---|---|---|
| 0–2 s | «3 mitos» / «de construir su casa» | Titular entra con una sacudida suave y se queda arriba |
| 2–6 s | MITO 1: «Necesito planos para cotizar» → REALIDAD: «Puede empezar con o sin anteproyecto» [CONFIRMAR] | La tarjeta entra desde abajo, espera 1,2 s y se voltea; ícono de plano |
| 6–10 s | MITO 2: «Cuando empieza la obra, pierdo el control del dinero» → REALIDAD: «Puede pedir presupuesto por etapas y reportes de avance» | Tarjeta 1 sale a la izquierda, tarjeta 2 entra y se voltea; ícono de lupa |
| 10–13 s | MITO 3: «Construir siempre se atrasa» → REALIDAD: «Un cronograma claro y comunicación constante reducen las sorpresas» [CONFIRMAR] | Igual; ícono de calendario |
| 13–15 s | «¿Tiene otra duda?» + botón «Conversemos hoy ›» + logo | Tarjeta final |

Datos editables (/src/data/mitosYRealidades.ts): titular, los 3 mitos y realidades, cierre, CTA.
Reglas: la frase de la REALIDAD nunca promete plazos, precios ni garantías.
```

---

## Prompt 5 · Plantilla para videos con grabación real (socios y testimonios)

```
Video 5: plantilla reutilizable para los reels grabados (testimonios de clientes, Josué y Kenneth a cámara, avances de obra). Nombre: plantilla-reel-real. No inventes contenido: la plantilla recibe un video y textos por props.

Composición «ReelReal» (1080×1920, 30 fps, duración = duración del video de entrada + 3 s de tarjeta final):
- Entrada: un archivo de video vertical en /public/clips/<nombre>.mp4 (si viene horizontal, recortalo al centro a 9:16).
- Gancho (0–3 s): titular grande en la parte superior de la zona segura, con la palabra clave en naranja, entrada que sube.
- Subtítulos: leé un archivo .srt o .json de /public/subs/<nombre>; mostralos en bloques de máximo 2 líneas y 32 caracteres por línea, crema sobre una caja negra al 70 %, palabra activa resaltada en naranja. Si no hay subtítulos, no muestres nada.
- Rótulo de persona (aparece del segundo 1 al 5): nombre y rol, por ejemplo «Josué · Socio fundador» o «Cliente ConstruSur», con la barra de acento naranja en diagonal.
- Tarjeta final de 3 s: titular de cierre + botón («Conversemos hoy ›» o «Cotice hoy ›») + logo.
- Props editables en /src/data/reels.ts: clip, subtítulos, gancho, nombre, rol, cierre, CTA.

Dejá 3 ejemplos de configuración listos para que ConstruSur solo agregue los clips:
1. testimonio-1 · gancho: «Lo que dicen nuestros clientes» · CTA: Conversemos hoy
2. la-decision-mas-importante · gancho: «La decisión de dinero más grande de su vida» · rótulo: Josué · CTA: Cotice hoy
3. le-dejaron-de-contestar · gancho: «¿Su constructor dejó de contestarle?» · rótulo: Kenneth · CTA: Cotice hoy

Agregá un script `npm run render:reel -- --id=<ejemplo>` y un clip de prueba generado (color sólido con texto «CLIP DE PRUEBA») para verificar que la plantilla funciona sin material real.
Testimonios: solo con clientes reales que firmaron autorización [CONFIRMAR]. Nunca subtítulos con frases que el cliente no dijo.
```

---

## Qué necesita ConstruSur antes de publicar
- [CONFIRMAR] Video 1: qué obra real se usa en los 3 s finales.
- [CONFIRMAR] Video 2: que entregan presupuesto por etapas y reportes de avance.
- [CONFIRMAR] Video 3: nombres y orden reales de las etapas, y el clip de obra.
- [CONFIRMAR] Video 4: validar cada «realidad» con los socios.
- [CONFIRMAR] Plantilla 5: clips de testimonios con autorización firmada y grabaciones de los socios.
- Logo en vector (SVG) para la mejor calidad; el PNG funciona mientras tanto.
