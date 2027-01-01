"""Story depth checks (generator/story.py): a promise early, levels, a climbing number, a turn, a payoff."""
from generator import story


def beat(id_, role, say="A fresh line about the plan", **params):
    return {"id": id_, "role": role, "scene": "build", "say": say, "params": params}


def good() -> dict:
    return {"format": "short", "template": "short_story", "structure": {"levels": ["Sell", "Borrow", "Never sell"]},
            "beats": [beat("hook", "hook", "Billionaires never sell their stock"),
                      beat("promise", "promise", "It is a trick in three levels"),
                      beat("a", "level", "Easy, sell some shares now", hud={"level": 1, "counter": {"text": "{a}"}}),
                      beat("b", "level", "Borrow against them instead", hud={"level": 2, "counter": {"text": "{b}"}}),
                      beat("c", "level", "Then let them grow forever", hud={"level": 3, "counter": {"text": "{c}"}}),
                      beat("turn", "turn", "But markets can crash hard"),
                      beat("payoff", "payoff", "Small interest beats big tax"),
                      beat("loop", "loop", "That is why they hold on")]}


def test_a_story_with_levels_turn_and_payoff_passes():
    assert story.script_problems(good()) == []


def test_missing_structure_turn_and_counter_fail():
    s = good()
    s["structure"] = {"levels": ["One"]}
    s["beats"] = [b for b in s["beats"] if b["role"] != "turn"]
    for b in s["beats"]:
        b["params"].pop("hud", None)
    problems = " ".join(story.script_problems(s))
    assert "structure.levels" in problems and "`turn`" in problems and "climbing number" in problems


def test_banned_and_repeated_lines_fail():
    s = good()
    s["beats"][2]["say"] = "Wait, what? Sell it all"
    assert any("too often" in p for p in story.script_problems(s))
    earlier = [{"beats": [{"say": "Borrow against them later"}]}]
    assert any("opens like" in p for p in story.script_problems(good(), earlier))


def test_timing_promise_figure_and_turn():
    s = good()
    fps, starts = 30, [0, 9, 12, 16, 20, 24, 40, 50]
    tl = {"fps": fps, "durationInFrames": 55 * fps, "figures": {"x": "$1"},
          "beats": [{"id": b["id"], "from": t * fps, "frames": 3 * fps, "params": b["params"]} for b, t in zip(s["beats"], starts)]}
    problems = " ".join(story.timeline_problems(s, tl))
    assert "promise starts at 9.0 s" in problems and "first figure appears at 12.0 s" in problems
    assert "turn starts at 44%" in problems   # 24 of 55 s: too early


def test_long_videos_need_chapters_and_teases():
    s = good()
    s.update(format="long", template="long_story", structure={"levels": ["Car", "Card", "House", "Skill"]})
    for b, lv in zip([b for b in s["beats"] if b["role"] == "level"], (1, 2, 3)):
        b["params"]["hud"]["level"] = lv
    problems = " ".join(story.script_problems(s))
    assert "tease" in problems and "level" in problems   # level 4 has no beat, and no teases
    assert story.applies(s)


# ---------------- shapes, hooks and one explaining voice (2026-10-30) ----------------

def explained(shape: str = "reveal") -> dict:
    """A Short in the reveal shape: a curiosity hook, the narrator explaining, the cast reacting."""
    long = "and that is the part of the story which explains where the money really goes every night"
    return {"format": "short", "template": "short_story", "shape": shape,
            "beats": [{**beat("hook", "hook", "Casinos make money even when you win. Here's how."), "speaker": "narrator"},
                      {**beat("promise", "promise", f"The table itself hides the trick {long}"), "speaker": "narrator"},
                      {**beat("a", "build", f"Clue one is green {long}"), "speaker": "narrator"},
                      {**beat("b", "build", f"Clue two is time {long}"), "speaker": "narrator"},
                      {**beat("r", "build", "Only that much? So why worry? That is nothing to me."), "speaker": "rohan"},
                      {**beat("c", "build", f"But clue three is the crowd {long}"), "speaker": "narrator"},
                      {**beat("turn", "turn", "Why do I love your lucky nights? They bring you back"), "speaker": "sharma"},
                      {**beat("payoff", "payoff", f"So the casino never needs luck {long}"), "speaker": "narrator"},
                      {**beat("loop", "loop", "One more spin couldn't hurt, right?"), "speaker": "rohan"}]}


