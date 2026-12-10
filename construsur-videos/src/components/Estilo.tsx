// Elementos visuales tomados del sitio constru-sur.vercel.app
import { AbsoluteFill, Img, OffthreadVideo, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT_TEXTO, FONT_TITULAR, lin, prog } from "../theme";

/** Foto o video a pantalla completa con acercamiento lento (Ken Burns) */
export const FotoFondo: React.FC<{
  src: string;
  video?: boolean;
  desde?: number; // s en que empieza el movimiento
  durMov?: number;
  zoom?: [number, number];
  posicion?: string;
  blur?: number;
  brillo?: number;
  startFrom?: number;
  playbackRate?: number;
}> = ({ src, video, desde = 0, durMov = 12, zoom = [1.06, 1.16], posicion = "center", blur = 0, brillo = 1, startFrom, playbackRate }) => {
  const frame = useCurrentFrame();
  const k = lin(frame, desde, durMov);
  const style: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: posicion,
    transform: `scale(${zoom[0] + (zoom[1] - zoom[0]) * k})`,
    filter: `blur(${blur}px) brightness(${brillo}) saturate(1.05)`,
  };
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: C.negro }}>
      {video ? (
        <OffthreadVideo src={staticFile(src)} muted startFrom={startFrom} playbackRate={playbackRate} style={style} />
      ) : (
        <Img src={staticFile(src)} style={style} />
      )}
    </AbsoluteFill>
  );
};

/** Degradado oscuro como el hero del sitio: arriba y abajo para leer texto */
export const Degradado: React.FC<{ fuerza?: number; arriba?: number; abajo?: number }> = ({ fuerza = 1, arriba = 0.9, abajo = 0.96 }) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(180deg, rgba(18,16,16,${arriba * fuerza}) 0%, rgba(18,16,16,${0.35 * fuerza}) 30%, rgba(18,16,16,${0.25 * fuerza}) 48%, rgba(18,16,16,${0.75 * fuerza}) 66%, rgba(18,16,16,${abajo * fuerza}) 82%)`,
    }}
  />
);

/** Velo plano (para fondos que solo dan textura) */
export const Velo: React.FC<{ opacidad?: number; color?: string }> = ({ opacidad = 0.7, color = "18,16,16" }) => (
  <AbsoluteFill style={{ backgroundColor: `rgba(${color},${opacidad})` }} />
);

/** Resplandor cálido sutil */
export const Resplandor: React.FC<{ x?: number; y?: number; r?: number; o?: number }> = ({ x = 30, y = 20, r = 60, o = 0.22 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}% ${y}%, rgba(224,146,95,${o}) 0%, rgba(224,146,95,0) ${r}%)` }} />
);

