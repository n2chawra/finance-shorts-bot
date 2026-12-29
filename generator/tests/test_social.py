"""Facebook posts and Stories: what is made for a day, what the checks refuse, and that one bad item never blocks the rest."""
import json
import os
import subprocess
import time
from datetime import datetime, timezone

import pytest
from PIL import Image

from generator import history, social

KCH, ABS = social.CODES
DAY = "2026-12-19"
EVE = datetime(2026, 12, 18, 14, 37, tzinfo=history.IST)   # the daily run, the afternoon before
TIMES = {KCH: (["09:00", "16:00"], "10:00", "14:00", "21:00"),
         ABS: (["18:30", "22:30"], "19:30", "08:30", "04:30")}


def dump(f, data):
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")


@pytest.fixture
def repo(tmp_path):
    root = tmp_path / "repo"
    dump(root / "config/facebook.json", {"pages": {s: {"name": s, "social": {
        "posts": {"enabled": True, "times": p}, "stories": {"enabled": True, "quiz": q, "fact": f, "answer": a}}} for s, (p, q, f, a) in TIMES.items()}})
    dump(root / "config/channels.json", {"channels": {s: {"status": "active", "settings": {}} for s in social.CODES}})
    for s in social.CODES:
        (root / "channels" / s).mkdir(parents=True)
    return root


def item(slug, n, day=DAY, **over):
    iid, post, hindi = social.item_id(day, slug, n), n <= 2, slug in social.HINDI
    times = {1: TIMES[slug][0][0], 2: TIMES[slug][0][1], 3: TIMES[slug][1], 4: TIMES[slug][2], 5: TIMES[slug][3]}
    fmt = social.FORMATS[slug][n - 1] if post else social.STORIES[n]
    words = "इस पुल के नीचे की नींव कितनी गहरी है? आपको क्या लगता है, नदी के नीचे क्या छिपा है? #भारत" if hindi \
        else "What do you think this part does inside the machine? Most people get it wrong. #engineering"
    if fmt in social.QUIZ_POSTS:   # one picture: the answer waits in the caption
        words += "\n\n\n\n" + ("जवाब: बिहार" if hindi else "Answer: the valve")
    out = {"id": iid, "kind": "post" if post else "story", "format": fmt, "slot": social.slot(day, times[n]), "title": "t", "alt": "a picture",
           "topic": {1: "bridge foundation depth", 2: "tunnel boring machine", 3: "quiz river dam", 4: "longest railway platform", 5: "quiz river dam"}[n],
           "caption": words if post else "", "images": [f"{iid}-1.jpg"],
           "facts": [{"claim": "c", "value": 5, "source": "s", "url": "https://example.gov.in/p", "checked": "2026-12-18"}],
           "score": {"surprise": 9, "clarity": 9, "share": 8, "mean": 8.7}, "passed": True}
    if n == 5:
        out["quizOf"] = social.item_id(day, slug, 3)
    return {**out, **over}


def write_day(root, slug, items, images=None, day=DAY):
    dump(social.day_file(slug, day, root), {"version": 1, "channel": slug, "day": day, "release": f"social-{day}", "items": items})
    for it in items:
        art = root / social.ITEMS / f"{it['id']}.tsx"
        art.parent.mkdir(parents=True, exist_ok=True)
        art.write_text("// comment yes\n<b>पुल</b>" if slug in social.HINDI else "<b>Bridge</b>", encoding="utf-8")
        os.utime(art, (time.time() - 60,) * 2)
        if images is not None:
            out = images / it["id"]
            out.mkdir(parents=True, exist_ok=True)
            for n in it["images"]:
                Image.new("RGB", social.SIZE[it["kind"]], "navy").save(out / n, "JPEG")
            dump(out / "report.json", [{"slide": n[:-4], "problems": []} for n in it["images"]])


def problems(root, slug, n, img=None, **over):
    write_day(root, slug, [item(slug, n, **over)], img)
    return " | ".join(social.check_day(slug, DAY, img, root)[social.item_id(DAY, slug, n)])


