import { useCurrentFrame } from "remotion";
import { BotonCTA } from "./BotonCTA";
import { Logo } from "./Logo";
import { Linea, Titular } from "./Titular";
import { C, FONT_TEXTO, prog } from "../theme";

/**
 * Tarjeta final: titular centrado + botón + logo. Todo dentro de la zona segura
 * (y 250–1500). `start` en segundos.
 */
export const TarjetaFinal: React.FC<{
  lineas: Linea[];
  cta: string;
  start: number;
  size?: number;
  subtexto?: string;
}> = ({ lineas, cta, start, size = 110, subtexto }) => {
  const frame = useCurrentFrame();
  const altoTitulo = lineas.length * size * 1.04;
  // Bloque centrado verticalmente entre 300 y 1480
  const bloque = altoTitulo + 60 + 110 + 70 + 298;
  const top = 300 + (1180 - bloque) / 2;
  const btnY = top + altoTitulo + 60;
  const logoY = btnY + 110 + 70;
  return (
    <>
      <Titular lineas={lineas} y={top} size={size} align="center" start={start} stagger={0.1} />
      {subtexto ? (
        <div
          style={{
            position: "absolute",
            top: top - 70,
            width: 1080,
            textAlign: "center",
            fontFamily: FONT_TEXTO,
            fontWeight: 600,
            fontSize: 32,
            color: C.gris,
            opacity: prog(frame, start, 0.8),
          }}
        >
          {subtexto}
        </div>
      ) : null}
      <BotonCTA texto={cta} y={btnY} start={start + 0.7} />
      <Logo y={logoY} start={start + 1.2} />
    </>
  );
};
