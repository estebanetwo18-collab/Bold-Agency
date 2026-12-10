import { AbsoluteFill } from "remotion";
import { C, W, H } from "../theme";

/** Fondo negro con cuadrícula tenue de plano arquitectónico (1 px cada 60 px) */
export const Fondo: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <AbsoluteFill style={{ backgroundColor: C.negro }}>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity }}>
      <defs>
        <pattern id="grid60" width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M60 0H0V60" fill="none" stroke={C.tarjeta} strokeWidth="1" />
        </pattern>
        <radialGradient id="vig" cx="50%" cy="45%" r="75%">
          <stop offset="60%" stopColor={C.negro} stopOpacity="0" />
          <stop offset="100%" stopColor={C.negro} stopOpacity="0.7" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#grid60)" />
      <rect width={W} height={H} fill="url(#vig)" />
    </svg>
  </AbsoluteFill>
);
