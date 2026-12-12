"""Faster or slower speech at the same pitch (WSOLA), for voices that have no speed of their own.

Indic Parler-TTS (renderer/engine/parler.py) speaks at its own pace; the owner asked a Hindi channel's
videos to go 1.25x (Kaise Chalta Hai, 2026-12-12). Kokoro has a native speed; Parler gets this instead.
Waveform-similarity overlap-add: 40 ms Hann frames laid down every 20 ms, each taken from the source
near `speed` times further along, nudged (±10 ms) to the spot that continues the last frame best, so
the pitch stays and no phasey echo is added. Deterministic: the same samples and speed give the same output.
"""
from __future__ import annotations

import numpy as np
from scipy.signal import correlate


def stretch(x: np.ndarray, sr: int, speed: float) -> np.ndarray:
    """`x` spoken `speed` times as fast (1.25 = 20% shorter), same pitch. speed 1 returns `x` unchanged."""
    x = np.asarray(x, dtype=np.float64)
    if abs(speed - 1.0) < 1e-3 or len(x) < int(0.1*sr):
        return x
    n = int(0.04*sr) // 2 * 2            # frame
    hs = n // 2                          # synthesis hop
    tol = int(0.01*sr)                   # search either side of the nominal analysis point
    out_len = int(round(len(x)/speed))
    pad = np.concatenate([np.zeros(tol), x, np.zeros(n + 2*tol + int(hs*speed) + 1)])
    win = np.hanning(n)
    y = np.zeros(out_len + n)
    norm = np.zeros(out_len + n)
    prev = 0                             # where the last frame was taken from (in the source, without the pad)
    k = 0
    while k*hs < out_len:
        nominal = int(round(k*hs*speed))
        if k == 0:
            start = 0
        else:
            # the natural continuation of the last frame, compared with candidates around `nominal`
            want = pad[tol + prev + hs: tol + prev + hs + n]
            region = pad[nominal: nominal + n + 2*tol]
            c = correlate(region, want, mode="valid", method="fft")
            start = nominal - tol + int(np.argmax(c))
            start = max(0, start)
        frame = pad[tol + start: tol + start + n]
        o = k*hs
        y[o:o + n] += frame*win
        norm[o:o + n] += win
        prev = start
        k += 1
    norm[norm < 1e-6] = 1.0
    return (y/norm)[:out_len]
