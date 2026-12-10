import { Base, BaseProps } from "../components/Base";
import { Etiqueta } from "../components/Etiqueta";
import { TarjetaFinal } from "../components/TarjetaFinal";

/** Video de prueba de 3 s: solo la tarjeta final */
export const PruebaTarjeta: React.FC<BaseProps> = ({ showSafeZone }) => (
  <Base showSafeZone={showSafeZone}>
    <Etiqueta />
    <TarjetaFinal lineas={[{ texto: "¿Empezamos" }, { texto: "la suya?", acento: true }]} cta="Conversemos hoy" start={0.2} />
  </Base>
);
