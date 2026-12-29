"""Render a timeline with Remotion and put the sound on it.

renderer/timeline/build.py writes timeline.json + audio.wav; this runs remotion/scripts/render.ts
for the silent picture (in chunks, so a long video fits under a command time cap and a failed
chunk is retried alone), joins the chunks, muxes the WAV, and lays out a contact sheet of stills.

    python -m renderer.remotion out/timeline.json --out out/ [--chunk 1800] [--every 5]
"""
from __future__ import annotations

import hashlib
import json
import re
import os
import shutil
import subprocess
import sys
import tempfile
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageDraw

from generator.channels import cpath
from renderer import advice
from renderer.engine.mux import find_ffmpeg
from renderer.engine.preview import contact_sheet
from renderer.craft import camera_problems, clause_problems, hold_problems, device_problems, frame_problems, mark_problems, one_stage_problems, floating_mark_problems, opening_problems, lived_problems, lived_code_problems, chapter_problems, picture_problems, second_beat_problems, shot_problems, stage_problems
from renderer.gates import check_liveliness, layout_problems

REMOTION = Path(__file__).resolve().parent.parent/"remotion"
# survives a render's work folder: the bundle (per source version) and silent videos (per picture),
# so a re-render after a script, sound or gate fix redoes only what changed
def _chapter_title(t: str) -> str:
    """A chapter card's words for YouTube's list: "THE LAST HALF MINUTE" reads as "The Last Half Minute"."""
    t = " ".join(str(t).split())
    return t.title() if t.isupper() else t


def chapters(tl: dict) -> list[dict]:
    """YouTube chapters, the first at 0:00: a `chapter` scene's title, or a directed or doc beat's `params.chapter`
    (directed long videos have no chapter scenes; until 2026-12-02 every one listed only "0:00 Intro", Disaster Desk
    L-20261128-41)."""
    out = []
    for bt in tl.get("beats") or []:
        p = bt.get("params") or {}
        title = p.get("title", "") if bt.get("scene") == "chapter" else p.get("chapter")
        if bt.get("scene") == "chapter" or (isinstance(title, str) and title.strip()):
            out.append({"title": _chapter_title(title or ""), "start": round(bt["from"] / tl["fps"], 1)})
    if not out or out[0]["start"] > 0:
        out.insert(0, {"title": "Intro", "start": 0.0})
    return out


def _work_root() -> Path:
    """Where renders keep their work and cache: RENDER_WORK, else E:\\render-work on the owner's PC (C: had
    6.8 GB free on 2026-11-19 and a 4K clip failed to load), else the system temp folder (the cloud)."""
    if os.environ.get("RENDER_WORK"):
        return Path(os.environ["RENDER_WORK"])
    if os.name == "nt" and Path("E:/").is_dir():
        return Path("E:/render-work")
    return Path(tempfile.gettempdir())


WORK_ROOT = _work_root()
CACHE = Path(os.environ.get("REMOTION_CACHE", WORK_ROOT/"remotion-cache"))
KEEP_SILENT = 12          # silent videos kept in the cache, newest first
CORES = max(1, os.cpu_count() or 1)   # Remotion renders at most one frame per core at a time
GL_TABS = 4   # a 3D video's tabs at once (src/three/README.md: the demos render cleanly at 4)


HOOK_IMPORTS = ("react", "remotion", "@remotion/paths", "@remotion/shapes", "@remotion/noise",
                "../../studio/", "../../cast/", "../../scenes/kit", "../../fx/", "../../design/", "../../fmt/", "../../contract/",
                "../../flat/", "../../three/", "../../disaster/", "../../doc/thumb")
# a figure typed into a video's code ("$11B", '>325M<', "45.2 billion"): every figure on screen comes from
# the script (params filled by Python), never from the component (CLAUDE.md: numbers are computed by code)
TYPED_FIGURE = re.compile(r"""["'`>][^"'`<>\n]*?(?:[$£€₹]\s?\d|\b\d[\d,]*(?:\.\d+)?(?:K|M|B|bn|Cr|L)\b|\b\d[\d,]*(?:\.\d+)?\s(?:million|billion|trillion|lakh|crore)\b)""")
_COMMENTS = re.compile(r"/\*.*?\*/|(?:^|(?<=\s))//[^\n]*", re.S | re.M)
HOOK_BANNED = ("fetch(", "eval(", "Function(", "Math.random", "Date.now", "new Date", "window.", "document.", "localStorage",
               "require(", "import(", "process.", "setTimeout", "setInterval", "XMLHttpRequest", "useFrame")


