"""Música de fondo original (sintetizada aquí, sin derechos de terceros) para cada video.

Cada video tiene su propio estilo, tempo y tonalidad. Las capas entran siguiendo los bloques
de la voz (src/data/tiempos.json), así la música "construye" junto con la animación.
Después se mezcla con la voz: la música baja sola cuando habla Josué (sidechain).

Uso:  python scripts/musica.py [ids...]      (requiere numpy, scipy, soundfile y ffmpeg)
Salidas:
  public/musica/<id>.wav   solo música (por si la quieren usar en CapCut)
  public/audio/<id>.wav    voz + música mezcladas: es lo que usa el render
"""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
rng = np.random.default_rng(7)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, "low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)


def tvec(d):
    return np.arange(int(d * SR)) / SR


# ---------- instrumentos ----------
def keys(f, d, vel=1.0, ratio=1.0, index=1.6, decay=1.2, bright=0.35):
    """Piano eléctrico / pluck FM suave"""
    t = tvec(d + decay * 1.5)
    env = (1 - np.exp(-t / 0.004)) * np.exp(-t / decay)
    I = index * np.exp(-t / (decay * 0.35))
    x = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * ratio * t))
    x += bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / (decay * 0.3))
    return vel * env * x


def marimba(f, d, vel=1.0):
    t = tvec(0.9)
    env = (1 - np.exp(-t / 0.002)) * np.exp(-t / 0.22)
    x = np.sin(2 * np.pi * f * t + 1.2 * np.exp(-t / 0.03) * np.sin(2 * np.pi * 4 * f * t))
    x += 0.25 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / 0.05)
    return vel * env * x


def pad(freqs, d, vel=1.0, cutoff=1400, attack=0.9, release=1.2):
    t = tvec(d + release)
    out = np.zeros_like(t)
    for f in freqs:
        for det in (-0.006, 0.0, 0.0065):
            ff = f * (1 + det)
            ph = rng.uniform(0, 2 * np.pi)
            for n in range(1, 14):
                if ff * n > 6000:
                    break
                out += np.sin(2 * np.pi * ff * n * t + ph * n) / n
    out = lp(out, cutoff)
    env = np.minimum(1, t / attack) * np.where(t > d, np.exp(-(t - d) / (release / 3)), 1)
    return vel * out * env / (len(freqs) * 6)


def bass(f, d, vel=1.0):
    t = tvec(d + 0.15)
    env = (1 - np.exp(-t / 0.01)) * np.where(t > d, np.exp(-(t - d) / 0.05), 1) * np.exp(-t / 2.5)
    return vel * env * (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t))


def kick(vel=1.0):
    t = tvec(0.45)
    f = 45 + 75 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return vel * np.sin(ph) * np.exp(-t / 0.16) * (1 - np.exp(-t / 0.002))


def hat(vel=1.0, dec=0.035):
    t = tvec(0.15)
    return vel * hp(rng.standard_normal(len(t)), 7500) * np.exp(-t / dec)


def shaker(vel=1.0):
    t = tvec(0.15)
    env = (1 - np.exp(-t / 0.012)) * np.exp(-t / 0.05)
    return vel * bp(rng.standard_normal(len(t)), 4500, 9500) * env


def swell(d, vel=1.0):
    """ruido suave que crece (transición hacia el cierre)"""
    t = tvec(d)
    x = bp(rng.standard_normal(len(t)), 800, 6000)
    return vel * x * (t / d) ** 2.5


