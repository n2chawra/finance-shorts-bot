"""Word and phoneme timings for a Hindi line from its audio alone (Indic Parler-TTS, 2026-12-09).

Kokoro gave timings with the audio; Parler gives only audio. This module forced-aligns the known text
to the audio with a Hindi wav2vec2 CTC model (Harveenchadha/vakyansh-wav2vec2-hindi-him-4200, MIT, in
`aligner_dir()`), with the Viterbi pass done here in numpy. The output matches `voice.Timed`: one word
per `text.split()` token and an IPA-ish phoneme stream for `remotion/src/cast/visemes.ts` (" " between
words, "." at sentence stops). If the model can't be used, words are spread over the voiced audio by
their letter counts instead (one warning on stderr); `align` never raises for ordinary input."""
from __future__ import annotations

import json
import os
import sys
import unicodedata
from functools import lru_cache
from pathlib import Path
from typing import Any

import numpy as np

SR16 = 16_000
STRIDE = 320                     # wav2vec2: one emission frame per 20 ms at 16 kHz
FRAME = STRIDE/SR16
_STOPS = set("।?!.॥")
_PAUSES = _STOPS | set(",;:—–…")

Span = tuple[str, float, float]

# Devanagari → a symbol visemes.ts knows. Matras/vowels open the mouth; consonants by where the lips are.
_VOWELS = {
    **dict.fromkeys("अआा", "a"), **dict.fromkeys("इईिी", "i"), **dict.fromkeys("उऊुू", "u"),
    **dict.fromkeys("एऐेैॅ", "e"), **dict.fromkeys("ओऔोौऑॉ", "o"), **dict.fromkeys("ऋृ", "ɾ"),
}
_CONS = {
    "क": "k", "ख": "k", "ग": "g", "घ": "g", "ङ": "n", "च": "ʧ", "छ": "ʧ", "ज": "ʤ", "झ": "ʤ", "ञ": "n",
    "ट": "t", "ठ": "t", "ड": "d", "ढ": "d", "ण": "n", "त": "t", "थ": "t", "द": "d", "ध": "d", "न": "n",
    "प": "p", "फ": "p", "ब": "b", "भ": "b", "म": "m", "य": "j", "र": "ɾ", "ल": "l", "व": "v",
    "श": "ʃ", "ष": "ʃ", "स": "s", "ह": "h",
}
_NUKTA_CONS = {"ज": "z", "फ": "f", "क": "k", "ख": "x", "ग": "g", "ड": "ɾ", "ढ": "ɾ"}
_MARKS = set("़्ंँः")          # halant, nukta, anusvara, chandrabindu, visarga: continue the shape
_MATRAS = set("ािीुूृॅेैॉोौ")


def aligner_dir() -> Path:
    return Path(os.environ.get("PARLER_DIR") or Path.home()/".cache"/"parler")/"aligner"


def _warn(msg: str) -> None:
    print(f"align: {msg}", file=sys.stderr)


# ---------------------------------------------------------------- text → targets

def _norm(word: str) -> str:
    return unicodedata.normalize("NFC", word)


def word_chars(word: str, vocab: dict[str, int]) -> list[str]:
    """The word's characters the model can align, in order (NFC; a precomposed nukta letter such as
    U+095B "ज़" becomes base + ़ when the vocab only has the parts). Latin, digits, punctuation: none."""
    out: list[str] = []
    for ch in _norm(word):
        if ch in vocab:
            out.append(ch)
        else:
            parts = unicodedata.normalize("NFD", ch)
            if len(parts) > 1 and all(p in vocab for p in parts):
                out.extend(parts)
    return [c for c in out if c not in ("|", "<pad>", "<s>", "</s>", "<unk>")]


def _letters(word: str) -> list[str]:
    """Devanagari characters of a word (for the fallback and its weights)."""
    return [c for c in unicodedata.normalize("NFD", _norm(word)) if "ऀ" <= c <= "ॿ" and c not in "।॥"]


# ---------------------------------------------------------------- CTC Viterbi

