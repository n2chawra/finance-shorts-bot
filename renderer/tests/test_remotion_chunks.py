"""Chunked silent render (renderer/remotion.py `video`): parallel chunks for software-GL 3D videos and
a failed chunk retried in smaller pieces (How Tech backlog tech-long-3d-parallel-chunks, 2026-12-16)."""
import json
import threading
from pathlib import Path

import pytest

from renderer import remotion


def _setup(tmp_path, monkeypatch, frames, fail=None):
    tl = tmp_path/"timeline.json"
    tl.write_text(json.dumps({"durationInFrames": frames, "fps": 30, "beats": []}), encoding="utf-8")
    monkeypatch.setattr(remotion, "CACHE", tmp_path/"cache")
    monkeypatch.setattr(remotion, "picture_key", lambda t: "k")
    calls, live, peak, lock = [], [0], [0], threading.Lock()

    def node(args, on_line=print):
        a = dict(zip(args[1::2], args[2::2]))
        with lock:
            live[0] += 1
            peak[0] = max(peak[0], live[0])
            calls.append((int(a["--from"]), int(a["--to"]), int(a["--concurrency"])))
        try:
            import time
            time.sleep(0.05)
            if fail and fail(int(a["--from"]), int(a["--to"])):
                raise RuntimeError("render.ts video failed:\nCannot read properties of null (reading 'alpha')")
            Path(a["--out"]).write_bytes(b"x")
        finally:
            with lock:
                live[0] -= 1

    def ffmpeg(args):
        Path(args[-1]).write_bytes(b"joined")

    monkeypatch.setattr(remotion, "_node", node)
    monkeypatch.setattr(remotion, "_ffmpeg", ffmpeg)
    return tl, calls, peak


def test_gl_procs_only_for_software_gl(monkeypatch):
    monkeypatch.delenv("REMOTION_GL", raising=False)
    assert remotion.gl_procs(12, cores=4) == 1
    monkeypatch.setenv("REMOTION_GL", "angle")
    assert remotion.gl_procs(12, cores=4) == 1
    monkeypatch.setenv("REMOTION_GL", "swangle")
    assert remotion.gl_procs(12, cores=4) == 3
    assert remotion.gl_procs(1, cores=4) == 1
    assert remotion.gl_procs(12, cores=2) == 1


def test_software_gl_chunks_render_in_parallel(tmp_path, monkeypatch):
    monkeypatch.setenv("REMOTION_GL", "swangle")
    monkeypatch.setattr(remotion, "CORES", 4)
    tl, calls, peak = _setup(tmp_path, monkeypatch, 6000)
    remotion.video(tl, tmp_path/"silent.mp4", chunk=1200, concurrency=4)
    assert sorted(c[:2] for c in calls) == [(0, 1199), (1200, 2399), (2400, 3599), (3600, 4799), (4800, 5999)]
    assert peak[0] == 3 and all(c[2] == 1 for c in calls)
    listing = (tmp_path/"silent-parts-k"/"parts.txt").read_text().splitlines()
    assert listing[0].startswith("file 'part000-0-1199") and len(listing) == 5


def test_flat_video_chunks_stay_one_at_a_time(tmp_path, monkeypatch):
    monkeypatch.delenv("REMOTION_GL", raising=False)
    tl, calls, peak = _setup(tmp_path, monkeypatch, 2500)
    remotion.video(tl, tmp_path/"silent.mp4", chunk=1200, concurrency=8)
    assert peak[0] == 1 and [c[2] for c in calls] == [8, 8, 8]


def test_failed_chunk_is_retried_in_pieces(tmp_path, monkeypatch):
    monkeypatch.delenv("REMOTION_GL", raising=False)
    tl, calls, _ = _setup(tmp_path, monkeypatch, 1200, fail=lambda a, b: b - a + 1 > 300)
    remotion.video(tl, tmp_path/"silent.mp4", chunk=1200)
    assert [c[:2] for c in calls] == [(0, 1199), (0, 299), (300, 599), (600, 899), (900, 1199)]
    assert (tmp_path/"silent-parts-k"/"part000-0-1199.mp4").read_bytes() == b"joined"


def test_a_piece_that_still_fails_raises(tmp_path, monkeypatch):
    monkeypatch.delenv("REMOTION_GL", raising=False)
    tl, _, _ = _setup(tmp_path, monkeypatch, 600, fail=lambda a, b: True)
    with pytest.raises(RuntimeError):
        remotion.video(tl, tmp_path/"silent.mp4", chunk=600)
    assert not (tmp_path/"silent-parts-k"/"part000-0-599.mp4").exists()
