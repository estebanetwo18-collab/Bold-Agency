import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CierreFoto } from "../components/CierreFoto";
import { Chip, Degradado, FotoFondo, Grano, MarcaS, Progreso, Resplandor, Velo } from "../components/Estilo";
import { Base, BaseProps } from "../components/Base";
import { Etiqueta } from "../components/Etiqueta";
import { Titular } from "../components/Titular";
import { Trazo } from "../components/Trazo";
import { anteproyectoAEntrega as D } from "../data/anteproyectoAEntrega";
import { C, EASE, FONT_TITULAR, FONT_TEXTO, FPS, lin, prog, tiempos } from "../theme";

export type ModoObra = "video" | "verde" | "placeholder";

const LX = 150; // x de la línea de tiempo
const STOP_Y = [1000, 1720, 2440, 3160, 4180]; // posición de cada parada en el "mundo"
const TT = tiempos("anteproyecto-a-entrega");
const STOP_T = ["p1", "p2", "p3", "p4", "p5"].map(TT.ini); // segundo en que se activa cada parada (sale de la voz)
const FONDOS = ["sitio/planos.webp", "sitio/aerea.webp", "sitio/planos.webp", "clips/obra-cimientos-b.mp4", "sitio/essential-fachada-atardecer.webp"];
const SCREEN_Y = 340; // dónde queda la parada activa en pantalla

const camara = (frame: number) => {
  const keys: number[] = [0];
  const vals: number[] = [0];
  STOP_T.forEach((t, i) => {
    keys.push((t - 0.1) * FPS, (t + 0.75) * FPS);
    vals.push(i === 0 ? 0 : STOP_Y[i - 1] - SCREEN_Y, STOP_Y[i] - SCREEN_Y);
  });
  return interpolate(frame, keys, vals, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });
};