/** Grano de película muy suave para que no se vea plano/digital */
export const Grano: React.FC<{ o?: number }> = ({ o = 0.07 }) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2) % 7;
  return (
    <AbsoluteFill style={{ opacity: o, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="1080" height="1920">
        <filter id={`grano${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#grano${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Marca de agua: el símbolo ConstruSur grande, solo cambia la opacidad */
export const MarcaS: React.FC<{ o?: number; x?: number; y?: number; w?: number }> = ({ o = 0.07, x = 430, y = 380, w = 900 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drift = Math.sin(frame / fps / 3) * 12;
  return (
    <Img
      src={staticFile("logo-construsur-blanco.png")}
      style={{ position: "absolute", left: x, top: y + drift, width: w, height: (w * 600) / 402, opacity: o, clipPath: "inset(0 0 21% 0)" }}
    />
  );
};

/** Trazos de plano sobre la foto, como en el hero del sitio */
export const LineasPlano: React.FC<{ start?: number; o?: number }> = ({ start = 0, o = 0.35 }) => {
  const frame = useCurrentFrame();
  const p = (d: number, dur = 1.6) => prog(frame, start + d, dur);
  const dash = (k: number) => ({ strokeDasharray: "1 1", strokeDashoffset: 1 - k, pathLength: 1 });
  const col = C.crema;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: o }}>
      <g fill="none" stroke={col} strokeWidth={1.6}>
        <circle cx={930} cy={560} r={70} {...dash(p(0))} />
        <path d="M930 505 L952 600 L930 585 L908 600 Z" {...dash(p(0.3))} />
        <path d="M600 760 H1000 V1060 H600 Z M800 760 V1060 M600 910 H1000" {...dash(p(0.2))} />
        <path d="M60 1120 H560 M60 1100 V1140 M560 1100 V1140" {...dash(p(0.5))} />
        <path d="M640 1200 h160 v120 h-160 z M720 1200 v120 M640 1260 h160" {...dash(p(0.6))} />
      </g>
    </svg>
  );
};

/** Etiqueta naranja en paralelogramo (como «COTIZADOR EN LÍNEA · GRATIS») */
export const Chip: React.FC<{ texto: string; x?: number; y: number; start?: number; tono?: "naranja" | "marron" | "negro"; centro?: boolean; size?: number }> = ({
  texto,
  x = 70,
  y,
  start = 0,
  tono = "naranja",
  centro,
  size = 28,
}) => {
  const frame = useCurrentFrame();
  const p = prog(frame, start, 0.6);
  const bg = tono === "naranja" ? C.naranja : tono === "marron" ? C.marron : C.negro;
  const fg = tono === "naranja" ? C.negro : C.crema;
  return (
    <div style={{ position: "absolute", top: y, left: centro ? 0 : x, width: centro ? 1080 : undefined, display: "flex", justifyContent: centro ? "center" : "flex-start", opacity: p }}>
      <div
        style={{
          background: bg,
          color: fg,
          fontFamily: FONT_TEXTO,
          fontWeight: 600,
          fontSize: size,
          letterSpacing: "0.16em",
          padding: `${size * 0.36}px ${size * 1.1}px`,
          clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
          transform: "skewX(-14deg)",
        }}
      >
        <div style={{ transform: "skewX(14deg)" }}>{texto}</div>
      </div>
    </div>
  );
};

/** Antetítulo naranja en mayúsculas (como «LÍNEA ESSENTIAL») */
export const Antetitulo: React.FC<{ texto: string; x?: number; y: number; start?: number; color?: string }> = ({ texto, x = 70, y, start = 0, color = C.naranja }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, start, 0.6);
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: FONT_TEXTO, fontWeight: 600, fontSize: 30, letterSpacing: "0.2em", color, opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
      {texto}
    </div>
  );
};

/** Barra de progreso tipo carrusel del sitio con contador «02 / 05» */
export const Progreso: React.FC<{ total: number; inicios: number[]; y: number; x?: number; w?: number; dur?: number; claro?: boolean }> = ({
  total,
  inicios,
  y,
  x = 70,
  w = 940,
  dur = 0.6,
  claro,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let actual = 0;
  inicios.forEach((s, i) => {
    if (t >= s) actual = i + 1;
  });
  const gap = 16;
  const segW = (w - 170 - gap * (total - 1)) / total;
  const aparece = prog(frame, inicios[0] - 0.4, 0.5);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 40, opacity: aparece }}>
      {Array.from({ length: total }).map((_, i) => {
        const f = prog(frame, inicios[i] ?? 999, dur);
        return (
          <div key={i} style={{ position: "absolute", left: i * (segW + gap), top: 16, width: segW, height: 5, background: claro ? "rgba(18,16,16,0.15)" : "rgba(244,240,232,0.18)" }}>
            <div style={{ width: `${f * 100}%`, height: "100%", background: C.naranja }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", right: 0, top: 0, fontFamily: FONT_TITULAR, fontWeight: 700, fontSize: 32, color: claro ? C.negro : C.crema, letterSpacing: "0.04em" }}>
        {String(Math.max(actual, 1)).padStart(2, "0")} <span style={{ color: claro ? "#8a8178" : C.gris }}>/ {String(total).padStart(2, "0")}</span>
      </div>
    </div>
  );
};

/** Panel crema que sube desde abajo (como las secciones claras del sitio) */
export const PanelCrema: React.FC<React.PropsWithChildren<{ start: number; fin?: number }>> = ({ start, fin = 999, children }) => {
  const frame = useCurrentFrame();
  const inn = prog(frame, start, 0.7);
  const out = prog(frame, fin, 0.6);
  if (inn <= 0 || out >= 1) return null;
  return (
    <AbsoluteFill style={{ clipPath: `inset(${(1 - inn) * 100}% 0 ${out * 100}% 0)`, backgroundColor: C.crema }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="gridc" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M60 0H0V60" fill="none" stroke="#e4ddd0" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill="url(#gridc)" />
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/** Barrido de luz que cruza una vez (para dar brillo a una transición) */
export const Barrido: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const k = lin(frame, start, 0.9);
  if (k <= 0 || k >= 1) return null;
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(105deg, rgba(224,146,95,0) ${k * 140 - 40}%, rgba(224,146,95,0.18) ${k * 140 - 20}%, rgba(224,146,95,0) ${k * 140}%)`,
        mixBlendMode: "screen",
      }}
    />
  );
};

export const rnd = random;
