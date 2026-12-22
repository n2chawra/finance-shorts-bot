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


def test_a_3d_short_is_cut_into_equal_pieces(tmp_path, monkeypatch):
    monkeypatch.setenv("REMOTION_GL", "swangle")
    assert remotion.chunk_size(1205, 1200, cores=4) == 402      # was 1200 + 5
    assert remotion.chunk_size(13000, 1200, cores=4) == 1200    # a long video keeps its chunks
    assert remotion.chunk_size(1205, 1200, cores=2) == 1200
    monkeypatch.setenv("REMOTION_GL", "angle")
    assert remotion.chunk_size(1205, 1200, cores=4) == 1200


def _frames(tmp_path, monkeypatch, drop=()):
    calls = []

    def node(args, on_line=print):
        a = dict(zip(args[1::2], args[2::2]))
        mine = [int(x) for x in a["--frames"].split(",")]
        calls.append(mine)
        for f in mine:
            (Path(a["--out"])/f"f{f:05d}.jpg").write_bytes(b"x")
            if a.get("--probe") and f not in drop:
                on_line("probe " + json.dumps({"frame": f, "items": []}))
    monkeypatch.setattr(remotion, "_node", node)
    return calls


def test_stills_are_shared_between_processes_and_reused(tmp_path, monkeypatch):
    monkeypatch.setenv("REMOTION_GL", "swangle")
    monkeypatch.setattr(remotion, "gl_procs", lambda jobs, cores=4: min(3, max(1, jobs)))
    calls = _frames(tmp_path, monkeypatch)
    want = list(range(0, 400, 10))
    paths, probes = remotion.draw_once(tmp_path/"t.json", tmp_path/"motion", want, "k", probe=True)
    assert len(calls) == 3 and sorted(sum(calls, [])) == want
    assert len(paths) == 40 and [p["frame"] for p in probes] == want
    assert remotion.draw_once(tmp_path/"t.json", tmp_path/"motion", want, "k", probe=True) == (paths, probes)
    assert len(calls) == 3                                      # the same picture is not drawn twice
    remotion.draw_once(tmp_path/"t.json", tmp_path/"motion", want, "changed", probe=True)
    assert len(calls) == 6


def test_a_frame_the_probe_missed_is_never_passed(tmp_path, monkeypatch):
    monkeypatch.delenv("REMOTION_GL", raising=False)
    _frames(tmp_path, monkeypatch, drop=(20,))
    with pytest.raises(RuntimeError, match="measured nothing"):
        remotion.draw_once(tmp_path/"t.json", tmp_path/"m", [10, 20], "k", probe=True)


def test_a_timing_fault_stops_before_anything_is_drawn(tmp_path, monkeypatch):
    tl = {"id": "", "durationInFrames": 300, "fps": 30, "beats": [], "seed": 1, "format": "short"}
    (tmp_path/"timeline.json").write_text(json.dumps(tl), encoding="utf-8")
    monkeypatch.setattr(remotion, "_report", lambda t: {"layout_problems": []})
    monkeypatch.setattr(remotion, "_timeline_craft", lambda t: [])
    monkeypatch.setattr(remotion, "bundle", lambda: pytest.fail("drew a picture"))
    r = remotion.render_timeline(tmp_path/"timeline.json", tmp_path/"out", tmp_path/"work", preview=True, stop_if=lambda r: ["length 62 s"])
    assert r["stopped_early"] == ["length 62 s"] and (tmp_path/"out"/"render.json").is_file()
