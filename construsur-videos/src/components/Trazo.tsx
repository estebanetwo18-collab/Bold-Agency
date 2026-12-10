import { useCurrentFrame } from "remotion";
import { prog } from "../theme";

/**
 * Trazo SVG que se dibuja con stroke-dashoffset. Usa pathLength=1 para no medir.
 */
export const Trazo: React.FC<
  { d: string; start: number; dur?: number; color: string; width?: number; fill?: string } & React.SVGProps<SVGPathElement>
> = ({ d, start, dur = 0.9, color, width = 4, fill = "none", ...rest }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, start, dur);
  return (
    <path
      d={d}
      pathLength={1}
      fill={fill}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="1 1"
      strokeDashoffset={1 - p}
      opacity={p > 0 ? 1 : 0}
      {...rest}
    />
  );
};