def custom_problems(video_id: str, beats: bool = True) -> list[str]:
    """A video's own code (remotion/src/videos/<id>/*.tsx: Hook, other custom beats, props) may only
    build on the studio kit: known imports (and its own folder's files), nothing random or
    clock-driven (renders must be deterministic), no network, no globals, and it must type-check.
    Nothing to check when the video has no code of its own. `beats=False`: before the beats are coded (its models)."""
    folder = REMOTION/"src"/"videos"/video_id
    files = sorted(folder.glob("*.tsx")) if folder.is_dir() else []
    out = []
    for f in files:
        code = f.read_text(encoding="utf-8")
        for m in re.finditer(r"""^\s*import[^'"]*['"]([^'"]+)['"]""", code, re.M):
            mod = m.group(1)
            own = mod.startswith("./") and ".." not in mod
            if not own and not any(mod == a or mod.startswith(a) for a in HOOK_IMPORTS):
                out.append(f"{f.name}: import {mod!r} is not allowed (only the studio kit, cast, fx, design, fmt, remotion and this folder)")
        out += [f"{f.name}: {b!r} is not allowed" for b in HOOK_BANNED if b in code]
        for m in TYPED_FIGURE.finditer(_COMMENTS.sub("", code)):
            out.append(f"{f.name}: a figure typed into the code ({m.group(0)[1:40].strip()!r}): take it from the beat's params "
                       f"(\"fig\": {{\"kept\": \"{{pro_total}}\"}} in the script, p.beat.params.fig.kept in the code)")
            break
        if "export default" not in code:
            out.append(f"{f.name} must default-export its component (or, props.tsx, its props)")
        # the "Data: …" line is printed once a video (owner, 2026-11-03: Deal and Turn both printed it)
        if "tl.sources" in code and "showsSource" not in code:
            out.append(f"{f.name} prints tl.sources on every one of its beats: print it only when showsSource(p) "
                       f"(import {{ showsSource }} from \"../../studio/source\"), so the source shows once a video")
    script = cpath(REMOTION.parent, "videos")/video_id/"script.json"
    if beats and script.is_file():
        try:
            rows = json.loads(script.read_text(encoding="utf-8")).get("beats") or []
        except ValueError:
            rows = []
        names = {f.stem for f in files}
        for b in rows:
            comp = (b.get("params") or {}).get("component")
            if b.get("scene") == "directed" and isinstance(comp, str) and comp not in names:
                out.append(f"beat {b.get('id')!r} is directed by {comp}.tsx, which is not in remotion/src/videos/{video_id}/: write it")
        out += map_flag_problems(rows, {f.stem: f.read_text(encoding="utf-8") for f in files})
        out += picture_once_problems(rows, fmt=str(json.loads(script.read_text(encoding="utf-8")).get("format") or "short"))
    if files and not out:
        node = shutil.which("node")
        tsc = REMOTION/"node_modules"/"typescript"/"bin"/"tsc"
        if node and tsc.is_file():
            r = subprocess.run([node, str(tsc), "--noEmit", "-p", str(REMOTION)], cwd=REMOTION, capture_output=True, text=True)
            if r.returncode != 0:
                out.append("it does not type-check: " + " | ".join(l for l in r.stdout.splitlines() if "videos/" in l.replace("\\", "/"))[:900])
    return out


# Natural Earth names the flag kit draws (remotion/src/flat/flags.tsx), and what a line calls them
FLAGS_TSX = REMOTION/"src"/"flat"/"flags.tsx"
FLAG_ALIASES = {"Britain": "United Kingdom", "UK": "United Kingdom", "America": "United States of America",
                "USA": "United States of America", "the US": "United States of America", "Czechia": "Czech Rep."}


def flag_names() -> set[str]:
    try:
        code = FLAGS_TSX.read_text(encoding="utf-8")
    except OSError:
        return set()
    table = code[code.find("const FLAGS"):code.find("export const hasFlag")]
    return {m.group(2) for m in re.finditer(r'^\s*("?)([A-Z][^":\n]*?)\1\s*:\s*[A-Za-z_]+\s*[(,]', table, re.M)}


def map_flag_problems(beats: list[dict], code_of: dict[str, str]) -> list[str]:
    """A map beat that names a country shows that country's flag (owner, 2026-11-23, on the Russia Short: "Where is
    the flag of Russia?? Should have put it as the area kept growing"; director.md has asked for it since 19 Nov).
    Every channel: each country the flag kit has that a map beat's line names shows its flag (`flag: "<name>"` in the
    WorldMap's colors, or FlagArt) in at least one of the map beats that name it."""
    names = flag_names()
    if not names:
        return []
    shown: dict[str, bool] = {}
    first: dict[str, tuple[str, str]] = {}
    for b in beats:
        comp = (b.get("params") or {}).get("component")
        own = _COMMENTS.sub("", code_of.get(comp, "")) if isinstance(comp, str) else ""
        # a map beat: it draws the flat map kit itself or through this video's own files (props.tsx wraps it)
        local = [_COMMENTS.sub("", code_of.get(m, "")) for m in re.findall(r"""from\s+["']\./([\w-]+)["']""", own)]
        if b.get("scene") != "directed" or not re.search(r"""flat/map["']|WorldMap""", own + "".join(local)):
            continue
        code = own + "\n".join(local)
        said = str(b.get("say") or b.get("line") or "")
        named = {n for n in names if re.search(rf"\b{re.escape(n)}\b", said)}
        named |= {full for alias, full in FLAG_ALIASES.items() if full in names and re.search(rf"\b{re.escape(alias)}\b", said)}
        for n in named:
            first.setdefault(n, (str(b.get("id")), str(comp)))
            has = bool(re.search(rf"""(?:flag\b[^\n;]{{0,120}}|FlagArt[^>]{{0,120}})["'`]{re.escape(n)}["'`]""", code))
            shown[n] = shown.get(n, False) or has
    out = []
    for n in sorted(k for k, v in shown.items() if not v):
        bid, comp = first[n]
        out.append(f"{n} is named on the map but its flag is never shown: give it `flag: \"{n}\"` in the WorldMap's "
                   f"colors (or FlagArt name=\"{n}\") at least in beat {bid!r} ({comp}.tsx), where the line first names it")
    return out


