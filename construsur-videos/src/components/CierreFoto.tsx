import { AbsoluteFill, useCurrentFrame } from "remotion";
import { prog } from "../theme";
import { Linea } from "./Titular";
import { TarjetaFinal } from "./TarjetaFinal";
import { Chip, Degradado, FotoFondo, Grano, MarcaS, Resplandor, Velo } from "./Estilo";
import { Etiqueta } from "./Etiqueta";

/** Cierre al estilo del sitio: foto oscurecida + marca S + etiqueta + titular + botón + logo */
export const CierreFoto: React.FC<{
  start: number;
  foto: string;
  lineas: Linea[];
  cta: string;
  chip?: string;
  size?: number;
  etiqueta?: string;
}> = ({ start, foto, lineas, cta, chip = "CONSTRUCCIÓN RESIDENCIAL · GAM", size = 112, etiqueta = "Imagen referencial" }) => {
  const frame = useCurrentFrame();
  const o = prog(frame, start - 0.15, 0.6);
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <FotoFondo src={foto} desde={start} durMov={4} zoom={[1.14, 1.04]} brillo={0.9} />
      <Velo opacidad={0.62} />
      <Degradado fuerza={0.8} />
      <Resplandor x={50} y={38} r={55} o={0.16} />
      <MarcaS o={0.06} x={150} y={420} w={780} />
      <Chip texto={chip} y={330} centro start={start + 0.1} size={26} />
      <TarjetaFinal lineas={lineas} cta={cta} start={start + 0.15} size={size} />
      <Etiqueta texto={etiqueta} />
      <Grano />
    </AbsoluteFill>
  );
};