export const AnteproyectoAEntrega: React.FC<BaseProps & { modoObra?: ModoObra; voz?: boolean }> = ({ showSafeZone, modoObra = "video", voz = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = camara(frame);
  const finalStart = TT.ini("final");
  const salida = prog(frame, finalStart - 0.3, 0.5);

  // la línea crece hasta la parada activa
  const lineEnd = interpolate(
    frame,
    [1.9 * fps, ...STOP_T.flatMap((t, i) => [t * fps, (t + 0.6) * fps])],
    [STOP_Y[0] - 260, ...STOP_Y.flatMap((y, i) => [i === 0 ? STOP_Y[0] - 260 : STOP_Y[i - 1] + 60, y + 60])],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE },
  );

  return (
    <Base showSafeZone={showSafeZone} sinFondo>
      {voz ? <Audio src={staticFile("audio/anteproyecto-a-entrega.wav")} /> : null}
      {/* Fondos que cambian con cada paso */}
      <FotoFondo src="sitio/hero-desktop.webp" zoom={[1.1, 1.2]} durMov={STOP_T[0]} brillo={0.7} posicion="35% center" />
      {FONDOS.map((src, i) => {
        const o = prog(frame, STOP_T[i] - 0.2, 0.7);
        if (o <= 0) return null;
        return (
          <AbsoluteFill key={i} style={{ opacity: o }}>
            {src.endsWith(".mp4") ? (
              <Sequence from={Math.round((STOP_T[i] - 0.3) * FPS)} layout="none">
                <FotoFondo src={src} video zoom={[1.2, 1.2]} blur={14} brillo={0.7} />
              </Sequence>
            ) : (
              <FotoFondo src={src} desde={STOP_T[i]} durMov={4} zoom={[1.12, 1.2]} brillo={0.75} posicion={i === 2 ? "70% center" : "center"} />
            )}
          </AbsoluteFill>
        );
      })}
      <Velo opacidad={0.66} />
      <Degradado fuerza={0.8} />
      <Resplandor x={15} y={30} r={45} o={0.15} />
      <MarcaS o={0.04} />
      <AbsoluteFill style={{ opacity: 1 - salida }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 6000, transform: `translateY(${-cam}px)` }}>
          <Chip texto="SU CASA, PASO A PASO" y={290} start={0.1} size={26} />
          <Titular lineas={D.titular} y={370} size={90} start={0.15} palabraPorPalabra stagger={0.13} width={1000} />
          <svg width={1080} height={6000} style={{ position: "absolute", inset: 0 }}>
            {/* bombillo */}
            <g transform="translate(860 700)">
              <Trazo d="M0 -90 C-62 -90 -84 -20 -52 20 C-36 40 -30 56 -30 76 H30 C30 56 36 40 52 20 C84 -20 62 -90 0 -90Z" start={0.6} dur={1.1} color={C.naranja} width={5} />
              <Trazo d="M-26 96H26M-18 114H18" start={1.4} dur={0.4} color={C.naranja} width={5} />
              <Trazo d="M-14 76 V30 L0 44 L14 30 V76" start={1.5} dur={0.5} color={C.linea} width={4} />
              {[-60, -30, 0, 30, 60].map((a, i) => {
                const r = ((a - 90) * Math.PI) / 180;
                return <Trazo key={i} d={`M${Math.cos(r) * 120} ${Math.sin(r) * 120 - 10}L${Math.cos(r) * 150} ${Math.sin(r) * 150 - 10}`} start={1.7 + i * 0.05} dur={0.3} color={C.naranja} width={4} />;
              })}
            </g>
            {/* línea de tiempo */}
            <line x1={LX} x2={LX} y1={STOP_Y[0] - 260} y2={lineEnd} stroke={C.naranja} strokeWidth={6} strokeLinecap="round" opacity={lineEnd > STOP_Y[0] - 255 ? 1 : 0} />
            <line x1={LX} x2={LX} y1={STOP_Y[0] - 260} y2={STOP_Y[4] + 60} stroke={C.linea} strokeWidth={2} strokeDasharray="6 10" opacity={prog(frame, 1.9, 0.5) * 0.7} />
            {STOP_Y.map((y, i) => {
              const s = spring({ frame: frame - STOP_T[i] * fps, fps, config: { damping: 12, stiffness: 160 } });
              return (
                <g key={i} transform={`translate(${LX} ${y})`}>
                  <circle r={30 * s} fill={C.negro} stroke={C.naranja} strokeWidth={6} />
                  <circle r={12 * s} fill={C.naranja} />
                </g>
              );
            })}
          </svg>

          {/* rótulos */}
          {D.etapas.map((nombre, i) => {
            const p = prog(frame, STOP_T[i] + 0.1, 0.7);
            return (
              <div key={i} style={{ position: "absolute", left: 220, top: STOP_Y[i] - 46, opacity: p, transform: `translateX(${(1 - p) * 30}px)`, fontFamily: FONT_TITULAR, fontWeight: 800, fontSize: 68, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
                <span style={{ color: C.naranja }}>{i + 1} · </span>
                <span style={{ color: C.crema }}>{nombre}</span>
              </div>
            );
          })}

          <Icono1 y={STOP_Y[0] + 110} t={STOP_T[0]} />
          <Icono2 y={STOP_Y[1] + 110} t={STOP_T[1]} />
          <Icono3 y={STOP_Y[2] + 110} t={STOP_T[2]} />
          <Obra y={STOP_Y[3] + 100} t={STOP_T[3]} modo={modoObra} />
          <Icono5 y={STOP_Y[4] + 110} t={STOP_T[4]} />
        </div>
        <Progreso total={5} inicios={STOP_T} y={1430} />
        <Etiqueta texto="Imagen referencial" opacity={prog(frame, 0.3, 0.8)} />
      </AbsoluteFill>

      <CierreFoto start={finalStart} foto="sitio/essential-fachada-frontal.webp" lineas={D.cierre} cta={D.cta} />
      <Grano />
    </Base>
  );
};

const Tarjeta: React.FC<{ y: number; t: number }> = ({ y, t }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, t - 0.2, 0.5);
  return <div style={{ position: "absolute", left: 200, top: y - 40, width: 830, height: 560, opacity: p, transform: `translateY(${(1 - p) * 40}px)`, background: "rgba(27,24,18,0.75)", border: `2px solid ${C.marron}`, boxShadow: "0 40px 100px rgba(0,0,0,0.45)" }} />;
};

const Lienzo: React.FC<React.PropsWithChildren<{ y: number; t: number }>> = ({ y, t, children }) => (
  <>
  <Tarjeta y={y} t={t} />
  <svg width={790} height={560} viewBox="0 0 790 560" style={{ position: "absolute", left: 220, top: y, overflow: "visible" }}>
    {children}
  </svg>
  </>
);