def picture_once_problems(beats: list[dict], fmt: str = "short") -> list[str]:
    """Every picture once (owner, 2026-11-20 on Rise & Fall: "the same 3 sneaker photos reused and almost no effects"),
    on every channel: a photo or picture file (a `src` in a beat's params) is in one beat of a Short, except the last
    beat coming back to the first one's for the loop; at most two beats of a long video."""
    used: dict[str, list[int]] = {}

    def walk(x: object, i: int) -> None:
        if isinstance(x, dict):
            for k, v in x.items():
                if k == "src" and isinstance(v, str) and re.search(r"\.(jpe?g|png|webp)$", v, re.I):
                    used.setdefault(v, [])
                    if i not in used[v]:
                        used[v].append(i)
                else:
                    walk(v, i)
        elif isinstance(x, list):
            for y in x:
                walk(y, i)

    for i, b in enumerate(beats):
        walk(b.get("params") or {}, i)
    last, out = len(beats) - 1, []
    for src, at in used.items():
        rest = [i for i in at if not (fmt == "short" and i == last and 0 in at)]
        if len(rest) > (2 if fmt == "long" else 1):
            ids = ", ".join(repr(beats[i].get("id")) for i in at)
            out.append(f"{src.split('/')[-1]} is shown in {len(at)} beats ({ids}): every picture once "
                       f"({'twice at most in a long video' if fmt == 'long' else 'the loop beat may repeat the first'}); find another picture")
    return out


hook_problems = custom_problems   # the name routines and tests used before custom beats (2026-10-26)


def _not_end_cards(shots: list[Path], tl: dict) -> list[Path]:
    """The stills to judge for empty frames: an end card is a card by design (text, the cast, the
    sources), so its frames don't count."""
    # the last beat's card also covers the video's short tail after it (the end card holds there)
    last = tl["beats"][-1]["id"] if tl.get("beats") else None
    ends = [(b["from"], b["from"] + b["frames"] if b["id"] != last else 10**9) for b in tl["beats"] if b["scene"] in ("end", "chapter")]
    def frame(p: Path) -> int:
        return int(p.stem[1:]) if p.stem[1:].isdigit() else -1
    return [p for p in shots if not any(a <= frame(p) < z for a, z in ends)]


def source_hash() -> str:
    """Everything that decides how a frame is drawn: the Remotion source, assets and lockfile."""
    h = hashlib.sha1()
    files = sorted(f for d in ("src", "public", "scripts") for f in (REMOTION/d).rglob("*") if f.is_file())
    for f in [*files, REMOTION/"package-lock.json"]:
        if f.is_file():
            h.update(f.relative_to(REMOTION).as_posix().encode())
            h.update(f.read_bytes())
    return h.hexdigest()[:16]


def picture_key(tl: dict) -> str:
    """A silent video depends on the timeline and the source, not on the mixed sound's levels."""
    visual = {k: v for k, v in tl.items() if k != "audio"}
    return hashlib.sha1((source_hash() + json.dumps(visual, sort_keys=True)).encode()).hexdigest()[:20]


def _node(args: list[str], on_line: Callable[[str], None] = print) -> None:
    """Run scripts/render.ts with tsx, passing each output line on; raise with the tail on failure."""
    node = shutil.which("node")
    if not node:
        raise RuntimeError("node not found on PATH")
    cmd = [node, str(REMOTION/"node_modules"/"tsx"/"dist"/"cli.mjs"), "scripts/render.ts", *args]
    tail: list[str] = []
    with subprocess.Popen(cmd, cwd=REMOTION, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                          text=True, encoding="utf-8", errors="replace") as p:
        assert p.stdout is not None
        for line in p.stdout:
            line = line.rstrip()
            tail = (tail + [line])[-40:]
            on_line(line)
    if p.returncode != 0:
        raise RuntimeError(f"render.ts {args[0]} failed:\n" + "\n".join(tail))


def bundle() -> Path:
    """The Remotion bundle, built once per source version and reused (about 6-20 s each time)."""
    cached = CACHE/f"bundle-{source_hash()}"
    if (cached/"index.html").is_file():
        return cached
    tmp = CACHE/f"bundle-tmp-{os.getpid()}"
    shutil.rmtree(tmp, ignore_errors=True)
    tmp.parent.mkdir(parents=True, exist_ok=True)
    _node(["bundle", "--out", str(tmp)])
    if (cached/"index.html").is_file():          # built meanwhile by another render
        shutil.rmtree(tmp, ignore_errors=True)
    else:
        shutil.rmtree(cached, ignore_errors=True)
        tmp.replace(cached)
    return cached


SFX_UNDER_VOICE_MIN = 10.0   # dB: effects louder than this drown the narration (owner, 2026-11-29)


def sound_problems(tl: dict) -> list[str]:
    """The voice must carry: effects at least SFX_UNDER_VOICE_MIN dB under it (timeline audio.sfx_under_voice_db)."""
    under = (tl.get("audio") or {}).get("sfx_under_voice_db")
    if under is not None and under < SFX_UNDER_VOICE_MIN:
        return [f"the effects sit only {under:.1f} dB under the voice (at least {SFX_UNDER_VOICE_MIN:.0f}): lower their gains or use fewer"]
    return []


