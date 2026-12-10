import { Composition, Folder } from "remotion";
import { reels } from "./data/reels";
import { FPS, H, W, tiempos } from "./theme";
import { ADondeVaSuDinero } from "./videos/ADondeVaSuDinero";
import { AnteproyectoAEntrega } from "./videos/AnteproyectoAEntrega";
import { CasaPorEtapas } from "./videos/CasaPorEtapas";
import { MitosYRealidades } from "./videos/MitosYRealidades";
import { PruebaTarjeta } from "./videos/PruebaTarjeta";
import { calcularReel, ReelReal } from "./videos/ReelReal";
import { OBRA_JOSUE_SEG, ObraJosue } from "./videos/ObraJosue";

const base = { fps: FPS, width: W, height: H };

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Animados">
      <Composition id="prueba-tarjeta" component={PruebaTarjeta} durationInFrames={90} {...base} defaultProps={{ showSafeZone: false }} />
      <Composition id="casa-por-etapas" component={CasaPorEtapas} durationInFrames={tiempos("casa-por-etapas").frames} {...base} defaultProps={{ showSafeZone: false, conObra: false }} />
      <Composition id="casa-por-etapas-con-obra" component={CasaPorEtapas} durationInFrames={tiempos("casa-por-etapas-con-obra").frames} {...base} defaultProps={{ showSafeZone: false, conObra: true }} />
      <Composition id="a-donde-va-su-dinero" component={ADondeVaSuDinero} durationInFrames={tiempos("a-donde-va-su-dinero").frames} {...base} defaultProps={{ showSafeZone: false }} />
      <Composition id="anteproyecto-a-entrega" component={AnteproyectoAEntrega} durationInFrames={tiempos("anteproyecto-a-entrega").frames} {...base} defaultProps={{ showSafeZone: false, modoObra: "video" as const }} />
      <Composition id="anteproyecto-a-entrega-verde" component={AnteproyectoAEntrega} durationInFrames={tiempos("anteproyecto-a-entrega").frames} {...base} defaultProps={{ showSafeZone: false, modoObra: "verde" as const }} />
      <Composition id="anteproyecto-a-entrega-marcador" component={AnteproyectoAEntrega} durationInFrames={tiempos("anteproyecto-a-entrega").frames} {...base} defaultProps={{ showSafeZone: false, modoObra: "placeholder" as const }} />
      <Composition id="mitos-y-realidades" component={MitosYRealidades} durationInFrames={tiempos("mitos-y-realidades").frames} {...base} defaultProps={{ showSafeZone: false }} />
    </Folder>
    <Folder name="Obra">
      <Composition id="obra-josue-san-ramon" component={ObraJosue} durationInFrames={Math.round(OBRA_JOSUE_SEG * FPS)} {...base} defaultProps={{ showSafeZone: false }} />
    </Folder>
    <Folder name="ReelReal">
      {Object.entries(reels).map(([id, config]) => (
        <Composition
          key={id}
          id={`reel-${id}`}
          component={ReelReal}
          durationInFrames={270}
          {...base}
          defaultProps={{ showSafeZone: false, config }}
          calculateMetadata={calcularReel}
        />
      ))}
    </Folder>
  </>
);