def viterbi(log_probs: np.ndarray, targets: list[int], blank: int) -> list[tuple[int, int]] | None:
    """Best CTC path of `targets` through `log_probs` (T×V log-softmax). Returns each target's
    [first, last + 1) emission frames, or None if the targets don't fit in T frames."""
    T, L = log_probs.shape[0], len(targets)
    if L == 0 or T == 0:
        return None
    ext = np.full(2*L + 1, blank, dtype=np.int64)
    ext[1::2] = targets
    S = len(ext)
    skip = np.zeros(S, dtype=bool)                       # s-2 → s allowed: a label unlike the one two back
    skip[3::2] = ext[3::2] != ext[1:-2:2]
    neg = -np.inf
    dp = np.full(S, neg)
    dp[0] = log_probs[0, blank]
    dp[1] = log_probs[0, ext[1]]
    back = np.zeros((T, S), dtype=np.int8)               # 0 stay, 1 from s-1, 2 from s-2
    for t in range(1, T):
        stay = dp
        prev1 = np.concatenate(([neg], dp[:-1]))
        prev2 = np.where(skip, np.concatenate(([neg, neg], dp[:-2])), neg)
        cand = np.stack([stay, prev1, prev2])
        choice = np.argmax(cand, axis=0)
        dp = cand[choice, np.arange(S)] + log_probs[t, ext]
        back[t] = choice
    ends = [S - 1, S - 2] if S > 1 else [S - 1]
    s = max(ends, key=lambda i: dp[i])
    if not np.isfinite(dp[s]):
        return None
    states = np.empty(T, dtype=np.int64)
    for t in range(T - 1, -1, -1):
        states[t] = s
        s -= int(back[t, s])
    spans: list[tuple[int, int]] = []
    for i in range(L):
        frames = np.nonzero(states == 2*i + 1)[0]
        if len(frames) == 0:
            return None
        spans.append((int(frames[0]), int(frames[-1]) + 1))
    return spans


# ---------------------------------------------------------------- the model

@lru_cache(maxsize=1)
def _model() -> tuple[Any, dict[str, int], int, bool]:
    import torch
    from transformers import Wav2Vec2ForCTC

    d = aligner_dir()
    vocab: dict[str, int] = json.loads((d/"vocab.json").read_text(encoding="utf-8"))
    cfg = json.loads((d/"config.json").read_text(encoding="utf-8"))
    blank = int(cfg.get("pad_token_id", vocab.get("<pad>", 0)))
    pre = d/"preprocessor_config.json"
    normalize = bool(json.loads(pre.read_text(encoding="utf-8")).get("do_normalize", True)) if pre.exists() else True
    torch.set_num_threads(os.cpu_count() or 1)
    model = Wav2Vec2ForCTC.from_pretrained(str(d)).eval()
    return model, vocab, blank, normalize


