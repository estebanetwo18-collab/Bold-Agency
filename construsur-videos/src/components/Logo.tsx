import { Img, staticFile, useCurrentFrame } from "remotion";
import { prog } from "../theme";

/** Logo oficial (PNG), sin redibujar ni recolorear. Proporción 402×600. */
export const Logo: React.FC<{ y: number; width?: number; start: number }> = ({ y, width = 200, start }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, start, 0.8);
  return (
    <Img
      src={staticFile("logo-construsur-blanco.png")}
      style={{ position: "absolute", left: 540 - width / 2, top: y, width, height: (width * 600) / 402, opacity: p }}
    />
  );
};
