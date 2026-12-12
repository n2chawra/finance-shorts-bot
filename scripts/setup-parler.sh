#!/usr/bin/env bash
# Install the Hindi channels' offline narrator (owner, 2026-12-09): Indic Parler-TTS (AI4Bharat,
# Apache-2.0, speaker Rohit; renderer/engine/parler.py) and the forced aligner that gives its word
# timings, vakyansh-wav2vec2-hindi-him-4200 (MIT; renderer/engine/align.py), into $PARLER_DIR
# (default ~/.cache/parler): model/ (the TTS, ~3.75 GB), t5/ (its description tokenizer, flan-t5-large)
# and aligner/ (~1.3 GB). Safe to run again: it skips every file already there with the right SHA-256
# (scripts/parler.sha256 pins every file) and resumes partial downloads. The files are never committed;
# the renderer only reads them and never uses the network.
#
# Sources, each pinned to a commit: the model from an ungated mirror whose every file is byte-identical
# to the official gated ai4bharat/indic-parler-tts (the hashes prove it), the T5 tokenizer files from
# google/flan-t5-large, the aligner from Harveenchadha/vakyansh-wav2vec2-hindi-him-4200.
#
# Python: torch (CPU-only wheel), parler-tts at a pinned commit, then protobuf>=5.26 (sentencepiece's
# generated code imports google.protobuf.runtime_version; parler-tts pulls an older protobuf. pip then
# warns that descript-audiotools wants protobuf<5: harmless, the audio tools don't use it). Last, a check
# that torch and torchaudio import as one matching CPU pair (reinstalled as 2.11.0+cpu if not) and that
# Parler itself imports; the script fails there rather than leave a run that can't voice a line.
#
# Cost: Parler speaks ~18-25x slower than real time on a 4-core CPU (no GPU), so a Hindi video run
# spends ~15 min of voice per 45 s Short; loading the model takes ~25-50 s and ~3.6 GB of RAM.
#
#   bash scripts/setup-parler.sh [python]     # python defaults to python3
set -euo pipefail

PY="${1:-python3}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIR="${PARLER_DIR:-$HOME/.cache/parler}"
SUMS="$ROOT/scripts/parler.sha256"
PARTS=4                       # parallel byte ranges for the big model file
BIG=$((200 * 1024 * 1024))    # files over this are fetched in ranges
declare -A SRC=(
  [model]="https://huggingface.co/Stingy37/indic-parler-tts-mirror/resolve/40cac0540a0a32587f5fa8673c9d1ffb280bd351"
  [t5]="https://huggingface.co/google/flan-t5-large/resolve/0613663d0d48ea86ba8cb3d7a44f0f65dc596a2a"
  [aligner]="https://huggingface.co/Harveenchadha/vakyansh-wav2vec2-hindi-him-4200/resolve/e2568c3f7868d8aa3aaabcf28fa100d10d54c170"
)

T0=$(date +%s)
stage() { echo "setup-parler: $1 ($(( $(date +%s) - T0 )) s)"; }
pipi() { "$PY" -m pip install -q "$@" || "$PY" -m pip install -q --break-system-packages "$@"; }

# --- Python packages, only what is missing ---
if ! "$PY" -c "import torch" 2>/dev/null; then
  pipi torch --index-url https://download.pytorch.org/whl/cpu
  stage "torch (CPU) installed"
fi
if ! "$PY" -c "import parler_tts" 2>/dev/null; then
  pipi "parler-tts @ git+https://github.com/huggingface/parler-tts.git@d108732cd57788ec86bc857d99a6cabd66663d68"
  stage "parler-tts installed"
fi
if ! "$PY" -c "import google.protobuf.runtime_version" 2>/dev/null; then
  pipi "protobuf>=5.26"
  stage "protobuf>=5.26 installed"
