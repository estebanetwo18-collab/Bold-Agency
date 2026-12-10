"""Voz en off con Kokoro (TTS neuronal abierto, Apache 2.0, sin internet) + tiempos para las animaciones.

Requisitos: pip install kokoro-onnx soundfile · espeak-ng · kokoro-v1.0.onnx y voices-v1.0.bin
(https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0)
Uso:  python scripts/voz.py --modelos <carpeta con los 2 archivos> [--voz em_alex] [--velocidad 1.0] [ids...]
Salidas:
  public/voz/<id>.wav          pista de voz (48 kHz estéreo, −16 LUFS) que usa el render
  src/data/tiempos.json        inicio y duración de cada bloque; los videos se sincronizan con esto
"""
import argparse, json, os, subprocess, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INICIO = 0.25   # s antes de la primera frase
LEAD = 0.12     # la frase empieza un poco después del cambio visual
RESPIRO = 0.4   # silencio tras cada frase

def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], stdin=subprocess.DEVNULL).decode())

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--modelos", required=True)
    ap.add_argument("--voz", default="em_alex")
    ap.add_argument("--velocidad", type=float, default=1.0)
    ap.add_argument("ids", nargs="*")
    a = ap.parse_args()
    guiones = json.load(open(os.path.join(ROOT, "voz/guiones.json"), encoding="utf-8"))
    ids = a.ids or [k for k in guiones if not k.startswith("_")]
    tpath = os.path.join(ROOT, "src/data/tiempos.json")
    tiempos = json.load(open(tpath)) if os.path.exists(tpath) else {}
    os.makedirs(os.path.join(ROOT, "public/voz"), exist_ok=True)
    from kokoro_onnx import Kokoro
    import soundfile as sf
    k = Kokoro(os.path.join(a.modelos, "kokoro-v1.0.onnx"), os.path.join(a.modelos, "voices-v1.0.bin"))
    for vid in ids:
        tmp = tempfile.mkdtemp()
        t = INICIO
        bloques, partes = {}, []
        for i, b in enumerate(guiones[vid]):
            raw, cut = os.path.join(tmp, f"{i}.wav"), os.path.join(tmp, f"{i}c.wav")
            audio, sr = k.create(b["texto"], voice=a.voz, speed=b.get("velocidad", a.velocidad), lang="es-419")
            sf.write(raw, audio, sr)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
                            "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
                            cut], check=True, stdin=subprocess.DEVNULL)
            d = dur(cut)
            largo = max(b.get("min", 0), LEAD + d + RESPIRO)
            bloques[b["id"]] = {"inicio": round(t, 3), "dur": round(largo, 3), "voz": round(d, 3)}
            partes.append((t + LEAD, cut))
            print(f"{vid:28s} {b['id']:6s} {t:6.2f}s  dur {largo:4.2f}  voz {d:4.2f}  {b['texto']}")
            t += largo
        total = round(t + 0.2, 3)
        tiempos[vid] = {"total": total, "bloques": bloques}
        cmd = ["ffmpeg", "-v", "error", "-y"]
        for _, p in partes:
            cmd += ["-i", p]
        ch = ";".join(f"[{k}:a]aresample=48000,adelay={int(s*1000)}:all=1[a{k}]" for k, (s, _) in enumerate(partes))
        mix = "".join(f"[a{k}]" for k in range(len(partes)))
        fc = f"{ch};{mix}amix=inputs={len(partes)}:normalize=0,apad,atrim=0:{total},loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000,pan=stereo|c0=c0|c1=c0[o]"
        subprocess.run(cmd + ["-filter_complex", fc, "-map", "[o]", "-ar", "48000", os.path.join(ROOT, f"public/voz/{vid}.wav")], check=True, stdin=subprocess.DEVNULL)
        print(f"→ public/voz/{vid}.wav  total {total}s\n")
    json.dump(tiempos, open(tpath, "w"), indent=1, ensure_ascii=False)

main()
