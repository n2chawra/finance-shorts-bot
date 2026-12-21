"""Dense frame strips of each beat, and motion measures read from them, for the animator
(generator/prompts/animator.md): it can't watch the video, so it reads each beat as a strip of frames
a few per second, each labelled with its time and the word spoken then, plus numbers for what the eye
catches in motion: a camera that jumps, a frame that zooms again and again, a stretch where nothing
moves, a frame too busy to read, and things that pop in and then sit dead.

`python -m generator.run strips <id>` renders the frames (renderer/remotion.py `stills`, one bundle,
small stills) and calls `strip_sheet` and `measure` here. Everything below works on plain arrays, so
the measures are tested on synthetic frames (generator/tests/test_animator.py).

Measures, per beat (frames are greyscale, ANALYSE_W px wide, values 0-255; a "step" is the gap
between two sampled frames, 1/fps s):
- change: mean absolute pixel change per step (the beat's typical change is the median).
- jerk: steps whose change is far above the beat's typical change AND moves most of the frame at
  once: a camera snap or a cut inside the beat, not a thing moving inside the frame (neighbouring
  steps are one jump; the first JERK_SKIP_SEC, the transition in, is left out).
- zooms: distinct runs of whole-frame scale change (zoom in, zoom out), each run counted once; each
  step's scale is the zoom + pan that best maps one frame onto the next (`camera_step`, a coarse-to-fine
  search), so a pan alone does not read as a zoom (the transition in is left out).
- still: the longest run of steps with almost no change, in seconds.
- crowd: share of edge pixels in the settled frame (70% through the beat): how busy it reads.
- dead: share of the frame whose pixels changed in one short burst (appeared) and then never again
  for the rest of the beat: things that pop in and sit still (steps where the camera moves the
  whole frame don't count as changes).
"""
from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONTS = Path(__file__).resolve().parent.parent / "assets" / "fonts"   # Poppins has Latin and Devanagari

STRIP_FPS = 4            # frames per second of beat in a strip
STRIP_FPS_3D = 2         # a 3D (three) channel's frames are slow to draw
MAX_FRAMES = 24          # per beat
RENDER_SCALE = 0.25      # stills drawn at a quarter of the width (270x480 for a Short)
TILE_W = 200             # px per frame in the strip
COLS = 6                 # frames per row of the strip
ANALYSE_W = 135          # px: frames are measured this wide (greyscale)
SETTLED_AT = 0.7         # where the beat's entrances have landed (the layout gate's point too)

# thresholds, calibrated on Shorts of 10-11 Dec 2026 (india-maps v-20261211-61, kaise-chalta-hai v-20261211-71,
# geography v-20261211-11): see the report in generator/prompts/animator.md
JERK_RATIO = 3.0         # a step's change this many times the beat's median change...
JERK_MIN = 10.0          # ...and at least this mean change (0-255)...
JERK_AREA = 0.45         # ...over at least this share of the frame (pixels changed by more than PIX_T)
JERK_SKIP_SEC = 0.6      # steps ending this early are the transition in from the last beat, not a jump
CAMERA_AREA = 0.35       # a step changing this much of the frame is the camera (or a cut), not a thing appearing
PIX_T = 14               # a pixel changed between two frames (0-255; above JPEG noise)
SCALES = tuple(round(float(x), 3) for x in np.exp(np.linspace(np.log(0.6), np.log(1 / 0.6), 13)))   # scales tried per step (1.0 included)
SHIFT_MAX = 6            # px (on a quarter-size frame) of pan tried per step with each scale
ZOOM_GAIN = 1.15         # the best zoom and pan must beat standing still by this factor of error
ZOOM_MIN = 1.06          # a step scaling less than this (either way) is not a zoom
ZOOM_MAX = 2             # distinct zooms in one beat before it reads as restless
STILL_DIFF = 0.6         # mean change below this is, to the eye, a frozen step (gates.py uses 0.5 at 640x360)
STILL_FLAG_SEC = 1.5     # a beat holding still this long
CROWD_EDGE = 48.0        # gradient (0-255) that counts as an edge
CROWD_MAX = 0.16         # edge share above this reads as crowded
DEAD_BURST = 2           # steps an appearance may take
DEAD_HOLD_SEC = 1.0      # then unchanged for at least this long, to the end of the beat
DEAD_MAX = 0.12          # share of the frame that popped in and sat still
# The opening (owner, 2026-12-21): a Short's first word is spoken about 0.45 s in, so for that first moment the picture
# is all the viewer has. `open` is the change from frame 0 to the first frame at least OPEN_SEC in; a hook under
# STILL_DIFF there is flagged (generator.run strips, the first beat of a Short; the animator and QA check 6c read it).
OPEN_SEC = 0.25


