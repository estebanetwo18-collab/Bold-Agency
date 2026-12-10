import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Base, BaseProps } from "../components/Base";
import { Etiqueta } from "../components/Etiqueta";
import { TarjetaFinal } from "../components/TarjetaFinal";
import { Trazo } from "../components/Trazo";
import { mitosYRealidades as D } from "../data/mitosYRealidades";
import { C, EASE, FONT_TEXTO, FONT_TITULAR, prog } from "../theme";

// Tiempos por tarjeta: entra, voltea, sale (s)
const T = [
  { entra: 2.0, voltea: 3.4, sale: 6.0 },
  { entra: 6.0, voltea: 7.4, sale: 10.0 },
  { entra: 10.0, voltea: 11.4, sale: 12.9 },
];
const CARD = { x: 110, y: 560, w: 860, h: 860 };

export const MitosYRealidades: React.FC<BaseProps> = ({ showSafeZone }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // titular con sacudida suave que se amortigua
  const tin = prog(frame, 0.1, 0.8);
  const shake = t < 1.6 ? Math.sin(t * 28) * 7 * Math.max(0, 1 - t / 1.4) : 0;
  const salidaTitular = prog(frame, 12.8, 0.4);

  return (
    <Base showSafeZone={showSafeZone}>
      <Etiqueta opacity={prog(frame, 0.3, 0.8) * (1 - salidaTitular)} />
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 300,
          fontFamily: FONT_TITULAR,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          lineHeight: 1.02,
          opacity: tin * (1 - salidaTitular),
          transform: `translateY(${(1 - tin) * 60}px) rotate(${shake * 0.25}deg) translateX(${shake}px)`,
        }}
      >
        <div style={{ fontSize: 120, color: C.crema }}>{D.titular[0].texto}</div>
        <div style={{ fontSize: 76, color: C.naranja }}>{D.titular[1].texto}</div>
      </div>

      {D.mitos.map((m, i) => (
        <Tarjeta key={i} i={i} mito={m.mito} realidad={m.realidad} icono={m.icono} />
      ))}

      <TarjetaFinal lineas={D.cierre} cta={D.cta} start={13.1} />
    </Base>
  );
};

const Tarjeta: React.FC<{ i: number; mito: string; realidad: string; icono: string }> = ({ i, mito, realidad, icono }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tt = T[i];
  const entra = prog(frame, tt.entra, 0.5);
  const sale = prog(frame, tt.sale, 0.5);
  const flip = interpolate(frame, [tt.voltea * fps, (tt.voltea + 0.55) * fps], [0, 180], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  if (entra <= 0 || sale >= 1) return null;
  const ty = (1 - entra) * 900;
  const tx = -sale * 1200;
  const rotZ = -sale * 8;
  const ultima = i === T.length - 1;
  return (
    <div
      style={{
        position: "absolute",
        left: CARD.x,
        top: CARD.y,
        width: CARD.w,
        height: CARD.h,
        perspective: 2200,
        transform: `translate(${ultima ? 0 : tx}px, ${ty}px) rotate(${ultima ? 0 : rotZ}deg)`,
        opacity: ultima ? 1 - sale : 1,
      }}
    >
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateY(${flip}deg)` }}>
        <Cara lado="mito" texto={mito} n={i + 1} />
        <Cara lado="realidad" texto={realidad} n={i + 1} icono={icono} iconStart={tt.voltea + 0.35} />
      </div>
    </div>
  );
};

const Cara: React.FC<{ lado: "mito" | "realidad"; texto: string; n: number; icono?: string; iconStart?: number }> = ({
  lado,
  texto,
  n,
  icono,
  iconStart = 0,
}) => {
  const esMito = lado === "mito";
  const largo = texto.length;
  const size = largo > 55 ? 62 : largo > 36 ? 70 : 80;
  return (
    <AbsoluteFill
      style={{
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        transform: esMito ? undefined : "rotateY(180deg)",
        background: esMito ? C.superficie : C.tarjeta,
        border: `3px solid ${esMito ? C.marron : C.naranja}`,
        padding: 70,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div
          style={{
            background: esMito ? C.marron : C.naranja,
            color: esMito ? C.crema : C.negro,
            fontFamily: FONT_TEXTO,
            fontWeight: 600,
            fontSize: 34,
            letterSpacing: "0.2em",
            padding: "12px 34px",
            clipPath: "polygon(8% 0, 100% 0, 92% 100%, 0 100%)",
          }}
        >
          {esMito ? D.etiquetaMito : D.etiquetaRealidad}
        </div>
        <div style={{ fontFamily: FONT_TITULAR, fontWeight: 800, fontSize: 40, color: esMito ? C.marron : C.linea }}>
          0{n}/03
        </div>
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: esMito ? "center" : "flex-start", paddingTop: esMito ? 0 : 60 }}>
        <div
          style={{
            fontFamily: FONT_TITULAR,
            fontWeight: 800,
            fontSize: size,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            color: esMito ? C.gris : C.crema,
          }}
        >
          {esMito ? `«${texto}»` : texto}
        </div>
      </div>
      {esMito ? (
        <div style={{ height: 6, width: 160, background: C.marron }} />
      ) : (
        <svg width={720} height={240} viewBox="0 0 720 240" style={{ overflow: "visible" }}>
          <Icono tipo={icono!} start={iconStart} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

const Icono: React.FC<{ tipo: string; start: number }> = ({ tipo, start }) => {
  const s = start;
  if (tipo === "plano") {
    return (
      <g transform="translate(0 10)">
        <Trazo d="M0 0 H300 V210 H0 Z" start={s} dur={0.6} color={C.naranja} width={5} />
        <Trazo d="M140 0 V110 M0 110 H90 M140 110 H300 M200 110 V210" start={s + 0.3} dur={0.6} color={C.crema} width={3} />
        <Trazo d="M90 110 a50 50 0 0 1 50 -50" start={s + 0.5} dur={0.4} color={C.naranja} width={3} />
      </g>
    );
  }
  if (tipo === "lupa") {
    return (
      <g transform="translate(110 115)">
        <Trazo d="M0 -90 a90 90 0 1 1 -0.01 0" start={s} dur={0.7} color={C.naranja} width={8} />
        <Trazo d="M64 64 L130 130" start={s + 0.45} dur={0.35} color={C.naranja} width={16} />
        <Trazo d="M-48 30 V0 M-16 30 V-30 M16 30 V-12 M48 30 V-50" start={s + 0.5} dur={0.5} color={C.crema} width={10} />
      </g>
    );
  }
  return (
    <g transform="translate(0 0)">
      <Trazo d="M0 30 H260 V230 H0 Z" start={s} dur={0.7} color={C.naranja} width={5} />
      <Trazo d="M0 80 H260" start={s + 0.3} dur={0.3} color={C.naranja} width={5} />
      <Trazo d="M60 0 V50 M200 0 V50" start={s + 0.35} dur={0.3} color={C.crema} width={8} />
      <Trazo d="M30 120 h30 M100 120 h30 M170 120 h30 M30 170 h30 M100 170 h30" start={s + 0.5} dur={0.5} color={C.gris} width={8} />
      <Trazo d="M165 160 l18 18 l34 -40" start={s + 0.8} dur={0.35} color={C.naranja} width={8} />
    </g>
  );
};
