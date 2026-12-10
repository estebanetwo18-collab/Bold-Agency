// Uso:
//   node scripts/render.mjs <id> [<id> ...]     → out/<id>.mp4 + out/<id>-portada.png
//   node scripts/render.mjs all
//   node scripts/render.mjs <id> --qa           → out/qa/<id>-<s>s.png (5 fotos con guía de zona segura)
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";
import { VIDEOS } from "./videos.mjs";

const args = process.argv.slice(2);
const qa = args.includes("--qa");
const onlyStill = args.includes("--portada");
let ids = args.filter((a) => !a.startsWith("--"));
// npm run render:reel -- --id=<ejemplo>
for (const a of args) if (a.startsWith("--id=")) ids.push(`reel-${a.slice(5)}`);
if (ids.includes("all")) ids = Object.keys(VIDEOS);
if (!ids.length) throw new Error("Indique qué video renderizar. Opciones: " + Object.keys(VIDEOS).join(", "));

const root = path.resolve(import.meta.dirname, "..");
fs.mkdirSync(path.join(root, "out/qa"), { recursive: true });
console.log("Empaquetando…");
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts"), publicDir: path.join(root, "public") });

for (const id of ids) {
  const cfg = VIDEOS[id];
  if (!cfg) throw new Error(`Video desconocido: ${id}. Opciones: ${Object.keys(VIDEOS).join(", ")}`);
  const compId = cfg.comp ?? id;
  const inputProps = { ...(cfg.props ?? {}), showSafeZone: false };
  const composition = await selectComposition({ serveUrl, id: compId, inputProps });
  if (qa) {
    const qaProps = { ...inputProps, showSafeZone: true };
    const qaComp = await selectComposition({ serveUrl, id: compId, inputProps: qaProps });
    for (const s of cfg.qa ?? []) {
      const out = path.join(root, `out/qa/${id}-${String(s).replace(".", "_")}s.png`);
      await renderStill({ composition: qaComp, serveUrl, output: out, frame: Math.min(Math.round(s * 30), qaComp.durationInFrames - 1), inputProps: qaProps, scale: 0.5 });
      console.log("QA", out);
    }
    continue;
  }
  if (cfg.portada !== undefined) {
    const out = path.join(root, `out/${id}-portada.png`);
    await renderStill({ composition, serveUrl, output: out, frame: Math.min(Math.round(cfg.portada * 30), composition.durationInFrames - 1), inputProps });
    console.log("Portada", out);
  }
  if (onlyStill) continue;
  const out = path.join(root, `out/${id}.mp4`);
  let last = -1;
  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    crf: 18,
    pixelFormat: "yuv420p",
    muted: !cfg.voz,
    audioCodec: "aac",
    audioBitrate: "192k",
    imageFormat: "jpeg",
    jpegQuality: 95,
    outputLocation: out,
    inputProps,
    concurrency: cfg.concurrency ?? null,
    onProgress: ({ progress }) => {
      const p = Math.floor(progress * 10);
      if (p !== last) { last = p; process.stdout.write(`${id} ${p * 10}%\n`); }
    },
  });
  console.log("Video", out);
}
