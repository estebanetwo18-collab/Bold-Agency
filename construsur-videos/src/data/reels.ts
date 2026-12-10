// Props editables · Plantilla 5 «ReelReal» (videos con grabación real)
// Reglas: testimonios solo con clientes que firmaron autorización [CONFIRMAR].
// Nunca subtítulos con frases que la persona no dijo.
import type { Linea } from "../components/Titular";

export type ReelConfig = {
  /** Archivo en /public: clips/<nombre>.mp4 (video) o fotos/<nombre>.jpg (foto) */
  clip: string;
  tipo: "video" | "foto";
  /** recorte: llena el 9:16 recortando al centro · ajustar: video horizontal completo sobre fondo difuminado */
  encuadre?: "recorte" | "ajustar";
  /** Solo para fotos (o para recortar un video): segundos del clip */
  duracionSeg?: number;
  /** Desde qué segundo del clip empezar */
  inicioSeg?: number;
  /** Archivo .srt o .json en /public/subs. Si no existe, no se muestran subtítulos. */
  subtitulos?: string;
  gancho: Linea[];
  nombre?: string;
  rol?: string;
  /** Posición del rótulo: izquierda (por defecto) o centro abajo */
  rotulo?: "izquierda" | "centro";
  cierre: Linea[];
  cta: "Conversemos hoy" | "Cotice hoy";
};

export const reels: Record<string, ReelConfig> = {
  "testimonio-1": {
    // Reemplazar por clips/testimonio-1.mp4 y subs/testimonio-1.srt cuando estén
    clip: "clips/clip-de-prueba.mp4",
    tipo: "video",
    subtitulos: "subs/clip-de-prueba.srt",
    gancho: [{ texto: "Lo que dicen" }, { texto: "nuestros clientes", acento: true }],
    nombre: "Cliente ConstruSur",
    rol: "Testimonio", // [CONFIRMAR] autorización firmada
    cierre: [{ texto: "¿Empezamos" }, { texto: "la suya?", acento: true }],
    cta: "Conversemos hoy",
  },
  "la-decision-mas-importante": {
    // Mientras se graba a Josué a cámara, se usa la foto real del equipo en obra.
    clip: "fotos/equipo-obra.jpg",
    tipo: "foto",
    duracionSeg: 6,
    subtitulos: "subs/la-decision-mas-importante.srt",
    gancho: [{ texto: "La decisión de dinero" }, { texto: "más grande" }, { texto: "de su vida", acento: true }],
    nombre: "Josué",
    rol: "Socio fundador", // [CONFIRMAR] cargo
    rotulo: "centro",
    cierre: [{ texto: "Cotice con" }, { texto: "claridad.", acento: true }],
    cta: "Cotice hoy",
  },
  "le-dejaron-de-contestar": {
    // Reemplazar por clips/le-dejaron-de-contestar.mp4 (Kenneth a cámara)
    clip: "clips/clip-de-prueba.mp4",
    tipo: "video",
    subtitulos: "subs/le-dejaron-de-contestar.srt",
    gancho: [{ texto: "¿Su constructor" }, { texto: "dejó de contestarle?", acento: true }],
    nombre: "Kenneth",
    rol: "ConstruSur", // [CONFIRMAR] cargo
    cierre: [{ texto: "Hablemos" }, { texto: "claro.", acento: true }],
    cta: "Cotice hoy",
  },
  "avance-de-obra": {
    // Toma real de dron (cimientos). [CONFIRMAR] qué obra es y si el cliente autoriza mostrarla.
    clip: "clips/avance-de-obra.mp4",
    tipo: "video",
    encuadre: "ajustar",
    gancho: [{ texto: "Así empieza" }, { texto: "una casa.", acento: true }],
    nombre: "Avance de obra",
    rol: "Cimientos",
    cierre: [{ texto: "¿Empezamos" }, { texto: "la suya?", acento: true }],
    cta: "Conversemos hoy",
  },
};
