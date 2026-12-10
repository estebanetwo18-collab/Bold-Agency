import { AbsoluteFill, CalculateMetadataFunction, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { getVideoMetadata } from "@remotion/media-utils";
import { Base, BaseProps } from "../components/Base";
import { Fondo } from "../components/Fondo";
import { TarjetaFinal } from "../components/TarjetaFinal";
import { Titular } from "../components/Titular";
import { ReelConfig } from "../data/reels";
import { Bloque, parseSubs, toBloques } from "../subtitulos";
import { C, FONT_TEXTO, FONT_TITULAR, lin, prog } from "../theme";

export type ReelProps = BaseProps & { config: ReelConfig; bloques?: Bloque[]; clipSeg?: number };

const FINAL = 3; // s de tarjeta final

export const calcularReel: CalculateMetadataFunction<ReelProps> = async ({ props }) => {
  const { config } = props;
  let clipSeg = config.duracionSeg ?? 6;
  if (config.tipo === "video") {
    const meta = await getVideoMetadata(staticFile(config.clip));
    clipSeg = Math.min(meta.durationInSeconds - (config.inicioSeg ?? 0), config.duracionSeg ?? Infinity);
  }
  let bloques: Bloque[] = [];
  if (config.subtitulos) {
    try {
      const res = await fetch(staticFile(config.subtitulos));
      if (res.ok) bloques = toBloques(parseSubs(config.subtitulos, await res.text()));
    } catch {
      bloques = [];
    }
  }
  return { durationInFrames: Math.round((clipSeg + FINAL) * 30), props: { ...props, bloques, clipSeg } };
};

export const ReelReal: React.FC<ReelProps> = ({ showSafeZone, config, bloques = [], clipSeg = 6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const finClip = prog(frame, clipSeg - 0.35, 0.5);
  const clipFrames = Math.round(clipSeg * fps);

  return (
    <Base showSafeZone={showSafeZone} sinFondo>
      <Sequence durationInFrames={clipFrames + 15}>
        <AbsoluteFill style={{ opacity: 1 - finClip }}>
          <Clip config={config} clipSeg={clipSeg} />
          {/* degradado superior para leer el gancho */}
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(18,16,16,0.85) 0%, rgba(18,16,16,0.35) 30%, rgba(18,16,16,0) 45%)", opacity: 1 - prog(frame, 3.0, 0.6) }} />
          <Gancho config={config} />
          <Rotulo nombre={config.nombre} rol={config.rol} centro={config.rotulo === "centro"} />
          <Subtitulos bloques={bloques} t={t} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={clipFrames - 10}>
        <AbsoluteFill style={{ opacity: prog(frame, clipSeg - 0.33, 0.4) }}>
          <Fondo />
        </AbsoluteFill>
      </Sequence>
      <TarjetaFinal lineas={config.cierre} cta={config.cta} start={clipSeg + 0.05} />
    </Base>
  );
};

const Clip: React.FC<{ config: ReelConfig; clipSeg: number }> = ({ config, clipSeg }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (config.tipo === "foto") {
    const k = lin(frame, 0, clipSeg + 0.5);
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img src={staticFile(config.clip)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.04 + 0.1 * k}) translateY(${-14 * k}px)` }} />
      </AbsoluteFill>
    );
  }
  const start = Math.round((config.inicioSeg ?? 0) * fps);
  const src = staticFile(config.clip);
  if (config.encuadre === "ajustar") {
    return (
      <AbsoluteFill style={{ backgroundColor: C.negro }}>
        <OffthreadVideo src={src} muted startFrom={start} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(40px) brightness(0.45)", transform: "scale(1.2)" }} />
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <OffthreadVideo src={src} muted startFrom={start} style={{ width: "100%", transform: `scale(${1 + 0.05 * lin(frame, 0, clipSeg)})` }} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  return <OffthreadVideo src={src} muted startFrom={start} style={{ width: "100%", height: "100%", objectFit: "cover" }} />;
};

const Gancho: React.FC<{ config: ReelConfig }> = ({ config }) => {
  const frame = useCurrentFrame();
  const out = prog(frame, 2.8, 0.4);
  const n = config.gancho.length;
  const size = n >= 3 ? 92 : 104;
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `translateY(${-out * 30}px)` }}>
      <Titular lineas={config.gancho} y={290} x={70} size={size} start={0.05} stagger={0.1} width={940} />
    </AbsoluteFill>
  );
};

const Rotulo: React.FC<{ nombre?: string; rol?: string; centro?: boolean }> = ({ nombre, rol, centro }) => {
  const frame = useCurrentFrame();
  if (!nombre) return null;
  const inn = prog(frame, 1, 0.6);
  const out = prog(frame, 4.6, 0.4);
  const o = inn * (1 - out);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: centro ? 0 : 70, right: centro ? 0 : undefined, top: centro ? 1290 : 1010, display: "flex", justifyContent: centro ? "center" : "flex-start", alignItems: "stretch", opacity: o, transform: `translateX(${(1 - inn) * -60}px)` }}>
      <div style={{ width: 34, background: C.naranja, clipPath: "polygon(55% 0, 100% 0, 45% 100%, 0 100%)", marginRight: 6 }} />
      <div style={{ background: "rgba(18,16,16,0.82)", padding: "18px 34px 20px 22px", clipPath: "polygon(0 0, 100% 0, 96% 100%, 0 100%)" }}>
        <div style={{ fontFamily: FONT_TITULAR, fontWeight: 800, fontSize: 52, letterSpacing: "-0.02em", color: C.crema, lineHeight: 1.05 }}>{nombre}</div>
        {rol ? <div style={{ fontFamily: FONT_TEXTO, fontWeight: 600, fontSize: 30, color: C.naranja, marginTop: 4 }}>{rol}</div> : null}
      </div>
    </div>
  );
};

const Subtitulos: React.FC<{ bloques: Bloque[]; t: number }> = ({ bloques, t }) => {
  const b = bloques.find((x) => t >= x.start && t < x.end + 0.15);
  if (!b) return null;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, bottom: 440, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(0,0,0,0.7)", padding: "16px 28px", textAlign: "center" }}>
        {b.lineas.map((l, i) => (
          <div key={i} style={{ fontFamily: FONT_TEXTO, fontWeight: 600, fontSize: 48, lineHeight: 1.25, color: C.crema, whiteSpace: "nowrap" }}>
            {l.map((p, j) => (
              <span key={j} style={{ color: t >= p.start && t < p.end ? C.naranja : C.crema }}>
                {p.text}
                {j < l.length - 1 ? " " : ""}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