def test_a_reveal_needs_no_levels_or_counter():
    assert story.script_problems(explained()) == []


def test_level_chips_belong_to_the_levels_shape():
    s = explained()
    s["structure"] = {"levels": ["Hour", "Night", "Year"]}
    s["beats"][2]["say"] += ". That's level one"
    problems = " ".join(story.script_problems(s))
    assert "belongs to the levels shape" in problems and '"level" is said' in problems


def test_a_hook_that_gives_the_answer_fails():
    s = explained()
    s["beats"][0]["say"] = "The casino never gambles. It wins a slice of every bet."
    assert any("hook gives no reason" in p for p in story.script_problems(s))


def test_a_skit_the_cast_trade_in_short_lines_passes():
    """2026-11-11: the one-explaining-voice rules are gone; the Shorts that worked were skits the cast acted."""
    s = explained()
    for i, b in enumerate(s["beats"][1:-1]):
        b["speaker"] = ("rohan", "priya", "sharma")[i % 3]
        b["say"] = "Short line here."
    problems = " ".join(story.script_problems(s))
    assert "no one explains" not in problems and "speaker changes" not in problems and "not one-liners" not in problems


def test_whips_are_accents():
    s = explained()
    for b in s["beats"][1:7]:
        b["transition"] = "whip"
    assert any("whip or zoom-through" in p for p in story.script_problems(s))


def test_hedging_and_no_open_questions_fail():
    # owner, 2026-11-02: the car-discount Short said "might", "can", "some dealers" in every line
    s = explained()
    for b in s["beats"][2:4]:
        b["say"] = "Some dealers might quietly add a point, and you could pay it back, which can cost you"
    s["beats"][5]["say"] = "Clue three is the crowd and that is where the money goes every single night here"
    for b in s["beats"][4:7]:
        b["say"] = b["say"].replace("?", ".")
    problems = " ".join(story.script_problems(s))
    assert "hedging words" in problems and "open a new question" in problems


def test_warm_up_openers_fail():
    s = explained()
    s["beats"][1]["say"] = "Picture a new car " + s["beats"][1]["say"]
    assert any("warm-up" in p for p in story.script_problems(s))


def test_too_few_questions_and_a_silent_ending_fail():
    # The Curious Plot asks the viewer's next question every ~9 s and ends on one (2026-11-02)
    s = explained()
    for b in s["beats"]:
        b["say"] = b["say"].replace("?", ".")
    problems = " ".join(story.script_problems(s))
    assert "questions in about" in problems
    assert "ending asks the viewer nothing" not in problems     # a Short that loops back to its hook ends on the loop
    s["beats"][-1]["role"] = "payoff"
    assert "ending asks the viewer nothing" in " ".join(story.script_problems(s))


def test_announcing_the_structure_after_the_hook_fails():
    # "three clues…" / "four levels…" right after the hook lost 24–41% of viewers within 2 s (2026-11-03)
    s = explained()
    s["beats"][1]["say"] = "Three clues explain where the money goes, and the last one is under your feet right now."
    assert any("announces the structure" in p for p in story.script_problems(s))


def test_a_board_beat_needs_its_header():
    s = explained()
    s["beats"][2]["scene"] = "board"
    assert any("opens with `header`" in p for p in story.script_problems(s))
    s["beats"][2]["params"] = {"header": "THE HOUSE ALWAYS WINS"}
    assert not any("opens with `header`" in p for p in story.script_problems(s))


def test_scripts_from_before_shapes_keep_the_levels_rules():
    assert story.script_problems(good()) == []          # no `shape`: the levels spine, unchanged


def test_cant_is_certain_not_a_hedge():
    # "You can't…" states a fact; only "can" on its own hedges (auditor 2026-11-03: \bcan\b matched "can't")
    s = explained()
    for b in s["beats"][2:5]:
        b["say"] = "You can't sell it, he can’t either, and the bank cannot wait " + b["say"]
    assert not any("hedging words" in p for p in story.script_problems(s))
    for b in s["beats"][2:5]:
        b["say"] = "You can sell it " + b["say"]
    assert any("hedging words" in p for p in story.script_problems(s))


