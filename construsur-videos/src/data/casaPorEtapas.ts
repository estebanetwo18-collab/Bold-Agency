// Textos editables · Video 1 «Así se construye una casa»
// Los tiempos salen de voz/guiones.json (npm run voz).
export const casaPorEtapas = {
  titular: [{ texto: "Así se construye" }, { texto: "una casa.", acento: true }],
  etapas: ["Cimientos", "Estructura", "Paredes", "Techo", "Acabados"],
  // Tramo del video del sitio (hero-mobile.mp4, 10 s) que acompaña a cada etapa [desde, hasta] en s
  tramos: [
    [0, 1.3],
    [1.3, 3.2],
    [3.2, 5.4],
    [5.4, 7.2],
    [7.2, 9.9],
  ] as [number, number][],
  cierre: [{ texto: "¿Empezamos" }, { texto: "la suya?", acento: true }],
  cta: "Conversemos hoy",
  // Versión «con obra»: video real del dron. [CONFIRMAR] qué obra es y si se puede mostrar.
  obraEtiqueta: "OBRA REAL",
  obraTexto: "Cimientos en proceso",
  obraClip: "clips/obra-cimientos-a.mp4",
};
