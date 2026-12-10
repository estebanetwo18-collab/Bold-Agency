import { Fragment } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Base, BaseProps } from "../components/Base";
import { CierreFoto } from "../components/CierreFoto";
import { Grano } from "../components/Estilo";
import { obraJosue as D } from "../data/obraJosue";
import subs from "../data/subs-img-6434.json";
import { C, FONT_TEXTO, FONT_TITULAR, prog } from "../theme";

type W = { t: string; s: number; e: number };
const BLOQUES = subs as { start: number; end: number; lineas: W[][] }[];

export const OBRA_JOSUE_SEG = D.finClip + D.cierreDur;

export const ObraJosue: React.FC<BaseProps> = ({ showSafeZone }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const fin = D.finClip;
  return (
    <Base showSafeZone={showSafeZone} sinFondo>
      <Audio src={staticFile("audio/obra-josue-san-ramon.wav")} />
      <Sequence durationInFrames={Math.round((fin + 0.6) * fps)}>
        <AbsoluteFill style={{ opacity: 1 - prog(frame, fin - 0.2, 0.5) }}>
          <OffthreadVideo src={staticFile(D.clip)} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.06) saturate(1.08)" }} />
          {/* viñeta + degradados para leer textos */}
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(18,16,16,0.55) 0%, rgba(18,16,16,0) 22%, rgba(18,16,16,0) 55%, rgba(18,16,16,0.7) 85%)" }} />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)" }} />
          <Bitacora />
          {D.rotulos.map((r, i) => (
            <Rotulo key={i} {...r} />
          ))}
          <Super />
          <Subtitulos t={t} />
          <Marco />
        </AbsoluteFill>
      </Sequence>
      <CierreFoto start={fin} foto="sitio/hero-mobile-final.jpg" lineas={D.cierre} cta={D.cta} chip="OBRA EN SAN RAMÓN · CONSTRUSUR" etiqueta="Imagen referencial" />
      <Grano o={0.05} />
    </Base>
  );
};

/** Esquinas de visor + línea de progreso del clip */
const Marco: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = prog(frame, 0, 0.8);
  const k = 30 * p;
  const corner = (x: number, y: number, sx: number, sy: number) => (
    <path d={`M${x} ${y + sy * k} V${y} H${x + sx * k}`} stroke={C.crema} strokeWidth={3} fill="none" opacity={0.7} />
  );
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {corner(50, 230, 1, 1)}
      {corner(1030, 230, -1, 1)}
      {corner(50, 1520, 1, -1)}
      {corner(1030, 1520, -1, -1)}
      <rect x={70} y={1490} width={940 * Math.min(1, frame / fps / D.finClip)} height={4} fill={C.naranja} opacity={0.9} />
    </svg>
  );
};