def test_the_social_day_runs_from_nine_to_nine():
    assert social.slot(DAY, "09:00") == "2026-12-19 09:00"
    assert social.slot(DAY, "08:59") == "2026-12-20 08:59"
    assert social.slot("2026-12-31", "00:00") == "2027-01-01 00:00"


def test_state_lists_what_is_left_and_respects_every_switch(repo):
    write_day(repo, KCH, [item(KCH, 1), item(KCH, 4, passed=False)])
    chans = json.loads((repo / "config/channels.json").read_text())
    dump(repo / "channels" / KCH / "research/topics.json", {"topics": [{"id": "a", "title": "T", "found": "2026-12-01", "facets": {"lane": "infra"}}, {"id": "b", "title": "U", "status": "rejected"}, {"id": "c", "title": "V", "facets": {"lane": "everyday"}}]})
    s = social.state(DAY, repo, EVE)
    kch, tech = s["pages"]
    assert [i["done"] for i in kch["items"]] == [True, False] and kch["to_make"] == 1   # one post, one Story a day
    assert [t["title"] for t in kch["ideas"]["feed"]] == ["T"]
    assert [i["format"] for i in kch["items"]] == ["cutaway", "fact"]
    assert [i["id"][-1] for i in tech["items"]] == ["1", "4"]
    assert tech["items"][1]["slot"] == "2026-12-20 08:30"
    assert s["to_make"] == 1 + 2 and "stop" not in s
    chans["channels"][ABS]["settings"] = {"socialPosts": False}
    dump(repo / "config/channels.json", chans)
    assert [i["kind"] for i in social.state(DAY, repo, EVE)["pages"][1]["items"]] == ["story"]   # posts off on the dashboard
    chans["channels"][ABS]["status"] = "paused"
    dump(repo / "config/channels.json", chans)
    s = social.state(DAY, repo, EVE)
    assert s["skipped"] == {ABS: "the channel is paused"} and len(s["pages"]) == 1


def test_a_run_by_hand_for_today_skips_the_slots_that_are_gone(repo):
    """At 12:30 on the day itself: 09:00 and 10:00 can't be posted any more (3 hours of catch-up, an hour to make them)."""
    s = social.state(DAY, repo, datetime(2026, 12, 19, 12, 30, tzinfo=history.IST))
    kch = s["pages"][0]
    assert {i["id"][-1]: i["late"] for i in kch["items"]} == {"2": False, "4": False}   # the post moves to the second time
    assert kch["items"][0]["slot"] == "2026-12-19 16:00" and kch["to_make"] == 2
    late = social.state(DAY, repo, datetime(2026, 12, 19, 19, tzinfo=history.IST))["pages"][0]
    assert [i["late"] for i in late["items"]] == [True, True] and late["to_make"] == 0
    assert not any(i["late"] for i in s["pages"][-1]["items"])   # A Billion Switches starts at 18:30
    assert social.state(DAY, repo, datetime(2026, 12, 21, tzinfo=history.IST))["stop"]


def test_a_missing_social_config_says_what_is_missing(repo):
    dump(repo / "config/facebook.json", {"pages": {KCH: {"name": "x"}}})
    with pytest.raises(social.SocialError, match="social is missing"):
        social.state(DAY, repo)


def test_a_good_day_passes(repo, tmp_path):
    for slug in social.CODES:
        write_day(repo, slug, [item(slug, n) for n in range(1, 6)], tmp_path / "img")
        assert all(b == [] for b in social.check_day(slug, DAY, tmp_path / "img", repo).values())


