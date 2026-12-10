"""Usa voces grabadas (p. ej. ElevenLabs) en lugar de la voz sintética.

Entrada: voz/elevenlabs/<video>.mp3 con todas las frases del guion en orden (con pausas entre ellas).
Corta cada frase (marcas de tiempo por palabra de Whisper + silencios), y genera como voz.py:
  public/voz/<video>.wav  y  src/data/tiempos.json
Uso: python scripts/voz_grabada.py [ids...]   (requiere faster-whisper y soundfile)
"""
import json, os, re, subprocess, sys, tempfile, unicodedata
import numpy as np, soundfile as sf
from faster_whisper import WhisperModel

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INICIO, LEAD, RESPIRO = 0.25, 0.12, 0.4

def norm(w):
    w = unicodedata.normalize("NFD", w.lower())
    return re.sub(r"[^a-z0-9ñ]", "", "".join(c for c in w if unicodedata.category(c) != "Mn"))

def silencios(path):
    out = subprocess.run(["ffmpeg", "-i", path, "-af", "silencedetect=noise=-38dB:d=0.12", "-f", "null", "-"],
                         capture_output=True, text=True, stdin=subprocess.DEVNULL).stderr
    ini = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
    fin = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    return list(zip(ini, fin))

def main():
    guiones = json.load(open(os.path.join(ROOT, "voz/guiones.json"), encoding="utf-8"))
    ids = sys.argv[1:] or [k for k in guiones if not k.startswith("_")]
    tpath = os.path.join(ROOT, "src/data/tiempos.json")
    tiempos = json.load(open(tpath))
    model = WhisperModel("small", device="cpu", compute_type="int8")
    for vid in ids:
        src = os.path.join(ROOT, f"voz/elevenlabs/{vid}.mp3")
        tmp = tempfile.mkdtemp()
        wav = os.path.join(tmp, "full.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ac", "1", "-ar", "48000", wav], check=True, stdin=subprocess.DEVNULL)
        audio, sr = sf.read(wav, dtype="float32")
        idx = np.round(np.arange(0, len(audio), sr / 16000)).astype(int)
        segs, _ = model.transcribe(audio[idx[idx < len(audio)]], language="es", word_timestamps=True)
        words = [w for s in segs for w in s.words]
        bloques = guiones[vid]
        # alineación palabra por palabra (difflib) entre el guion y lo reconocido
        import difflib
        gw, gblk = [], []
        for i, bb in enumerate(bloques):
            for x in bb["texto"].split():
                if norm(x):
                    gw.append(norm(x)); gblk.append(i)
        rw = [norm(w.word) for w in words]
        mapa = {}
        for blk in difflib.SequenceMatcher(None, gw, rw, autojunk=False).get_matching_blocks():
            for j in range(blk.size):
                mapa[blk.a + j] = blk.b + j
        dur_total = len(audio) / sr
        # envolvente de energía (ventanas de 10 ms, suavizada a 50 ms)
        hop = int(0.01 * sr)
        nfr = len(audio) // hop
        en = np.sqrt(np.mean(audio[: nfr * hop].reshape(nfr, hop) ** 2, axis=1))
        en = np.convolve(en, np.ones(5) / 5, mode="same")
        cortes = []
        for i in range(1, len(bloques)):
            g0 = gblk.index(i)
            r = next((mapa[g] - (g - g0) for g in range(g0, len(gw)) if g in mapa), None)
            r = max(1, min(r if r is not None else 1, len(words) - 1))
            a0, a1 = words[r - 1].end, words[r].start
            lo, hi = min(a0, a1) - 0.3, max(a0, a1) + 0.3
            if cortes:
                lo = max(lo, cortes[-1] + 0.3)
            f0, f1 = int(lo / 0.01), max(int(lo / 0.01) + 1, int(hi / 0.01))
            k = f0 + int(np.argmin(en[f0:f1]))
            cortes.append(k * 0.01 + 0.005)
        ref = np.percentile(en, 90)
        print(f"{vid}: energía en cada corte (dB bajo la voz):", " ".join(f"{20*np.log10(en[int(c/0.01)]/ref+1e-9):.0f}" for c in cortes))
        lims = [0.0] + cortes + [dur_total]
        t = INICIO
        partes, bl = [], {}
        for i, b in enumerate(bloques):
            cut = os.path.join(tmp, f"{i}.wav")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-ss", f"{lims[i]:.3f}", "-to", f"{lims[i+1]:.3f}", "-af",
                            "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.06,areverse,afade=t=in:d=0.015,areverse,afade=t=in:d=0.04,areverse",
                            cut], check=True, stdin=subprocess.DEVNULL)
            d = sf.info(cut).duration
            largo = max(b.get("min", 0), LEAD + d + RESPIRO)
            bl[b["id"]] = {"inicio": round(t, 3), "dur": round(largo, 3), "voz": round(d, 3)}
            partes.append((t + LEAD, cut))
            ca, csr = sf.read(cut, dtype="float32")
            ci = np.round(np.arange(0, len(ca), csr / 16000)).astype(int)
            seg_txt = " ".join(x.text.strip() for x in model.transcribe(ca[ci[ci < len(ca)]], language="es")[0])
            print(f"{vid:26s} {b['id']:6s} {t:6.2f}s voz {d:4.2f} | guion: {b['texto']}\n{'':41s}| oído:  {seg_txt}")
            t += largo
        total = round(t + 0.2, 3)
        tiempos[vid] = {"total": total, "bloques": bl}
        cmd = ["ffmpeg", "-v", "error", "-y"] + sum((["-i", p] for _, p in partes), [])
        ch = ";".join(f"[{k}:a]aresample=48000,adelay={int(s*1000)}:all=1[a{k}]" for k, (s, _) in enumerate(partes))
        mix = "".join(f"[a{k}]" for k in range(len(partes)))
        fc = f"{ch};{mix}amix=inputs={len(partes)}:normalize=0,apad,atrim=0:{total},loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000,pan=stereo|c0=c0|c1=c0[o]"
        subprocess.run(cmd + ["-filter_complex", fc, "-map", "[o]", "-ar", "48000", os.path.join(ROOT, f"public/voz/{vid}.wav")], check=True, stdin=subprocess.DEVNULL)
        print(f"→ {vid}: {total}s\n")
    json.dump(tiempos, open(tpath, "w"), indent=1, ensure_ascii=False)

main()
