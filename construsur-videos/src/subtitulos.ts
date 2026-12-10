export type Cue = { start: number; end: number; text: string };
export type Palabra = { text: string; start: number; end: number };
export type Bloque = { start: number; end: number; lineas: Palabra[][] };

const tc = (s: string) => {
  const [h, m, rest] = s.trim().split(":");
  const [sec, ms] = rest.split(/[,.]/);
  return +h * 3600 + +m * 60 + +sec + +(ms ?? 0) / 1000;
};

export const parseSrt = (src: string): Cue[] =>
  src
    .replace(/\r/g, "")
    .split(/\n\n+/)
    .map((b) => b.trim().split("\n"))
    .filter((l) => l.length >= 2)
    .map((l) => {
      const i = l.findIndex((x) => x.includes("-->"));
      const [a, b] = l[i].split("-->");
      return { start: tc(a), end: tc(b), text: l.slice(i + 1).join(" ").trim() };
    });

/** JSON admitido: [{start, end, text}] en segundos */
export const parseSubs = (name: string, src: string): Cue[] =>
  name.endsWith(".json") ? (JSON.parse(src) as Cue[]) : parseSrt(src);

const MAX = 32;

/** Divide cada subtítulo en bloques de máximo 2 líneas × 32 caracteres y estima el tiempo de cada palabra. */
export const toBloques = (cues: Cue[]): Bloque[] => {
  const out: Bloque[] = [];
  for (const c of cues) {
    const words = c.text.split(/\s+/).filter(Boolean);
    const peso = words.map((w) => w.length + 1);
    const total = peso.reduce((a, b) => a + b, 0);
    let t = c.start;
    const palabras: Palabra[] = words.map((w, i) => {
      const d = ((c.end - c.start) * peso[i]) / total;
      const p = { text: w, start: t, end: t + d };
      t += d;
      return p;
    });
    let lineas: Palabra[][] = [];
    let linea: Palabra[] = [];
    let len = 0;
    const flush = () => {
      if (lineas.length) out.push({ start: lineas[0][0].start, end: lineas[lineas.length - 1].slice(-1)[0].end, lineas });
      lineas = [];
    };
    for (const p of palabras) {
      const add = (len ? 1 : 0) + p.text.length;
      if (len + add > MAX && linea.length) {
        lineas.push(linea);
        linea = [];
        len = 0;
        if (lineas.length === 2) flush();
      }
      linea.push(p);
      len += (len ? 1 : 0) + p.text.length;
    }
    if (linea.length) lineas.push(linea);
    flush();
  }
  return out;
};