@pytest.mark.parametrize("n,over,why", [
    (1, {"kind": "story"}, "kind must be"), (1, {"format": "rank_map"}, "not allowed"), (1, {"slot": "2026-12-19 10:00"}, "slot must be"),
    (1, {"passed": False}, "has not passed"), (1, {"caption": "What is this bridge made of, and how deep does it go? #x"}, "in Devanagari"),
    (1, {"caption": "पुल?"}, "characters"), (1, {"caption": "यह पुल बहुत गहरी नींव पर खड़ा है और नदी के नीचे जाता है। #भारत"}, "no question"),
    (1, {"facts": []}, "no facts"), (1, {"facts": [{"claim": "c", "value": 1, "source": "s", "url": "http://x.in", "checked": "2026-12-18"}]}, "https"),
    (1, {"facts": [{"claim": "c", "value": 1, "source": "s", "url": "https://x.in", "checked": "2026-11-18"}]}, "opened"),
    (1, {"score": {"surprise": 10, "clarity": 10, "share": 5, "mean": 8.3}}, "one part"),
    (1, {"score": {"surprise": 7, "clarity": 7, "share": 6, "mean": 6.7}}, "needs 7"), (1, {"score": {"surprise": 9, "clarity": 9, "share": 9, "mean": 9.5}}, "mean must be"),
    (1, {"topic": "पुल की नींव"}, "English words"), (2, {"images": ["S-20261219-kch-2-1.jpg", "S-20261219-kch-2-2.jpg"]}, "one image"),
    (4, {"caption": "x"}, "no caption"), (4, {"quizOf": "S-20261219-kch-3"}, "only the answer"), (5, {}, "quiz Story is missing"),
])
def test_the_checks_name_what_is_wrong(repo, n, over, why):
    assert why in problems(repo, KCH, n, **over)


def test_a_quiz_post_keeps_its_answer_off_the_first_slide(repo):
    one = {"images": [f"{social.item_id(DAY, ABS, 2)}-1.jpg"]}
    q = "What is this small part inside the lock for? #engineering"
    assert "three blank lines" in problems(repo, ABS, 2, caption=q, **one)
    assert problems(repo, ABS, 2, caption=f"{q}\n\n\n\nAnswer: the spring", **one) == ""


@pytest.mark.parametrize("text", ["Comment YES if you knew", "Tag a friend who", "Share this with your family", "Please share", "Like and share", "Follow us for more",
                                  "Share if you agree", "कमेंट में बताएं", "शेयर करें", "लाइक और शेयर करें", "दोस्तों को भेजें", "हाँ लिखें", "share karo", "जय हिंद लिखें"])
def test_engagement_bait_is_refused(text):
    assert social.bait(text)


@pytest.mark.parametrize("text", ["What would it look like if the sea rose?", "Have you seen a bridge like this?", "Which states share a border with Nepal?",
                                  "Did you know the river follows the old border?", "Nagaland and Assam share this with pride", "यह पुल कितना लंबा है?", "Would you cross it, yes or no?",
                                  "The price tag that shocked", "ये दो राज्य एक सीमा साझा करते हैं"])
def test_real_questions_are_not_bait(text):
    assert social.bait(text) is None


def test_bait_drawn_on_the_picture_is_refused_but_not_in_a_code_comment(repo):
    assert problems(repo, ABS, 1) == ""
    f = repo / social.ITEMS / f"{social.item_id(DAY, ABS, 1)}.tsx"
    f.write_text("<b>Tag a friend</b>", encoding="utf-8")
    assert "bait" in str(social.check_day(ABS, DAY, None, repo))


def test_no_topic_twice_in_sixty_days(repo):
    write_day(repo, KCH, [item(KCH, 1, "2026-12-01")], day="2026-12-01")
    assert "too close to S-20261201-kch-1" in problems(repo, KCH, 1)
    write_day(repo, KCH, [item(KCH, 1, "2026-10-01")], day="2026-10-01")
    (social.day_file(KCH, "2026-12-01", repo)).unlink()
    assert problems(repo, KCH, 1) == ""
    write_day(repo, KCH, [item(KCH, 1), item(KCH, 2, topic="bridge foundation depth")])
    assert "day's other post" in str(social.check_day(KCH, DAY, None, repo)[social.item_id(DAY, KCH, 2)])


def test_the_image_files_are_checked(repo, tmp_path):
    img, iid = tmp_path / "img", social.item_id(DAY, KCH, 1)
    assert problems(repo, KCH, 1, img) == ""
    d = img / iid
    dump(d / "report.json", [{"slide": f"{iid}-1", "problems": ["\"x\" is 20px"]}])
    assert "20px" in str(social.check_day(KCH, DAY, img, repo))
    Image.new("RGB", (1080, 1080)).save(d / f"{iid}-1.jpg", "JPEG")
    assert "1080x1080" in str(social.check_day(KCH, DAY, img, repo))
    (repo / social.ITEMS / f"{iid}.tsx").touch()
    os.utime(repo / social.ITEMS / f"{iid}.tsx", (time.time() + 60,) * 2)
    assert "older than its art" in str(social.check_day(KCH, DAY, img, repo))
    (d / f"{iid}-1.jpg").unlink()
    assert "not in the images folder" in str(social.check_day(KCH, DAY, img, repo))


