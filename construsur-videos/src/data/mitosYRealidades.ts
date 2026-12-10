// Textos editables · Video 4 «3 mitos de construir su casa»
// Regla: la REALIDAD nunca promete plazos, precios ni garantías.
export const mitosYRealidades = {
  titular: [{ texto: "3 mitos" }, { texto: "de construir su casa", acento: true }],
  mitos: [
    {
      mito: "Necesito planos para cotizar",
      realidad: "Puede empezar con o sin anteproyecto", // [CONFIRMAR]
      icono: "plano",
    },
    {
      mito: "Cuando empieza la obra, pierdo el control del dinero",
      realidad: "Puede pedir presupuesto por etapas y reportes de avance",
      icono: "lupa",
    },
    {
      mito: "Construir siempre se atrasa",
      realidad: "Un cronograma claro y comunicación constante reducen las sorpresas", // [CONFIRMAR]
      icono: "calendario",
    },
  ] as const,
  etiquetaMito: "MITO",
  etiquetaRealidad: "REALIDAD",
  cierre: [{ texto: "¿Tiene otra" }, { texto: "duda?", acento: true }],
  cta: "Conversemos hoy",
};
