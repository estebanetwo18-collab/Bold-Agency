import { useCurrentFrame } from "remotion";
import { C, FONT_TITULAR, prog } from "../theme";

export type Linea = { texto: string; acento?: boolean };

/**
 * Titular grotesco en negrita, tracking −0,03 em. Cada línea sube y aparece
 * escalonada. `palabraPorPalabra` hace aparecer palabra por palabra.
 */
export const Titular: React.FC<{
  lineas: Linea[];
  x?: number;
  y: number;
  size?: number;
  align?: "left" | "center";
  start?: number;
  stagger?: number;
  palabraPorPalabra?: boolean;
  width?: number;
  sombra?: boolean;
  colorBase?: string;
}> = ({ lineas, x = 70, y, size = 96, align = "left", start = 0, stagger = 0.12, palabraPorPalabra, width = 940, sombra = true, colorBase = C.crema }) => {
  const frame = useCurrentFrame();
  let wordIndex = 0;
  return (
    <div
      style={{
        position: "absolute",
        left: align === "center" ? 0 : x,
        width: align === "center" ? 1080 : width,
        top: y,
        textAlign: align,
        fontFamily: FONT_TITULAR,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.04,
        letterSpacing: "-0.035em",
        textShadow: sombra ? "0 6px 40px rgba(0,0,0,0.55)" : undefined,
      }}
    >
      {lineas.map((l, i) => {
        if (palabraPorPalabra) {
          const words = l.texto.split(" ");
          return (
            <div key={i} style={{ color: l.acento ? C.naranja : colorBase }}>
              {words.map((w, j) => {
                const p = prog(frame, start + wordIndex++ * stagger, 0.6);
                return (
                  <span
                    key={j}
                    style={{
                      display: "inline-block",
                      opacity: p,
                      transform: `translateY(${(1 - p) * 40}px)`,
                      marginRight: j < words.length - 1 ? "0.24em" : 0,
                    }}
                  >
                    {w}
                  </span>
                );
              })}
            </div>
          );
        }
        const p = prog(frame, start + i * stagger, 1);
        return (
          <div
            key={i}
            style={{
              color: l.acento ? C.naranja : colorBase,
              opacity: p,
              transform: `translateY(${(1 - p) * 60}px)`,
            }}
          >
            {l.texto}
          </div>
        );
      })}
    </div>
  );
};