# ---------------- which frames ----------------

def beat_frames(bt: dict, fps_tl: int, per_sec: float, cap: int = MAX_FRAMES) -> list[int]:
    """Timeline frames of one beat, evenly spaced, first and last included: about `per_sec` a second, at most `cap`."""
    n = int(bt["frames"])
    k = max(2, min(cap, round(n / fps_tl * per_sec) + 1, n))
    return sorted({int(bt["from"]) + round(i * (n - 1) / (k - 1)) for i in range(k)})


def word_at(bt: dict, t: float, fps_tl: int) -> str:
    """The word spoken at `t` seconds into the beat ('' in a pause, before or after the line)."""
    voice = bt.get("voice") or {}
    tv = t - (voice.get("start") or 0) / fps_tl
    words = voice.get("words") or []
    for w in words:
        if w["s"] <= tv < w["e"]:
            return str(w.get("w") or w.get("t") or "")
    # a short gap between two words: the one just said
    said = [w for w in words if w["e"] <= tv < w["e"] + 0.25]
    return str(said[-1].get("w") or "") if said else ""


# ---------------- the strip picture ----------------

def _font(size: int) -> ImageFont.ImageFont:
    try:
        return ImageFont.truetype(str(FONTS / "Poppins-Medium.ttf"), size)
    except OSError:
        return ImageFont.load_default()


def _wrap(text: str, font: ImageFont.ImageFont, width: int, draw: ImageDraw.ImageDraw) -> list[str]:
    lines, line = [], ""
    for w in text.split():
        trial = f"{line} {w}".strip()
        if line and draw.textlength(trial, font=font) > width:
            lines.append(line)
            line = w
        else:
            line = trial
    return lines + ([line] if line else [])


def strip_sheet(bt: dict, tiles: list[tuple[float, str, Image.Image]], out: Path,
                tile_w: int = TILE_W, cols: int = COLS) -> Path:
    """One beat as a grid of frames in reading order, each labelled `<time in beat> s  <word>`, its line on top."""
    head_f, lab_f = _font(20), _font(15)
    w0, h0 = tiles[0][2].size if tiles else (9, 16)
    th = round(tile_w * h0 / w0)
    lab_h, gap = 24, 4
    width = cols * tile_w + (cols + 1) * gap
    probe = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    head = _wrap(f"{bt.get('id', '?')}: {bt.get('say', '')}", head_f, width - 2 * gap, probe)
    head_h = 10 + 26 * len(head)
    rows = max(1, -(-len(tiles) // cols))
    img = Image.new("RGB", (width, head_h + rows * (th + lab_h + gap) + gap), (22, 22, 26))
    draw = ImageDraw.Draw(img)
    for i, ln in enumerate(head):
        draw.text((gap + 2, 6 + 26 * i), ln, fill=(240, 240, 240), font=head_f)
    for i, (t, word, frame) in enumerate(tiles):
        r, c = divmod(i, cols)
        x, y = gap + c * (tile_w + gap), head_h + r * (th + lab_h + gap)
        img.paste(frame.convert("RGB").resize((tile_w, th), Image.LANCZOS), (x, y))
        label = f"{t:.2f} s  {word}" if word else f"{t:.2f} s  ·"
        draw.text((x + 3, y + th + 2), label, fill=(255, 214, 102) if word else (150, 150, 150), font=lab_f)
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, optimize=True)
    return out


def strip_row(tiles: list[tuple[float, str, Image.Image]], out: Path, n: int = 8, height: int = 360) -> Path:
    """Up to n evenly spaced frames of a beat side by side, `height` px tall, as a small JPEG (the dashboard's
    animator before/after, generator/animation.py)."""
    pick = [tiles[round(i * (len(tiles) - 1) / (n - 1))] for i in range(n)] if len(tiles) > n else tiles
    w0, h0 = pick[0][2].size if pick else (9, 16)
    tw, gap = round(height * w0 / h0), 4
    img = Image.new("RGB", (max(1, len(pick)) * (tw + gap) - gap, height), (22, 22, 26))
    for i, (_t, _w, frame) in enumerate(pick):
        img.paste(frame.convert("RGB").resize((tw, height), Image.LANCZOS), (i * (tw + gap), 0))
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, "JPEG", quality=78, optimize=True)
    return out