def _emissions(samples: np.ndarray, sr: int) -> np.ndarray:
    import torch
    from scipy.signal import resample_poly

    model, _, _, normalize = _model()
    x = np.asarray(samples, dtype=np.float64).reshape(-1)
    if sr != SR16:
        g = np.gcd(int(sr), SR16)
        x = resample_poly(x, SR16//g, int(sr)//g)
    if normalize:
        x = (x - x.mean())/np.sqrt(x.var() + 1e-7)
    with torch.no_grad():
        logits = model(torch.from_numpy(x.astype(np.float32))[None]).logits[0]
        return torch.log_softmax(logits.float(), dim=-1).numpy()


# ---------------------------------------------------------------- timings → words and phonemes

def _fill_unaligned(words: list[str], times: list[tuple[float, float] | None], total: float) -> list[Span]:
    """Words with no alignable letters sit evenly between their aligned neighbours."""
    out: list[tuple[float, float]] = []
    i, n = 0, len(words)
    while i < n:
        if times[i] is not None:
            out.append(times[i])  # type: ignore[arg-type]
            i += 1
            continue
        j = i
        while j < n and times[j] is None:
            j += 1
        a = out[-1][1] if out else 0.0
        b = times[j][0] if j < n else total  # type: ignore[index]
        k = j - i
        out.extend((a + (b - a)*m/k, a + (b - a)*(m + 1)/k) for m in range(k))
        i = j
    clean: list[Span] = []
    last = 0.0
    for w, (s, e) in zip(words, out):
        s = min(max(s, last), total)
        e = min(max(e, s), total)
        clean.append((w, s, e))
        last = e
    return clean


def _char_phonemes(chars: list[tuple[str, float, float]]) -> list[Span]:
    """One phoneme per character; a consonant with no matra or halant after it (not word-final) carries
    the inherent "a", so it shares its span with an "a"."""
    out: list[Span] = []
    letters = [c for c, _, _ in chars]
    for k, (c, s, e) in enumerate(chars):
        e = max(e, s)
        if c in _CONS:
            nxt = k + 1
            nukta = nxt < len(letters) and letters[nxt] == "़"
            sym = _NUKTA_CONS.get(c, _CONS[c]) if nukta else _CONS[c]
            if nukta:
                nxt += 1
            final = nxt >= len(letters)
            follows = letters[nxt] if not final else ""
            if not final and follows not in _MATRAS and follows != "्":
                mid = s + (e - s)/2
                out += [(sym, s, mid), ("a", mid, e)]
            else:
                out.append((sym, s, e))
        elif c in _VOWELS:
            out.append((_VOWELS[c], s, e))
        elif c in _MARKS:
            out.append(("ː", s, e))
        else:
            out.append(("ə", s, e))
    return out


def _assemble(words: list[Span], chars: list[list[tuple[str, float, float]]]) -> list[Span]:
    phon: list[Span] = []
    for i, ((w, s, e), cs) in enumerate(zip(words, chars)):
        if i > 0:
            phon.append((" ", words[i - 1][2], s))
        phon += _char_phonemes(cs) if cs else [("ə", s, e)] if e > s else []
        if w and w.rstrip("\"'”’)")[-1:] in _STOPS:
            phon.append((".", e, e))
    return phon


def _aligned(samples: np.ndarray, sr: int, text: str) -> tuple[list[Span], list[Span]] | None:
    _, vocab, blank, _ = _model()
    words = text.split()
    sep = vocab.get("|")
    targets: list[int] = []
    owner: list[tuple[int, str] | None] = []                  # per target: (word index, char) or None for "|"
    for i, w in enumerate(words):
        cs = word_chars(w, vocab)
        if not cs:
            continue
        if targets and sep is not None:
            targets.append(sep)
            owner.append(None)
        for c in cs:
            targets.append(vocab[c])
            owner.append((i, c))
    if not targets:
        return None
    lp = _emissions(samples, sr)
    spans = viterbi(lp, targets, blank)
    if spans is None:
        return None
    total = len(samples)/sr
    starts = [sp[0]*FRAME for sp in spans]
    per_word: list[list[tuple[str, float, float]]] = [[] for _ in words]
    for k, (o, (f0, f1)) in enumerate(zip(owner, spans)):
        if o is None:
            continue
        i, c = o
        nxt = k + 1 < len(owner) and owner[k + 1] is not None and owner[k + 1][0] == i  # type: ignore[index]
        end = starts[k + 1] if nxt else f1*FRAME
        per_word[i].append((c, min(f0*FRAME, total), min(end, total)))
    times: list[tuple[float, float] | None] = [
        (cs[0][1], cs[-1][2]) if cs else None for cs in per_word]
    raw = _fill_unaligned(words, times, total)
    out = _snap(raw, samples, sr)
    for i, ((_, s0, e0), (_, s, e)) in enumerate(zip(raw, out)):   # characters follow their word's new span
        k = (e - s)/(e0 - s0) if e0 > s0 else 0.0
        per_word[i] = [(c, s + (a - s0)*k, s + (b - s0)*k) for c, a, b in per_word[i]]
    return out, _assemble(out, per_word)


def _snap(words: list[Span], samples: np.ndarray, sr: int, margin: float = 0.04) -> list[Span]:
    """CTC emits the first and last letters early or late: on Parler's audio the line's last word landed
    in the trailing silence (2026-12-09). Keep words inside the voiced audio (± `margin`), and give a last
    word squashed against the end the voiced run after the final silence."""
    if not words:
        return words
    t0, t1, gaps = _voiced(samples, sr)
    lo, hi = max(0.0, t0 - margin), t1 + margin
    out = [(w, min(max(s, lo), hi), min(max(e, lo), hi)) for w, s, e in words]
    w, s, e = out[-1]
    if e - s < 0.08 and len(out) > 1:
        prev_s = out[-2][1]
        start = max([g1 for _, g1 in gaps if prev_s + 0.06 <= g1 < e] or [max(prev_s + 0.06, e - 0.08)])
        start = min(start, e)
        out[-1] = (w, start, e)
        pw, ps, pe = out[-2]
        out[-2] = (pw, ps, min(pe, start))
    return out


# ---------------------------------------------------------------- fallback

def _voiced(samples: np.ndarray, sr: int) -> tuple[float, float, list[tuple[float, float]]]:
    """(start, end, silences ≥ 120 ms inside) of the voiced audio, from 10 ms RMS frames."""
    x = np.asarray(samples, dtype=np.float64).reshape(-1)
    hop = max(1, sr//100)
    n = len(x)//hop
    total = len(x)/sr if sr else 0.0
    if n == 0:
        return 0.0, total, []
    rms = np.sqrt((x[:n*hop].reshape(n, hop)**2).mean(axis=1))
    loud = rms > max(0.1*np.percentile(rms, 95), 1e-4)
    idx = np.nonzero(loud)[0]
    if len(idx) == 0:
        return 0.0, total, []
    a, b = int(idx[0]), int(idx[-1]) + 1
    gaps: list[tuple[float, float]] = []
    f = a
    while f < b:
        if not loud[f]:
            g = f
            while g < b and not loud[g]:
                g += 1
            if (g - f)*hop/sr >= 0.12:
                gaps.append((f*hop/sr, g*hop/sr))
            f = g
        else:
            f += 1
    return a*hop/sr, min(b*hop/sr, total), gaps


def _fallback(samples: np.ndarray, sr: int, text: str) -> tuple[list[Span], list[Span]]:
    words = text.split()
    if not words:
        return [], []
    t0, t1, gaps = _voiced(samples, sr)
    weight = [max(1, len([c for c in _letters(w) if c not in _MARKS])) for w in words]
    cum = np.concatenate(([0], np.cumsum(weight))).astype(float)
    # word boundaries after a comma or stop, matched in order to the nearest silence
    breaks = [i + 1 for i, w in enumerate(words[:-1]) if w.rstrip("\"'”’)")[-1:] in _PAUSES]
    anchors: list[tuple[int, float, float]] = []                # (word index, gap start, gap end)
    used = -1
    for i in breaks:
        expect = t0 + (t1 - t0)*cum[i]/cum[-1]
        options = [(abs((g0 + g1)/2 - expect), k) for k, (g0, g1) in enumerate(gaps) if k > used]
        if not options:
            break
        d, k = min(options)
        if d <= 0.25*(t1 - t0):
            anchors.append((i, *gaps[k]))
            used = k
    times: list[tuple[float, float]] = []
    seg = [(0, t0)] + [(i, g1) for i, _, g1 in anchors]
    ends = [g0 for _, g0, _ in anchors] + [t1]
    stops = [i for i, _, _ in anchors] + [len(words)]
    for (i0, s0), e0, i1 in zip(seg, ends, stops):
        w = cum[i0:i1 + 1] - cum[i0]
        times += [(s0 + (e0 - s0)*w[k]/w[-1], s0 + (e0 - s0)*w[k + 1]/w[-1]) for k in range(i1 - i0)]
    out = [(w, s, e) for w, (s, e) in zip(words, times)]
    chars: list[list[tuple[str, float, float]]] = []
    for w, s, e in out:
        cs = _letters(w)
        chars.append([(c, s + (e - s)*k/len(cs), s + (e - s)*(k + 1)/len(cs)) for k, c in enumerate(cs)])
    return out, _assemble(out, chars)


# ---------------------------------------------------------------- public

def align(samples: np.ndarray, sr: int, text: str) -> tuple[list[Span], list[Span]]:
    """(words, phonemes) for a Hindi line spoken in `samples` (mono float, any sr)."""
    if not text.split():
        return [], []
    try:
        if not (aligner_dir()/"config.json").exists():
            raise FileNotFoundError(f"no aligner model in {aligner_dir()}")
        got = _aligned(samples, sr, text)
        if got is None or not got[0]:
            raise ValueError("alignment failed")
        return got
    except Exception as e:  # noqa: BLE001 — any model trouble falls back to the spread timings
        _warn(f"falling back to spread word timings ({type(e).__name__}: {e})")
        return _fallback(samples, sr, text)