/** 1 · boceto de casa a lápiz */
const Icono1: React.FC<{ y: number; t: number }> = ({ y, t }) => {
  const frame = useCurrentFrame();
  const lapiz = prog(frame, t + 0.2, 1.4);
  const px = interpolate(lapiz, [0, 0.3, 0.6, 1], [150, 380, 590, 520]);
  const py = interpolate(lapiz, [0, 0.3, 0.6, 1], [440, 60, 220, 440]);
  return (
    <Lienzo y={y} t={t}>
      <Trazo d="M120 452 L640 448" start={t + 0.15} dur={0.6} color={C.linea} width={3} />
      <Trazo d="M180 448 L182 206 M598 206 L600 450" start={t + 0.3} dur={0.7} color={C.crema} width={4} />
      <Trazo d="M140 214 L388 52 L640 216" start={t + 0.45} dur={0.8} color={C.naranja} width={5} />
      <Trazo d="M150 210 L392 58 L632 212" start={t + 0.6} dur={0.8} color={C.naranja} width={2} opacity={0.6} />
      <Trazo d="M350 450 L350 330 L430 328 L432 450" start={t + 0.8} dur={0.6} color={C.crema} width={4} />
      <Trazo d="M230 260 h90 v76 h-90 z M470 260 h90 v76 h-90 z" start={t + 0.95} dur={0.7} color={C.crema} width={4} />
      <Trazo d="M275 260 v76 M230 298 h90 M515 260 v76 M470 298 h90" start={t + 1.2} dur={0.5} color={C.linea} width={3} />
      {/* lápiz */}
      <g transform={`translate(${px} ${py}) rotate(35)`} opacity={lapiz > 0 && lapiz < 1 ? 1 : lapiz >= 1 ? 1 - prog(frame, t + 1.6, 0.3) : 0}>
        <polygon points="0,0 -12,-34 12,-34" fill={C.crema} />
        <polygon points="0,0 -4,-12 4,-12" fill={C.negro} />
        <rect x={-12} y={-150} width={24} height={116} fill={C.naranja} />
        <rect x={-12} y={-168} width={24} height={18} fill={C.gris} />
      </g>
    </Lienzo>
  );
};