# ---------------- measures ----------------

def grey(img: Image.Image, width: int = ANALYSE_W) -> np.ndarray:
    """A frame as float32 greyscale `width` px wide."""
    w, h = img.size
    return np.asarray(img.convert("L").resize((width, max(1, round(h * width / w))), Image.BILINEAR), dtype=np.float32)


def changes(frames: list[np.ndarray]) -> list[float]:
    """Mean absolute change between neighbouring frames."""
    return [float(np.abs(b - a).mean()) for a, b in zip(frames, frames[1:])]


def changed_area(frames: list[np.ndarray]) -> list[float]:
    """Share of the frame that changed visibly between neighbouring frames."""
    return [float((np.abs(b - a) > PIX_T).mean()) for a, b in zip(frames, frames[1:])]


def _warp(a: np.ndarray, s: float, tx: float = 0.0, ty: float = 0.0) -> np.ndarray:
    """`a` zoomed by `s` about its centre (s > 1: zoom in) and moved by (tx, ty) px; uncovered pixels are -1."""
    h, w = a.shape
    cx, cy = w / 2, h / 2
    # output (x, y) samples input ((x - cx - tx)/s + cx, (y - cy - ty)/s + cy)
    return np.asarray(Image.fromarray(a, mode="F").transform(
        (w, h), Image.AFFINE, (1 / s, 0, cx - (cx + tx) / s, 0, 1 / s, cy - (cy + ty) / s),
        resample=Image.BILINEAR, fillcolor=-1.0), dtype=np.float32)


def _scaled(a: np.ndarray, s: float) -> np.ndarray:
    """`a` zoomed by `s` about its centre, the uncovered edge filled with the frame's mean (tests build zooms with it)."""
    out = _warp(a, s)
    return np.where(out < 0, float(a.mean()), out).astype(np.float32)


def _err(a: np.ndarray, b: np.ndarray, s: float, tx: float, ty: float) -> float:
    w = _warp(a, s, tx, ty)
    v = w >= 0
    return float(np.abs(w[v] - b[v]).mean()) if v.mean() > 0.5 else 1e9


def _small(a: np.ndarray, width: int) -> np.ndarray:
    h, w = a.shape
    return np.asarray(Image.fromarray(a, mode="F").resize((width, max(1, round(h * width / w))), Image.BILINEAR), dtype=np.float32)


