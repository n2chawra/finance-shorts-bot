"""'How the Bicycle Was Actually Invented' (Kaise Chalta Hai, made by hand 2026-11-29): voice, timing and sound.

One bicycle rides down a country lane and turns into each next version on the line that names it. No music, no
whooshes (owner, 2026-11-29): wheels on gravel at the bike's speed, the wooden bike's rattle, the chain's buzz,
the penny-farthing's near-fall, the tyre's hiss, a bell at the end.
Writes remotion/public/labs/bicycle/audio.wav and remotion/src/labs/bicycle/timing.json.

Run: E:/venvs/fsb-py312/Scripts/python.exe channels/_labs/bicycle/build_audio.py
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(HERE.parent / "hindi-engineering-3d"))
from renderer.engine import audio  # noqa: E402
from build_audio import bird, speak, wind  # noqa: E402

FPS = 30
PRE, POST = 0.2, 0.35
FX_UNDER = 20.0   # dB the effects sit under the voice (the pipeline's own videos: 13-21; the render refuses under 10)
LINES = [   # re-cut 2026-11-29 to the channel's pace: short lines, one idea and one event each (pace.maxLineSec 4.5)
    ("hook", 2.6, "पहली साइकिल में पैडल ही नहीं थे!"),
    ("drais", 3.0, "अठारह सौ सत्रह, जर्मनी: पैरों से धक्का देकर चलो।"),
    ("bone", 2.6, "फिर आगे के पहिये पर पैडल लगे।"),
    ("bone2", 3.0, "पर पैडल का एक चक्कर, यानी पहिये का भी एक।"),
    ("penny", 2.6, "तो पहिया बड़ा करो, रफ़्तार बढ़ाओ!"),
    ("fall", 3.0, "पर ज़रा सा झटका, और सवार सीधा आगे!"),
    ("chain", 2.4, "अठारह सौ पचासी: चेन आई।"),
    ("gears", 3.4, "आगे बड़ा गियर, पीछे छोटा: पहिया कई गुना तेज़।"),
    ("tyre", 2.6, "अठारह सौ अट्ठासी: हवा भरे टायर।"),
    ("payoff", 2.6, "और यही है आज की साइकिल!"),
]
# the bicycle's version through the story (0 running machine, 1 boneshaker, 2 penny-farthing, 3 safety, 4 today)
MORPH = {"hook": (4, 0, 0.62, 1.0), "drais": (0, 0, 0, 1), "bone": (0, 1, 0.1, 0.55), "bone2": (1, 1, 0, 1),
         "penny": (1, 2, 0.05, 0.5), "fall": (2, 2, 0, 1), "chain": (2, 3, 0.05, 0.55), "gears": (3, 3, 0, 1),
         "tyre": (3, 4, 0.15, 0.6), "payoff": (4, 4, 0, 1)}
SPEED = [1.7, 2.3, 3.0, 3.4, 3.8]   # metres a second per version


def smooth(t: float) -> float:
    t = min(1.0, max(0.0, t))
    return t * t * (3 - 2 * t)


def stage(timing: list[dict], f: float) -> float:
    for tm in timing:
        if f < tm["from"] + tm["frames"] or tm is timing[-1]:
            a, b, u0, u1 = MORPH[tm["id"]]
            u = (f - tm["from"]) / tm["frames"]
            return a + (b - a) * smooth((u - u0) / max(1e-6, u1 - u0))
    return 4.0


def speed(s: float) -> float:
    i = min(3, int(s))
    return SPEED[i] + (SPEED[i + 1] - SPEED[i]) * (s - i)


def noise(rng: np.random.Generator, dur: float) -> np.ndarray:
    return rng.standard_normal(int(round(dur * audio.SR)))


def main() -> None:
    voices = [speak(text) for _, _, text in LINES]
    t, timing = 0.0, []
    for (lid, mn, _), v in zip(LINES, voices):
        dur = max(mn, PRE + len(v) / audio.SR + POST)
        frames = int(round(dur * FPS))
        timing.append({"id": lid, "from": int(round(t * FPS)), "frames": frames, "voiceAt": round(t + PRE, 3), "voiceSec": round(len(v) / audio.SR, 3)})
        t += frames / FPS
    total = t
    # voice and effects on their own tracks, balanced at the end: the voice always carries (owner, 2026-11-29:
    # the first mix sat the wheel and chain noise 9 dB under the narration and drowned it)
    vo = audio.Mixer(total + 0.1, seed=1)
    mix = audio.Mixer(total + 0.1, seed=20261131)
    n = mix.n
    rng = mix.rng
    for tm, v in zip(timing, voices):
        vo.place_out(v * 0.95, tm["voiceAt"])
    by = {tm["id"]: tm for tm in timing}
    at = lambda lid, u: (by[lid]["from"] + u * by[lid]["frames"]) / FPS   # noqa: E731
    # per-sample version and speed
    tt = np.arange(n) / audio.SR
    s = np.array([stage(timing, x * FPS) for x in tt[:: audio.SR // 100]])
    s = np.interp(tt, tt[:: audio.SR // 100][: len(s)], s)
    v = np.array([speed(x) for x in s[:: audio.SR // 100]])
    v = np.interp(tt, tt[:: audio.SR // 100][: len(v)], v)
    # wheels on the gravel lane: louder and brighter with speed; iron-banded wooden wheels rattle more
    roll = audio.lp(rng.standard_normal(n), 900) * 0.5 + audio.lp(audio.hp(rng.standard_normal(n), 1500), 5000) * 0.12
    wood = np.clip(1.6 - s, 0, 1)
    mix.add_bed(roll * (0.12 + 0.05 * v) * (1 + 0.8 * wood))
    rattle = audio.lp(audio.hp(rng.standard_normal(n), 600), 3000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 7 * tt)))
    mix.add_bed(rattle * 0.06 * wood)
    # the chain: a soft buzz at the links' rate once the chain is on
    chain = np.clip((s - 2.4) / 0.6, 0, 1)
    buzz = audio.lp(audio.hp(rng.standard_normal(n), 2500), 7000) * (0.6 + 0.4 * np.sin(2 * np.pi * 21 * tt))
    mix.add_bed(buzz * 0.05 * chain)
    # outdoors
    mix.place_out(wind(rng, total) , 0, 0.12)
    for x in (0.8, at("drais", 0.5), at("gears", 0.6), at("payoff", 0.3)):
        mix.place_out(bird(rng), x, 0.05, rng.uniform(-0.6, 0.6))
    # the morphs: a soft creak and click as each version forms
    for lid in ("bone", "penny", "chain", "tyre"):
        a, b, u0, u1 = MORPH[lid]
        mix.place_out(audio.sfx_creak(rng, 0.5), at(lid, u0 + 0.05), 0.18)
        mix.place_out(audio.sfx_tick(rng), at(lid, u1), 0.3)
    a, b, u0, u1 = MORPH["hook"]
    mix.place_out(audio.sfx_swell(rng, 1.0), at("hook", u0 - 0.05), 0.2)
    # the penny-farthing pitches forward: a jolt and a thud as it slams back
    mix.place_out(audio.sfx_thud(rng), at("fall", 0.32), 0.5)
    mix.place_out(audio.sfx_thud(rng), at("fall", 0.8), 0.35)
    # air into the tyre, then the bell at the end
    hiss = audio.lp(audio.hp(noise(rng, 1.2), 2000), 8000)
    hiss *= np.minimum(1, np.arange(len(hiss)) / (0.1 * audio.SR)) * np.linspace(1, 0.4, len(hiss))
    mix.place_out(hiss, at("tyre", 0.18), 0.22)
    mix.place_out(audio.sfx_ding(2093.0, 1.2), at("payoff", 0.45), 0.22)
    mix.place_out(audio.sfx_ding(2093.0, 1.2), at("payoff", 0.55), 0.18)
    # the balance: effects FX_UNDER dB under the voice overall, and halved again while he speaks
    speech = np.zeros(n)
    for tm in timing:
        a = int(tm["voiceAt"] * audio.SR); speech[a:a + int(tm["voiceSec"] * audio.SR)] = 1.0
    duck = 1 - 0.5 * np.convolve(speech, np.ones(4000) / 4000, mode="same")
    rms = lambda x, m=None: float(np.sqrt(np.mean((x if m is None else x[m]) ** 2))) or 1e-9   # noqa: E731
    v_rms = rms(vo.left, speech > 0)
    fx_rms = rms(np.concatenate([mix.left, mix.right]))
    g = v_rms * 10 ** (-FX_UNDER / 20) / fx_rms
    mix.left = vo.left + mix.left * g * duck
    mix.right = vo.right + mix.right * g * duck
    under = 20 * np.log10(v_rms / rms(np.concatenate([mix.left - vo.left, mix.right - vo.right])))
    print(f"effects {under:.1f} dB under the voice")
    out = ROOT / "remotion" / "public" / "labs" / "bicycle"
    out.mkdir(parents=True, exist_ok=True)
    mix.write_wav(out / "audio.wav")
    pk, mean = mix.levels()
    dst = ROOT / "remotion" / "src" / "labs" / "bicycle"
    dst.mkdir(parents=True, exist_ok=True)
    (dst / "timing.json").write_text(json.dumps({"fps": FPS, "total": int(round(total * FPS)), "lines": timing,
                                                 "morph": MORPH, "speed": SPEED}, indent=2), encoding="utf-8")
    print(f"total {total:.2f}s, peak {pk:.1f} dB, mean {mean:.1f} dB")
    for tm in timing:
        print(tm)


if __name__ == "__main__":
    main()