class Track:
    def __init__(self, dur):
        self.L = np.zeros(int((dur + 4) * SR))
        self.R = np.zeros_like(self.L)
        self.dur = dur

    def add(self, x, at, pan=0.0, gain=1.0):
        i = int(at * SR)
        if i >= len(self.L):
            return
        x = x[: len(self.L) - i] * gain
        self.L[i : i + len(x)] += x * np.cos((pan + 1) * np.pi / 4)
        self.R[i : i + len(x)] += x * np.sin((pan + 1) * np.pi / 4)

    def render(self, wet=0.22, fade=1.8):
        ir_t = tvec(2.4)
        irs = [lp(rng.standard_normal(len(ir_t)), 5000) * np.exp(-ir_t / 0.55) for _ in range(2)]
        irs = [ir / np.sqrt(np.sum(ir ** 2)) for ir in irs]
        L = self.L + wet * fftconvolve(self.L, irs[0])[: len(self.L)]
        R = self.R + wet * fftconvolve(self.R, irs[1])[: len(self.R)]
        n = int(self.dur * SR)
        L, R = L[:n], R[:n]
        env = np.ones(n)
        k = int(fade * SR)
        env[-k:] = np.linspace(1, 0, k) ** 1.5
        env[: int(0.05 * SR)] = np.linspace(0, 1, int(0.05 * SR))
        st = np.stack([L * env, R * env], 1)
        return st / (np.max(np.abs(st)) + 1e-9) * 0.89


# ---------- utilidades de arreglo ----------
def chord_notes(root, kind):
    iv = {"maj": [0, 4, 7], "min": [0, 3, 7], "maj7": [0, 4, 7, 11], "min7": [0, 3, 7, 10], "sus2": [0, 2, 7], "add9": [0, 4, 7, 14]}[kind]
    return [root + i for i in iv]


def nivel(t, entradas):
    """cuántas capas activas a tiempo t según los segundos de entrada"""
    return sum(1 for e in entradas if t >= e)


# ---------- estilos ----------
def estilo_construccion(T, dur):
    """Video 1: cálido y optimista, crece etapa por etapa. Re mayor, 100 BPM."""
    bpm, beat = 100, 60 / 100
    prog = [(50, "add9"), (57, "maj"), (59, "min7"), (55, "maj7")]  # D A Bm G
    b = T["bloques"]
    e = [b[k]["inicio"] for k in ("e1", "e2", "e3", "e4", "e5")]
    fin = b["final"]["inicio"]
    tr = Track(dur)
    bar = 4 * beat
    nb = int(dur / bar) + 1
    for i in range(nb):
        t0 = i * bar
        root, kind = prog[i % 4]
        notes = chord_notes(root, kind)
        tr.add(pad([hz(n + 12) for n in notes], bar, cutoff=1100 + 500 * nivel(t0, e) / 5), t0, gain=0.55)
        # arpegio que se vuelve más denso con cada etapa
        lvl = nivel(t0, e + [fin])
        step = beat / 2 if lvl >= 2 else beat
        arp = [notes[0] + 24, notes[1] + 24, notes[2] + 24, notes[1] + 24 + 12 if lvl >= 4 else notes[2] + 24]
        k = 0
        s = 0.0
        while s < bar - 1e-6:
            n = arp[k % len(arp)]
            tr.add(keys(hz(n), 0.4, 0.5, decay=0.7), t0 + s, pan=-0.35 if k % 2 else 0.35, gain=0.32)
            s += step
            k += 1
        if t0 >= e[0]:
            tr.add(bass(hz(root - 12), bar * 0.95), t0, gain=0.5)
        if t0 >= e[1]:
            for q in range(4):
                tr.add(kick(0.8 if q in (0, 2) else 0.0), t0 + q * beat, gain=0.55)
        if t0 >= e[2]:
            for q in range(8):
                tr.add(hat(0.25 if q % 2 else 0.12), t0 + q * beat / 2, pan=0.4, gain=0.35)
    tr.add(swell(1.6, 0.5), fin - 1.6, gain=0.25)
    tr.add(keys(hz(74), 3, 0.6, decay=2.5), fin, gain=0.35)
    return tr.render()