# ---------------- the hook pattern: the belief, denied (owner, 2026-10-31 and 2026-11-09) ----------------

def armed(hook: str) -> dict:
    s = explained()
    s["arms"] = {"style": "shot", "hook": "secret"}
    s["beats"][0]["say"] = hook
    return s


def test_a_hook_that_names_the_subject_or_the_figure_passes():
    """2026-11-11: the hook says the surprising fact itself; "You think X? It isn't." is no longer the pattern."""
    for hook in ("The NBA paid Magic Johnson {pay}. He made a billion.",
                 "McDonald's earns more from rent than from burgers.",
                 "A {price} gym makes its money from the members who never come."):
        assert story.hook_problems(armed(hook)) == [], hook


def test_a_you_think_hook_fails():
    for hook in ("You think McDonald's makes its money selling burgers? It doesn't.",
                 "Do you think Delta earns its {fact2} flying you? You're wrong."):
        assert "name the subject and ask the real question" in " ".join(story.hook_problems(armed(hook))), hook


def test_a_hook_without_the_name_or_the_figure_fails():
    problems = " ".join(story.hook_problems(armed("Your gym wants you to stay home.")))
    assert "names no famous person or company and no figure" in problems


def test_a_hook_that_ends_on_a_stock_tag_fails():
    for hook in ("Basketball made Magic Johnson a billionaire? Watch this.",
                 "Apple earns {fact1} from one iPhone setting. Here's why."):
        assert "stock tag" in " ".join(story.script_problems(armed(hook))), hook


def test_a_hook_on_the_viewer_may_name_the_place_in_beat_two_only_where_the_channel_says_so(monkeypatch):
    """channel.json `hookNamesBy` 2 (Built Like That, owner 2027-01-01)."""
    from generator import pack
    s = armed("You grip the wheel the second you see it.")
    s["beats"][1]["say"] = "This is five miles of Michigan, called the Mackinac Bridge."
    monkeypatch.setattr(pack, "load", lambda *a, **k: {})
    assert "names no famous person" in " ".join(story.hook_problems(s))
    monkeypatch.setattr(pack, "load", lambda *a, **k: {"hookNamesBy": 2})
    assert story.hook_problems(s) == []
    s["beats"][1]["say"] = "it goes on and on."
    assert "names no famous person" in " ".join(story.hook_problems(s))


def test_a_hook_ending_like_a_recent_one_is_only_a_note():
    from renderer import advice
    earlier = [armed("Planet Fitness charges {price}, and most never come.")]
    problems = story.hook_problems(armed("Delta sells {fact1} of miles, and most never come."), earlier)
    assert len(problems) == 1 and advice.is_note(problems[0]) and "ends like one of the last" in problems[0]


def test_scripts_without_arms_keep_the_old_hook_check():
    assert story.script_problems(explained()) == []


def test_spoken_figure_problems_flags_figures_the_voice_never_says():
    # v-20261111-03 (owner 2026-11-11: "animation showing numbers difference but voice speaking was very little")
    from generator import story as st
    script = {"beats": [
        {"id": "hook", "role": "hook", "say": "You think he gets paid now? Almost none.", "params": {"figure": "{fact1}"}},
        {"id": "deal", "role": "build", "say": "His deal pays him {fact4} a year, for now.", "params": {"items": [{"tag": "{fact1}"}, {"tag": "{fact4}"}]}},
        {"id": "forbes", "role": "build", "say": "Sponsors paid him far more.", "params": {"figure": "{fact5}"}},
    ]}
    probs = st.spoken_figure_problems(script)
    assert len(probs) == 1 and "deal {fact1}" in probs[0] and "forbes {fact5}" in probs[0] and "fact4" not in probs[0]


def test_spoken_figure_problems_passes_a_said_figure_shown_again():
    from generator import story as st
    script = {"beats": [
        {"id": "hook", "role": "hook", "say": "Guess.", "params": {"figure": "{a}"}},
        {"id": "b1", "role": "build", "say": "He made {a} last year.", "params": {"figure": "{a}"}},
        {"id": "b2", "role": "payoff", "say": "And that keeps growing.", "params": {"pay": "{a}"}},
    ]}
    assert st.spoken_figure_problems(script) == []


