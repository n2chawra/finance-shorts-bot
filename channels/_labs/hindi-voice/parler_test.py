"""Hindi voice test (2026-12-09): Indic Parler-TTS on CPU, one line at a time, timed.

    python parler_test.py <lines.txt> <out_dir> [speaker ...]

Uses the Stingy37 mirror of ai4bharat/indic-parler-tts (every file byte-identical to the official,
gated repo). Prints load time and, per speaker, seconds of compute vs seconds of audio.
"""
import os
import sys
import time

import numpy as np
import soundfile as sf
import torch
from parler_tts import ParlerTTSForConditionalGeneration
from transformers import AutoTokenizer

torch.set_num_threads(int(os.environ.get("THREADS", "4")))
REPO = os.environ.get("PARLER_DIR", "Stingy37/indic-parler-tts-mirror")
DESC = ("{s} speaks at a fast pace with a clear, confident and expressive tone. "
        "The recording is of very high quality, with the speaker's voice sounding clear and very close up.")

lines = [l.strip() for l in open(sys.argv[1], encoding="utf-8") if l.strip()]
out = sys.argv[2]
speakers = sys.argv[3:] or ["Rohit", "Divya"]
os.makedirs(out, exist_ok=True)

t0 = time.time()
model = ParlerTTSForConditionalGeneration.from_pretrained(REPO).eval()
tok = AutoTokenizer.from_pretrained(REPO)
desc_tok = AutoTokenizer.from_pretrained(model.config.text_encoder._name_or_path)
sr = model.config.sampling_rate
print(f"load {time.time() - t0:.1f}s, sr {sr}", flush=True)

gap = np.zeros(int(0.12 * sr), dtype=np.float32)
for spk in speakers:
    torch.manual_seed(7)
    d = desc_tok(DESC.format(s=spk), return_tensors="pt")
    parts, compute = [], 0.0
    for i, line in enumerate(lines):
        p = tok(line, return_tensors="pt")
        t = time.time()
        with torch.no_grad():
            a = model.generate(input_ids=d.input_ids, attention_mask=d.attention_mask,
                               prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask)
        dt = time.time() - t
        compute += dt
        wav = a.cpu().numpy().squeeze().astype(np.float32)
        parts += [wav, gap]
        print(f"  {spk} line {i + 1}: {dt:.1f}s compute, {len(wav) / sr:.1f}s audio", flush=True)
        sf.write(os.path.join(out, f"parler-{spk.lower()}.wav"), np.concatenate(parts), sr)  # listen early
    full = np.concatenate(parts)
    sf.write(os.path.join(out, f"parler-{spk.lower()}.wav"), full, sr)
    print(f"{spk}: {compute:.0f}s compute for {len(full) / sr:.1f}s audio "
          f"(x{compute / (len(full) / sr):.1f} real time)", flush=True)
