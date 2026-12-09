"""Hindi forced alignment (renderer/engine/align.py): Viterbi, text → targets, the fallback. No model needed,
except the last test, which is skipped when the aligner isn't downloaded."""
import json
import time

import numpy as np
import pytest

from renderer.engine import align


def test_viterbi_follows_a_known_path() -> None:
    # vocab: 0 blank, 1 "a", 2 "b"; frames: blank a a blank b b blank a
    path = [0, 1, 1, 0, 2, 2, 0, 1]
    lp = np.full((len(path), 3), np.log(0.05))
    lp[np.arange(len(path)), path] = np.log(0.9)
    assert align.viterbi(lp, [1, 2, 1], blank=0) == [(1, 3), (4, 6), (7, 8)]


def test_viterbi_repeated_label_needs_a_blank_between() -> None:
    lp = np.log(np.full((2, 2), 0.5))
    assert align.viterbi(lp, [1, 1], blank=0) is None            # "a a" needs 3 frames
    lp3 = np.log(np.array([[0.1, 0.9], [0.9, 0.1], [0.1, 0.9]]))
    assert align.viterbi(lp3, [1, 1], blank=0) == [(0, 1), (2, 3)]


VOCAB = {c: i for i, c in enumerate(["<s>", "<pad>", "</s>", "<unk>", "|", *"कजफबरफ़ंाीे्"])}


def test_targets_split_a_precomposed_nukta_and_skip_latin() -> None:
    assert align.word_chars("ज़", VOCAB) == ["ज", "़"]       # ज़ as one code point
    assert align.word_chars("बर्फ़,", VOCAB) == ["ब", "र", "्", "फ", "़"]
    assert align.word_chars("GPS", VOCAB) == []
    assert align.word_chars("2024", VOCAB) == []


def test_unaligned_words_sit_between_neighbours() -> None:
    out = align._fill_unaligned(["क", "GPS", "5G", "ब"], [(0.0, 1.0), None, None, (2.0, 3.0)], 4.0)
    assert [(s, e) for _, s, e in out] == [(0.0, 1.0), (1.0, 1.5), (1.5, 2.0), (2.0, 3.0)]


def _speech(sr: int, bursts: list[tuple[float, float]], total: float) -> np.ndarray:
    t = np.arange(int(total*sr))/sr
    x = np.zeros_like(t)
    for a, b in bursts:
        m = (t >= a) & (t < b)
        x[m] = 0.3*np.sin(2*np.pi*180*t[m])
    return x


def test_fallback_spreads_words_over_the_voiced_audio(monkeypatch: pytest.MonkeyPatch, tmp_path) -> None:
    monkeypatch.setenv("PARLER_DIR", str(tmp_path))            # no model there: the fallback runs
    text = "कश्मीर की बर्फ़ में, ये वंदे भारत जमती क्यों नहीं? GPS ठीक है।"
    sr = 24_000
    x = _speech(sr, [(0.3, 1.5), (1.8, 3.6), (4.0, 5.0)], 5.5)
    words, phon = align.align(x, sr, text)
    assert [w for w, _, _ in words] == text.split()
    times = [t for _, s, e in words for t in (s, e)]
    assert times == sorted(times) and times[0] >= 0.29 and times[-1] <= 5.5
    assert abs(words[0][1] - 0.3) < 0.02 and abs(words[-1][2] - 5.0) < 0.02
    assert abs(words[3][2] - 1.5) < 0.02 and abs(words[4][1] - 1.8) < 0.02      # the comma meets the silence
    assert abs(words[9][2] - 3.6) < 0.02 and abs(words[10][1] - 4.0) < 0.02      # and the question mark
    assert sum(p == " " for p, _, _ in phon) == len(words) - 1
    assert sum(p == "." for p, _, _ in phon) == 2
    pt = [t for _, s, e in phon for t in (s, e)]
    assert pt == sorted(pt)


def test_phonemes_give_consonants_their_vowel() -> None:
    ph = [p for p, _, _ in align._char_phonemes([(c, i*0.1, i*0.1 + 0.1) for i, c in enumerate("कमल")])]
    assert ph == ["k", "a", "m", "a", "l"]
    ph = [p for p, _, _ in align._char_phonemes([(c, 0.0, 0.1) for c in ["ज", "़", "ी"]])]
    assert ph == ["z", "ː", "i"]


def test_empty_and_silent_input_never_raises(monkeypatch: pytest.MonkeyPatch, tmp_path) -> None:
    monkeypatch.setenv("PARLER_DIR", str(tmp_path))
    assert align.align(np.zeros(100), 16_000, "  ") == ([], [])
    words, _ = align.align(np.zeros(1600), 16_000, "नमस्ते दोस्तों")
    assert len(words) == 2


@pytest.mark.skipif(not (align.aligner_dir()/"config.json").exists(), reason="aligner model not downloaded")
def test_model_aligns_a_synthetic_line() -> None:
    pytest.importorskip("torch")
    pytest.importorskip("transformers")
    vocab = json.loads((align.aligner_dir()/"vocab.json").read_text(encoding="utf-8"))
    assert vocab["|"] == 4 and json.loads((align.aligner_dir()/"config.json").read_text())["pad_token_id"] == vocab["<pad>"]
    x = _speech(16_000, [(0.2, 0.8), (1.0, 1.6)], 2.0)
    t = time.time()
    words, phon = align.align(x, 16_000, "नमस्ते दोस्तों")
    assert len(words) == 2 and time.time() - t < 60
    assert all(0 <= s <= e <= 2.0 for _, s, e in words)