def results(a_shares, b_shares, n=4, kind="post"):
    rows = [("cutaway", s) for s in [a_shares] * n] + [("why_built", s) for s in [b_shares] * n]
    return {"posts": [{"id": f"p{i}", "kind": kind, "format": f, "postedAt": "2026-12-20T03:30:00Z", "at48h": {"shares": s, "reach": 100}} for i, (f, s) in enumerate(rows)]}


def test_weights_move_toward_the_shared_format_once_a_week(repo):
    f, now = repo / "channels" / KCH / "metrics/social.json", datetime(2026, 12, 30, tzinfo=timezone.utc)
    assert social.weights(KCH, repo, now) == {"cutaway": 1.0, "why_built": 1.0}
    dump(f, results(9, 1))
    w = social.weights(KCH, repo, now)
    assert w["cutaway"] > 1.4 and w["why_built"] == 0.5
    assert social.weights(KCH, repo, datetime(2026, 12, 21, 12, tzinfo=timezone.utc))["cutaway"] == 1.0   # not yet 48 h old on that Monday
    dump(f, results(9, 1, n=3))
    assert social.weights(KCH, repo, now)["cutaway"] == 1.0
    dump(f, results(None, None))
    assert social.weights(KCH, repo, now)["cutaway"] == 1.0


def test_a_heavier_format_gets_more_posts(repo, monkeypatch):
    assert social.due_formats(KCH, DAY, repo) == ["cutaway"]
    write_day(repo, KCH, [item(KCH, 1, day="2026-12-18", slot="2026-12-18 09:00")], day="2026-12-18")
    assert social.due_formats(KCH, DAY, repo) == ["why_built"]
    monkeypatch.setattr(social, "weights", lambda *_: {"cutaway": 2.0, "why_built": 0.5})
    assert social.due_formats(KCH, DAY, repo) == ["cutaway"]


def test_prune_only_deletes_old_item_art(repo, monkeypatch):
    d = repo / social.ITEMS
    d.mkdir(parents=True)
    for n in ("S-20261101-kch-1.tsx", "S-20261210-kch-1.tsx", "shared.tsx"):
        (d / n).write_text("x")
    monkeypatch.setattr(social, "today_ist", lambda: datetime(2026, 12, 18).date())
    assert social.prune(repo) == ["S-20261101-kch-1.tsx"]
    assert sorted(p.name for p in d.iterdir()) == ["S-20261210-kch-1.tsx", "shared.tsx"]


# ---------------------------------------------------------------- publish, on a real git repo

def git(root, *args):
    return subprocess.run(["git", *args], cwd=root, check=True, capture_output=True).stdout.decode()


@pytest.fixture
def live(repo, tmp_path):
    git(tmp_path, "init", "-q", "--bare", "-b", "main", "origin.git")
    git(repo, "init", "-q", "-b", "main")
    for k, v in (("user.name", "t"), ("user.email", "t@example.com"), ("commit.gpgsign", "false"), ("core.autocrlf", "false")):
        git(repo, "config", k, v)
    git(repo, "remote", "add", "origin", str(tmp_path / "origin.git"))
    git(repo, "add", "config")
    git(repo, "commit", "-qm", "start")
    git(repo, "push", "-q", "origin", "HEAD:main")
    return repo


