"""The guard runs on a throwaway git repository holding copies of the files it inspects."""
import json
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "scripts"))
import guard  # noqa: E402

COPIED = ["remotion/src/design/rules.ts", "remotion/src/design/frame.ts", "remotion/src/scenes/stage.tsx",
          "remotion/src/compositions/StoryVideo.tsx",
          "renderer/timeline/build.py", "renderer/gates.py", "generator/run.py", "generator/numbers.py",
          "generator/topics.py"]
LIVE = ["geography-maps-geopolitical-mysteries", "space-facts", "b-chan", "demo"]   # channel folders on the base


def sh(root: Path, *args: str) -> None:
    subprocess.run(["git", *args], cwd=root, check=True, capture_output=True)


@pytest.fixture
def repo(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    for f in COPIED:
        (tmp_path / f).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(REPO / f, tmp_path / f)
    for slug in LIVE:
        (tmp_path / "channels" / slug).mkdir(parents=True)
        (tmp_path / "channels" / slug / "profile.md").write_text(f"# {slug}\n", encoding="utf-8")
    sh(tmp_path, "init", "-q", "-b", "main")
    sh(tmp_path, "config", "user.email", "t@t"); sh(tmp_path, "config", "user.name", "t")
    sh(tmp_path, "add", "."); sh(tmp_path, "commit", "-q", "-m", "base")
    sh(tmp_path, "checkout", "-q", "-b", "agent/improver/x")
    monkeypatch.setattr(guard, "ROOT", tmp_path)
    return tmp_path


def change(root: Path, path: str, text: str) -> None:
    p = root / path
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8")
    sh(root, "add", "-A"); sh(root, "commit", "-q", "-m", "change")


def test_allows_a_renderer_change_for_the_improver(repo: Path) -> None:
    change(repo, "renderer/templates/new/template.py", "x = 1\n")
    r = guard.check("improver", "main", "HEAD")
    assert r["ok"], r["reasons"]
    assert r["needsTests"]


def test_the_improver_may_change_how_videos_look_but_not_the_layout_probe(repo: Path) -> None:
    change(repo, "remotion/src/scenes/kit.tsx", "export const x = 1;\n")
    r = guard.check("improver", "main", "HEAD")
    assert r["ok"], r["reasons"]
    assert r["areas"] == ["remotion"]
    change(repo, "remotion/src/fx/probe.tsx", "export {};\n")
    r = guard.check("improver", "main", "HEAD")
    assert not r["ok"] and any("probe.tsx: protected" in x for x in r["reasons"])


def test_blocks_workflows_and_files_outside_the_allow_list(repo: Path) -> None:
    change(repo, ".github/workflows/x.yml", "on: push\n")
    change(repo, "apps/dashboard/src/app/page.tsx", "x\n")
    r = guard.check("improver", "main", "HEAD")
    assert not r["ok"]
    assert any(".github/workflows/x.yml: protected" in x for x in r["reasons"])
    assert any("outside what the improver agent may change" in x for x in r["reasons"])


def test_research_may_only_write_reports(repo: Path) -> None:
    change(repo, "improvement/research/2026-10-16.md", "# report\n")
    assert guard.check("research", "main", "HEAD", channel="demo")["ok"]
    change(repo, "generator/prompts/planner.md", "x\n")
    assert not guard.check("research", "main", "HEAD", channel="demo")["ok"]


def test_blocks_removing_the_disclaimer(repo: Path) -> None:
    rules = (repo / "remotion/src/design/rules.ts").read_text(encoding="utf-8").replace("Illustrative only. Not financial advice.", "Enjoy!")
    change(repo, "remotion/src/design/rules.ts", rules)
    r = guard.check("improver", "main", "HEAD")
    assert not r["ok"] and any("DISCLAIMER" in x for x in r["reasons"])


def test_blocks_a_second_running_shorts_experiment(repo: Path) -> None:
    import json
    data = {"experiments": [{"id": f"t{i}", "format": "short", "status": "running"} for i in range(2)]}
    change(repo, "config/experiments.json", json.dumps(data, indent=2))
    r = guard.check("improver", "main", "HEAD")
    assert not r["ok"] and any("one challenger at a time" in x for x in r["reasons"])


@pytest.mark.parametrize("field, was, now, error", [
    ("minText", 44, 30, "minText"),
    ("bottomSafe", 120, 60, "bottomSafe"),
])
def test_blocks_weakening_the_shorts_layout_rules(repo: Path, field: str, was: int, now: int, error: str) -> None:
    frame = (repo / "remotion/src/design/frame.ts").read_text(encoding="utf-8")
    assert f"{field}: {was}" in frame
    change(repo, "remotion/src/design/frame.ts", frame.replace(f"{field}: {was}", f"{field}: {now}", 1))
    assert any(error in x for x in guard.check("improver", "main", "HEAD")["reasons"])


@pytest.mark.parametrize("gate", [
    '    if fmt == "long" and not topic.get("from_short"):\n        return "names no from_short"\n',
    '    if fmt == "long" and short_views(topic) < 100:\n        return "its Short has too few views"\n',
])
def test_blocks_bringing_back_the_long_video_short_gate(repo: Path, gate: str) -> None:
    # owner, 2026-11-22: the from_short views gate stopped every new channel's Studio runs
    src = (repo / "generator/topics.py").read_text(encoding="utf-8")
    assert guard.invariants("HEAD") == []
    marker = "    return None\n"
    i = src.index(marker, src.index("def blocked_reason("))
    change(repo, "generator/topics.py", src[:i] + gate + src[i:])
    assert any("never be blocked by from_short" in x for x in guard.check("improver", "main", "HEAD")["reasons"])


@pytest.mark.parametrize("running, ok", [("promise-stays-in-hook-place", True), (None, True), ({"id": "x", "test": "y"}, False)])
def test_a_weekly_loop_running_field_is_an_id(repo: Path, running: object, ok: bool) -> None:
    # 2026-11-22: a whole entry in `running` broke the dashboard's All channels page
    change(repo, "channels/demo/cycle/backlog.json", json.dumps({"running": running, "cycle": 2, "history": []}))
    bad = [x for x in guard.check("improver", "main", "HEAD")["reasons"] if "`running` must be" in x]
    assert (not bad) == ok


def test_blocks_loosening_the_liveliness_gate(repo: Path) -> None:
    gates = (repo / "renderer/gates.py").read_text(encoding="utf-8")
    change(repo, "renderer/gates.py", gates.replace("LIVELY_MEDIAN = 1.2", "LIVELY_MEDIAN = 0.5", 1))
    assert any("LIVELY_MEDIAN" in x for x in guard.check("improver", "main", "HEAD")["reasons"])


def test_blocks_audio_files_network_and_secrets(repo: Path) -> None:
    change(repo, "renderer/engine/song.mp3", "fake")
    change(repo, "renderer/engine/fetch.py", "import requests\nKEY = 'ghp_abcdefghijklmnopqrstuvwxyz123456'\n")
    reasons = guard.check("improver", "main", "HEAD")["reasons"]
    assert any("audio/video files" in x for x in reasons)
    assert any("network" in x for x in reasons)
    assert any("secret" in x for x in reasons)


def test_blocks_oversized_changes(repo: Path) -> None:
    change(repo, "renderer/templates/big/template.py", "x = 1\n" * (guard.MAX_LINES["improver"] + 100))
    assert any("changed lines" in x for x in guard.check("improver", "main", "HEAD")["reasons"])


def test_daily_merge_limit(repo: Path) -> None:
    change(repo, "renderer/templates/a/template.py", "x = 1\n")
    now = datetime(2026, 10, 16, 3, 0, tzinfo=timezone.utc)
    log = {"merges": [{"agent": "improver", "result": "merged", "dayIst": "2026-10-16"}] * 2}
    (repo / "improvement").mkdir(exist_ok=True)
    (repo / "improvement/merge-log.json").write_text(json.dumps(log), encoding="utf-8")
    assert any("already merged" in x for x in guard.check("improver", "main", "HEAD", now)["reasons"])


def test_daily_merge_limit_is_per_channel_for_per_channel_agents(repo: Path) -> None:
    change(repo, "channels/b-chan/research/2026-10-16.md", "# report\n")
    now = datetime(2026, 10, 16, 3, 0, tzinfo=timezone.utc)
    log = {"merges": [{"agent": "research", "result": "merged", "dayIst": "2026-10-16", "branch": f"agent/research/2026-10-16/{c}"}
                      for c in ("a-chan", "c-chan")]
                     + [{"agent": "research", "result": "merged", "dayIst": "2026-10-16", "branch": "agent/research/2026-10-16/b-chan"}]}
    (repo / "improvement").mkdir(exist_ok=True)
    (repo / "improvement/merge-log.json").write_text(json.dumps(log), encoding="utf-8")
    assert not any("already merged" in x for x in guard.check("research", "main", "HEAD", now, channel="b-chan")["reasons"])
    log["merges"].append(log["merges"][-1])
    (repo / "improvement/merge-log.json").write_text(json.dumps(log), encoding="utf-8")
    assert any("already merged" in x for x in guard.check("research", "main", "HEAD", now, channel="b-chan")["reasons"])


def test_reports_only_branches_skip_the_test_suite(repo: Path) -> None:
    change(repo, "improvement/research/2026-10-16.md", "# report\n")
    assert guard.check("research", "main", "HEAD", channel="demo")["needsTests"] is False


def test_auditor_may_fix_workers_and_live_counts(repo: Path) -> None:
    change(repo, "workers/stats.ts", "x\n")
    change(repo, "apps/dashboard/src/lib/live-stats.ts", "x\n")
    change(repo, "workers/tests/stats.test.ts", "x\n")
    r = guard.check("auditor", "main", "HEAD")
    assert r["ok"], r["reasons"]
    assert r["areas"] == ["dashboard", "workers"]


def test_auditor_writes_the_ai_analysis(repo: Path) -> None:
    change(repo, "improvement/analysis/videos.json", '{"videos": []}\n')
    change(repo, "improvement/analysis/channel.json", "{}\n")
    r = guard.check("auditor", "main", "HEAD")
    assert r["ok"], r["reasons"]
    assert not guard.check("research", "main", "HEAD")["ok"]   # only the auditor writes it


def test_auditor_never_touches_uploads_sign_in_or_the_audit(repo: Path) -> None:
    locked = ["workers/publish.ts", "workers/lib/youtube.ts", "workers/data-audit.ts", "workers/lib/data-audit.ts", "workers/lib/db.ts", "workers/lib/egress.ts", "apps/dashboard/src/lib/egress.ts", "apps/dashboard/src/lib/auth.ts", ".github/workflows/x.yml", "scripts/guard.py"]
    for f in locked:
        change(repo, f, "x\n")
    reasons = guard.check("auditor", "main", "HEAD")["reasons"]
    for f in locked:
        assert any(x.startswith(f"{f}: protected") for x in reasons), f


def test_workers_stay_protected_for_other_agents(repo: Path) -> None:
    change(repo, "workers/stats.ts", "x\n")
    assert any("protected" in x for x in guard.check("dashboard", "main", "HEAD")["reasons"])


def test_blocks_deleting_tests(repo: Path) -> None:
    change(repo, "generator/tests/test_x.py", "def test_x():\n    pass\n")
    sh(repo, "branch", "-f", "base2")
    sh(repo, "rm", "-q", "generator/tests/test_x.py")
    sh(repo, "commit", "-q", "-m", "rm")
    assert any("deleting a test file" in x for x in guard.check("auditor", "base2", "HEAD")["reasons"])


def test_blocks_changing_the_upload_schedule(repo: Path) -> None:
    change(repo, "apps/dashboard/src/lib/store.db.ts", 'const D = { uploadTimes: ["12:37", "19:07"] };\n')
    sh(repo, "branch", "-f", "base2")
    change(repo, "apps/dashboard/src/lib/store.db.ts", 'const D = { uploadTimes: ["09:00", "12:37", "19:07"] };\n')
    assert any("upload schedule" in x for x in guard.check("auditor", "base2", "HEAD")["reasons"])


def test_blocks_committing_model_weights(repo: Path) -> None:
    change(repo, "renderer/engine/kokoro-v1.0.onnx", "fake")
    assert any("model weights" in x for x in guard.check("improver", "main", "HEAD")["reasons"])


@pytest.mark.parametrize("agent", ["improver", "research", "dashboard", "auditor", "scout", "studio", "monthly"])
def test_every_agent_may_answer_the_owners_notes_in_its_own_file_only(repo: Path, agent: str) -> None:
    """Owner, 2026-11-10: any agent that can fix a note gets it, and answers it in its own file."""
    sh(repo, "checkout", "-q", "-B", f"agent/{agent}/x")
    change(repo, f"improvement/feedback-acks/{agent}.json", '{"acks": []}\n')
    channel = "demo" if agent in guard.PER_CHANNEL_AGENTS else None
    r = guard.check(agent, "main", "HEAD", channel=channel)
    assert r["ok"], r["reasons"]
    other = "research" if agent != "research" else "dashboard"
    change(repo, f"improvement/feedback-acks/{other}.json", '{"acks": []}\n')
    assert not guard.check(agent, "main", "HEAD", channel=channel)["ok"]


# ---------------- many channels (multi-channel plan, step 4) ----------------

def test_a_per_channel_agent_stays_in_its_channel_folder(repo: Path) -> None:
    change(repo, "channels/space-facts/research/topics.json", "{}\n")
    ok = guard.check("research", "main", "HEAD", channel="space-facts")
    assert ok["ok"], ok["reasons"]
    change(repo, "channels/geography-maps-geopolitical-mysteries/research/topics.json", "{}\n")
    r = guard.check("research", "main", "HEAD", channel="space-facts")
    assert any("another channel's folder" in x for x in r["reasons"]), r["reasons"]


def test_a_per_channel_branch_without_a_channel_is_rejected(repo: Path) -> None:
    # an old routine of a deleted channel names no channel: it must never land in the default channel
    change(repo, "channels/geography-maps-geopolitical-mysteries/research/topics.json", "{}\n")
    r = guard.check("research", "main", "HEAD")
    assert not r["ok"] and any("names no channel" in x for x in r["reasons"]), r["reasons"]
    assert guard.check("research", "main", "HEAD", channel="geography-maps-geopolitical-mysteries")["ok"]


def test_a_branch_for_a_channel_without_a_folder_is_rejected(repo: Path) -> None:
    change(repo, "channels/gone-chan/research/topics.json", "{}\n")
    r = guard.check("research", "main", "HEAD", channel="gone-chan")
    assert any("channels/gone-chan/ does not exist on main: the research agent" in x for x in r["reasons"]), r["reasons"]
    assert any("a deleted channel is never recreated" in x for x in r["reasons"]), r["reasons"]


def test_no_agent_recreates_a_deleted_channel_folder(repo: Path) -> None:
    change(repo, "channels/gone-chan/notifications/improver.json", "{}\n")
    r = guard.check("improver", "main", "HEAD")
    assert any("a deleted channel is never recreated" in x for x in r["reasons"]), r["reasons"]


def test_channel_data_is_not_code(repo: Path) -> None:
    change(repo, "channels/geography-maps-geopolitical-mysteries/research/2026-11-20.md", "line\n" * 5000)
    r = guard.check("research", "main", "HEAD", channel="geography-maps-geopolitical-mysteries")
    assert r["codeLines"] == 0 and not r["needsTests"], r


def test_one_default_change_at_a_time_per_channel(repo: Path) -> None:
    entry = lambda w: {"at": "2026-11-20T00:00:00Z", "what": w, "from": 1, "to": 2, "why": "x", "by": "improver"}
    change(repo, "channels/space-facts/changes.json", json.dumps({"changes": [entry("a"), entry("b")]}))
    r = guard.check("improver", "main", "HEAD")
    assert any("one change at a time" in x for x in r["reasons"]), r["reasons"]


def test_the_improver_applies_category_verdicts_but_never_their_rules(repo: Path) -> None:
    """Owner, 2026-12-08: the improver retires formats and moves mix in formats.json and keeps categories.json."""
    slug = "geography-maps-geopolitical-mysteries"
    change(repo, f"channels/{slug}/research/formats.json", json.dumps({"formats": [{"id": "a", "group": "war", "mix": 3}]}))
    change(repo, f"channels/{slug}/analysis/categories.json", "{}\n")
    r = guard.check("improver", "main", "HEAD")
    assert r["ok"], r["reasons"]
    change(repo, "improvement/categories.py", "MIN_N = 1\n")
    assert any("protected" in x for x in guard.check("improver", "main", "HEAD")["reasons"])


def test_research_may_edit_formats(repo: Path) -> None:
    sh(repo, "checkout", "-q", "-b", "agent/research/x/geography-maps-geopolitical-mysteries")
    change(repo, "channels/geography-maps-geopolitical-mysteries/research/formats.json", json.dumps({"formats": []}))
    r = guard.check("research", "main", "HEAD", channel="geography-maps-geopolitical-mysteries")
    assert r["ok"], r["reasons"]


def test_the_war_group_stays_at_most_three_in_fourteen(repo: Path) -> None:
    change(repo, "channels/demo/research/formats.json", json.dumps({"formats": [
        {"id": "a", "group": "war", "mix": 2}, {"id": "b", "group": "war", "mix": 1.5}, {"id": "c", "group": "war", "mix": 5, "retired": True}]}))
    assert any("war formats' mix adds up to 3.5" in x for x in guard.invariants("HEAD"))
    change(repo, "channels/demo/research/formats.json", json.dumps({"formats": [{"id": "a", "group": "war", "mix": 3}]}))
    assert guard.invariants("HEAD") == []
    change(repo, "generator/formats.py", 'GROUP_CAPS = {"war": 4, "trial": 1}\n' + LONG_STOP)
    assert any("GROUP_CAPS" in x for x in guard.invariants("HEAD"))
    change(repo, "generator/formats.py", 'GROUP_CAPS = {"war": 3, "trial": 1}\n' + LONG_STOP)
    assert guard.invariants("HEAD") == []


LONG_STOP = 'LONG_STOP = {"days": 7, "minImpressions": 1000, "minCtr": 0.03, "first": 4, "minViews7d": 2000, "reachGraceDays": 7}\n'


@pytest.mark.parametrize("loose", ['"minImpressions": 500', '"minCtr": 0.02', '"minViews7d": 1000', '"days": 14', '"first": 6'])
def test_the_long_stop_floors_never_loosen(repo: Path, loose: str) -> None:
    """Owner, 2026-12-08: no impressions means viewers don't want it; an agent can't lower the bar in code."""
    change(repo, "generator/formats.py", 'GROUP_CAPS = {"war": 3, "trial": 1}\n' + LONG_STOP)
    assert guard.invariants("HEAD") == []
    key = loose.split(":")[0]
    import re
    change(repo, "generator/formats.py", 'GROUP_CAPS = {"war": 3, "trial": 1}\n' + re.sub(key + r": [\d.]+", loose, LONG_STOP))
    assert any("LONG_STOP" in x for x in guard.invariants("HEAD"))
    change(repo, "generator/formats.py", 'GROUP_CAPS = {"war": 3, "trial": 1}\n')
    assert any("must keep LONG_STOP" in x for x in guard.invariants("HEAD"))


def test_the_stop_rules_in_a_formats_file_are_the_owners(repo: Path) -> None:
    slug = "geography-maps-geopolitical-mysteries"
    f = f"channels/{slug}/research/formats.json"
    base = {"longStop": {"minViews7d": 2000}, "earlyStop": {"first": 3}, "formats": [{"id": "a", "mix": 1}]}
    sh(repo, "checkout", "-q", "main")
    change(repo, f, json.dumps(base))
    sh(repo, "checkout", "-q", "-B", "agent/improver/x")
    change(repo, f, json.dumps({**base, "formats": [{"id": "a", "mix": 2}]}))   # the mix is the improver's
    assert guard.check("improver", "main", "HEAD")["ok"]
    change(repo, f, json.dumps({**base, "longStop": {"minViews7d": 2000, "override": True}}))
    assert any("`longStop` is the owner's" in x for x in guard.check("improver", "main", "HEAD")["reasons"])
    change(repo, f, json.dumps({**base, "formats": [{"id": "a", "mix": 1, "earlyStopOverride": True}]}))
    assert any("earlyStopOverride" in x for x in guard.check("improver", "main", "HEAD")["reasons"])
    sh(repo, "checkout", "-q", "-B", "agent/scout/x/" + slug, "main")
    change(repo, f"channels/{slug}/longform/topics.json", json.dumps({"topics": []}))
    change(repo, f"channels/{slug}/longform/backlog.json", json.dumps({"items": []}))
    r = guard.check("scout", "main", "HEAD", channel=slug)
    assert r["ok"], r["reasons"]


def test_the_improver_records_built_study_pieces_but_never_the_study_results(repo: Path) -> None:
    """Owner, 2026-12-04 and 2026-12-13: study/built.json is the improver's; the rest of study/ is workers/study.ts's."""
    slug = "geography-maps-geopolitical-mysteries"
    change(repo, f"channels/{slug}/study/built.json", '{"rule": "Piece"}\n')
    r = guard.check("improver", "main", "HEAD")
    assert r["ok"], r["reasons"]
    assert any("protected" in x for x in guard.check("research", "main", "HEAD")["reasons"])
    change(repo, f"channels/{slug}/study/rules.json", "[]\n")
    reasons = guard.check("improver", "main", "HEAD")["reasons"]
    assert any(x.startswith(f"channels/{slug}/study/rules.json: protected") for x in reasons), reasons


def test_owner_animation_ratings_are_append_only(repo: Path) -> None:
    """Owner, 2026-12-16: the improver adds the owner's animation ratings, never edits or drops one."""
    slug = LIVE[0]
    cal = f"channels/{slug}/prompts/animation-calibration.json"
    row = lambda v, owner, fid: {"video": v, "owner": owner, "animator": 7.3, "feedback": fid}  # noqa: E731
    change(repo, f"channels/{slug}/metrics/feedback.json", json.dumps({"notes": [{"id": "n1"}, {"id": "n2"}]}))
    change(repo, cal, json.dumps({"ratings": [row("v1", 5, "n1")]}))
    sh(repo, "checkout", "-q", "main"); sh(repo, "merge", "-q", "agent/improver/x")
    sh(repo, "checkout", "-q", "-b", "agent/improver/y")
    change(repo, cal, json.dumps({"ratings": [row("v1", 5, "n1"), row("v2", 6, "n2")]}))
    assert guard.check("improver", "main", "HEAD")["ok"]
    change(repo, cal, json.dumps({"ratings": [row("v1", 7, "n1"), row("v2", 6, "n2")]}))
    assert any("append-only" in r for r in guard.check("improver", "main", "HEAD")["reasons"])
    change(repo, cal, json.dumps({"ratings": [row("v1", 5, "n1"), row("v3", 6, "made-up")]}))
    assert any("owner note" in r for r in guard.check("improver", "main", "HEAD")["reasons"])


def test_a_strict_channel_has_no_experiments_and_a_locked_mix(repo: Path) -> None:
    """Owner, 2026-12-18 (Kaise Chalta Hai): a formats file with `strict` locks its mix and turns the weekly loop off."""
    slug = "geography-maps-geopolitical-mysteries"
    f = f"channels/{slug}/research/formats.json"
    base = {"strict": {"since": "2026-12-19"}, "formats": [{"id": "a", "mix": 7, "lanes": ["infra"]}, {"id": "b", "mix": 0}]}
    sh(repo, "checkout", "-q", "main")
    change(repo, f, json.dumps(base))
    change(repo, f"channels/{slug}/cycle/backlog.json", json.dumps({"running": None}))
    sh(repo, "checkout", "-q", "-B", "agent/improver/x")
    change(repo, f, json.dumps({**base, "formats": [{"id": "a", "mix": 7, "lanes": ["infra"], "examples": [1]}, {"id": "b", "mix": 0}]}))
    assert guard.check("improver", "main", "HEAD")["ok"]          # examples may still be added
    change(repo, f, json.dumps({**base, "formats": [{"id": "a", "mix": 6, "lanes": ["infra"]}, {"id": "b", "mix": 1}]}))
    assert any("strict" in x for x in guard.check("improver", "main", "HEAD")["reasons"])
    change(repo, f, json.dumps({**base, "formats": [*base["formats"], {"id": "c", "mix": 0}]}))
    assert any("no new formats" in x for x in guard.check("improver", "main", "HEAD")["reasons"])
    change(repo, f, json.dumps({k: v for k, v in base.items() if k != "strict"}))
    assert any("`strict` is the owner's" in x for x in guard.check("improver", "main", "HEAD")["reasons"])
    change(repo, f, json.dumps(base))
    change(repo, f"channels/{slug}/cycle/backlog.json", json.dumps({"running": "t1"}))
    assert any("weekly loop is off" in x for x in guard.check("improver", "main", "HEAD")["reasons"])


def test_no_agent_touches_the_facebook_posts(repo: Path) -> None:
    """Owner, 2026-12-18: the day files are what goes out; only the daily run writes them, straight on main."""
    paths = ["channels/geography-maps-geopolitical-mysteries/social/2026-12-19.json", "generator/social.py", "remotion/src/social/kit.tsx"]
    for p in paths:
        change(repo, p, "{}\n")
    for agent in ("improver", "auditor"):
        reasons = guard.check(agent, "main", "HEAD")["reasons"]
        assert all(any(x.startswith(f"{p}: protected") for x in reasons) for p in paths), reasons