def stills(timeline: Path, out: Path, *, frames: list[int] | None = None, every: float = 5.0,
           bundle_dir: Path | None = None, probe: list[dict] | None = None) -> list[Path]:
    """Stills as f<frame>.jpg, several at once. Pass a list as `probe` to also collect the layout
    probe's text boxes."""
    args = ["stills", "--timeline", str(timeline), "--out", str(out),
            "--concurrency", str(min(CORES, GL_TABS) if os.environ.get("REMOTION_GL") else CORES)]
    args += ["--frames", ",".join(map(str, frames))] if frames else ["--every", str(every)]
    if bundle_dir:
        args += ["--bundle", str(bundle_dir)]
    if probe is not None:
        args += ["--probe", "1"]

    def line(text: str) -> None:
        if text.startswith("probe ") and probe is not None:
            probe.append(json.loads(text[6:]))
        elif not text.startswith("progress"):
            print(text)
    _node(args, line)
    return sorted(out.glob("f*.jpg"))


FRAMES_PER_PROC = 6   # below this many frames each, another browser's start-up costs more than it saves


def frames(timeline: Path, out: Path, frames: list[int], *, scale: float = 1.0, bundle_dir: Path | None = None,
           probe: list[dict] | None = None) -> list[Path]:
    """Many frames as f<frame>.jpg in one pass (pages kept open and seeking: far quicker than `stills` for dozens of
    frames), drawn at `scale` of the video's size: the QA stills and the animator's strips (generator/run.py strips).
    A software-GL 3D video's frames are shared between render processes, like its video chunks (`gl_procs`).
    Pass a list as `probe` to also collect the layout probe's text boxes, one entry per frame."""
    procs = gl_procs(len(frames) // FRAMES_PER_PROC)
    tabs = max(1, (min(CORES, GL_TABS) if os.environ.get("REMOTION_GL") else CORES) // procs)
    size = -(-len(frames) // procs)
    found: dict[int, dict] = {}

    def line(text: str) -> None:
        if text.startswith("probe "):
            p = json.loads(text[6:])
            found[p["frame"]] = p
        # only errors: a 3D video's tabs print a shader warning per frame (a failed render raises with its tail anyway)
        elif "rror" in text and "warning" not in text:
            print(text)

    def one(part: list[int]) -> None:
        args = ["frames", "--timeline", str(timeline), "--out", str(out), "--frames", ",".join(map(str, part)),
                "--scale", str(scale), "--concurrency", str(tabs)]
        if bundle_dir:
            args += ["--bundle", str(bundle_dir)]
        if probe is not None:
            args += ["--probe", "1"]
        _node(args, line)

    parts = [frames[i:i + size] for i in range(0, len(frames), size)]
    with ThreadPoolExecutor(max_workers=procs) as pool:
        for f in [pool.submit(one, p) for p in parts]:
            f.result()
    if probe is not None:
        if missing := sorted(set(frames) - set(found)):   # never pass the layout gate on frames nobody measured
            raise RuntimeError(f"the layout probe measured nothing at frames {missing[:8]}")
        probe += [found[k] for k in sorted(found)]
    return sorted(out.glob("f*.jpg"))


def still_frames(total: int, fps: int, every: float) -> list[int]:
    """The contact sheet's frames: one every `every` seconds and the last."""
    return sorted({*range(0, total, max(1, round(every*fps))), total - 1})


def draw_once(timeline: Path, folder: Path, wanted: list[int], key: str, *, bundle_dir: Path | None = None,
              probe: bool = False) -> tuple[list[Path], list[dict]]:
    """`frames` into `folder`, or the ones already there when they are of exactly this picture (`picture_key`: the
    timeline and all the source), as in the full render right after QA passed the stills. -> (paths, probes)."""
    done = folder/"done.json"
    want = {"key": key, "frames": wanted, "probe": probe}
    paths = [folder/f"f{f:05d}.jpg" for f in wanted]
    try:
        old = json.loads(done.read_text(encoding="utf-8"))
        if old["want"] == want and all(p.is_file() for p in paths):
            print(f"{folder.name}: reusing the {len(paths)} pictures drawn before (nothing changed)", flush=True)
            return paths, old["probes"]
    except (OSError, ValueError, KeyError, TypeError):
        pass
    probes: list[dict] = []
    frames(timeline, fresh(folder), wanted, bundle_dir=bundle_dir, probe=probes if probe else None)
    done.write_text(json.dumps({"want": want, "probes": probes}), encoding="utf-8")
    return paths, probes


def model_sheet(video_id: str, component: str, views: tuple[str, ...], out: Path) -> Path:
    """videos/<id>/<component>.tsx (a ModelTurntable) from each view, on one labelled sheet: the model reviewer's picture."""
    _use_gl(video_id)
    work = fresh(WORK_ROOT/f"model-{video_id}-{component}")
    _node(["model", "--video", video_id, "--component", component, "--out", str(work), "--frames", ",".join(map(str, range(len(views)))),
           "--bundle", str(bundle())], lambda line: print(line) if "rror" in line and "warning" not in line else None)
    tiles = [Image.open(work/f"f{i:05d}.jpg").convert("RGB") for i in range(len(views))]
    w, h, bar, cols = *tiles[0].size, 34, 3
    page = Image.new("RGB", (w * cols, (h + bar) * -(-len(tiles) // cols)), "#1d1d1d")
    draw = ImageDraw.Draw(page)
    for i, (img, name) in enumerate(zip(tiles, views)):
        x, y = (i % cols) * w, (i // cols) * (h + bar)
        page.paste(img, (x, y + bar))
        draw.text((x + 10, y + 8), name, fill="white", font_size=18)
    out.parent.mkdir(parents=True, exist_ok=True)
    page.save(out, quality=90)
    shutil.rmtree(work, ignore_errors=True)
    return out


GL_PROCS = 3        # render processes at once for a software-GL (swangle) 3D video
RETRY_PIECE = 300   # a failed chunk is rendered again in pieces this long, each in a fresh browser


def gl_procs(jobs: int, cores: int = CORES) -> int:
    """How many chunk renders run at once: one, except a software-GL 3D video with chunks left, which
    gets up to GL_PROCS processes, leaving a core for ffmpeg and the system."""
    if os.environ.get("REMOTION_GL") != "swangle" or jobs < 2:
        return 1
    return max(1, min(GL_PROCS, jobs, cores - 1))


def chunk_size(total: int, chunk: int, cores: int = CORES) -> int:
    """Frames per piece. A software-GL 3D video short enough for one round of processes is cut into equal pieces, one
    each (2026-12-22: a 1,205-frame Short was cut 1200 + 5, so one core drew nearly all of it); others keep `chunk`."""
    procs = gl_procs(GL_PROCS, cores)
    return max(RETRY_PIECE, -(-total // procs)) if procs > 1 and total <= chunk*procs else chunk


def _render_range(timeline: Path, tmp: Path, start: int, end: int, *, label: str, concurrency: int,
                  bundle_dir: Path | None) -> None:
    args = ["video", "--timeline", str(timeline), "--out", str(tmp), "--from", str(start), "--to", str(end),
            "--concurrency", str(concurrency)]
    if bundle_dir:
        args += ["--bundle", str(bundle_dir)]
    _node(args, lambda line: print(f"  {label} {line}", flush=True) if line.startswith(("progress 0.5", "done")) else None)


def _render_part(timeline: Path, part: Path, start: int, end: int, *, label: str, concurrency: int,
                 bundle_dir: Path | None, piece: int = RETRY_PIECE) -> None:
    """Render frames start..end into `part`. If that fails (a 3D chunk can lose its WebGL context part
    way, L-20261215-21), render it again as `piece`-frame pieces, each in a fresh browser, and join them."""
    tmp = part.with_suffix(".tmp.mp4")
    try:
        _render_range(timeline, tmp, start, end, label=label, concurrency=concurrency, bundle_dir=bundle_dir)
    except RuntimeError as e:
        if end - start + 1 <= piece:
            raise
        print(f"{label} failed ({str(e).splitlines()[0]}); rendering it again in {piece}-frame pieces", flush=True)
        pieces = []
        for k, s0 in enumerate(range(start, end + 1, piece)):
            e0 = min(end, s0 + piece - 1)
            pp = part.with_name(f"{part.stem}-p{k:02d}-{s0}-{e0}.mp4")
            if not pp.exists():
                ptmp = pp.with_suffix(".tmp.mp4")
                _render_range(timeline, ptmp, s0, e0, label=f"{label}.{k}", concurrency=concurrency, bundle_dir=bundle_dir)
                ptmp.replace(pp)
            pieces.append(pp)
        listing = part.with_name(f"{part.stem}-pieces.txt")
        listing.write_text("".join(f"file '{p.name}'\n" for p in pieces), encoding="utf-8")
        _ffmpeg(["-f", "concat", "-safe", "0", "-i", str(listing), "-c", "copy", str(tmp)])
    tmp.replace(part)


def video(timeline: Path, out: Path, *, chunk: int = 1200, bundle_dir: Path | None = None,
          concurrency: int = CORES) -> Path:
    """Silent mp4 of the whole timeline, rendered `chunk` frames at a time and joined without
    re-encoding. A chunk already on disk is kept, so a rerun resumes where a cut-off one stopped,
    and a picture rendered before (same timeline and source, only the sound changed) is reused."""
    tl = json.loads(timeline.read_text(encoding="utf-8"))
    key = picture_key(tl)
    cached = CACHE/f"silent-{key}.mp4"
    if cached.is_file():
        print("video: reusing the picture rendered before (only the sound changed)", flush=True)
        shutil.copyfile(cached, out)
        return out
    total = tl["durationInFrames"]
    chunk = chunk_size(total, chunk)
    # chunks belong to this picture only: a cut-off render resumes them, a changed script never does
    parts_dir = out.parent/f"{out.stem}-parts-{key}"
    parts_dir.mkdir(parents=True, exist_ok=True)
    jobs: list[tuple[int, int, int, Path]] = []
    parts = []
    for i, start in enumerate(range(0, total, chunk)):
        end = min(total, start + chunk) - 1
        part = parts_dir/f"part{i:03d}-{start}-{end}.mp4"
        if not part.exists():
            jobs.append((i, start, end, part))
        parts.append(part)
    procs = gl_procs(len(jobs))
    each = max(1, concurrency // procs)

    def one(job: tuple[int, int, int, Path]) -> None:
        i, start, end, part = job
        print(f"chunk {i}: frames {start}-{end} of {total}", flush=True)
        _render_part(timeline, part, start, end, label=f"chunk {i}", concurrency=each, bundle_dir=bundle_dir)

    if procs > 1:
        # a software-GL 3D video runs through one Chrome GPU process at one core: separate render
        # processes use the other cores (L-20261215-21: 1 h 52 min a chunk alone, ~3x faster in three)
        print(f"video: {len(jobs)} chunks in {procs} render processes (software GL)", flush=True)
        with ThreadPoolExecutor(max_workers=procs) as pool:
            for f in [pool.submit(one, j) for j in jobs]:
                f.result()
    else:
        for j in jobs:
            one(j)
    listing = parts_dir/"parts.txt"
    listing.write_text("".join(f"file '{p.name}'\n" for p in parts), encoding="utf-8")
    _ffmpeg(["-f", "concat", "-safe", "0", "-i", str(listing), "-c", "copy", str(out)])
    CACHE.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(out, cached)
    for stale in sorted(CACHE.glob("silent-*.mp4"), key=lambda f: f.stat().st_mtime, reverse=True)[KEEP_SILENT:]:
        stale.unlink(missing_ok=True)
    return out


def mux(silent: Path, wav: Path, out: Path) -> Path:
    """Picture from `silent`, sound from `wav`: AAC 192k, faststart, cut to the shorter of the two."""
    _ffmpeg(["-i", str(silent), "-i", str(wav), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
             "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(out)])
    return out


def _ffmpeg(args: list[str]) -> None:
    r = subprocess.run([find_ffmpeg(), "-y", "-loglevel", "error", *args], capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError("ffmpeg failed: " + r.stderr.strip())


def sheet(paths: list[Path], fps: int, out: Path, cols: int = 6) -> Path:
    """Contact sheet of stills named f<frame>.jpg, each labelled with its time."""
    tiles = [(int(p.stem[1:])/fps, Image.open(p).convert("RGB")) for p in paths]
    contact_sheet(tiles, cols=cols, tile_w=320).save(out)
    return out


MOTION_AT = (0.1, 0.5, 0.9)   # where in each beat the motion strip looks


def motion_frames(tl: dict) -> list[int]:
    return sorted({bt["from"] + min(bt["frames"] - 1, round(bt["frames"]*f)) for bt in tl["beats"] for f in MOTION_AT})


def motion_sheet(paths: list[Path], tl: dict, out: Path, tile_w: int = 240) -> Path:
    """One row per beat (its id and words on the left), its stills at MOTION_AT across: what moved in the beat."""
    from PIL import ImageDraw
    by = {int(p.stem[1:]): p for p in paths}
    w0, h0 = tl.get("width", 1080), tl.get("height", 1920)
    th = round(tile_w*h0/w0)
    label_w = 300
    beats = tl["beats"]
    img = Image.new("RGB", (label_w + tile_w*len(MOTION_AT), th*len(beats)), (24, 24, 28))
    draw = ImageDraw.Draw(img)
    for r, bt in enumerate(beats):
        y = r*th
        words, line = [], ""
        for w in f"{bt.get('id', r)}: {bt.get('say', '')}".split():
            if len(line) + len(w) > 34:
                words.append(line)
                line = ""
            line += w + " "
        words.append(line)
        for i, ln in enumerate(words[:th//16]):
            draw.text((8, y + 8 + i*16), ln, fill=(230, 230, 230))
        for c, f in enumerate(MOTION_AT):
            p = by.get(bt["from"] + min(bt["frames"] - 1, round(bt["frames"]*f)))
            if p:
                img.paste(Image.open(p).convert("RGB").resize((tile_w, th)), (label_w + c*tile_w, y))
    img.save(out)
    return out


THUMB_SIZES = {"long": (1280, 720), "short": (1080, 1920)}   # YouTube's 16:9 thumbnail; a Short's 9:16 cover


def cover_jpeg(png: Path) -> Path:
    """thumbnail.jpg beside thumbnail.png, under YouTube's 2 MB limit for a custom thumbnail (2026-11-03:
    our PNG covers are 2.0-2.3 MB, so the publisher never set them and YouTube picked a frame)."""
    from PIL import Image
    out = png.with_suffix(".jpg")
    img = Image.open(png).convert("RGB")
    for q in (90, 82, 72):
        img.save(out, "JPEG", quality=q, optimize=True, progressive=True)
        if out.stat().st_size < 1_900_000:
            break
    return out


def check_thumbnail(path: Path, fmt: str) -> None:
    """A thumbnail the wrong shape is cropped or letterboxed on YouTube: fail the render instead."""
    size = Image.open(path).size
    if size != THUMB_SIZES[fmt]:
        raise RuntimeError(f"thumbnail is {size[0]}x{size[1]}; a {fmt} video's must be {THUMB_SIZES[fmt][0]}x{THUMB_SIZES[fmt][1]}")


def fresh(folder: Path) -> Path:
    """`folder`, emptied: stills or probe frames left from an earlier, longer render would reach the
    contact sheet and the layout gate as frames the video no longer has."""
    shutil.rmtree(folder, ignore_errors=True)
    folder.mkdir(parents=True)
    return folder


def uses_three(video_id: str) -> bool:
    """Whether a video's own code draws with the 3D kit (remotion/src/three), which needs WebGL."""
    folder = REMOTION/"src"/"videos"/video_id
    return folder.is_dir() and any("../../three/" in f.read_text(encoding="utf-8") for f in folder.glob("*.tsx"))


def _use_gl(video_id: str) -> None:
    """Give Chrome a WebGL backend for a 3D video only (REMOTION_GL, read by scripts/render.ts): the GPU
    ("angle") on a desktop, software ("swangle") on Linux without a display; an explicit REMOTION_GL wins."""
    if video_id and uses_three(video_id) and not os.environ.get("REMOTION_GL"):
        os.environ["REMOTION_GL"] = "swangle" if sys.platform.startswith("linux") else "angle"


def _report(tl: dict) -> dict:
    """render.json before anything is drawn: what the timeline already knows."""
    seconds = tl["durationInFrames"]/tl["fps"]
    lines = [{"scene": bt["id"], "text": bt["say"], "start": round(bt["from"]/tl["fps"] + bt["voice"]["start"]/tl["fps"], 2),
              "seconds": round(bt["voice"]["words"][-1]["e"], 2) if bt["voice"]["words"] else 0.0,
              "window": round(bt["frames"]/tl["fps"], 2)} for bt in tl["beats"] if bt.get("voice")]
    for line in lines:
        line["fill"] = round(line["seconds"]/line["window"], 3) if line["window"] else 0.0
    report = {
        "template": tl.get("template"), "renderer": "remotion", "seed": tl["seed"], "duration_sec": round(seconds),
        "tempo": tl.get("tempo", 1.0), "style": tl.get("style") or {"palette": None, **tl["music"]},
        "voice": {"name": tl["voices"]["narrator"], "base_speed": tl["speed"], "cast": tl["voices"], "lines": lines},
        "layout_problems": [],
        "experiments": tl.get("experiments") or {},
        "chapters": chapters(tl),
    }
    report["audio"] = {"peak_db": tl["audio"]["peak_db"], "mean_db": tl["audio"]["mean_db"],
                       **{k: tl["audio"][k] for k in ("lufs", "music_under_voice_db", "sfx_under_voice_db") if k in tl["audio"]}}
    return report


def _timeline_craft(tl: dict) -> list[str]:
    """The craft gates that read only the timeline (renderer/craft.py)."""
    return (sound_problems(tl) + shot_problems(tl) + camera_problems(tl) + hold_problems(tl) + picture_problems(tl)
            + clause_problems(tl) + mark_problems(tl) + stage_problems(tl) + device_problems(tl) + second_beat_problems(tl)
            + opening_problems(tl) + lived_problems(tl) + lived_code_problems(tl) + floating_mark_problems(tl) + one_stage_problems(tl) + chapter_problems(tl))


def _stopped(report: dict, why: list[str], out: Path, drawn: str) -> dict:
    """A render that ends at a gate before all its stills: the report says so (`stopped_early`)."""
    msg = f"stopped early ({drawn}): " + "; ".join(why)
    enc = getattr(sys.stdout, "encoding", None) or "utf-8"
    print(msg.encode(enc, "replace").decode(enc), flush=True)   # a Windows console can't print ₹
    report["stopped_early"] = report["video_skipped"] = why
    (out/"render.json").write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return report


def render_timeline(timeline: Path, out: Path, work: Path, *, preview: bool = False, every: float = 5.0,
                    chunk: int = 1200, concurrency: int = CORES,
                    stop_if: Callable[[dict], list[str]] | None = None) -> dict:
    """timeline.json (+ its audio.wav) -> out/{video.mp4, thumbnail.png, preview.png, render.json}.
    `work` holds the bundle, stills and chunks. `preview` stops after the stills. Returns the
    report, in the keys the Pillow renderer's render.json has, so ship and the workers read either."""
    timeline, out, work = timeline.resolve(), out.resolve(), work.resolve()   # render.ts runs in remotion/
    out.mkdir(parents=True, exist_ok=True)
    tl = json.loads(timeline.read_text(encoding="utf-8"))
    _use_gl(str(tl.get("id", "")))
    # what the timeline alone can fail (length, sound, timing, shots) is checked before a picture is drawn
    # (2026-12-22: How Tech lost ~20 min a Short drawing stills of a video that was only too long)
    report = _report(tl)
    craft = _timeline_craft(tl)
    report["craft_problems"] = craft
    early = advice.split(list(craft))[0] + (stop_if(report) if stop_if else [])
    if early:
        return _stopped(report, early, out, "nothing drawn yet")
    b = bundle()
    key = picture_key(tl)
    shots, _ = draw_once(timeline, work/"stills", still_frames(tl["durationInFrames"], tl["fps"], every), key, bundle_dir=b)
    sheet(shots, tl["fps"], out/"preview.png")
    # then the most common failure of a picture, empty or repeated frames, on these few before the other ~40
    pictures = frame_problems(_not_end_cards(shots, tl), tl["fps"])
    report["craft_problems"] = craft + pictures
    if early := advice.split(list(pictures))[0]:
        return _stopped(report, early, out, "only preview.png is new")
    # layout gate: each beat once its entrances have settled (70% through), measured by the probe; and the motion strip
    # (owner, 2026-12-04: "some moments are animated fantastically but other are not"): each beat at its start, middle
    # and end in one row, so QA sees whether every thing moves and acts, not just arrives. One pass draws both.
    settled = {bt["from"] + round(bt["frames"]*0.7) for bt in tl["beats"]}
    moving = motion_frames(tl)
    drawn, probed = draw_once(timeline, work/"motion", sorted(settled | set(moving)), key, bundle_dir=b, probe=True)
    report["layout_problems"] = layout_problems([p for p in probed if p["frame"] in settled], tl["format"], tl["width"], tl["height"], tl["fps"])
    motion_sheet(drawn, tl, out/"motion.png")
    if tl.get("thumbnail"):
        _node(["thumbnail", "--timeline", str(timeline), "--out", str(out/"thumbnail.png"), "--bundle", str(b)])
    else:
        shutil.copyfile(shots[min(1, len(shots) - 1)], out/"thumbnail.png")
    check_thumbnail(out/"thumbnail.png", tl["format"])
    cover_jpeg(out/"thumbnail.png")
    # the extra thumbnails B and C (owner, 2026-11-11: three to pick from): the same timeline with another thumbnail block
    for letter, variant in zip("bc", tl.get("thumbnailVariants") or []):
        alt = work/f"timeline-thumb-{letter}.json"
        alt.parent.mkdir(parents=True, exist_ok=True)
        alt.write_text(json.dumps({**tl, "thumbnail": variant}, ensure_ascii=False), encoding="utf-8")
        _node(["thumbnail", "--timeline", str(alt), "--out", str(out/f"thumbnail-{letter}.png"), "--bundle", str(b)])
        check_thumbnail(out/f"thumbnail-{letter}.png", tl["format"])
        cover_jpeg(out/f"thumbnail-{letter}.png")   # the publisher sets the picked one (owner's pick, else Studio's)
    # no point rendering a video the gates will reject: a layout problem, or one `stop_if` finds in
    # the report (length, sound levels), skips it
    # a note (renderer/advice.py) never stops a render
    early = list(report["layout_problems"]) + advice.split(list(report["craft_problems"]))[0] + (stop_if(report) if stop_if else [])
    if early and not preview:
        msg = "video skipped: " + "; ".join(early)
        enc = getattr(sys.stdout, "encoding", None) or "utf-8"
        print(msg.encode(enc, "replace").decode(enc), flush=True)   # a Windows console can't print ₹
        report["video_skipped"] = early
    if not preview and not early:
        if os.environ.get("REMOTION_GL"):   # a 3D video: every tab is a WebGL context; more than 4 starve the GPU
            concurrency = min(concurrency, GL_TABS)  # (v-20261118-02 timed out at one tab per core, 18 Nov 2026)
        silent = video(timeline, work/"silent.mp4", chunk=chunk, bundle_dir=b, concurrency=concurrency)
        final = mux(silent, timeline.parent/tl["audio"]["file"], out/"video.mp4")
        report["liveliness"], report["liveliness_problems"] = check_liveliness(final)
    (out/"render.json").write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return report


def render_story(script: dict, out: Path, *, preview: bool = False, voice: str = "kokoro",
                 stop_if: Callable[[dict], list[str]] | None = None) -> dict:
    """A long_story script -> videos/<id>/ files: the timeline and audio are built into `out`,
    everything bulky (bundle, stills, chunks) goes to a work folder removed after a full render."""
    from renderer.timeline.build import build
    script = {**script, "id": script.get("id") or out.name}   # the timeline's id finds the video's own hook
    problems = custom_problems(script["id"])
    if problems:
        raise RuntimeError("the video's own code: " + "; ".join(problems))
    build(script, out, voice=voice)
    # a fixed work folder, so a render cut off part way resumes from its finished chunks
    work = WORK_ROOT/f"remotion-{out.name}"
    report = render_timeline(out/"timeline.json", out, work, preview=preview, stop_if=stop_if)
    if not preview:
        shutil.rmtree(work, ignore_errors=True)
    return report


def main() -> int:
    import argparse
    ap = argparse.ArgumentParser(description="timeline.json + audio.wav -> video.mp4, stills and preview.png")
    ap.add_argument("timeline", type=Path)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--chunk", type=int, default=1200, help="frames per render chunk (under ~8 min each at the shot system's pace)")
    ap.add_argument("--every", type=float, default=5.0, help="seconds between QA stills")
    ap.add_argument("--concurrency", type=int, default=CORES)
    ap.add_argument("--stills-only", action="store_true")
    a = ap.parse_args()
    report = render_timeline(a.timeline, a.out, a.out, preview=a.stills_only, every=a.every, chunk=a.chunk,
                             concurrency=a.concurrency)
    print(f"preview: {a.out/'preview.png'}")
    if a.stills_only:
        return 0
    if report.get("video_skipped"):
        return 1
    print(f"video: {a.out/'video.mp4'}  liveliness {report['liveliness']}")
    for problem in report["liveliness_problems"]:
        print(f"FAIL: {problem}")
    return 1 if report["liveliness_problems"] else 0


if __name__ == "__main__":
    sys.exit(main())
