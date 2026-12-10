import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT_TITULAR, prog } from "../theme";

/** Paralelogramo naranja, texto negro en negrita y flecha «›». Entra con un pequeño pop. */
export const BotonCTA: React.FC<{ texto: string; cx?: number; y: number; start: number; size?: number }> = ({
  texto,
  cx = 540,
  y,
  start,
  size = 50,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - start * fps, fps, config: { damping: 11, stiffness: 160, mass: 0.7 } });
  const o = prog(frame, start, 0.25);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: 1080,
        top: y,
        display: "flex",
        justifyContent: "center",
        transform: `translateX(${cx - 540}px) scale(${0.6 + 0.4 * s})`,
        opacity: o,
      }}
    >
      <div style={{ position: "relative" }}>
        {/* sombra desplazada */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: "translate(10px, 10px)",
            background: C.naranjaOscuro,
            opacity: 0.35,
            clipPath: "polygon(9% 0, 100% 0, 91% 100%, 0 100%)",
          }}
        />
        <div
          style={{
            position: "relative",
            background: C.naranja,
            color: C.negro,
            fontFamily: FONT_TITULAR,
            fontWeight: 800,
            fontSize: size,
            letterSpacing: "-0.01em",
            padding: `${size * 0.48}px ${size * 1.5}px`,
            clipPath: "polygon(9% 0, 100% 0, 91% 100%, 0 100%)",
            whiteSpace: "nowrap",
          }}
        >
          {texto} <span style={{ marginLeft: 6 }}>›</span>
        </div>
      </div>
    </div>
  );
};
