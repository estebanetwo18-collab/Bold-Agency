import { C, FONT_TEXTO } from "../theme";

/** Etiqueta discreta en la esquina superior derecha (dentro de la zona segura). */
export const Etiqueta: React.FC<{ texto?: string; opacity?: number }> = ({ texto = "Ilustración", opacity = 1 }) => (
  <div
    style={{
      position: "absolute",
      right: 70,
      top: 258,
      fontFamily: FONT_TEXTO,
      fontWeight: 400,
      fontSize: 24,
      color: C.gris,
      opacity,
      letterSpacing: "0.02em",
    }}
  >
    {texto}
  </div>
);