fi
# torch and torchaudio must be one matching CPU pair (2026-12-12: the image had torch 2.15.0+cpu next to a CUDA
# torchaudio 2.11.1 pulled in by parler-tts's dependencies; torchaudio then failed with "libcudart.so.13: cannot
# open shared object file" and no Hindi line could be voiced). The CPU index's newest torchaudio is 2.11, so pin both.
TORCH_PAIR=("torch==2.11.0+cpu" "torchaudio==2.11.0+cpu")
if ! "$PY" -c "import torch, torchaudio" 2>/dev/null; then
  pipi "${TORCH_PAIR[@]}" --index-url https://download.pytorch.org/whl/cpu
  stage "torch and torchaudio reinstalled as a matching CPU pair"
fi
if ! err=$("$PY" -c "import torch, torchaudio; from parler_tts import ParlerTTSForConditionalGeneration" 2>&1); then
  echo "setup-parler: the voice stack does not import: $(echo "$err" | tail -1)" >&2; exit 1
fi
stage "packages ready ($("$PY" -c "import torch, torchaudio; print('torch', torch.__version__, 'torchaudio', torchaudio.__version__)"))"

# --- model files ---
ok() {   # ok <hash> <path>: the file is there with this hash
  [ -f "$2" ] && echo "$1  $2" | sha256sum -c --quiet - >/dev/null 2>&1
}

remote_size() {   # bytes of a file at a URL (after redirects), empty when unknown
  curl -fsSIL --retry 3 "$1" | tr -d '\r' | awk 'tolower($1)=="content-length:" {n=$2} END {print n}'
}

fetch_ranges() {   # fetch_ranges <url> <out> <size>: PARTS byte ranges in parallel, each resumable, then one join
  local url="$1" out="$2" size="$3" chunk i a b have pids=()
  chunk=$(( (size + PARTS - 1) / PARTS ))
  for ((i = 0; i < PARTS; i++)); do
    a=$(( i * chunk )); b=$(( a + chunk - 1 )); [ "$b" -ge "$size" ] && b=$(( size - 1 ))
    have=$( [ -f "$out.p$i" ] && wc -c < "$out.p$i" || echo 0 ); have=${have// /}
    if [ "$have" -gt $(( b - a + 1 )) ]; then rm -f "$out.p$i"; have=0; fi
    if [ "$have" -lt $(( b - a + 1 )) ]; then
      curl -fsSL --retry 5 --retry-delay 3 -r "$(( a + have ))-$b" "$url" >> "$out.p$i" &
      pids+=($!)
    fi
  done
  for p in "${pids[@]}"; do wait "$p" || { echo "setup-parler: a byte range of $(basename "$out") failed; run again to resume" >&2; exit 1; }; done
  cat $(for ((i = 0; i < PARTS; i++)); do printf '%s ' "$out.p$i"; done) > "$out.part"
  rm -f "$out".p[0-9]*
}

mkdir -p "$DIR/model" "$DIR/t5" "$DIR/aligner"
while read -r sum path; do
  [ -z "$sum" ] && continue
  rel="${path#\*}"; rel="${rel#./}"          # model/config.json
  sub="${rel%%/*}"; name="${rel#*/}"
  out="$DIR/$rel"
  ok "$sum" "$out" && continue
  url="${SRC[$sub]:?unknown folder $sub in parler.sha256}/$name"
  size=$(remote_size "$url" || true)
  if [ -n "$size" ] && [ "$size" -gt "$BIG" ]; then
    fetch_ranges "$url" "$out" "$size"
  else
    curl -fsSL --retry 5 --retry-delay 3 -C - -o "$out.part" "$url"
  fi
  if ! ok "$sum" "$out.part"; then
    echo "setup-parler: checksum mismatch for $rel (deleted; run again)" >&2
    rm -f "$out.part"; exit 1
  fi
  mv "$out.part" "$out"
  stage "$rel downloaded"
done < "$SUMS"

# every file, once more, against the pinned list
(cd "$DIR" && sha256sum -c --quiet "$SUMS") || { echo "setup-parler: files in $DIR don't match scripts/parler.sha256" >&2; exit 1; }
stage "ready in $DIR"