def estilo_dinero(T, dur):
    """Video 2: pensativo, pulso de reloj. La menor, 92 BPM."""
    beat = 60 / 92
    prog = [(57, "min7"), (53, "maj7"), (48, "maj"), (55, "sus2")]  # Am F C G
    b = T["bloques"]
    s1, pida, fin = b["s1"]["inicio"], b["pida"]["inicio"], b["final"]["inicio"]
    tr = Track(dur)
    bar = 4 * beat
    for i in range(int(dur / bar) + 1):
        t0 = i * bar
        root, kind = prog[i % 4]
        notes = chord_notes(root, kind)
        tr.add(pad([hz(n + 12) for n in notes], bar, cutoff=900 if t0 < pida else 1500), t0, gain=0.6)
        for q in range(8):
            t = t0 + q * beat / 2
            tr.add(hat(0.22, dec=0.02), t, pan=0.5, gain=0.3)  # tic-tac
            if t >= s1:
                tr.add(bass(hz(root - 12 if q % 2 == 0 else root), beat / 2 * 0.8, 0.7), t, gain=0.4)
        if t0 >= pida:
            for q, n in enumerate([notes[0] + 24, notes[2] + 24, notes[1] + 24, notes[2] + 24]):
                tr.add(keys(hz(n), 0.5, 0.5, ratio=3.5, index=0.9, decay=0.6, bright=0.1), t0 + q * beat, pan=-0.3, gain=0.3)
        if t0 >= s1 and t0 < fin:
            tr.add(kick(0.6), t0, gain=0.45)
    tr.add(swell(1.4, 0.5), fin - 1.4, gain=0.22)
    tr.add(keys(hz(69), 3, 0.6, decay=2.5), fin, gain=0.35)
    return tr.render()


def estilo_recorrido(T, dur):
    """Video 3: viaje en movimiento, secuencia constante. Fa mayor, 112 BPM."""
    beat = 60 / 112
    prog = [(53, "maj7"), (55, "add9"), (57, "min7"), (48, "sus2")]  # Fmaj7 G Am C
    b = T["bloques"]
    ps = [b[f"p{i}"]["inicio"] for i in range(1, 6)]
    fin = b["final"]["inicio"]
    tr = Track(dur)
    bar = 4 * beat
    for i in range(int(dur / bar) + 1):
        t0 = i * bar
        root, kind = prog[i % 4]
        notes = chord_notes(root, kind)
        tr.add(pad([hz(n + 12) for n in notes], bar, cutoff=1300), t0, gain=0.5)
        seq = [notes[0] + 24, notes[2] + 24, notes[1] + 36, notes[2] + 24]
        dens = 4 if t0 >= ps[1] else 2
        for q in range(4 * dens):
            tr.add(keys(hz(seq[q % 4]), 0.2, 0.45, ratio=2, index=1.0, decay=0.35, bright=0.15), t0 + q * beat / dens, pan=np.sin(q) * 0.5, gain=0.26)
        if t0 >= ps[0]:
            tr.add(bass(hz(root - 12), bar * 0.95), t0, gain=0.45)
        if t0 >= ps[2] and t0 < fin:
            for q in range(4):
                tr.add(kick(0.6), t0 + q * beat, gain=0.42)
        if t0 >= ps[3]:
            for q in range(8):
                tr.add(shaker(0.6 if q % 2 else 0.3), t0 + q * beat / 2, pan=-0.4, gain=0.35)
    tr.add(swell(1.6, 0.5), fin - 1.6, gain=0.25)
    tr.add(keys(hz(77), 3, 0.6, decay=2.5), fin, gain=0.35)
    return tr.render()


