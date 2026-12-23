"""A run works on two Shorts at once (owner, 2026-12-23): the second plan counts the first as told, and the heavy
jobs (voice, stills, strips, model sheets, renders) take turns on the machine."""
import json
import os
import subprocess
import sys
import time
from pathlib import Path

import pytest

from generator import run, turns

from .conftest import NOW, REPO, make_plan


@pytest.fixture(autouse=True)
def _clock(monkeypatch: pytest.MonkeyPatch, packless) -> None:
    monkeypatch.setattr(run.history, "now", lambda: NOW)


def planned(root: Path, vid: str, passed: bool = True, **over) -> None:
    d = root / "videos" / vid
    d.mkdir(parents=True)
    (d / "plan.json").write_text(json.dumps(make_plan(**over)), encoding="utf-8")
    if passed:
        run.log_step(vid, "planner", True, ["Plan passes the variety rules."], root)


def test_a_plan_in_work_counts_as_told(root: Path) -> None:
    planned(root, "v-20261013-01")
    got = run.in_work(root)
    assert [e["id"] for e in got] == ["v-20261013-01"] and got[0]["story"] == "future_value"
    assert run.state(root)["in_work"] == ["v-20261013-01"]
    # the second video's checks see the first; the first's own checks never see the second
    assert [e["id"] for e in run.in_work(root, before="v-20261013-02")] == ["v-20261013-01"]
    assert run.in_work(root, before="v-20261013-01") == []


def test_in_work_never_counts_as_made(root: Path) -> None:
    before = run.state(root)
    planned(root, "v-20261013-01")
    after = run.state(root)
    assert (after["mode"], after["videos_today"], after["backlog"]) == (before["mode"], before["videos_today"], before["backlog"])
    assert after["next_id"] != "v-20261013-01"


def test_the_second_plan_is_refused_what_the_first_took(root: Path) -> None:
    planned(root, "v-20261013-01")
    planned(root, "v-20261013-02", passed=False)
    alone = root / "alone"
    for sub in ("history", "videos", "config"):
        (alone / sub).mkdir(parents=True)
    planned(alone, "v-20261013-02", passed=False)
    extra = set(run.check_plan("v-20261013-02", root)) - set(run.check_plan("v-20261013-02", alone))
    assert extra, "the same plan twice in one run must be refused for what the first one took"


def test_shipped_failed_stale_and_unchecked_plans_are_not_in_work(root: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    from datetime import datetime, timezone
    monkeypatch.setattr(run.history, "now", lambda: datetime.now(timezone.utc))   # plan files carry the real clock
    planned(root, "v-20261013-01")
    (root / "videos" / "v-20261013-01" / "manifest.json").write_text("{}", encoding="utf-8")   # shipped or failed
    planned(root, "v-20261013-02", passed=False)                                               # check-plan never passed
    planned(root, "v-20261013-03")
    old = time.time() - (run.IN_WORK_HOURS + 1) * 3600
    os.utime(root / "videos" / "v-20261013-03" / "plan.json", (old, old))
    planned(root, "v-20261013-04")
    assert [e["id"] for e in run.in_work(root)] == ["v-20261013-04"]


def test_long_videos_are_never_in_work(root: Path) -> None:
    planned(root, "v-20261013-01")
    assert run.in_work(root, "long") == []


HOLD = """
import sys, time
from generator import turns
with turns.turn("render v-one"):
    print("held", flush=True)
    time.sleep(float(sys.argv[1]))
"""


def test_heavy_jobs_take_turns(tmp_path: Path, monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture) -> None:
    monkeypatch.setenv("HEAVY_LOCK", str(tmp_path / "heavy.lock"))
    monkeypatch.delenv("HEAVY_TURNS", raising=False)
    p = subprocess.Popen([sys.executable, "-c", HOLD, "1.5"], cwd=REPO, stdout=subprocess.PIPE, text=True,
                         env={**os.environ, "HEAVY_LOCK": str(tmp_path / "heavy.lock")})
    try:
        assert p.stdout is not None and p.stdout.readline().strip() == "held"
        with turns.turn("voice v-two", poll=0.1) as waited:
            pass
        assert waited > 0.5, "the second job ran while the first still held the machine"
        assert "render v-one is using the machine" in capsys.readouterr().out
    finally:
        p.wait()
    with turns.turn("strips v-two", poll=0.1) as waited:   # free again: no wait
        assert waited < 0.5


def test_a_dead_job_gives_its_turn_back(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("HEAVY_LOCK", str(tmp_path / "heavy.lock"))
    p = subprocess.Popen([sys.executable, "-c", HOLD, "60"], cwd=REPO, stdout=subprocess.PIPE, text=True,
                         env={**os.environ, "HEAVY_LOCK": str(tmp_path / "heavy.lock")})
    assert p.stdout is not None and p.stdout.readline().strip() == "held"
    p.kill()
    p.wait()
    with turns.turn("render v-two", poll=0.1) as waited:
        assert waited < 5


def test_turns_can_be_switched_off(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("HEAVY_LOCK", str(tmp_path / "heavy.lock"))
    monkeypatch.setenv("HEAVY_TURNS", "0")
    with turns.turn("render a"), turns.turn("render b") as waited:
        assert waited == 0.0


def test_every_heavy_command_takes_a_turn() -> None:
    assert set(turns.HEAVY) == {"voice", "render", "strips", "models"}
    src = (REPO / "generator" / "run.py").read_text(encoding="utf-8")
    assert "if a.cmd in turns.HEAVY:" in src and "with turns.turn(" in src
