import { Easing, interpolate } from "remotion";
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const C = {
  negro: "#121010",
  superficie: "#1b1812",
  tarjeta: "#2a1f18",
  marron: "#4a3426",
  linea: "#6b4a32",
  naranja: "#e0925f",
  naranjaOscuro: "#c97a47",
  crema: "#f4f0e8",
  gris: "#8a8178",
  verdeChroma: "#00FF00",
};

export const W = 1080;
export const H = 1920;
export const FPS = 30;

/** Zona segura de Reels */
export const SAFE = { top: 250, bottom: 420, side: 70 };
export const SAFE_BOTTOM_Y = H - SAFE.bottom; // 1500

export const FONT_TITULAR = "Archivo";
export const FONT_TEXTO = "Inter";

export const EASE = Easing.bezier(0.16, 1, 0.3, 1);

/** Carga de fuentes locales (sin internet) */
const fonts = [
  { family: FONT_TITULAR, file: "archivo-latin-800-normal.woff2", weight: "800" },
  { family: FONT_TITULAR, file: "archivo-latin-700-normal.woff2", weight: "700" },
  { family: FONT_TEXTO, file: "inter-latin-400-normal.woff2", weight: "400" },
  { family: FONT_TEXTO, file: "inter-latin-600-normal.woff2", weight: "600" },
];
let fontsLoaded = false;
export const ensureFonts = () => {
  if (fontsLoaded) return;
  fontsLoaded = true;
  for (const f of fonts) {
    loadFont({ family: f.family, url: staticFile(`fonts/${f.file}`), weight: f.weight });
  }
};

/** Progreso 0→1 con el easing de la marca, entre dos segundos */
export const prog = (frame: number, startSec: number, durSec: number, ease = EASE) =>
  interpolate(frame, [startSec * FPS, (startSec + durSec) * FPS], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

/** Lineal (para trazos y barras de duración fija) */
export const lin = (frame: number, startSec: number, durSec: number) =>
  prog(frame, startSec, durSec, (t) => t);

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

import tiemposJson from "./data/tiempos.json";
type Bloq = { inicio: number; dur: number; voz: number };
const TJ = tiemposJson as unknown as Record<string, { total: number; bloques: Record<string, Bloq> }>;

/** Tiempos generados por scripts/voz.py a partir de la voz en off */
export const tiempos = (id: string) => {
  const t = TJ[id];
  if (!t) throw new Error(`Sin tiempos para ${id}: corra npm run voz`);
  return {
    total: t.total,
    frames: Math.ceil(t.total * FPS),
    ini: (b: string) => t.bloques[b].inicio,
    fin: (b: string) => t.bloques[b].inicio + t.bloques[b].dur,
    dur: (b: string) => t.bloques[b].dur,
  };
};