def estilo_mitos(T, dur):
    """Video 4: curioso y ligero, marimba con swing. Sol mayor, 96 BPM."""
    beat = 60 / 96
    prog = [(55, "maj"), (52, "min7"), (48, "maj7"), (50, "sus2")]  # G Em C D
    b = T["bloques"]
    reales = [b[f"r{i}"]["inicio"] for i in (1, 2, 3)]
    m1, fin = b["m1"]["inicio"], b["final"]["inicio"]
    tr = Track(dur)
    bar = 4 * beat
    swing = beat * 0.17
    for i in range(int(dur / bar) + 1):
        t0 = i * bar
        root, kind = prog[i % 4]
        notes = chord_notes(root, kind)
        tr.add(pad([hz(n + 12) for n in notes], bar, cutoff=1000, vel=0.9), t0, gain=0.45)
        pat = [0, 2, 1, 2, 0, 2, 1, 3]
        for q in range(8):
            t = t0 + q * beat / 2 + (swing if q % 2 else 0)
            n = (notes + [notes[0] + 12])[pat[q]] + 24
            if q in (0, 3, 4, 6) or t0 >= m1:
                tr.add(marimba(hz(n), 0.3, 0.55), t, pan=-0.3 if q % 2 else 0.3, gain=0.42)
        if t0 >= m1:
            tr.add(bass(hz(root - 12), beat * 1.5), t0, gain=0.42)
            tr.add(bass(hz(root - 12), beat * 1.0), t0 + 2.5 * beat, gain=0.35)
            for q in range(4):
                tr.add(shaker(0.5), t0 + q * beat + beat / 2 + swing, pan=0.45, gain=0.3)
    # pequeño "acierto" brillante cuando se voltea cada tarjeta a REALIDAD
    for r in reales:
        for k, n in enumerate([79, 83, 86]):
            tr.add(keys(hz(n), 0.6, 0.45, ratio=3.5, index=0.7, decay=0.9, bright=0.1), r + k * 0.06, pan=0.2, gain=0.22)
    tr.add(swell(1.4, 0.5), fin - 1.4, gain=0.22)
    tr.add(keys(hz(79), 3, 0.6, decay=2.5), fin, gain=0.35)
    return tr.render()


ESTILOS = {
    "casa-por-etapas": estilo_construccion,
    "casa-por-etapas-con-obra": estilo_construccion,
    "a-donde-va-su-dinero": estilo_dinero,
    "anteproyecto-a-entrega": estilo_recorrido,
    "mitos-y-realidades": estilo_mitos,
    "obra-josue-san-ramon": estilo_construccion,
}

# Videos con audio grabado en obra (no ElevenLabs): tiempos fijos para la música
# y la voz sale del clip original (ver scripts/audio_obra.sh)
EXTRA = {
    "obra-josue-san-ramon": {
        "total": 48.2,
        "bloques": {**{f"e{i+1}": {"inicio": x} for i, x in enumerate([3.0, 8.2, 18.3, 30.1, 41.9])}, "final": {"inicio": 44.6}},
    },
}

# Nivel de la música: sutil, por debajo de la voz (la voz está a −16 LUFS)
MUSICA_LUFS = -27


def main():
    ids = sys.argv[1:] or list(ESTILOS)
    tiempos = {**json.load(open(os.path.join(ROOT, "src/data/tiempos.json"))), **EXTRA}
    os.makedirs(os.path.join(ROOT, "public/musica"), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "public/audio"), exist_ok=True)
    for vid in ids:
        T = tiempos[vid]
        dur = T["total"]
        st = ESTILOS[vid](T, dur)
        raw = os.path.join(ROOT, f"public/musica/{vid}.raw.wav")
        sf.write(raw, st.astype(np.float32), SR)
        mus = os.path.join(ROOT, f"public/musica/{vid}.wav")
        lufs = MUSICA_LUFS - (2 if vid in EXTRA else 0)  # audio de obra trae ruido: música un poco más baja
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"loudnorm=I={lufs}:TP=-3:LRA=11", "-ar", str(SR), mus], check=True, stdin=subprocess.DEVNULL)
        os.remove(raw)
        voz = os.path.join(ROOT, f"public/voz/{vid}.wav")
        out = os.path.join(ROOT, f"public/audio/{vid}.wav")
        # la música baja ~6 dB mientras habla la voz (sidechain) y se mezcla
        fc = (
            "[1:a]asplit=2[v1][v2];"
            "[0:a][v1]sidechaincompress=threshold=0.03:ratio=4:attack=15:release=450:makeup=1[m];"
            "[m][v2]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[o]"
        )
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mus, "-i", voz, "-filter_complex", fc, "-map", "[o]", "-ar", str(SR), out], check=True, stdin=subprocess.DEVNULL)
        print(f"{vid}: {dur:.1f}s → public/musica/{vid}.wav + public/audio/{vid}.wav")


if __name__ == "__main__":
    main()