def test_one_bad_item_never_blocks_the_others(live, tmp_path, monkeypatch):
    img, sent = tmp_path / "img", []
    monkeypatch.setattr(social, "upload", lambda tag, files, root: sent.append(len(files)) or {f.name: f.stat().st_size for f in files})
    write_day(live, KCH, [item(KCH, 1), item(KCH, 2, caption="शेयर करें"), item(KCH, 3), item(KCH, 4), item(KCH, 5)], img)
    write_day(live, ABS, [item(ABS, 1)], img)
    (live / "stray.txt").write_text("x")
    git(live, "add", "stray.txt")   # someone else's staged work stays out of the commit
    r = social.publish(DAY, img, live)
    ids = [social.item_id(DAY, KCH, n) for n in (1, 3, 4, 5)] + [social.item_id(DAY, ABS, 1)]
    assert sorted(r["published"]) == sorted(ids) and list(r["failed"]) == [social.item_id(DAY, KCH, 2)]
    main = git(live, "ls-tree", "-r", "--name-only", "origin/main").split()
    assert f"{social.ITEMS}/{ids[0]}.tsx" in main and "stray.txt" not in main and f"{social.ITEMS}/{social.item_id(DAY, KCH, 2)}.tsx" not in main
    day = json.loads(git(live, "show", f"origin/main:channels/{KCH}/social/{DAY}.json"))
    assert [i["passed"] for i in day["items"]] == [True, False, True, True, True]
    # run again without the images: what went out is left alone, the fixed one goes
    for d in img.iterdir():
        for f in d.iterdir():
            f.unlink()
    fixed = [i if not i["id"].endswith("-2") else item(KCH, 2) for i in day["items"]]
    write_day(live, KCH, [item(KCH, 2)], img)
    dump(social.day_file(KCH, DAY, live), {**day, "items": fixed})
    r = social.publish(DAY, img, live, KCH)
    assert r["published"] == [social.item_id(DAY, KCH, 2)] and len(r["already"]) == 4 and not r["failed"]


def test_an_image_missing_on_the_release_holds_its_item(live, tmp_path, monkeypatch):
    img, quiz = tmp_path / "img", social.item_id(DAY, KCH, 3)
    monkeypatch.setattr(social, "upload", lambda tag, files, root: {f.name: f.stat().st_size for f in files if not f.name.startswith(quiz)})
    write_day(live, KCH, [item(KCH, n) for n in (1, 3, 5)], img)
    r = social.publish(DAY, img, live)
    assert r["published"] == [social.item_id(DAY, KCH, 1)]
    assert "not on the release" in r["failed"][quiz][0] and "quiz" in r["failed"][social.item_id(DAY, KCH, 5)][0]


def test_a_push_race_is_rebased(live, tmp_path):
    other = tmp_path / "other"
    git(tmp_path, "clone", "-q", str(tmp_path / "origin.git"), "other")
    (other / "a.txt").write_text("a")
    git(other, "add", "a.txt")
    git(other, "-c", "user.name=o", "-c", "user.email=o@example.com", "commit", "-qm", "other")
    git(other, "push", "-q", "origin", "HEAD:main")
    (live / "b.txt").write_text("b")
    social.commit_and_push(["b.txt"], "mine", live)
    assert {"a.txt", "b.txt"} <= set(git(live, "ls-tree", "--name-only", "origin/main").split())


def test_without_gh_the_images_go_on_a_branch_until_the_workflow_releases_them(live, tmp_path, monkeypatch):
    f = tmp_path / "S-20261219-kch-1-1.jpg"
    f.write_bytes(b"\xff\xd8jpeg")
    seen = []

    def workflow(_):   # what release-social.yml does: read the images, then delete the branch
        branch = git(live, "ls-remote", "origin", "refs/heads/social/*").split()[1]
        git(live, "fetch", "-q", "origin", branch)
        seen.extend(git(live, "ls-tree", "--name-only", "FETCH_HEAD", "social-images/").split())
        git(live, "push", "-q", "origin", "--delete", branch)
    monkeypatch.setattr(social, "_gh_upload", lambda *a: (_ for _ in ()).throw(ValueError("no gh")))
    monkeypatch.setattr(social, "_api_assets", lambda *a: None)
    monkeypatch.setattr(social.time, "sleep", workflow)
    assert social.upload("social-2026-12-19", [f], live) == {f.name: 6}
    assert seen == [f"social-images/{f.name}"] and git(live, "status", "--porcelain", "--", "social-images") == ""
    with pytest.raises(social.SocialError, match="release-social.yml"):
        monkeypatch.setattr(social.time, "sleep", lambda _: None)
        social._branch_upload("social-2026-12-19", [f], live, wait=-1)
