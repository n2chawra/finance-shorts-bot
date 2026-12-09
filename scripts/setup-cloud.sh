#!/usr/bin/env bash
# Prepare a cloud routine session to render with Remotion: the offline voice, the pinned npm
# packages, a headless Chrome and ffmpeg. Safe to run again; quick once the environment caches it
# (the owner can paste `bash scripts/setup-cloud.sh` into the routine environment's setup script).
#
# Chrome: Remotion downloads its own from remotion.media, which routine networks block (spike,
# 2026-10-17). The cloud image ships Playwright's headless shell under /opt/pw-browsers, which
# remotion/scripts/browser.ts finds; REMOTION_BROWSER_EXECUTABLE overrides it.
#
#   bash scripts/setup-cloud.sh [python]     # python defaults to python3
#   CHANNEL=<slug> bash scripts/setup-cloud.sh [python]   # installs Parler (scripts/setup-parler.sh) only if <slug> uses it
set -euo pipefail

PY="${1:-python3}"
cd "$(dirname "$0")/.."

bash scripts/setup-voice.sh "$PY"

# the Hindi channels' narrator (owner, 2026-12-09): Indic Parler-TTS + its aligner (~5 GB, scripts/setup-parler.sh),
# only when it's needed: $CHANNEL's narrator is "parler:…", or with no $CHANNEL, any live channel's is
if "$PY" - "${CHANNEL:-}" <<'EOF'
import json, sys
from pathlib import Path

def parler(slug: str) -> bool:
    try:
        v = json.loads(Path("channels", slug, "channel.json").read_text(encoding="utf-8")).get("voices") or {}
    except (OSError, ValueError):
        return False
    return any(str(n).startswith("parler:") for n in [v.get("shortsNarrator"), *(v.get("longNarrators") or [])])

if sys.argv[1]:
    sys.exit(0 if parler(sys.argv[1]) else 1)
channels = json.loads(Path("config/channels.json").read_text(encoding="utf-8")).get("channels", {})
sys.exit(0 if any(c.get("status") != "deleting" and parler(s) for s, c in channels.items()) else 1)
EOF
then
  bash scripts/setup-parler.sh "$PY"
fi

command -v node >/dev/null || { echo "setup-cloud: node is missing (Remotion needs Node 18+)" >&2; exit 1; }
(cd remotion && npm ci --no-audit --no-fund --loglevel=error)

if [ -z "${REMOTION_BROWSER_EXECUTABLE:-}" ] && ! compgen -G "/opt/pw-browsers/chromium_headless_shell-*/chrome-linux/headless_shell" >/dev/null \
  && ! compgen -G "/opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell" >/dev/null; then
  echo "setup-cloud: no headless Chrome under /opt/pw-browsers; set REMOTION_BROWSER_EXECUTABLE" >&2
  exit 1
fi

if ! command -v ffmpeg >/dev/null; then
  apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends ffmpeg
fi
# documentary channels (look.engine "doc", generator/media): media goes to a temp cache, never the repo;
# SEC filing pages need SEC_USER_AGENT ("Name contact@address"), set as an environment variable on the
# routine environment (claude.ai), never in this public repo. Without it the fetcher skips EDGAR only.
export MEDIA_CACHE="${MEDIA_CACHE:-${TMPDIR:-/tmp}/media-cache}"
mkdir -p "$MEDIA_CACHE"
if [ -z "${SEC_USER_AGENT:-}" ]; then
  echo "setup-cloud: note: SEC_USER_AGENT is not set; doc channels can't fetch SEC filing pages" >&2
fi
"$PY" -c "import PIL" 2>/dev/null || "$PY" -m pip install -q pillow || "$PY" -m pip install -q --break-system-packages pillow
# investigation-report pages (the disasters channel, generator/media/reports.py): a PDF page rendered to PNG
"$PY" -c "import pypdfium2" 2>/dev/null || "$PY" -m pip install -q pypdfium2 || "$PY" -m pip install -q --break-system-packages pypdfium2
echo "setup-cloud: ready (voice, Parler where a Hindi channel needs it, remotion packages, chrome, ffmpeg, media cache)"