def camera_step(a: np.ndarray, b: np.ndarray) -> tuple[float, float, float]:
    """(scale, dx, dy) of the whole frame from `a` to `b`: the zoom and pan that best explain the change, searched
    coarse (a quarter-size frame, every scale in SCALES) then fine (half size, half a scale step either way); (1, 0, 0)
    when nothing explains it better than standing still by ZOOM_GAIN. Shifts are in px of `a`'s width."""
    w = a.shape[1]
    ca, cb = _small(a, max(8, w // 4)), _small(b, max(8, w // 4))
    shifts = range(-SHIFT_MAX, SHIFT_MAX + 1, 2)
    _, s0, x0, y0 = min((_err(ca, cb, s, x, y), s, x, y) for s in SCALES for x in shifts for y in shifts)
    fa, fb = _small(a, max(8, w // 2)), _small(b, max(8, w // 2))
    k = fa.shape[1] / ca.shape[1]
    half = (SCALES[-1] / SCALES[0]) ** (0.5 / (len(SCALES) - 1))   # half a step of SCALES
    near = (s0 / half, s0, s0 * half)
    best = min((_err(fa, fb, s, x0 * k + dx, y0 * k + dy), s, x0 * k + dx, y0 * k + dy)
               for s in near for dx in (-1, 0, 1) for dy in (-1, 0, 1))
    if best[0] * ZOOM_GAIN > _err(fa, fb, 1.0, 0, 0):
        return 1.0, 0.0, 0.0
    back = w / fa.shape[1]
    return best[1], best[2] * back, best[3] * back


def camera_steps(frames: list[np.ndarray], areas: list[float] | None = None) -> list[tuple[float, float, float]]:
    """`camera_step` of every step; only steps changing at least CAMERA_AREA / 2 of the frame are searched (a camera
    move changes most of it), the rest are (1, 0, 0)."""
    areas = changed_area(frames) if areas is None else areas
    return [camera_step(a, b) if area >= CAMERA_AREA / 2 else (1.0, 0.0, 0.0)
            for (a, b), area in zip(zip(frames, frames[1:]), areas)]


def step_scales(frames: list[np.ndarray], areas: list[float] | None = None,
                cams: list[tuple[float, float, float]] | None = None) -> list[float]:
    """The whole frame's scale change at each step (1.0: none); a scale within ZOOM_MIN of 1 is a pan: 1.0."""
    cams = camera_steps(frames, areas) if cams is None else cams
    return [round(s, 3) if abs(np.log(s)) >= np.log(ZOOM_MIN) else 1.0 for s, _, _ in cams]


def zoom_count(scales: list[float]) -> int:
    """Distinct zoom moves: runs of steps scaling the same way, each run once."""
    n, prev = 0, 0
    for s in scales:
        d = (s > 1.0) - (s < 1.0)
        if d and d != prev:
            n += 1
        prev = d
    return n


def jerk_steps(diffs: list[float], areas: list[float], times: list[float] | None = None) -> list[int]:
    """Indices of the first step of each jump: steps far above the beat's typical change, over most of the frame
    (neighbouring jump steps are one move), after the transition in."""
    if not diffs:
        return []
    typical = float(np.median(diffs))
    hits = [i for i, (d, a) in enumerate(zip(diffs, areas))
            if d >= JERK_MIN and d >= JERK_RATIO * max(typical, 1.0) and a >= JERK_AREA
            and (times is None or times[i + 1] - times[0] > JERK_SKIP_SEC)]
    return [i for i in hits if i - 1 not in hits]


def longest_still(diffs: list[float], dt: float) -> float:
    run = best = 0
    for d in diffs:
        run = run + 1 if d < STILL_DIFF else 0
        best = max(best, run)
    return round(best * dt, 2)


def crowd(frame: np.ndarray) -> float:
    """Share of edge pixels: how busy a frame reads."""
    gx = np.abs(np.diff(frame, axis=1))[:-1, :]
    gy = np.abs(np.diff(frame, axis=0))[:, :-1]
    return round(float(((gx + gy) > CROWD_EDGE).mean()), 3)


def dead(frames: list[np.ndarray], dt: float, camera: list[bool] | None = None) -> float:
    """Share of the frame that appeared in one short burst, then held unchanged at least DEAD_HOLD_SEC to the beat's
    end. A burst on a step where the camera moved (`camera`, or one changing CAMERA_AREA of the frame) is the camera,
    not a thing appearing; a camera move after it counts as a change (the thing moved with it)."""
    if len(frames) < 3:
        return 0.0
    c = np.stack([np.abs(b - a) > PIX_T for a, b in zip(frames, frames[1:])])   # steps x H x W
    moved = c.mean(axis=(1, 2)) >= CAMERA_AREA
    if camera is not None:
        moved |= np.array(camera, dtype=bool)
    n = c.shape[0]
    count = c.sum(0)
    first = np.argmax(c, axis=0)
    last = n - 1 - np.argmax(c[::-1], axis=0)
    burst = (count > 0) & (count <= DEAD_BURST) & (last - first + 1 == count) & ~moved[first]
    held = (n - 1 - last) * dt >= DEAD_HOLD_SEC
    return round(float((burst & held).mean()), 3)


def measure(frames: list[np.ndarray], times: list[float]) -> dict:
    """Every measure of one beat from its frames (greyscale arrays) at `times` (s into the beat)."""
    dt = (times[-1] - times[0]) / (len(times) - 1) if len(times) > 1 else 0.0
    diffs, areas = changes(frames), changed_area(frames)
    jerks = jerk_steps(diffs, areas, times)
    cams = camera_steps(frames, areas)
    scales = step_scales(frames, areas, cams)
    scales = [1.0 if times[i + 1] - times[0] <= JERK_SKIP_SEC else x for i, x in enumerate(scales)]   # the transition in
    moved = [s != 1.0 or abs(dx) + abs(dy) >= 1.0 for s, dx, dy in cams]
    settled = frames[min(len(frames) - 1, round((len(frames) - 1) * SETTLED_AT))]
    later = next((i for i, t in enumerate(times) if t - times[0] >= OPEN_SEC), None) if times else None
    return {
        "frames": len(frames), "step_sec": round(dt, 3),
        "change": round(float(np.median(diffs)), 2) if diffs else 0.0,
        "jerk": [round(times[i + 1], 2) for i in jerks],
        "zooms": zoom_count(scales),
        "scales": scales,
        "still": longest_still(diffs, dt),
        "crowd": crowd(settled),
        "dead": dead(frames, dt, moved),
        "open": round(float(np.abs(frames[later] - frames[0]).mean()), 2) if later is not None else None,
    }


def opening_flag(beat: str, m: dict) -> str | None:
    """A Short's hook whose picture hasn't moved by OPEN_SEC: the first word is still 0.45 s away."""
    o = m.get("open")
    if o is None or o >= STILL_DIFF:
        return None
    return (f"{beat}: nothing moves in the first {OPEN_SEC:g} s (change {o:g}): frame 0 must already be happening, the "
            f"first word only comes about 0.45 s in (start the hook's action at frame 0)")


def flags(beat: str, m: dict) -> list[str]:
    """Plain-English lines for what crossed a threshold."""
    out = []
    if m["jerk"]:
        at = " and ".join(f"{t:g} s" for t in m["jerk"][:4])
        out.append(f"{beat}: camera jumps at {at} (abrupt move: ease it, or move on a word)")
    if m["zooms"] > ZOOM_MAX:
        out.append(f"{beat}: {m['zooms']} separate zooms in one beat (more than {ZOOM_MAX} reads as restless: keep one push)")
    if m["still"] >= STILL_FLAG_SEC:
        out.append(f"{beat}: nothing moves for {m['still']:g} s (give something an action on a word)")
    if m["crowd"] > CROWD_MAX:
        out.append(f"{beat}: the settled frame is crowded ({m['crowd']*100:.0f}% edges, over {CROWD_MAX*100:.0f}%): fewer things, bigger")
    if m["dead"] > DEAD_MAX:
        out.append(f"{beat}: {m['dead']*100:.0f}% of the frame pops in and then sits still (make it act, or leave it out)")
    return out


def summary(beat: str, m: dict) -> str:
    return (f"{beat}: change {m['change']:.1f}, still {m['still']:g} s, zooms {m['zooms']}, jerks {len(m['jerk'])}, "
            f"crowd {m['crowd']*100:.0f}%, dead {m['dead']*100:.0f}%")