def test_a_short_without_sourced_facts_or_with_an_invented_example_fails():
    """2026-11-12: every Short is true; "an illustrative billionaire" is a made-up story."""
    s = armed("Jeff Bezos takes {pay} a year from Amazon.")
    assert any("no sourced `facts`" in p for p in story.script_problems(s))
    s["facts"] = [{"label": "Bezos's salary", "value": 81840}]
    s["beats"][1]["say"] = "On an illustrative billionaire, the tax would be huge."
    probs = story.script_problems(s)
    assert not any("no sourced" in p for p in probs) and any("invents an example" in p for p in probs)


def test_a_reaction_close_up_and_a_payoff_without_a_figure_are_notes():
    from renderer import advice
    s = armed("Jeff Bezos takes {pay} a year from Amazon.")
    s["beats"][1]["params"] = {"camera": [{"on": "rohan", "size": "close"}]}
    notes = [p for p in story.reaction_problems(s) + story.payoff_problems(s)]
    assert notes and all(advice.is_note(n) for n in notes)


def test_a_unit_ladder_fails_but_one_rate_passes():
    """Owner, 2026-11-14 (the Las Vegas Short): one total sliced into minutes, hours, days and years is
    arithmetic, not something the viewer didn't know."""
    ladder = {"format": "short", "beats": [
        beat("hook", "hook", "The Strip keeps {a} every minute."),
        beat("hour", "build", "Every hour, about {b}."),
        beat("day", "build", "Every day, {c}."),
        beat("year", "build", "Over the whole year, {d}.")]}
    probs = story.curiosity_problems(ladder)
    assert probs and "unit ladder" in probs[0]
    one = {"format": "short", "beats": [
        beat("hook", "hook", "Costco keeps {a} a year from a card."),
        beat("door", "build", "Every member pays for it, every single year."),
        beat("turn", "turn", "Slots alone brought in {b}.")]}
    assert story.curiosity_problems(one) == []
    assert story.curiosity_problems({**ladder, "format": "long"}) == []


def test_story_time_words_are_not_a_unit_ladder():
    """Auditor 2026-11-16: "a year later", "one night in 1998" and "a week before" tell when something happened,
    not a rate; a true story with three of them next to its figures was failed as a unit ladder."""
    told = {"format": "short", "beats": [
        beat("hook", "hook", "Nike paid Jordan {a} for one shoe deal."),
        beat("then", "build", "A year later the shoe had sold {b}."),
        beat("night", "build", "One night in 1998 the brand was worth {c}."),
        beat("week", "turn", "A week before the deal, his agent asked for {d}.")]}
    assert story.curiosity_problems(told) == []
    rates = {"format": "short", "beats": [
        beat("hook", "hook", "The Strip keeps {a} a minute."),
        beat("hour", "build", "That is {b} an hour."),
        beat("day", "build", "And {c} a day, later counted as profit.")]}
    assert story.curiosity_problems(rates)


def test_the_line_after_the_hook_carries_on_the_hooks_own_story():
    """Auditor 2026-11-16: 20 of 26 Shorts lost the most viewers at 4.5-7 s, on the second line: a wider total
    (MrBeast, 'Forbes' top creators made … in all', -41 points), the figure rescaled (Las Vegas), the baseline
    revenue (Delta) or a setup. The Shorts that held went on with the subject's next surprise."""
    wider = {"format": "short", "beats": [
        beat("hook", "hook", "MrBeast made {a} in one year, Forbes estimates."),
        beat("promise", "promise", "Forbes' top creators made {b} in all.")]}
    probs = story.second_line_problems(wider)
    assert probs and "wider total" in probs[0] and "4.5-7 s" in probs[0]
    rescaled = {"format": "short", "beats": [
        beat("hook", "hook", "The Las Vegas Strip keeps {a} every minute."),
        beat("hour", "build", "How big does that get? Every hour, about {b}.")]}
    assert "rescaled" in story.second_line_problems(rescaled)[0]
    baseline = {"format": "short", "beats": [
        beat("hook", "hook", "Delta makes its real money on a credit card."),
        beat("revenue", "build", "Last year, Delta took in {a} in revenue.")]}
    assert "baseline" in story.second_line_problems(baseline)[0]
    setup = {"format": "short", "beats": [
        beat("hook", "hook", "Costco makes almost nothing on your cart."),
        beat("cart", "build", "Say your cart rings up {a}.")]}
    assert "setup" in story.second_line_problems(setup)[0]
    held = {"format": "short", "beats": [
        beat("hook", "hook", "One night of Taylor Swift's Eras Tour brought in about {a}."),
        beat("more", "build", "And she sold out every one of her {b} shows."),
        beat("crowd", "build", "In all, {c} seats were filled."),
        beat("later", "build", "Forbes' top creators made {d} in all.")]}
    assert story.second_line_problems(held) == []
    assert story.second_line_problems({**wider, "format": "long"}) == []