/** 2 · plano que se despliega + sello circular */
const Icono2: React.FC<{ y: number; t: number }> = ({ y, t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const abre = prog(frame, t + 0.15, 0.9);
  const sello = spring({ frame: frame - (t + 1.1) * fps, fps, config: { damping: 10, stiffness: 180, mass: 0.6 } });
  return (
    <Lienzo y={y} t={t}>
      <g transform={`translate(80 20)`}>
        {/* hoja: dos mitades, la derecha se despliega */}
        <rect x={0} y={0} width={300} height={420} fill={C.superficie} stroke={C.linea} strokeWidth={3} opacity={prog(frame, t, 0.4)} />
        <g transform={`translate(300 0) scale(${abre} 1)`} opacity={abre > 0 ? 1 : 0}>
          <rect x={0} y={0} width={300} height={420} fill={C.tarjeta} stroke={C.linea} strokeWidth={3} />
        </g>
        <line x1={300} x2={300} y1={0} y2={420} stroke={C.linea} strokeWidth={2} strokeDasharray="8 8" opacity={prog(frame, t, 0.4)} />
        {/* plano de planta */}
        <g opacity={abre}>
          <Trazo d="M50 60 H550 V360 H50 Z" start={t + 0.6} dur={0.8} color={C.crema} width={4} />
          <Trazo d="M260 60 V220 M50 220 H200 M260 220 H550 M400 220 V360 M180 360 V280" start={t + 0.85} dur={0.8} color={C.crema} width={3} />
          <Trazo d="M200 220 a60 60 0 0 1 60 -60" start={t + 1.1} dur={0.4} color={C.naranja} width={3} />
          <Trazo d="M50 400 H550 M50 390 V410 M550 390 V410" start={t + 1.0} dur={0.5} color={C.linea} width={2} />
        </g>
      </g>
      {/* sello */}
      <g transform={`translate(600 380) rotate(-14) scale(${1.6 - 0.6 * sello})`} opacity={Math.min(1, sello * 1.4)}>
        <circle r={92} fill="none" stroke={C.naranja} strokeWidth={8} />
        <circle r={72} fill="none" stroke={C.naranja} strokeWidth={3} strokeDasharray="6 7" />
        <path d="M-36 2 L-10 28 L40 -26" fill="none" stroke={C.naranja} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Lienzo>
  );
};

/** 3 · lista de 4 renglones que se marcan */
const Icono3: React.FC<{ y: number; t: number }> = ({ y, t }) => {
  const frame = useCurrentFrame();
  const anchos = [420, 340, 470, 300];
  return (
    <Lienzo y={y} t={t}>
      <rect x={60} y={0} width={620} height={500} fill={C.superficie} stroke={C.linea} strokeWidth={3} opacity={prog(frame, t, 0.5)} />
      <rect x={60} y={0} width={620} height={18} fill={C.linea} opacity={prog(frame, t, 0.5)} />
      {anchos.map((w, i) => {
        const s = t + 0.35 + i * 0.38;
        const p = prog(frame, s - 0.2, 0.4);
        return (
          <g key={i} transform={`translate(110 ${80 + i * 100})`} opacity={p}>
            <rect x={0} y={0} width={60} height={60} fill="none" stroke={C.naranja} strokeWidth={4} />
            <rect x={0} y={0} width={60} height={60} fill={C.naranja} opacity={prog(frame, s, 0.2)} />
            <Trazo d="M13 31 L26 44 L48 17" start={s + 0.05} dur={0.25} color={C.negro} width={7} />
            <rect x={96} y={14} width={w} height={14} fill={C.crema} opacity={0.85} />
            <rect x={96} y={38} width={w * 0.55} height={8} fill={C.gris} opacity={0.7} />
          </g>
        );
      })}
    </Lienzo>
  );
};

/** 4 · espacio para video real de obra (video, verde chroma o marcador) */
const Obra: React.FC<{ y: number; t: number; modo: ModoObra }> = ({ y, t, modo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = prog(frame, t + 0.1, 0.6);
  const zoom = 1.02 + lin(frame, t, TT.dur("p4")) * 0.06;
  const X = 250, Wd = 640, Hd = 860;
  return (
    <div style={{ position: "absolute", left: X, top: y, width: Wd, height: Hd, opacity: p, transform: `scale(${0.94 + 0.06 * p})` }}>
      {modo === "verde" ? (
        <div style={{ position: "absolute", inset: 0, background: C.verdeChroma }} />
      ) : modo === "video" ? (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", border: `3px solid ${C.linea}` }}>
          <Sequence from={Math.round((t - 0.4) * fps)} durationInFrames={Math.round((TT.dur("p4") + 2.5) * fps)} layout="none">
            <OffthreadVideo src={staticFile(D.obraClip)} muted style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
          </Sequence>
          <div style={{ position: "absolute", left: 24, bottom: 22, fontFamily: FONT_TEXTO, fontWeight: 600, fontSize: 26, color: C.crema, background: "rgba(18,16,16,0.7)", padding: "6px 14px" }}>
            {D.obraLeyenda}
          </div>
        </div>
      ) : (
        <div style={{ position: "absolute", inset: 0, border: `4px dashed ${C.gris}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_TITULAR, fontWeight: 700, fontSize: 44, letterSpacing: "0.08em", color: C.gris, textAlign: "center" }}>
          {D.obraPlaceholder}
        </div>
      )}
    </div>
  );
};

/** 5 · llave que gira + casa que se ilumina */
const Icono5: React.FC<{ y: number; t: number }> = ({ y, t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const giro = spring({ frame: frame - (t + 0.4) * fps, fps, config: { damping: 14, stiffness: 90 } });
  const luz = prog(frame, t + 1.0, 0.8);
  return (
    <Lienzo y={y} t={t}>
      <defs>
        <filter id="glow5" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26" /></filter>
      </defs>
      {/* casa */}
      <g transform="translate(330 40)">
        <rect x={40} y={160} width={380} height={260} fill={C.naranja} opacity={0.18 * luz} />
        <g opacity={0.6 * luz} filter="url(#glow5)">
          <rect x={90} y={220} width={90} height={80} fill={C.naranja} />
          <rect x={280} y={220} width={90} height={80} fill={C.naranja} />
        </g>
        <Trazo d="M0 170 L230 10 L460 170" start={t + 0.1} dur={0.7} color={C.naranja} width={6} />
        <Trazo d="M40 160 V420 H420 V160" start={t + 0.2} dur={0.8} color={C.crema} width={4} />
        <rect x={90} y={220} width={90} height={80} fill={C.naranja} opacity={luz} />
        <rect x={280} y={220} width={90} height={80} fill={C.naranja} opacity={luz} />
        <Trazo d="M90 220 h90 v80 h-90 z M280 220 h90 v80 h-90 z" start={t + 0.4} dur={0.6} color={C.crema} width={3} />
        <Trazo d="M195 420 V320 H265 V420" start={t + 0.5} dur={0.5} color={C.crema} width={4} />
        <Trazo d="M-40 420 H500" start={t + 0.1} dur={0.6} color={C.linea} width={3} />
      </g>
      {/* llave */}
      <g transform={`translate(120 260) rotate(${-90 + 90 * giro})`} opacity={prog(frame, t, 0.4)}>
        <circle r={56} fill="none" stroke={C.naranja} strokeWidth={10} />
        <circle r={18} fill={C.naranja} />
        <path d="M56 0 H200 M160 0 V34 M190 0 V26" stroke={C.naranja} strokeWidth={14} strokeLinecap="round" fill="none" />
      </g>
    </Lienzo>
  );
};
