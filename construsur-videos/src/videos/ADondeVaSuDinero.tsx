import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Base, BaseProps } from "../components/Base";
import { Etiqueta } from "../components/Etiqueta";
import { TarjetaFinal } from "../components/TarjetaFinal";
import { Titular } from "../components/Titular";
import { Trazo } from "../components/Trazo";
import { aDondeVaSuDinero as D } from "../data/aDondeVaSuDinero";
import { C, FONT_TEXTO, FONT_TITULAR, prog } from "../theme";

const BX = 150, BY = 540, BW = 300, BH = 800; // barra vertical
const SEG = BH / 5;
const TONOS = [C.marron, C.linea, "#8a6a50", C.naranjaOscuro, C.naranja];

export const ADondeVaSuDinero: React.FC<BaseProps> = ({ showSafeZone }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const salida1 = prog(frame, 7.3, 0.6);
  const escena2In = prog(frame, 7.7, 0.6);
  const escena2Out = prog(frame, 10.2, 0.5);

  return (
    <Base showSafeZone={showSafeZone}>
      <Etiqueta opacity={prog(frame, 0.3, 0.8)} />

      {/* Escena 1: título + barra */}
      <AbsoluteFill style={{ opacity: 1 - salida1, transform: `translateY(${-salida1 * 40}px)` }}>
        <Titular lineas={D.titular} y={290} size={96} start={0.1} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* contenedor punteado */}
          <rect
            x={BX - 6} y={BY - 6} width={BW + 12} height={BH + 12}
            fill="none" stroke={C.linea} strokeWidth={4} strokeDasharray="14 10"
            opacity={prog(frame, 0.4, 0.8)}
          />
          {/* segmentos de igual altura, de abajo hacia arriba */}
          {D.etapas.map((_, i) => {
            const p = prog(frame, 2.1 + i, 0.8);
            const y = BY + BH - (i + 1) * SEG;
            return (
              <g key={i}>
                <rect x={BX} y={y + SEG * (1 - p) + 4} width={BW} height={(SEG - 8) * p} fill={TONOS[i]} />
              </g>
            );
          })}
          {/* monedas que caen dentro de la barra */}
          {[
            { cx: 250, delay: 0.6, color: C.naranja },
            { cx: 350, delay: 0.85, color: C.naranjaOscuro },
            { cx: 300, delay: 1.1, color: C.naranja },
          ].map((m, i) => {
            const s = spring({ frame: frame - m.delay * fps, fps, config: { damping: 14, stiffness: 110 }, durationInFrames: 30 }) ;
            const _ = 0;
            const fin = BY + BH - 60 - (i === 2 ? 80 : 0);
            const y = BY - 380 + (fin - (BY - 380)) * Math.min(s, 1.02);
            const o = (frame >= m.delay * fps ? 1 : 0) * (1 - prog(frame, 2.0, 0.4));
            return (
              <g key={i} opacity={o} transform={`translate(${m.cx} ${y})`}>
                <circle r={42} fill="none" stroke={m.color} strokeWidth={5} />
                <circle r={30} fill="none" stroke={m.color} strokeWidth={2} />
                <text y={14} textAnchor="middle" fontFamily={FONT_TITULAR} fontWeight={800} fontSize={40} fill={m.color}>₡</text>
              </g>
            );
          })}
          {/* líneas guía hacia las etiquetas */}
          {D.etapas.map((_, i) => {
            const y = BY + BH - (i + 0.5) * SEG;
            return (
              <g key={i}>
                <Trazo d={`M${BX + BW + 18} ${y}H${BX + BW + 80}`} start={2.3 + i} dur={0.5} color={C.linea} width={3} />
                <circle cx={BX + BW + 18} cy={y} r={6} fill={C.naranja} opacity={prog(frame, 2.3 + i, 0.3)} />
              </g>
            );
          })}
        </svg>
        {D.etapas.map((nombre, i) => {
          const p = prog(frame, 2.5 + i, 0.7);
          const y = BY + BH - (i + 0.5) * SEG;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: BX + BW + 100,
                top: y - 32,
                fontFamily: FONT_TITULAR,
                fontWeight: 700,
                fontSize: 50,
                letterSpacing: "-0.02em",
                color: C.crema,
                opacity: p,
                transform: `translateX(${(1 - p) * 30}px)`,
                whiteSpace: "nowrap",
              }}
            >
              {nombre}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: BX, top: BY + BH + 40, opacity: prog(frame, 0.6, 0.8) }}>
          <div style={{ fontFamily: FONT_TEXTO, fontWeight: 600, fontSize: 36, color: C.crema }}>{D.barraTitulo}</div>
          <div style={{ fontFamily: FONT_TEXTO, fontWeight: 400, fontSize: 30, color: C.gris, marginTop: 8 }}>{D.aviso}</div>
        </div>
      </AbsoluteFill>

      {/* Escena 2: puntos de control */}
      <AbsoluteFill style={{ opacity: escena2In * (1 - escena2Out) }}>
        <div style={{ position: "absolute", left: 110, top: 480, fontFamily: FONT_TEXTO, fontWeight: 600, fontSize: 42, letterSpacing: "0.16em", color: C.naranja }}>
          {D.controlTitulo}
        </div>
        {D.controles.map((txt, i) => {
          const s = 7.9 + i * 0.7;
          const p = prog(frame, s, 0.8);
          return (
            <div key={i} style={{ position: "absolute", left: 110, top: 640 + i * 230, display: "flex", alignItems: "center", gap: 44, opacity: p, transform: `translateY(${(1 - p) * 50}px)` }}>
              <svg width={120} height={120}>
                <rect x={0} y={0} width={120} height={120} fill={C.naranja} transform={`scale(${0.7 + 0.3 * p})`} style={{ transformOrigin: "60px 60px" }} />
                <Trazo d="M28 62 L52 86 L96 36" start={s + 0.25} dur={0.45} color={C.negro} width={13} />
              </svg>
              <div style={{ fontFamily: FONT_TITULAR, fontWeight: 800, fontSize: 64, letterSpacing: "-0.03em", color: C.crema, lineHeight: 1.05, maxWidth: 700 }}>
                {txt}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>

      <TarjetaFinal lineas={D.cierre} cta={D.cta} start={10.6} size={96} />
    </Base>
  );
};
