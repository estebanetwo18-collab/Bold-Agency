import { AbsoluteFill } from "remotion";
import { ensureFonts } from "../theme";
import { Fondo } from "./Fondo";
import { GuiaZonaSegura } from "./GuiaZonaSegura";

ensureFonts();

export type BaseProps = { showSafeZone?: boolean };

/** Lienzo común: fondo con cuadrícula + contenido + guía opcional de zona segura. */
export const Base: React.FC<React.PropsWithChildren<BaseProps & { sinFondo?: boolean }>> = ({
  children,
  showSafeZone,
  sinFondo,
}) => (
  <AbsoluteFill style={{ backgroundColor: "#121010", overflow: "hidden" }}>
    {sinFondo ? null : <Fondo />}
    {children}
    <GuiaZonaSegura show={showSafeZone} />
  </AbsoluteFill>
);
