import { AbsoluteFill, Audio, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Base, BaseProps } from "../components/Base";
import { CierreFoto } from "../components/CierreFoto";
import { Etiqueta } from "../components/Etiqueta";
import { Chip, Degradado, FotoFondo, Grano, MarcaS, PanelCrema, Resplandor, Velo } from "../components/Estilo";
import { Titular } from "../components/Titular";
import { Trazo } from "../components/Trazo";
import { aDondeVaSuDinero as D } from "../data/aDondeVaSuDinero";
import { C, FONT_TEXTO, FONT_TITULAR, prog, tiempos } from "../theme";

const BX = 150, BY = 690, BW = 290, BH = 640;
const SEG = BH / 5;
const TONOS = [C.marron, C.linea, "#8a6a50", C.naranjaOscuro, C.naranja];

export const ADondeVaSuDinero: React.FC<BaseProps & { voz?: boolean }> = ({ showSafeZone, voz = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = tiempos("a-donde-va-su-dinero");
  const segs = ["s1", "s2", "s3", "s4", "s5"].map(T.ini);
  const pida = T.ini("pida");
  const ks = ["k1", "k2", "k3"].map(T.ini);
  const fin = T.ini("final");

  return (
    <Base showSafeZone={showSafeZone} sinFondo>
      {voz ? <Audio src={staticFile("audio/a-donde-va-su-dinero.wav")} /> : null}
      <FotoFondo src="sitio/planos.webp" durMov={fin} zoom={[1.1, 1.3]} posicion="40% center" brillo={0.8} blur={2} />
      <Velo opacidad={0.55} />
      <Degradado />
      <Resplandor x={25} y={60} r={50} o={0.16} />
      <MarcaS o={0.05} />

      {/* Escena 1: título + barra */}
      <AbsoluteFill style={{ opacity: 1 - prog(frame, pida - 0.1, 0.4) }}>
        <Chip texto="SU PRESUPUESTO, CLARO" y={290} start={0.1} size={26} />
        <Titular lineas={D.titular} y={370} size={104} start={0.2} />
        {/* tarjeta de vidrio */}
        <div style={{ position: "absolute", left: 70, top: BY - 40, width: 940, height: BH + 200, background: "rgba(27,24,18,0.72)", border: `2px solid ${C.marron}`, opacity: prog(frame, 0.5, 0.6), boxShadow: "0 40px 100px rgba(0,0,0,0.5)" }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect x={BX - 6} y={BY - 6} width={BW + 12} height={BH + 12} fill="none" stroke={C.linea} strokeWidth={3} strokeDasharray="12 9" opacity={prog(frame, 0.6, 0.6)} />
          {D.etapas.map((_, i) => {
            const p = prog(frame, segs[i] - 0.05, 0.7);
            const y = BY + BH - (i + 1) * SEG;
            return <rect key={i} x={BX} y={y + SEG * (1 - p) + 4} width={BW} height={(SEG - 8) * p} fill={TONOS[i]} />;
          })}
          {D.etapas.map((_, i) => {
            const y = BY + BH - (i + 1) * SEG;
            return (
              <text key={i} x={BX + 22} y={y + 46} fontFamily={FONT_TITULAR} fontWeight={700} fontSize={28} fill={i > 2 ? C.negro : C.crema} opacity={prog(frame, segs[i] + 0.3, 0.4) * 0.8}>
                {String(i + 1).padStart(2, "0")}
              </text>
            );
          })}
          {[
            { cx: 240, delay: 0.7, color: C.naranja },
            { cx: 350, delay: 0.95, color: C.naranjaOscuro },
            { cx: 295, delay: 1.2, color: C.naranja },
          ].map((m, i) => {
            const s = spring({ frame: frame - m.delay * fps, fps, config: { damping: 15, stiffness: 120 } });
            const y0 = BY - 300, y1 = BY + BH - 60 - (i === 2 ? 84 : 0);
            const o = (frame >= m.delay * fps ? 1 : 0) * (1 - prog(frame, segs[0] - 0.2, 0.4));
            return (
              <g key={i} opacity={o} transform={`translate(${m.cx} ${y0 + (y1 - y0) * Math.min(s, 1.01)})`}>
                <circle r={42} fill={C.negro} stroke={m.color} strokeWidth={5} />
                <circle r={30} fill="none" stroke={m.color} strokeWidth={2} />
                <text y={14} textAnchor="middle" fontFamily={FONT_TITULAR} fontWeight={800} fontSize={40} fill={m.color}>₡</text>
              </g>
            );
          })}
          {D.etapas.map((_, i) => {
            const y = BY + BH - (i + 0.5) * SEG;
            return (
              <g key={i}>
                <Trazo d={`M${BX + BW + 18} ${y}H${BX + BW + 70}`} start={segs[i] + 0.1} dur={0.4} color={C.naranja} width={3} />
                <circle cx={BX + BW + 18} cy={y} r={6} fill={C.naranja} opacity={prog(frame, segs[i], 0.3)} />
              </g>
            );
          })}
        </svg>
        {D.etapas.map((nombre, i) => {
          const p = prog(frame, segs[i] + 0.1, 0.6);
          const y = BY + BH - (i + 0.5) * SEG;
          return (
            <div key={i} style={{ position: "absolute", left: BX + BW + 90, top: y - 30, fontFamily: FONT_TITULAR, fontWeight: 800, fontSize: 48, letterSpacing: "-0.02em", color: C.crema, opacity: p, transform: `translateX(${(1 - p) * 30}px)`, whiteSpace: "nowrap" }}>
              {nombre}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: BX, top: BY + BH + 50, opacity: prog(frame, 0.8, 0.8) }}>
          <div style={{ fontFamily: FONT_TEXTO, fontWeight: 600, fontSize: 34, color: C.crema }}>{D.barraTitulo}</div>
          <div style={{ fontFamily: FONT_TEXTO, fontWeight: 400, fontSize: 28, color: C.gris, marginTop: 6 }}>{D.aviso}</div>
        </div>
        <Etiqueta texto="Ilustración" />
      </AbsoluteFill>

      {/* Escena 2: panel crema con los puntos de control */}
      <PanelCrema start={pida - 0.15} fin={fin - 0.5}>
        <Chip texto="CHECKLIST" y={290} start={pida + 0.1} size={26} />
        <div style={{ position: "absolute", left: 70, top: 370, width: 940, fontFamily: FONT_TITULAR, fontWeight: 800, fontSize: 104, letterSpacing: "-0.04em", lineHeight: 1.02, color: C.negro, opacity: prog(frame, pida + 0.05, 0.6) }}>
          Antes de firmar, <span style={{ color: C.naranjaOscuro }}>pida:</span>
        </div>
        {D.controles.map((txt, i) => {
          const s = ks[i];
          const p = prog(frame, s - 0.1, 0.6);
          return (
            <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 700 + i * 250, opacity: p, transform: `translateY(${(1 - p) * 50}px)` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
                <svg width={120} height={120} style={{ flex: "none" }}>
                  <rect x={0} y={0} width={120} height={120} fill={C.naranja} />
                  <Trazo d="M28 62 L52 86 L96 36" start={s + 0.15} dur={0.4} color={C.negro} width={13} />
                </svg>
                <div style={{ fontFamily: FONT_TITULAR, fontWeight: 800, fontSize: 72, letterSpacing: "-0.035em", color: C.negro, lineHeight: 1.02 }}>{txt}</div>
              </div>
              <div style={{ marginTop: 34, height: 2, background: "rgba(18,16,16,0.12)" }} />
            </div>
          );
        })}
      </PanelCrema>

      <CierreFoto start={fin} foto="sitio/essential-fachada-atardecer.webp" lineas={D.cierre} cta={D.cta} size={96} />
      <Grano />
    </Base>
  );
};