/** Etiqueta superior: BITÁCORA DE OBRA · Día 02 · San Ramón, con punto REC */
const Bitacora: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = prog(frame, 0.2, 0.7);
  const blink = Math.floor((frame / fps) * 1.6) % 2 === 0 ? 1 : 0.25;
  return (
    <div style={{ position: "absolute", left: 70, top: 270, display: "flex", alignItems: "center", gap: 18, opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
      <div style={{ background: C.naranja, color: C.negro, fontFamily: FONT_TEXTO, fontWeight: 600, fontSize: 24, letterSpacing: "0.18em", padding: "9px 26px", transform: "skewX(-14deg)" }}>
        <div style={{ transform: "skewX(14deg)", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 12, height: 12, borderRadius: 6, background: "#c0392b", opacity: blink, display: "inline-block" }} />
          {D.bitacora}
        </div>
      </div>
      <div style={{ fontFamily: FONT_TITULAR, fontWeight: 700, fontSize: 30, color: C.crema, textShadow: "0 2px 16px rgba(0,0,0,0.6)" }}>
        {D.dia} <span style={{ color: C.naranja }}>·</span> {D.lugar}
      </div>
    </div>
  );
};

/** Super con el nombre: barras que barren + texto que se revela con máscara */
const Super: React.FC = () => {
  const frame = useCurrentFrame();
  const { desde, hasta, nombre, rol } = D.persona;
  const bar = prog(frame, desde, 0.5);
  const txt = prog(frame, desde + 0.25, 0.6);
  const sub = prog(frame, desde + 0.5, 0.6);
  const out = prog(frame, hasta - 0.4, 0.45);
  if (bar <= 0 || out >= 1) return null;
  const y = 1040;
  return (
    <div style={{ position: "absolute", left: 70, top: y, transform: `translateX(${-out * 120}px)`, opacity: 1 - out }}>
      {/* barra de acento diagonal */}
      <div style={{ position: "absolute", left: 0, top: 6, width: 18, height: 150 * bar, background: C.naranja, transform: "skewX(-14deg)" }} />
      {/* bloque oscuro */}
      <div style={{ position: "absolute", left: 30, top: 0, height: 160, width: 640 * bar, background: "rgba(18,16,16,0.82)", clipPath: "polygon(0 0, 100% 0, 95% 100%, 0 100%)" }} />
      <div style={{ position: "relative", left: 66, top: 14, clipPath: `inset(0 ${(1 - txt) * 100}% 0 0)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Img src={staticFile("logo-construsur-blanco.png")} style={{ width: 44, height: 66, opacity: 0.95, clipPath: "inset(0 0 21% 0)" }} />
          <div style={{ fontFamily: FONT_TITULAR, fontWeight: 800, fontSize: 84, letterSpacing: "-0.04em", color: C.crema, lineHeight: 1 }}>{nombre}</div>
        </div>
        <div style={{ fontFamily: FONT_TEXTO, fontWeight: 600, fontSize: 30, letterSpacing: "0.04em", color: C.naranja, marginTop: 10, opacity: sub, transform: `translateY(${(1 - sub) * 12}px)` }}>{rol}</div>
      </div>
      {/* línea que se dibuja debajo */}
      <div style={{ position: "absolute", left: 30, top: 176, width: 520 * sub, height: 3, background: C.crema, opacity: 0.6 }} />
    </div>
  );
};

/** Rótulo técnico tipo plano: etiqueta naranja + término + línea de cota */
const Rotulo: React.FC<{ desde: number; hasta: number; etiqueta: string; texto: string }> = ({ desde, hasta, etiqueta, texto }) => {
  const frame = useCurrentFrame();
  const inn = prog(frame, desde, 0.55);
  const out = prog(frame, hasta - 0.35, 0.35);
  if (inn <= 0 || out >= 1) return null;
  const w = 60 + texto.length * 30;
  return (
    <div style={{ position: "absolute", right: 70, top: 350, textAlign: "right", opacity: 1 - out, transform: `translateY(${-out * 20}px)` }}>
      <div style={{ display: "inline-block", background: C.negro, color: C.naranja, fontFamily: FONT_TEXTO, fontWeight: 600, fontSize: 22, letterSpacing: "0.2em", padding: "6px 16px", clipPath: `inset(0 0 0 ${(1 - inn) * 100}%)` }}>{etiqueta}</div>
      <div style={{ fontFamily: FONT_TITULAR, fontWeight: 800, fontSize: 58, letterSpacing: "-0.03em", color: C.crema, marginTop: 8, textShadow: "0 4px 24px rgba(0,0,0,0.65)", clipPath: `inset(0 0 0 ${(1 - inn) * 100}%)` }}>{texto}</div>
      <svg width={w} height={24} style={{ display: "block", marginLeft: "auto", marginTop: 6 }}>
        <path d={`M${w} 12 H${w - w * inn} M${w - 1} 2 V22 M${w - w * inn + 1} 2 V22`} stroke={C.naranja} strokeWidth={3} />
      </svg>
    </div>
  );
};

/** Subtítulos: máximo 2 líneas, palabra activa en naranja con leve realce */
const Subtitulos: React.FC<{ t: number }> = ({ t }) => {
  const b = BLOQUES.find((x) => t >= x.start - 0.05 && t < x.end + 0.25);
  if (!b) return null;
  const pin = Math.min(1, (t - b.start + 0.05) / 0.15);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, bottom: 470, display: "flex", justifyContent: "center", opacity: pin, transform: `translateY(${(1 - pin) * 14}px)` }}>
      <div style={{ background: "rgba(0,0,0,0.7)", padding: "14px 26px 16px", textAlign: "center" }}>
        {b.lineas.map((l, i) => (
          <div key={i} style={{ fontFamily: FONT_TITULAR, fontWeight: 800, fontSize: 50, letterSpacing: "-0.015em", lineHeight: 1.2, color: C.crema, whiteSpace: "nowrap" }}>
            {l.map((w, j) => {
              const on = t >= w.s - 0.03 && t < w.e + 0.05;
              return (
                <Fragment key={j}>
                  <span style={{ color: on ? C.naranja : C.crema, display: "inline-block", transform: on ? "translateY(-3px)" : "none" }}>{w.t}</span>
                  {j < l.length - 1 ? " " : ""}
                </Fragment>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