# ---------------- the opening asks, the payoff answers (owner, 2026-11-16, content research) ----------------

def test_the_payoff_figure_is_held_back_from_the_hook_and_the_promise():
    """Costco said its 64% payoff at 2.4 s; the Las Vegas Strip opened on the figure it ended on."""
    told = {"format": "short", "beats": [
        beat("hook", "hook", "Costco's whole profit last year was {profit}."),
        beat("covered", "promise", "And a plastic card covered {share} of it."),
        beat("sales", "build", "Your cart is a tiny piece of {sales}."),
        beat("payoff", "payoff", "That's {share} of the profit, from a card.")]}
    probs = story.reveal_problems(told)
    assert len(probs) == 1 and "'covered'" in probs[0] and "{share}" in probs[0]
    held = {"format": "short", "beats": [
        beat("hook", "hook", "Costco sells you a hot dog for {price}. So how does it make any money?"),
        beat("covered", "promise", "Not on the food. It barely keeps {margin} of every sale."),
        beat("payoff", "payoff", "The card at the door pays {share} of the whole profit.")]}
    assert story.reveal_problems(held) == []
    assert story.reveal_problems({**told, "format": "long"}) == []


def test_the_title_asks_and_never_states_the_payoff_or_two_figures(monkeypatch):
    from generator import pack
    from renderer import advice
    monkeypatch.setattr(pack, "load", lambda *a, **k: {"numbers": "finance"})   # the question note is a money channel's
    s = {"format": "short", "beats": [beat("hook", "hook", "x"), beat("payoff", "payoff", "The card pays {share} of it.")]}
    payoff = story.title_reveal_problems(s, "Costco's profit was {profit}. The card paid {share} of it")
    assert any("payoff's figure {share}" in p for p in payoff) and any("2 figures" in p for p in payoff)
    two = story.title_reveal_problems(s, "Netflix spent $17.1B on new shows and still kept $11B")
    assert any("2 figures" in p for p in two)
    asked = story.title_reveal_problems(s, "How does Costco make money on a {price} hot dog? 🌭")
    assert asked == []
    statement = story.title_reveal_problems(s, "One night of Taylor Swift's Eras Tour brought in {night}")
    assert len(statement) == 1 and advice.is_note(statement[0])


def test_a_finance_word_on_the_second_line_fails():
    jargon = {"format": "short", "beats": [
        beat("hook", "hook", "Apple keeps most of what you pay for apps."),
        beat("rev", "build", "Its services revenue was {a} last year.")]}
    probs = story.second_line_problems(jargon)
    assert probs and "finance word" in probs[0]


def test_people_problems_want_people_in_the_place():
    """Owner, 2026-11-22 (Hyatt walkway): a line about a crowd or the dead shows people, never gore."""
    from generator.story import people_problems

    def beat(i, say, **p):
        return {"id": i, "scene": "directed", "say": say, "params": {"place": "the atrium", "moments": [], "things": [], **p}}

    empty = {"beats": [beat("crowd", "By the evening, the crowd was {fact12} people.", things=["tables and chairs"],
                            moments=[{"at": "crowd", "what": "every chair lights warm"}])]}
    assert any("crowd" in p for p in people_problems(empty))   # the moment's "at" word is not something shown
    full = {"beats": [beat("crowd", "By the evening, the crowd was {fact12} people.", things=["Crowd3D dancing under the walkways"])]}
    assert people_problems(full) == []
    toll = {"beats": [beat("fall", "Then it fell.", things=["a crowd looking up"]),
                      beat("toll", "{fact5} people died.", things=["fallen walkways", "dust"])]}
    assert people_problems(toll) == []   # the beat before put them there
    gore = {"beats": [beat("toll", "{fact5} people died.", things=["rescuers", "blood on the floor"])]}
    assert any("blood" in p for p in people_problems(gore))
    money = {"beats": [beat("hook", "Why does this coffee hurt your wallet?", things=["a cup"])]}
    assert people_problems(money) == []


