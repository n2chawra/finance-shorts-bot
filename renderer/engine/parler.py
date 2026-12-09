"""Hindi narrator (owner, 2026-12-09): Indic Parler-TTS (AI4Bharat, Apache-2.0), speaker Rohit.

The owner picked it by ear over Kokoro's Hindi ("far better than current"): Kokoro read Hindi slowly
and blurred words (espeak's Hindi phonemes). Parler speaks offline on CPU like Kokoro, but slower
(~20x real time on 4 cores) and with no timings of its own, so renderer/engine/align.py lines each
word up with the audio afterwards. A channel names it in channel.json as "parler:<Speaker>".

The files are installed by scripts/setup-parler.sh into PARLER_DIR (default ~/.cache/parler):
model/ (the model, a byte-identical mirror of the gated ai4bharat/indic-parler-tts, hash-pinned),
t5/ (the description tokenizer) and aligner/. The renderer never downloads anything.
"""
from __future__ import annotations

import hashlib
import os
import re
from functools import lru_cache
from pathlib import Path

import numpy as np

# The description the owner approved by ear (channels/_labs/hindi-voice/parler_test.py, 2026-12-09).
DESCRIPTION = ("{s} speaks at a fast pace with a clear, confident and expressive tone. "
               "The recording is of very high quality, with the speaker's voice sounding clear and very close up.")
SPEAKERS = ("Rohit",)
GAP = 0.12            # seconds of silence between sentences spoken separately
VERSION = "v1"        # part of the line cache key; bump when DESCRIPTION, GAP or splitting change


def parler_dir() -> Path:
    return Path(os.environ.get("PARLER_DIR") or Path.home()/".cache"/"parler")


def is_parler(voice: str) -> bool:
    return voice.startswith("parler:")


def speaker_of(voice: str) -> str:
    s = voice.split(":", 1)[1]
    if s not in SPEAKERS:
        raise ValueError(f"unknown Parler speaker {s!r}; owner-approved: {', '.join(SPEAKERS)}")
    return s


@lru_cache(maxsize=1)
def _model():
    d = parler_dir()
    if not (d/"model"/"model.safetensors").is_file() or not (d/"t5"/"spiece.model").is_file():
        raise RuntimeError(f"Parler model not found in {d}; run: bash scripts/setup-parler.sh")
    try:
        import torch
        from parler_tts import ParlerTTSForConditionalGeneration
        from transformers import AutoTokenizer
    except ImportError as e:
        raise RuntimeError("parler-tts is not installed; run: bash scripts/setup-parler.sh") from e
    torch.set_num_threads(os.cpu_count() or 4)
    model = ParlerTTSForConditionalGeneration.from_pretrained(str(d/"model")).eval()
    return model, AutoTokenizer.from_pretrained(str(d/"model")), AutoTokenizer.from_pretrained(str(d/"t5"))


def sentences(text: str) -> list[str]:
    """A line split after its sentence stops (। ? !); Parler drifts on long multi-sentence prompts."""
    return [x for x in re.split(r"(?<=[।?!])\s+", text.strip()) if x]


def speak(text: str, speaker: str) -> tuple[np.ndarray, int]:
    """Mono float32 samples and their rate. Seeded from the text, so the same line sounds the same."""
    import torch
    model, tok, desc_tok = _model()
    sr = int(model.config.sampling_rate)
    d = desc_tok(DESCRIPTION.format(s=speaker), return_tensors="pt")
    parts: list[np.ndarray] = []
    for i, sentence in enumerate(sentences(text)):
        seed = int(hashlib.sha256(f"{speaker}|{sentence}".encode()).hexdigest()[:8], 16)
        torch.manual_seed(seed)
        p = tok(sentence, return_tensors="pt")
        with torch.no_grad():
            a = model.generate(input_ids=d.input_ids, attention_mask=d.attention_mask,
                               prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask)
        wav = a.cpu().numpy().squeeze().astype(np.float32)
        if i:
            parts.append(np.zeros(int(GAP*sr), dtype=np.float32))
        parts.append(_trim(wav, sr))
    return np.concatenate(parts) if parts else np.zeros(0, dtype=np.float32), sr


def _trim(x: np.ndarray, sr: int) -> np.ndarray:
    """Cut the silence Parler leaves around a sentence (keeps 40 ms each side)."""
    loud = np.flatnonzero(np.abs(x) > 0.01)
    if not loud.size:
        return x
    return x[max(0, loud[0] - int(0.04*sr)): loud[-1] + int(0.04*sr)]
