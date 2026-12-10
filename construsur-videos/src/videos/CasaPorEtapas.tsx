import { AbsoluteFill, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Base, BaseProps } from "../components/Base";
import { Etiqueta } from "../components/Etiqueta";
import { TarjetaFinal } from "../components/TarjetaFinal";
import { Titular } from "../components/Titular";
import { Trazo } from "../components/Trazo";
import { casaPorEtapas as D } from "../data/casaPorEtapas";
import { C, FONT_TEXTO, FONT_TITULAR, lin, prog } from "../theme";

const GROUND = 1180;
const COLS = [245, 433, 621, 809];
const COL_W = 26;
const TOP = 800; // altura de la viga (parte baja)

export const CasaPorEtapas: React.FC<BaseProps & { conObra?: boolean }> = ({ showSafeZone, conObra }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const finCasa = prog(frame, 11.4, 0.6); // la casa se desvanece
  const endStart = conObra ? 14.7 : 11.9;

  // Etapa 1 · losa
  const losa = prog(frame, 1.6, 1.2);
  // Etapa 2 · columnas y viga
  const cols = COLS.map((_, i) => prog(frame, 3.6 + i * 0.15, 0.85));
  const viga = prog(frame, 4.5, 0.8);
  // Etapa 3 · paredes
  const paredes = prog(frame, 5.6, 1.5);
  // Etapa 4 · techo con rebote
  const techoS = spring({ frame: frame - 7.6 * fps, fps, config: { damping: 9, stiffness: 90, mass: 0.9 } });
  const techoO = prog(frame, 7.6, 0.3);
  // Etapa 5 · acabados y luz
  const acabados = prog(frame, 9.6, 0.8);
  const luz = prog(frame, 10.3, 1.0);
  const flicker = luz > 0 && luz < 1 ? 0.85 + 0.15 * Math.sin(frame * 1.7) : 1;

  const etapaActual = Math.floor((t - 1.5) / 2);

  return (
    <Base showSafeZone={showSafeZone}>
      <AbsoluteFill style={{ opacity: 1 - finCasa }}>
        <Titular lineas={D.titular} y={290} size={100} start={0.1} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <pattern id="hatch" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="18" stroke={C.negro} strokeWidth="3" opacity="0.35" />
            </pattern>
            <pattern id="ladrillo" width="60" height="34" patternUnits="userSpaceOnUse">
              <path d="M0 33.5H60M30 0V17M0 17H60M0 17V34M60 17V34" stroke={C.linea} strokeWidth="2" fill="none" opacity="0.8" />
            </pattern>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="22" />
            </filter>
          </defs>

          {/* Sol y suelo */}
          <Trazo d="M920 494 a46 46 0 1 0 0.01 0" start={0.5} dur={1.2} color={C.linea} width={3} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => {
            const r = (a * Math.PI) / 180;
            const x1 = 920 + Math.cos(r) * 62, y1 = 540 + Math.sin(r) * 62;
            const x2 = 920 + Math.cos(r) * 80, y2 = 540 + Math.sin(r) * 80;
            return <Trazo key={i} d={`M${x1} ${y1}L${x2} ${y2}`} start={1.0 + i * 0.04} dur={0.4} color={C.linea} width={3} />;
          })}
          <Trazo d={`M70 ${GROUND}H1010`} start={0.3} dur={1.2} color={C.linea} width={3} />
          {/* marcas de cota en el suelo */}
          {[70, 1010].map((x, i) => (
            <Trazo key={i} d={`M${x} ${GROUND - 14}V${GROUND + 14}`} start={1.1} dur={0.3} color={C.linea} width={3} />
          ))}

          {/* Etapa 1: cimientos (zapatas bajo el suelo + losa) */}
          <g opacity={losa > 0 ? 1 : 0}>
            {COLS.map((x, i) => (
              <rect
                key={i}
                x={x - 22}
                y={GROUND + 6}
                width={70}
                height={40 * losa}
                fill="none"
                stroke={C.linea}
                strokeWidth={2}
                strokeDasharray="8 6"
              />
            ))}
            <g transform={`translate(205 0) scale(${losa} 1) translate(-205 0)`}>
              <rect x={205} y={GROUND - 40} width={670} height={40} fill={C.gris} />
              <rect x={205} y={GROUND - 40} width={670} height={40} fill="url(#hatch)" />
            </g>
          </g>

          {/* Etapa 3: paredes (detrás de las columnas) */}
          <g>
            <clipPath id="clipParedes">
              <rect x={245} y={GROUND - 40 - 340 * paredes} width={590} height={340 * paredes} />
            </clipPath>
            <g clipPath="url(#clipParedes)">
              <rect x={245} y={TOP} width={590} height={340} fill={C.marron} />
              <rect x={245} y={TOP} width={590} height={340} fill="url(#ladrillo)" />
            </g>
            {/* borde superior del relleno */}
            {paredes > 0 && paredes < 1 ? (
              <line x1={245} x2={835} y1={GROUND - 40 - 340 * paredes} y2={GROUND - 40 - 340 * paredes} stroke={C.naranja} strokeWidth={3} />
            ) : null}
          </g>

          {/* Etapa 2: columnas y viga */}
          {COLS.map((x, i) => (
            <rect
              key={i}
              x={x}
              y={GROUND - 40 - 340 * cols[i]}
              width={COL_W}
              height={340 * cols[i]}
              fill={C.naranja}
            />
          ))}
          <rect x={245} y={TOP - 24} width={590 * viga} height={24} fill={C.naranja} />

          {/* Etapa 4: techo que baja y encaja */}
          <g transform={`translate(0 ${(1 - techoS) * -420})`} opacity={techoO}>
            <polygon points={`180,${TOP - 22} 540,560 900,${TOP - 22}`} fill={C.tarjeta} stroke={C.naranja} strokeWidth={8} strokeLinejoin="round" />
            {[0.25, 0.5, 0.75].map((k, i) => (
              <line
                key={i}
                x1={180 + (540 - 180) * k}
                y1={TOP - 22 - (TOP - 22 - 560) * k}
                x2={900 - (900 - 540) * k}
                y2={TOP - 22 - (TOP - 22 - 560) * k}
                stroke={C.linea}
                strokeWidth={2}
              />
            ))}
          </g>

          {/* Etapa 5: ventanas, puerta y luz */}
          <g opacity={acabados}>
            {[300, 650].map((x, i) => (
              <g key={i}>
                <rect x={x} y={870} width={130} height={120} fill={C.negro} stroke={C.crema} strokeWidth={5} />
                <rect x={x + 2} y={872} width={126} height={116} fill={C.naranja} opacity={0.75 * luz * flicker} />
                <line x1={x + 65} x2={x + 65} y1={870} y2={990} stroke={C.crema} strokeWidth={4} />
                <line x1={x} x2={x + 130} y1={930} y2={930} stroke={C.crema} strokeWidth={4} />
                <rect x={x - 10} y={990} width={150} height={10} fill={C.crema} />
              </g>
            ))}
            <rect x={485} y={960} width={110} height={180} fill={C.naranjaOscuro} />
            <rect x={497} y={974} width={86} height={70} fill="none" stroke={C.negro} strokeWidth={3} opacity={0.5} />
            <rect x={497} y={1056} width={86} height={70} fill="none" stroke={C.negro} strokeWidth={3} opacity={0.5} />
            <circle cx={575} cy={1056} r={7} fill={C.negro} />
          </g>
          {/* resplandor cálido */}
          <g opacity={0.55 * luz} filter="url(#glow)">
            <rect x={300} y={870} width={130} height={120} fill={C.naranja} />
            <rect x={650} y={870} width={130} height={120} fill={C.naranja} />
          </g>

          {/* Barra de progreso de 5 segmentos */}
          {[0, 1, 2, 3, 4].map((i) => {
            const fill = prog(frame, 1.6 + i * 2, 0.6);
            return (
              <g key={i}>
                <rect x={300 + i * 100} y={1452} width={80} height={10} fill={C.marron} />
                <rect x={300 + i * 100} y={1452} width={80 * fill} height={10} fill={C.naranja} />
              </g>
            );
          })}
        </svg>

        {/* Rótulos de etapa */}
        {D.etapas.map((nombre, i) => {
          const s = 1.5 + i * 2;
          const dur = i === 4 ? 2.4 : 2;
          const inn = prog(frame, s, 0.35);
          const out = i === 4 ? 0 : prog(frame, s + dur - 0.3, 0.3);
          const o = inn * (1 - out);
          if (o <= 0) return null;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                top: 1228,
                width: 1080,
                textAlign: "center",
                opacity: o,
                transform: `translateY(${(1 - inn) * 30}px)`,
              }}
            >
              <div style={{ fontFamily: FONT_TEXTO, fontWeight: 600, fontSize: 36, letterSpacing: "0.18em", color: C.naranja }}>
                ETAPA {i + 1}
              </div>
              <div
                style={{
                  fontFamily: FONT_TITULAR,
                  fontWeight: 800,
                  fontSize: 92,
                  letterSpacing: "-0.03em",
                  color: C.crema,
                  lineHeight: 1.05,
                }}
              >
                {nombre}
              </div>
            </div>
          );
        })}
        <Etiqueta opacity={prog(frame, 0.3, 0.8) * (etapaActual > -2 ? 1 : 1)} />
      </AbsoluteFill>

      {conObra ? <ObraReal start={12.0} end={14.7} /> : null}

      <TarjetaFinal lineas={D.cierre} cta={D.cta} start={endStart} />
    </Base>
  );
};