def test_the_money_question_title_note_is_for_money_channels_only(monkeypatch):
    # 2026-11-24: the note's evidence is money Shorts; Craze & Crash's recipe asks for a claim title
    from generator import pack
    script = {"format": "short", "beats": [{"id": "payoff", "role": "payoff", "say": "It worked."}]}
    monkeypatch.setattr(pack, "load", lambda *a, **k: {"numbers": "simple"})
    assert not any("is a statement" in p for p in story.title_reveal_problems(script, "Marvel Put Captain America Up as Collateral"))
    monkeypatch.setattr(pack, "load", lambda *a, **k: {"numbers": "finance"})
    assert any("is a statement" in p for p in story.title_reveal_problems(script, "Costco sells a hot dog at a loss"))


def test_mechanism_problems_want_the_operation_shown():
    # owner, 2026-11-27, on L-20261127-21: "I have to hear things properly to understand rather than seeing"
    from generator.story import mechanism_problems
    say = "Each one multiplies two numbers and adds the result."
    appears = {"beats": [{"id": "units", "scene": "directed", "say": say,
                          "params": {"moments": [{"at": "multiplies", "what": "a grid of tiles appears"},
                                                 {"at": "adds", "what": "a label writes on"}]}}]}
    assert any("shows" in p for p in mechanism_problems(appears))
    no_motion = {"beats": [{**appears["beats"][0], "params": {**appears["beats"][0]["params"],
                 "shows": "two number cards slide into one cell and the product drops out below"}}]}
    assert any("only make things appear" in p for p in mechanism_problems(no_motion))
    shown = {"beats": [{**no_motion["beats"][0], "params": {**no_motion["beats"][0]["params"], "moments": [
        {"at": "multiplies", "what": "two number cards slide into the cell"},
        {"at": "adds", "what": "the product drops into the running total"}]}}]}
    assert mechanism_problems(shown) == []
    # a line with no operation, and the end card, need nothing
    assert mechanism_problems({"beats": [{"id": "q", "scene": "directed", "say": "Why is the sky blue?",
                                          "params": {"moments": [{"at": "sky", "what": "a sky glows"}]}}]}) == []
    assert mechanism_problems({"beats": [{"id": "end", "role": "end", "say": "Subscribe for more.", "params": {}}]}) == []


def _dated(story_id: str, pay: str, unit: str = "year") -> dict:
    return {"story": story_id, "facts": [{"value": 1994, "unit": unit}],
            "beats": [{"id": "hook", "role": "hook", "say": "Why does a QR code read upside down?"},
                      {"id": "payoff", "role": "payoff", "say": pay}]}


def test_dated_payoff_fails_an_invention_short():
    from generator import story
    assert story.dated_payoff_problems(_dated("invention_story", "Denso Wave released it in {fact1}, ten times faster."))
    assert story.dated_payoff_problems(_dated("machine_works", "And that was {fact1}."))


def test_dated_payoff_passes_a_how_payoff_and_history_channels():
    from generator import story
    assert not story.dated_payoff_problems(_dated("invention_story", "A third of it can be torn off: {fact1} still reads.", "percent"))
    assert not story.dated_payoff_problems(_dated("what_if_world", "Rome became the capital only in {fact1}."))
    assert not story.dated_payoff_problems(_dated("state_formation", "It was born in {fact1}."))


# ---------------- a Devanagari hook names its subject out loud (owner, 2026-12-10) ----------------

def test_a_devanagari_hook_must_say_its_subject():
    s = armed("खून बाहर जाकर, साफ़ होकर कैसे लौटता है?")
    assert "hook_names" in " ".join(story.hook_problems(s))
    s["hook_names"] = "डायलिसिस मशीन"
    assert "is not spoken in the hook" in " ".join(story.hook_problems(s))
    s["beats"][0]["say"] = "डायलिसिस मशीन में खून बाहर जाता है, फिर साफ़ होकर कैसे लौटता है?"
    assert story.hook_problems(s) == []


def test_hook_names_is_not_asked_of_a_latin_hook():
    assert story.hook_problems(armed("McDonald's earns more from rent than from burgers.")) == []
