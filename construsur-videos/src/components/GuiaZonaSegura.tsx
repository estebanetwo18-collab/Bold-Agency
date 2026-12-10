import { AbsoluteFill } from "remotion";
import { SAFE } from "../theme";

/** Guía de zona segura de Reels. Solo para vista previa / revisión, nunca en el render final. */
export const GuiaZonaSegura: React.FC<{ show?: boolean }> = ({ show }) => {
  if (!show) return null;
  const band = "rgba(255,0,80,0.22)";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: SAFE.top, background: band }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: SAFE.bottom, background: band }} />
      <div style={{ position: "absolute", left: 0, top: SAFE.top, bottom: SAFE.bottom, width: SAFE.side, background: band }} />
      <div style={{ position: "absolute", right: 0, top: SAFE.top, bottom: SAFE.bottom, width: SAFE.side, background: band }} />
      <div
        style={{
          position: "absolute",
          left: SAFE.side,
          right: SAFE.side,
          top: SAFE.top,
          bottom: SAFE.bottom,
          border: "3px dashed rgba(255,0,80,0.9)",
        }}
      />
    </AbsoluteFill>
  );
};