/** 3 s de video real de obra, enmarcado, antes de la tarjeta final */
const ObraReal: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = prog(frame, start, 0.5);
  const out = prog(frame, end - 0.4, 0.4);
  const o = inn * (1 - out);
  const zoom = 1 + lin(frame, start, end - start) * 0.06;
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: "absolute", left: 70, top: 300, fontFamily: FONT_TEXTO, fontWeight: 600, fontSize: 34, letterSpacing: "0.18em", color: C.naranja }}>
        {D.obraEtiqueta}
      </div>
      <div style={{ position: "absolute", left: 70, top: 345, fontFamily: FONT_TITULAR, fontWeight: 800, fontSize: 76, letterSpacing: "-0.03em", color: C.crema }}>
        {D.obraTexto}
      </div>
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 470,
          width: 940,
          height: 980,
          overflow: "hidden",
          border: `3px solid ${C.linea}`,
          transform: `translateY(${(1 - inn) * 40}px)`,
        }}
      >
        <Sequence from={Math.round(start * fps)}>
          <OffthreadVideo
            src={staticFile(D.obraClip)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
          />
        </Sequence>
      </div>
      {/* esquinas de plano */}
      {[
        [70, 470],
        [1010, 470],
        [70, 1450],
        [1010, 1450],
      ].map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: x - 14, top: y - 14, width: 28, height: 28, borderLeft: i % 2 ? "none" : `4px solid ${C.naranja}`, borderRight: i % 2 ? `4px solid ${C.naranja}` : "none", borderTop: i < 2 ? `4px solid ${C.naranja}` : "none", borderBottom: i >= 2 ? `4px solid ${C.naranja}` : "none" }} />
      ))}
    </AbsoluteFill>
  );
};
