import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Base, BaseProps } from "../components/Base";
import { CierreFoto } from "../components/CierreFoto";
import { Etiqueta } from "../components/Etiqueta";
import { Barrido, Chip, Degradado, FotoFondo, Grano, LineasPlano, MarcaS, Progreso, Resplandor, Velo } from "../components/Estilo";
import { Titular } from "../components/Titular";
import { casaPorEtapas as D } from "../data/casaPorEtapas";
import { C, FONT_TEXTO, FONT_TITULAR, lin, prog, tiempos } from "../theme";

const HERO = "sitio/hero-mobile.mp4";

export const CasaPorEtapas: React.FC<BaseProps & { conObra?: boolean; voz?: boolean }> = ({ showSafeZone, conObra, voz = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = tiempos(conObra ? "casa-por-etapas-con-obra" : "casa-por-etapas");
  const etapas = ["e1", "e2", "e3", "e4", "e5"];
  const inicios = etapas.map(T.ini);
  const finEtapas = T.fin("e5");
  const finalStart = T.ini("final");
  const t = frame / fps;

  return (
    <Base showSafeZone={showSafeZone} sinFondo>
      {voz ? <Audio src={staticFile(`audio/${conObra ? "casa-por-etapas-con-obra" : "casa-por-etapas"}.wav`)} /> : null}

      {/* Fondo: el time-lapse del sitio, cada tramo sincronizado con su etapa */}
      <AbsoluteFill>
        <FotoFondo src="sitio/hero-mobile-inicio.jpg" desde={0} durMov={inicios[0]} zoom={[1.18, 1.08]} brillo={0.85} />
        {etapas.map((b, i) => {
          const [a, z] = D.tramos[i];
          const dur = T.dur(b);
          return (
            <Sequence key={b} from={Math.round(T.ini(b) * fps)} durationInFrames={Math.round(dur * fps) + 1}>
              <AbsoluteFill style={{ transform: `scale(${1.08 + 0.015 * i})` }}>
                <OffthreadVideo src={staticFile(HERO)} muted startFrom={Math.round(a * 30)} playbackRate={(z - a) / dur} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </AbsoluteFill>
            </Sequence>
          );
        })}
        <Sequence from={Math.round(finEtapas * fps)}>
          <FotoFondo src="sitio/hero-mobile-final.jpg" zoom={[1.155, 1.22]} durMov={5} desde={finEtapas} />
        </Sequence>
        <Degradado />
        <Resplandor x={20} y={12} r={50} o={0.18} />
        <LineasPlano start={0.3} o={0.22} />
        <MarcaS o={0.05} />
      </AbsoluteFill>

      {/* Titular */}
      <AbsoluteFill style={{ opacity: 1 - prog(frame, finEtapas - 0.3, 0.4) }}>
        <Chip texto="CONSTRUCCIÓN RESIDENCIAL" y={290} start={0.1} size={26} />
        <Titular lineas={D.titular} y={370} size={118} start={0.2} />

        {/* Rótulos de etapa */}
        {D.etapas.map((nombre, i) => {
          const s = inicios[i];
          const e = i < 4 ? inicios[i + 1] : finEtapas;
          const inn = prog(frame, s, 0.5);
          const out = prog(frame, e - 0.25, 0.3);
          if (inn <= 0 || out >= 1) return null;
          return (
            <div key={i} style={{ position: "absolute", left: 70, top: 1150, opacity: inn * (1 - out) }}>
              <div style={{ fontFamily: FONT_TEXTO, fontWeight: 600, fontSize: 32, letterSpacing: "0.22em", color: C.naranja, transform: `translateY(${(1 - inn) * 20}px)` }}>
                ETAPA {String(i + 1).padStart(2, "0")}
              </div>
              <div
                style={{
                  fontFamily: FONT_TITULAR,
                  fontWeight: 800,
                  fontSize: 150,
                  letterSpacing: "-0.04em",
                  lineHeight: 1,
                  color: C.crema,
                  marginTop: 8,
                  clipPath: `inset(0 0 ${(1 - inn) * 100}% 0)`,
                  transform: `translateY(${(1 - inn) * 60 - out * 30}px)`,
                  textShadow: "0 8px 50px rgba(0,0,0,0.6)",
                }}
              >
                {nombre}
              </div>
            </div>
          );
        })}
        <Progreso total={5} inicios={inicios} y={1420} />
      </AbsoluteFill>

      {inicios.map((s, i) => (
        <Barrido key={i} start={s - 0.1} />
      ))}

      {conObra ? <ObraReal start={T.ini("obra")} end={T.fin("obra")} /> : null}

      <CierreFoto start={finalStart} foto="sitio/hero-mobile-final.jpg" lineas={D.cierre} cta={D.cta} />
      {t < finalStart ? <Etiqueta texto={conObra && t >= T.ini("obra") ? "Video real" : "Imagen referencial"} /> : null}
      <Grano />
    </Base>
  );
};

/** Video real de obra: fondo difuminado + recuadro nítido */
const ObraReal: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = prog(frame, start, 0.5);
  const out = prog(frame, end - 0.3, 0.3);
  if (inn <= 0 || out >= 1) return null;
  const zoom = 1.02 + lin(frame, start, end - start) * 0.08;
  const vid = (style: React.CSSProperties) => (
    <Sequence from={Math.round(start * fps)} layout="none">
      <OffthreadVideo src={staticFile(D.obraClip)} muted style={style} />
    </Sequence>
  );
  return (
    <AbsoluteFill style={{ opacity: inn * (1 - out) }}>
      <AbsoluteFill style={{ backgroundColor: C.negro }}>{vid({ width: "100%", height: "100%", objectFit: "cover", filter: "blur(36px) brightness(0.4)", transform: "scale(1.2)" })}</AbsoluteFill>
      <Velo opacidad={0.3} />
      <Chip texto={D.obraEtiqueta} y={290} start={start} size={26} />
      <div style={{ position: "absolute", left: 70, top: 350, fontFamily: FONT_TITULAR, fontWeight: 800, fontSize: 90, letterSpacing: "-0.035em", color: C.crema, lineHeight: 1 }}>{D.obraTexto}</div>
      <div style={{ position: "absolute", left: 70, top: 500, width: 940, height: 960, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.6)", transform: `translateY(${(1 - inn) * 50}px)` }}>
        {vid({ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` })}
        <div style={{ position: "absolute", left: 0, top: 0, width: `${prog(frame, start + 0.2, end - start - 0.4) * 100}%`, height: 6, background: C.naranja }} />
      </div>
    </AbsoluteFill>
  );
};
