"""The hand-pump sample's soundtrack (labs; no channel uses it).

Speaks the six Hindi lines with Kokoro, sets each scene's length from its line, and mixes voice, a
synthesized music bed (ducked under the voice), a whoosh on every whip and the pump's own sounds.
Writes remotion/public/labs/handpump/audio.wav and remotion/src/labs/handpump/timing.json (the
composition reads its scene lengths and whip frames from it).

The first word: Kokoro starts speech ~16 ms into a clip with no breath, and our usual trim keeps only
20 ms before it, so a line opens on a hard, rushed consonant (worse at 1.5x). Here each line is
spoken after a leading ". " (the model takes a natural pause, then a softer onset), the clip keeps
140 ms before the first sound with a 25 ms fade-in, and the whole narration runs at 1.15x.

Run: E:/venvs/fsb-py312/Scripts/python.exe channels/_labs/hindi-engineering-3d/build_audio.py
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
from scipy.signal import resample_poly

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))
from renderer.engine import audio, music, voice  # noqa: E402

FPS = 30
VOICE = "hm_omega"
SPEED = 1.15
PRE = 0.25    # seconds of picture before a line starts (the cut lands, then the voice)
POST = 0.3    # seconds after a line ends before the next scene

# scene → its line; `min` is the shortest the scene may be (its choreography needs that long)
SCENES = [
    {"id": "A", "min": 5.0, "seg": [0, 180], "cuts": [1 / 3, 2 / 3], "text": "बिना बिजली के, ये हैंडपंप ज़मीन के बहुत नीचे से पानी कैसे खींच लाता है?"},
    {"id": "B", "min": 4.2, "seg": [0, 150], "cuts": [0.5], "text": "पहले कुएँ से रस्सी और बाल्टी खींचनी पड़ती थी, हर बाल्टी पर पूरी ताक़त।"},
    {"id": "C", "min": 5.0, "seg": [0, 180], "cuts": [80 / 180], "text": "हैंडपंप का पाइप सीधा नीचे, पानी वाली परत तक जाता है। असली काम वहीं होता है।"},
    {"id": "D1", "min": 3.0, "seg": [0, 90], "cuts": [0.5], "text": "हैंडल दबाओ, तो पिस्टन उठता है, और नीचे का वाल्व खुलकर पानी अंदर खींच लेता है।"},
    {"id": "D2", "min": 3.0, "seg": [90, 180], "cuts": [0.5], "text": "हैंडल उठाओ, तो नीचे का वाल्व बंद, और पिस्टन का वाल्व पानी को ऊपर जाने देता है।"},
    {"id": "D3", "min": 4.0, "seg": [180, 360], "cuts": [0.5], "text": "हर बार पानी थोड़ा और ऊपर चढ़ता है।"},
    {"id": "E", "min": 4.0, "seg": [0, 150], "cuts": [0.5], "text": "और फिर, धार निकल पड़ती है!"},
]

def speak(text: str) -> np.ndarray:
    """One line at SPEED with a soft, unrushed start; mono at audio.SR."""
    eng = voice._engine()
    parts = []
    for i, chunk in enumerate(voice.hindi_chunks(text)):
        s, sr, _ = eng.create_timed((". " if i == 0 else "") + chunk.replace("।", "."), voice=VOICE, speed=SPEED, lang="hi")
        parts.append(np.asarray(s, dtype=np.float64))
    x = np.concatenate(parts)
    loud = np.flatnonzero(np.abs(x) > 0.01)
    a = max(0, loud[0] - int(0.14 * sr))
    b = min(len(x), loud[-1] + int(0.12 * sr))
    x = x[a:b]
    fade = int(0.025 * sr)
    x[:fade] *= np.linspace(0, 1, fade)
    x[-fade:] *= np.linspace(1, 0, fade)
    return resample_poly(x, audio.SR, sr)


def at(tm: dict, t: float) -> float:
    """output seconds of choreography frame t in scene tm (its seg stretched to its frames)"""
    s0, s1 = tm["seg"]
    return (tm["from"] + (t - s0) * tm["frames"] / (s1 - s0)) / FPS


def wind(rng: np.random.Generator, dur: float) -> np.ndarray:
    """open-air ambience: a soft low wind that swells and falls"""
    n = rng.standard_normal(int(dur * audio.SR))
    t = audio.tarr(dur)
    swell = 0.6 + 0.4 * np.sin(2 * np.pi * t / 5.3 + rng.uniform(0, 6)) * np.sin(2 * np.pi * t / 2.9)
    return audio.lp(audio.hp(n, 90), 420) * swell * 0.5


def bird(rng: np.random.Generator) -> np.ndarray:
    """a distant two-note chirp"""
    out = []
    for _ in range(int(rng.integers(2, 4))):
        d = rng.uniform(0.05, 0.09)
        t = audio.tarr(d)
        f0, f1 = rng.uniform(2600, 3400), rng.uniform(3600, 4600)
        ph = 2 * np.pi * np.cumsum(np.linspace(f0, f1, len(t))) / audio.SR
        out += [np.sin(ph) * np.sin(np.pi * t / d) ** 2, np.zeros(int(audio.SR * rng.uniform(0.03, 0.07)))]
    return np.concatenate(out) * 0.5


def pour(rng: np.random.Generator, dur: float) -> np.ndarray:
    """water falling into a steel bucket: a bright hiss with a flutter"""
    n = rng.standard_normal(int(dur * audio.SR))
    t = audio.tarr(dur)
    flutter = 0.75 + 0.25 * np.abs(np.sin(2 * np.pi * 7.3 * t) * np.sin(2 * np.pi * 3.1 * t + 1))
    return audio.lp(audio.hp(n, 700), 5200) * flutter * 0.35


def clank(rng: np.random.Generator) -> np.ndarray:
    """the handle bottoming out: a dull iron knock"""
    t = audio.tarr(0.18)
    body = np.sin(2 * np.pi * 180 * t) * np.exp(-t * 32) + 0.4 * np.sin(2 * np.pi * 410 * t) * np.exp(-t * 45)
    return body + audio.lp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 90) * 0.3


def clack(rng: np.random.Generator, pitch: float = 1.0) -> np.ndarray:
    """a rubber valve flap slapping on its seat under water"""
    t = audio.tarr(0.1)
    return (np.sin(2 * np.pi * 240 * pitch * t) * np.exp(-t * 60) + audio.lp(rng.standard_normal(len(t)), 1800) * np.exp(-t * 120) * 0.5)


def bubble(rng: np.random.Generator) -> np.ndarray:
    """one bubble: a short rising blip"""
    d = rng.uniform(0.03, 0.07)
    t = audio.tarr(d)
    f = rng.uniform(350, 700) * (1 + 1.5 * t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / audio.SR) * np.exp(-t / d * 3)


def sound_design(mix: audio.Mixer, timing: list[dict], total: float) -> None:
    rng = mix.rng
    by = {tm["id"]: tm for tm in timing}
    # whips: at every view change
    whips = [tm["from"] for tm in timing[1:] if tm["id"] not in ("D2", "D3")] + [c for tm in timing for c in tm["cuts"]]
    for w in whips:
        mix.place_out(audio.sfx_whoosh(rng, 0.4), w / FPS - 0.2, 0.6)
    # outdoors (village, well, the surface in the cut-away): wind and the odd bird
    for sid in ("A", "B", "C", "E"):
        tm = by[sid]
        dur = tm["frames"] / FPS
        mix.place_out(wind(rng, dur) * np.minimum(1, np.minimum(audio.tarr(dur), dur - audio.tarr(dur)) / 0.3), tm["from"] / FPS, 0.22)
        for _ in range(2):
            mix.place_out(bird(rng), tm["from"] / FPS + rng.uniform(0.3, max(0.4, dur - 0.6)), 0.05, rng.uniform(-0.7, 0.7))
    # water pouring into the bucket wherever it runs (A, E), the rush as it first breaks out (E)
    a, e = by["A"], by["E"]
    mix.place_out(pour(rng, a["frames"] / FPS), a["from"] / FPS, 0.3, 0.2)
    mix.place_out(pour(rng, e["frames"] / FPS - 0.2), e["from"] / FPS + 0.2, 0.34, 0.2)
    mix.place_out(audio.sfx_rush(rng, 1.6), e["from"] / FPS + 0.1, 0.45)
    # the handle: a knock at the bottom of every stroke (A period 34, C 40, E 34 phase 17)
    for tm, period, bottom in ((a, 34, 17), (by["C"], 40, 20), (e, 34, 0)):
        s0, s1 = tm["seg"]
        k = s0 - (s0 - bottom) % period + period
        while k < s1:
            mix.place_out(clank(rng), at(tm, k), 0.28, -0.25)
            k += period
    # the cut-away: valves slap open/shut at each turn of the stroke, bubbles while water is drawn in
    for sid, period, off in (("D1", 30, 0), ("D2", 30, 0), ("D3", 28, 180)):
        tm = by[sid]
        s0, s1 = tm["seg"]
        k = s0 - (s0 - off) % period
        while k < s1:
            top, bot = k, k + period / 2      # top: the push starts (foot valve opens); bottom: the lift starts (piston valve opens)
            for tt, pitch in ((top, 1.0), (bot, 1.35)):
                if s0 <= tt < s1:
                    mix.place_out(clack(rng, pitch), at(tm, tt), 0.42 if sid != "D3" else 0.25)
            for _ in range(5 if sid != "D3" else 3):
                tt = top + rng.uniform(0.1, 0.45) * period
                if s0 <= tt < s1:
                    mix.place_out(bubble(rng), at(tm, tt), 0.12, rng.uniform(-0.4, 0.4))
            k += period


def main() -> None:
    lines = [speak(s["text"]) for s in SCENES]
    t = 0.0
    timing = []
    for s, v in zip(SCENES, lines):
        dur = max(s["min"], PRE + len(v) / audio.SR + POST)
        frames = int(round(dur * FPS))
        start = int(round(t * FPS))
        timing.append({"id": s["id"], "from": start, "frames": frames, "seg": s["seg"], "cuts": [start + int(round(c * frames)) for c in s["cuts"]],
                       "voiceAt": round(t + PRE, 3), "voiceSec": round(len(v) / audio.SR, 3)})
        t += frames / FPS
    total = t
    mix = audio.Mixer(total + 0.1, seed=20261129)
    for tm, v in zip(timing, lines):
        mix.place_out(v * 0.95, tm["voiceAt"])
    # no music (owner, 2026-11-29): the machine's own sounds carry the gaps
    sound_design(mix, timing, total)
    out = ROOT / "remotion" / "public" / "labs" / "handpump"
    out.mkdir(parents=True, exist_ok=True)
    mix.write_wav(out / "audio.wav")
    pk, mean = mix.levels()
    (ROOT / "remotion" / "src" / "labs" / "handpump" / "timing.json").write_text(json.dumps({"fps": FPS, "total": int(round(total * FPS)), "scenes": timing}, indent=2), encoding="utf-8")
    print(f"total {total:.2f}s, peak {pk:.1f} dB, mean {mean:.1f} dB")
    for tm in timing:
        print(tm)


if __name__ == "__main__":
    main()
