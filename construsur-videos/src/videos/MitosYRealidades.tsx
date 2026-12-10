import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CierreFoto } from "../components/CierreFoto";
import { Chip, Degradado, FotoFondo, Grano, MarcaS, Progreso, Resplandor, Velo } from "../components/Estilo";
import { Base, BaseProps } from "../components/Base";
import { Etiqueta } from "../components/Etiqueta";
import { Trazo } from "../components/Trazo";
import { mitosYRealidades as D } from "../data/mitosYRealidades";
import { C, EASE, FONT_TEXTO, FONT_TITULAR, prog, tiempos } from "../theme";

// Tiempos por tarjeta (salen de la voz en off): entra, voltea, sale
const TT = tiempos("mitos-y-realidades");
const T = [1, 2, 3].map((n) => ({
  entra: TT.ini(`m${n}`) - 0.25,
  voltea: TT.ini(`r${n}`) - 0.15,
  sale: n < 3 ? TT.ini(`m${n + 1}`) - 0.25 : TT.ini("final") - 0.3,
}));
const CARD = { x: 90, y: 610, w: 900, h: 790 };

export const MitosYRealidades: React.FC<BaseProps & { voz?: boolean }> = ({ showSafeZone, voz = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // titular con sacudida suave que se amortigua
  const tin = prog(frame, 0.1, 0.8);
  const shake = t < 1.6 ? Math.sin(t * 28) * 7 * Math.max(0, 1 - t / 1.4) : 0;
  const finalStart = TT.ini("final");
  const salidaTitular = prog(frame, finalStart - 0.3, 0.4);

  return (
    <Base showSafeZone={showSafeZone} sinFondo>
      {voz ? <Audio src={staticFile("audio/mitos-y-realidades.wav")} /> : null}
      <FotoFondo src="sitio/carpintero.webp" durMov={finalStart} zoom={[1.15, 1.35]} posicion="62% center" brillo={0.75} blur={3} />
      <Velo opacidad={0.6} />
      <Degradado />
      <Resplandor x={80} y={20} r={50} o={0.16} />
      <MarcaS o={0.045} />
      <Etiqueta texto="Imagen referencial" opacity={prog(frame, 0.3, 0.8) * (1 - salidaTitular)} />
      <AbsoluteFill style={{ opacity: 1 - salidaTitular }}>
        <Chip texto="MITOS Y REALIDADES" y={290} start={0.05} size={26} />
        <Progreso total={3} inicios={T.map((x) => x.entra + 0.25)} y={1430} />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 360,
          width: 940,
          fontFamily: FONT_TITULAR,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          lineHeight: 1.02,
          opacity: tin * (1 - salidaTitular),
          transform: `translateY(${(1 - tin) * 60}px) rotate(${shake * 0.25}deg) translateX(${shake}px)`,
        }}
      >
        <div style={{ fontSize: 96, color: C.crema, textShadow: "0 6px 40px rgba(0,0,0,0.55)" }}>{D.titular[0].texto} <span style={{ color: C.naranja }}>{D.titular[1].texto}</span></div>
      </div>

      {D.mitos.map((m, i) => (
        <Tarjeta key={i} i={i} mito={m.mito} realidad={m.realidad} icono={m.icono} />
      ))}

      <CierreFoto start={finalStart} foto="sitio/prestige-exterior-piscina.webp" lineas={D.cierre} cta={D.cta} />
      <Grano />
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
        background: esMito ? "rgba(27,24,18,0.9)" : C.crema,
        border: esMito ? `2px solid ${C.marron}` : "none",
        boxShadow: "0 40px 100px rgba(0,0,0,0.5)",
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
        <div style={{ fontFamily: FONT_TITULAR, fontWeight: 800, fontSize: 40, color: esMito ? C.linea : "#b9ad9c" }}>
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
            color: esMito ? C.crema : C.negro,
          }}
        >
          {esMito ? `«${texto}»` : texto}
        </div>
      </div>
      {esMito ? (
        <div style={{ height: 6, width: 160, background: C.naranja }} />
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
        <Trazo d="M140 0 V110 M0 110 H90 M140 110 H300 M200 110 V210" start={s + 0.3} dur={0.6} color={C.negro} width={3} />
        <Trazo d="M90 110 a50 50 0 0 1 50 -50" start={s + 0.5} dur={0.4} color={C.naranja} width={3} />
      </g>
    );
  }
  if (tipo === "lupa") {
    return (
      <g transform="translate(110 115)">
        <Trazo d="M0 -90 a90 90 0 1 1 -0.01 0" start={s} dur={0.7} color={C.naranja} width={8} />
        <Trazo d="M64 64 L130 130" start={s + 0.45} dur={0.35} color={C.naranja} width={16} />
        <Trazo d="M-48 30 V0 M-16 30 V-30 M16 30 V-12 M48 30 V-50" start={s + 0.5} dur={0.5} color={C.negro} width={10} />
      </g>
    );
  }
  return (
    <g transform="translate(0 0)">
      <Trazo d="M0 30 H260 V230 H0 Z" start={s} dur={0.7} color={C.naranja} width={5} />
      <Trazo d="M0 80 H260" start={s + 0.3} dur={0.3} color={C.naranja} width={5} />
      <Trazo d="M60 0 V50 M200 0 V50" start={s + 0.35} dur={0.3} color={C.negro} width={8} />
      <Trazo d="M30 120 h30 M100 120 h30 M170 120 h30 M30 170 h30 M100 170 h30" start={s + 0.5} dur={0.5} color={C.gris} width={8} />
      <Trazo d="M165 160 l18 18 l34 -40" start={s + 0.8} dur={0.35} color={C.naranja} width={8} />
    </g>
  );
};
