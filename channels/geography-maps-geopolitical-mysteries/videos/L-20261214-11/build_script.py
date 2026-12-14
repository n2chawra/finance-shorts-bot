"""Builds channels/<geo>/videos/L-20261214-11/script.json (Studio, 2026-12-14): Every Country vs 5 Real Map Rules."""
import json, re, sys
from pathlib import Path

ROOT = Path("/home/user/finance-shorts-bot")
CH = ROOT / "channels/geography-maps-geopolitical-mysteries"
VID = "L-20261214-11"
topics = json.load(open(CH / "longform/topics.json"))["topics"]
topic = next(t for t in topics if t["id"] == "2026-12-08-five-real-map-rules")
TABLES = [{k: v for k, v in t.items()} for t in topic["tables"]]
T = {t["name"]: t["values"] for t in TABLES}
RULES = [("population", 10_000_000), ("coastline", 1000), ("area", 1_000_000), ("neighbours", 8), ("highest_point", 6000)]

# who falls in each round (the same computation as maths `elimination`, to place the director's names)
alive = set.intersection(*[set(T[k]) for k, _ in RULES])
OUT = {}
for i, (k, th) in enumerate(RULES, 1):
    OUT[i] = sorted(c for c in alive if T[k][c] < th)
    alive = {c for c in alive if T[k][c] >= th}
assert alive == {"China"}, alive

def W(s):  # the event name of a word
    return re.sub(r"[^a-z]", "", s.lower())

beats = []
cracked = {i: [] for i in range(1, 7)}   # names cracked so far in each round, in beat order

def beat(id, role, say, comp, place, moments, camera, things, round_=0, cams=None, acts=None, hud=None, fig=None,
         style=None, detail=None, extra=None):
    ev = {}
    for m in moments:
        ev[W(m[0])] = {"word": m[0]}
    for c in camera[1:]:
        ev[W(c[0])] = {"word": c[0]}
    for e in ev.values():
        assert re.search(r"\b" + re.escape(e["word"]) + r"\b", say, re.I), (id, e["word"])
        assert "{" not in e["word"]
    params = {
        "component": comp, "place": place,
        "camera": [{"sec": 0, "size": camera[0]}] + [{"at": W(w), "size": s} for w, s in camera[1:]],
        "moments": [{"at": W(m[0]), "what": m[1]} for m in moments],
        "things": things,
        "cams": cams or [],
        "acts": acts or [],
    }
    if round_:
        params["board"] = {"round": round_, "style": style or "crack", "field": "@cut.left_0",
                           **({"out": f"@cut.out_{round_}"} if round_ <= 5 else {}),
                           "gone": [f"@cut.out_{i}" for i in range(1, round_)],
                           "done": list(cracked[round_]) if round_ <= 5 else []}
        named = [n for a in acts or [] if a.get("do") == "crack" for n in a["names"]]
        cracked[round_].extend(named)
    if round_ or comp == "Peaks":
        params["moment"] = ("none: a country leaving the game cracks and drops off the map by the elimination kit's own "
                            "crack (flat/eliminate.tsx); no land splits, floods or closes in, it is a game round")
    if detail:
        params["detail"] = detail
    hud = dict(hud or {})
    hud.setdefault("card", False)
    params["hud"] = hud
    if fig:
        params["fig"] = fig
    if extra:
        params.update(extra)
    b = {"id": id, "scene": "directed", "role": role, "say": say, "events": ev, "params": params}
    beats.append(b)
    return b

def cam(at, fit=None, c=None, s=None, pad=None, kind=None):
    d = {"at": W(at) if at else None}
    if fit: d["fit"] = fit
    if c: d["c"], d["s"] = c, s
    if pad is not None: d["pad"] = pad
    return d

def crack(at, names, dur=None, order=None):
    for n in names:
        assert n in OUT_ALL, n
    d = {"at": W(at), "do": "crack", "names": names}
    if dur: d["dur"] = dur
    if order: d["order"] = order
    return d

OUT_ALL = {n for v in OUT.values() for n in v}
for n in OUT[1]: pass

def rnd(r):  # the round's losers not named anywhere (filled after all beats: see `sweep`)
    return r

def sign(at, rnd_word, rule_fig, hit, out=None, color="#d8323c"):
    d = {"at": W(at), "do": "sign", "round": rnd_word, "rule": rule_fig, "hit": W(hit), "color": color}
    if out: d["out"] = W(out)
    return d

def plate(at, name, text=None, out=None, dy=None):
    d = {"at": W(at), "do": "plate", "name": name}
    if text: d["text"] = text
    if out: d["out"] = W(out)
    if dy is not None: d["dy"] = dy
    return d

WORLD = None
EUROPE = ["Portugal", "Finland", "Greece", "Ireland", "Norway"]
CARIB = ["Bahamas", "Trinidad and Tobago", "Jamaica", "Barbados"]

# ------------------------------------------------------------------ the cold open
beat("hook", "hook", "Every country on Earth plays five rounds of real geography. Miss one number, and your country is deleted.",
     "Open", "the whole world map, every country in play painted gold, the first small countries already cracking off",
     [("Every", "the whole world map, every country painted gold with a calm face, the camera drifting east"),
      ("plays", "the faces look up and start to sweat as a game board's gold edge runs round the world"),
      ("five", "five round tokens drop onto the ocean one after another: a crowd, a wave, a tape, a handshake, a mountain"),
      ("geography", "the tokens bounce into a row along the top of the Atlantic"),
      ("Miss", "Iceland cracks down the middle and drops into the sea"),
      ("number", "Malta and Luxembourg crack and tumble off the map"),
      ("deleted", "Cabo Verde and the Comoros crack and fall, leaving dashed holes of sea")],
     ["wide", ("deleted", "medium")],
     ["world map", "every country in play", "five round tokens", "cracking countries"],
     round_=1, cams=[cam(None, c=[10, 20], s=300), cam("deleted", c=[-20, 30], s=420)],
     acts=[{"at": "five", "do": "tokens", "dur": 40},
           crack("Miss", ["Iceland"]), crack("number", ["Malta", "Luxembourg"]), crack("deleted", ["Cabo Verde", "Comoros"])],
     hud={"step": 1, "count": "{cut_start}", "card": False})

beat("open-cut", "level", "One round deletes {cut_out_1} countries at once. In another, Algeria misses the line by just {cut_algeria}.",
     "Open", "a cold-open preview: the world's small countries breaking off in a wave, then Algeria's coast with a boat stopping short",
     [("One", "a wave of small countries cracks across Europe from west to east"),
      ("deletes", "the cracked countries drop away into the sea, crying"),
      ("once", "a dust ring bursts where each one stood"),
      ("another", "the camera sweeps south across the Mediterranean to Africa"),
      ("Algeria", "Algeria rises off the map with a worried face"),
      ("misses", "a small boat sails along Algeria's coast and stops just short of the buoy at the end"),
      ("line", "the boat bobs at the end of its wake, the buoy out of reach")],
     ["medium", ("another", "close")],
     ["wave of small countries", "algeria", "boat on the coast", "finish buoy"],
     round_=1, cams=[cam(None, c=[12, 50], s=900), cam("another", fit=["Algeria"], pad=200)],
     acts=[crack("One", ["Ireland", "Denmark", "Switzerland", "Austria", "Slovakia", "Hungary", "Croatia", "Serbia"], dur=40, order="west"),
           {"at": "algeria", "do": "rise", "name": "Algeria"},
           {"at": "misses", "do": "boat", "route": "algeria", "stop": 0.93, "dur": 50}],
     hud={"card": {"name": "Algeria", "title": "ALGERIA", "sub": "Misses by {cut_algeria}"}})

beat("open-last", "level", "And the last country standing is saved by one mountain, {cut_everest} tall.",
     "Open", "a cold-open preview: the world map emptied to one giant in Asia, a mountain rising out of it",
     [("last", "the camera pulls back over an almost empty world, one country left in Asia"),
      ("standing", "a soft gold halo breathes round the last country, too close to see which"),
      ("saved", "a snowy mountain pushes up out of its southern edge"),
      ("mountain", "a tiny climber plants a flag on the summit, its sign showing the height"),
      ("tall", "the last country's border flashes as the height lands")],
     ["wide", ("mountain", "close")],
     ["last country", "snowy mountain", "climber", "height sign"],
     cams=[cam(None, c=[87, 31], s=1300), cam("mountain", c=[87, 29], s=1700)],
     acts=[{"at": None, "do": "only", "names": ["China"]},
           {"at": "standing", "do": "hi", "names": ["China"]},
           {"at": "saved", "do": "peak", "ll": [86.9, 27.99], "fig": "everest"}, {"at": "tall", "do": "flash"}],
     fig={"everest": "{cut_everest}"}, hud={"card": False})

beat("promise", "promise", "People, coastline, land, neighbours, and the highest point. Five real numbers, measured by the CIA World Factbook.",
     "Open", "the five rules hanging as signs over the full world map, each entering on its word",
     [("People", "a crowd of dots streams into India and China"),
      ("coastline", "a boat sails along Australia's coast, leaving a white wake"),
      ("land", "a surveyor's tape unrolls across Russia"),
      ("neighbours", "hands reach across Brazil's borders to its neighbours"),
      ("highest", "a peak pushes up out of the Himalayas"),
      ("real", "the five tokens line up along the top of the map"),
      ("measured", "a Factbook ledger drops in and opens beside the tokens"),
      ("Factbook", "the ledger's pages flip as each token stamps into it")],
     ["wide", ("measured", "medium")],
     ["five rule tokens", "crowd dots", "boat", "surveyor's tape", "handshakes", "peak", "factbook ledger"],
     cams=[cam(None, c=[60, 15], s=330), cam("measured", c=[40, 20], s=420)],
     acts=[{"at": "people", "do": "crowd", "name": "India", "n": 90}, {"at": "people", "do": "crowd", "name": "China", "n": 90},
           {"at": "coastline", "do": "boat", "route": "australia", "dur": 60},
           {"at": "land", "do": "tape", "from": [30, 58], "to": [170, 66]},
           {"at": "neighbours", "do": "ties", "from": "Brazil", "to": ["Argentina", "Peru", "Colombia", "Venezuela", "Bolivia"]},
           {"at": "highest", "do": "peak", "ll": [86.9, 27.99]},
           {"at": "real", "do": "tokens", "dur": 30}, {"at": "measured", "do": "ledger"}],
     hud={"card": False})

beat("field", "level", "Here's the field: {cut_start} countries with all five numbers. Where's yours? Find it now, because the first cut is brutal.",
     "Open", "the full world map with every player painted gold, the viewer's own regions passing under the camera",
     [("field", "every country in play turns gold at once, faces popping up"),
      ("countries", "the camera glides from the Americas toward Europe"),
      ("Where's", "a magnifying glass drops onto North America"),
      ("Find", "the glass sweeps across the Atlantic"),
      ("now", "the glass slides on over Europe and India"),
      ("first", "the round one token swings down on its chain"),
      ("brutal", "every small country starts to sweat")],
     ["wide", ("find", "medium")],
     ["world map", "gold players with faces", "magnifying glass", "round one token"],
     round_=1, cams=[cam(None, c=[-60, 25], s=380), cam("find", c=[-30, 35], s=520), cam("now", c=[40, 35], s=520)],
     acts=[{"at": "field", "do": "flash"},
           {"at": "wheres", "do": "glass", "via": [[-100, 45], [-30, 50], [10, 50], [78, 22]], "dur": 80},
           {"at": "first", "do": "sign", "round": "Round one", "rule": "People", "hit": "brutal", "color": "#d8323c"},
           {"at": "brutal", "do": "worry", "names": OUT[1]}],
     hud={"card": False})

# ------------------------------------------------------------------ round 1: people
R1 = "#d8323c"
beat("r1-rule", "level", "Round one is people. How many does a country need? At least {cut_min_1} people, or it's out.",
     "People", "the world map with crowds of dots swarming inside every country, the round's sign over the Atlantic",
     [("Round", "the round one sign swings down on its chains over the Atlantic"),
      ("people", "crowds of dots pour into every country, thick in India and China"),
      ("How", "the camera pushes toward Europe, where the crowds are thin"),
      ("need", "the dots in small countries thin out and scatter"),
      ("Least", "the sign jolts on its chains as the rule is read"),
      ("out", "small countries everywhere start to sweat")],
     ["wide", ("how", "medium")],
     ["round sign", "crowds of dots", "sweating small countries"],
     round_=1, cams=[cam(None, c=[20, 25], s=360), cam("how", c=[15, 48], s=900)],
     acts=[sign("Round", "Round one", "At least {cut_min_1} people", "people", color=R1),
           {"at": "people", "do": "crowds", "names": ["India", "China", "United States of America", "Indonesia", "Brazil", "Nigeria", "Russia", "Germany", "France", "Ireland", "Denmark", "Norway", "Finland"]},
           {"at": "need", "do": "thin", "names": ["Ireland", "Denmark", "Norway", "Finland"]},
           {"at": "out", "do": "worry", "names": OUT[1]}],
     fig={"min": "{cut_min_1}"}, hud={"step": 1})

beat("r1-pacific", "level", "The Pacific goes first. Fiji, Samoa, Tonga and Vanuatu crack apart and sink.",
     "People", "close on the South Pacific islands, each a small gold speck with a face",
     [("Pacific", "the camera swings out over the South Pacific islands"),
      ("Fiji", "Fiji, the biggest island country, cracks first"),
      ("Samoa", "Samoa splits and slides under the waves"),
      ("Tonga", "Tonga cracks and tips into the sea"),
      ("Vanuatu", "Vanuatu breaks into pieces and drops away"),
      ("sink", "rings of foam spread where the islands were")],
     ["medium", ("samoa", "close")],
     ["pacific islands", "island faces", "foam rings"],
     round_=1, cams=[cam(None, c=[179, -17.5], s=5200), cam("samoa", c=[-175, -17], s=5200)],
     acts=[crack("Fiji", ["Fiji"]), crack("Samoa", ["Samoa"]), crack("Tonga", ["Tonga"]), crack("Vanuatu", ["Vanuatu"]),
           crack("sink", ["Solomon Is.", "Kiribati", "Micronesia", "Marshall Is.", "Palau", "Nauru"], dur=30)],
     detail="fine", extra={"lon0": 180}, hud={"card": {"name": "Fiji", "title": "PACIFIC", "sub": "Under {cut_min_1} people"}})

beat("r1-caribbean", "level", "In the Caribbean, Jamaica, the Bahamas and Barbados drop off the map together.",
     "People", "close on the Caribbean, the island chain sweating in the sun",
     [("Caribbean", "the camera sweeps across to the Caribbean"),
      ("Jamaica", "a hole of open sea is left where Jamaica was"),
      ("Bahamas", "the Bahamas crack and slide away"),
      ("Barbados", "Barbados tips into the sea"),
      ("drop", "the rest of the small islands fall one after another"),
      ("together", "only Cuba, Haiti and the Dominican Republic are left, sweating")],
     ["medium", ("bahamas", "close")],
     ["caribbean islands", "cuba", "hispaniola"],
     round_=1, cams=[cam(None, fit=CARIB + ["Cuba"], pad=120), cam("bahamas", c=[-74, 22], s=3200)],
     acts=[crack("Bahamas", ["Bahamas"]), crack("Barbados", ["Barbados"]),
           crack("drop", ["Trinidad and Tobago", "Grenada", "Saint Lucia", "St. Vin. and Gren.", "Antigua and Barb.", "Dominica", "St. Kitts and Nevis"], dur=30),
           {"at": "together", "do": "worry", "names": ["Cuba", "Haiti", "Dominican Rep."]}],
     detail="fine")

beat("r1-europe", "level", "Then Europe starts to empty. Denmark, Ireland, Switzerland and Austria are all too small.",
     "People", "close on Europe, the small countries crowded together with sweating faces",
     [("Europe", "the camera flies up to Europe"),
      ("empty", "Croatia and Serbia crack down the middle"),
      ("Denmark", "Denmark's dashed hole of sea opens"),
      ("Ireland", "Ireland's old outline is left in the Atlantic, dashed"),
      ("Switzerland", "Switzerland drops out of the Alps"),
      ("Austria", "Austria falls in after it"),
      ("small", "Hungary and Slovakia crack and tumble")],
     ["medium", ("switzerland", "close")],
     ["europe", "sweating small countries", "holes of sea"],
     round_=1, cams=[cam(None, c=[12, 50], s=1100), cam("switzerland", c=[11, 47], s=1700)],
     acts=[crack("small", ["Slovenia", "Bosnia and Herz.", "Montenegro", "Albania", "Macedonia", "Kosovo"], dur=30)],
     detail="fine", hud={"card": {"name": "Switzerland", "title": "EUROPE", "sub": "Too few people"}})

beat("r1-tiny", "level", "Even tiny Monaco, San Marino, Liechtenstein and the Vatican get a close look before they vanish.",
     "People", "a magnifying glass over the tiny states of Europe",
     [("tiny", "a magnifying glass opens over the Alps and the Riviera"),
      ("Monaco", "Monaco, a speck on the coast, cracks under the glass"),
      ("Marino", "San Marino drops out of Italy"),
      ("Liechtenstein", "Liechtenstein tips into the hole between Switzerland and Austria"),
      ("Vatican", "the Vatican crumbles inside Rome"),
      ("vanish", "the glass closes and slides away")],
     ["close", ("vanish", "medium")],
     ["magnifying glass", "monaco", "san marino", "liechtenstein", "vatican"],
     round_=1, cams=[cam(None, c=[10, 45], s=2600), cam("vanish", c=[14, 50], s=1500)],
     acts=[{"at": "tiny", "do": "lens", "focus": [10.5, 44.5], "out": "vanish"},
           crack("Monaco", ["Monaco"]), crack("Marino", ["San Marino"]), crack("Liechtenstein", ["Liechtenstein"]),
           crack("Vatican", ["Vatican"])],
     detail="fine")

beat("r1-north", "level", "Norway and New Zealand, on opposite sides of the world, both fall short too.",
     "People", "Norway on one side of the map and New Zealand on the other, two long coasts with worried faces",
     [("Norway", "the camera tilts north to Norway's long coast"),
      ("New", "a second window opens on New Zealand at the bottom of the world"),
      ("opposite", "the two countries look across the map at each other"),
      ("both", "both crack along their mountain spines"),
      ("short", "both drop into the sea at once, crying")],
     ["medium", ("both", "close")],
     ["norway", "new zealand", "inset window"],
     round_=1, cams=[cam(None, c=[15, 63], s=1000), cam("both", c=[14, 62], s=1300)],
     acts=[{"at": "new", "do": "inset", "name": "New Zealand"},
           crack("short", ["Norway", "New Zealand", "Finland", "Iceland"], dur=8)],
     detail="fine")

beat("r1-libya", "level", "And what about Libya, a huge desert country? It's still {cut_libya} people short, and the desert swallows it.",
     "People", "close on Libya in the Sahara, its crowd on the coast too thin",
     [("what", "the camera drops south across the Mediterranean"),
      ("huge", "the camera finds Libya, huge and nearly empty"),
      ("Libya", "Libya's crowd of dots gathers along its coast"),
      ("still", "a plate swings down over Libya with how many people it is short"),
      ("short", "the plate jolts as the crowd comes up short of the line"),
      ("desert", "sand blows across Libya from the south"),
      ("swallows", "Libya cracks and sinks into the sand")],
     ["medium", ("desert", "close")],
     ["libya", "coastal crowd", "blowing sand"],
     round_=1, cams=[cam(None, fit=["Libya", "Egypt", "Tunisia"], pad=150), cam("desert", fit=["Libya"], pad=200)],
     acts=[{"at": "libya", "do": "crowd", "name": "Libya", "n": 60, "from": [13.2, 32.9]},
           {**plate("still", "Libya", text="{cut_libya}"), "hit": "short"},
           {"at": "desert", "do": "sand", "name": "Libya"},
           crack("swallows", ["Libya"])],
     fig={"miss": "{cut_libya}"}, hud={"card": {"name": "Libya", "title": "LIBYA", "sub": "{cut_libya} people short"}})

beat("r1-sweep", "level", "Across Africa and Asia the rest fall in one long wave. {cut_out_1} countries gone, {cut_left_1} still in.",
     "People", "the whole world map as the last small countries of the round drop in one wave",
     [("Africa", "the camera pulls back over Africa"),
      ("Asia", "small countries across Asia sweat and shake"),
      ("rest", "the rest of the round's losers crack from west to east"),
      ("wave", "they drop away in a long wave, dust rings rising"),
      ("gone", "the empty seas left behind ripple"),
      ("still", "the survivors puff up, proud, on the emptier map")],
     ["wide", ("wave", "medium")],
     ["world map", "wave of losers", "proud survivors"],
     round_=1, cams=[cam(None, c=[30, 10], s=420), cam("wave", c=[50, 20], s=520)],
     acts=[{"at": "rest", "do": "sweep", "dur": 50}, {"at": "still", "do": "flash"}],
     hud={"count": "{cut_left_1}", "card": False})

beat("r1-tease", "tease", "Next, the sea decides. And Africa's biggest crowd, Nigeria, is about to learn how short its shore is.",
     "People", "the map swinging to West Africa, Nigeria sweating beside the Gulf of Guinea",
     [("sea", "the sea around Africa starts to roll with waves"),
      ("decides", "the round two token, a wave, tips over"),
      ("crowd", "Nigeria's huge crowd of dots packs the country"),
      ("Nigeria", "Nigeria looks down at its short strip of coast"),
      ("learn", "a wave rolls up onto Nigeria's coast"),
      ("short", "Nigeria starts to sweat")],
     ["medium", ("nigeria", "close")],
     ["rolling sea", "nigeria's crowd", "short coast"],
     round_=2, cams=[cam(None, c=[10, 5], s=900), cam("nigeria", fit=["Nigeria"], pad=220)],
     acts=[{"at": "sea", "do": "swell"}, {"at": "crowd", "do": "crowd", "name": "Nigeria", "n": 120}, {"at": "nigeria", "do": "flags", "names": ["Nigeria"]},
           {"at": "learn", "do": "surf", "name": "Nigeria"}, {"at": "short", "do": "worry", "names": ["Nigeria"]}],
     hud={"card": {"name": "Nigeria", "title": "NIGERIA", "sub": "Next: the coast"}})

# ------------------------------------------------------------------ round 2: coastline
R2 = "#1f7fc4"
beat("r2-rule", "level", "Round two is the coast. How much shoreline is enough? At least {cut_min_2}.",
     "Coast", "the world's coasts with boats measuring them, the round's sign over the ocean",
     [("Round", "the round two sign swings down on its chains"),
      ("coast", "boats set off along the coasts of three continents, wakes trailing"),
      ("shoreline", "their measuring lines unspool behind them"),
      ("enough", "the landlocked countries start to sweat"),
      ("Least", "the sign jolts as the rule is read")],
     ["wide", ("enough", "medium")],
     ["round sign", "measuring boats", "landlocked countries"],
     round_=2, cams=[cam(None, c=[20, 10], s=400), cam("enough", c=[25, 10], s=600)],
     acts=[sign("Round", "Round two", "Coast of {cut_min_2}", "coast", color=R2),
           {"at": "coast", "do": "boat", "route": "brazil", "dur": 80}, {"at": "coast", "do": "boat", "route": "india", "dur": 80},
           {"at": "coast", "do": "boat", "route": "africa", "dur": 80},
           {"at": "enough", "do": "worry", "names": OUT[2]}],
     style="drop", fig={"min": "{cut_min_2}"}, hud={"step": 2, "card": False})

beat("r2-landlocked", "level", "Every landlocked country falls at once. Kazakhstan, Ethiopia, Bolivia, Chad, Niger and Mali.",
     "Coast", "the landlocked heart of each continent, its countries sinking through the map",
     [("landlocked", "every landlocked country in play shudders"),
      ("once", "they all start to sink through the map at the same moment"),
      ("Kazakhstan", "the camera holds as Kazakhstan sinks out of Central Asia"),
      ("Ethiopia", "Ethiopia drops out of the Horn of Africa"),
      ("Bolivia", "Bolivia falls out of South America"),
      ("Chad", "Chad sinks into the Sahara"),
      ("Niger", "Niger sinks beside it"),
      ("Mali", "Mali goes down last")],
     ["wide", ("ethiopia", "medium")],
     ["landlocked countries", "sinking holes"],
     round_=2, cams=[cam(None, c=[30, 20], s=420), cam("ethiopia", c=[15, 12], s=800)],
     acts=[crack("once", ["Afghanistan", "Uzbekistan", "Tajikistan", "Czechia", "Burkina Faso", "Burundi", "Malawi", "Nepal", "Rwanda", "S. Sudan", "Uganda", "Zambia", "Zimbabwe"], dur=20),
           crack("Kazakhstan", ["Kazakhstan"]), crack("Ethiopia", ["Ethiopia"]), crack("Bolivia", ["Bolivia"]),
           crack("Chad", ["Chad"]), crack("Niger", ["Niger"]), crack("Mali", ["Mali"])],
     style="drop")

beat("r2-nigeria", "level", "Then the short coasts. Nigeria has only {cut_nigeria_coast} of shore, and its whole crowd goes under.",
     "Coast", "close on the Gulf of Guinea, a boat measuring Nigeria's coast",
     [("short", "the camera dives to the Gulf of Guinea"),
      ("Nigeria", "a small boat sails Nigeria's whole coast in a few seconds"),
      ("only", "Nigeria's face drops as the boat finishes its short run"),
      ("shore", "the boat's sign comes up far short of the line"),
      ("crowd", "Nigeria's crowd huddles and shakes"),
      ("under", "Nigeria sinks through the map, its neighbours Benin and Cameroon with it")],
     ["medium", ("shore", "close")],
     ["boat", "nigeria", "measuring line", "benin", "cameroon"],
     round_=2, cams=[cam(None, fit=["Nigeria", "Ghana", "Cameroon"], pad=150), cam("shore", fit=["Nigeria"], pad=220)],
     acts=[{"at": "nigeria", "do": "boat", "route": "nigeria", "dur": 40, "fig": "coast"},
           {"at": "crowd", "do": "crowd", "name": "Nigeria", "n": 120}, {"at": "only", "do": "worry", "names": ["Nigeria"]},
           crack("under", ["Nigeria", "Benin", "Cameroon", "Ghana", "Côte d'Ivoire"], dur=20)],
     style="drop", fig={"coast": "{cut_nigeria_coast}"}, hud={"card": {"name": "Nigeria", "title": "NIGERIA", "sub": "Coast {cut_nigeria_coast}"}})

beat("r2-congo", "level", "DR Congo, the giant of central Africa, touches the ocean for just {cut_drc_coast}, a narrow gap.",
     "Coast", "close on the Congo river mouth, the giant country's tiny window onto the Atlantic",
     [("Congo", "the camera slides south to the Congo"),
      ("giant", "the giant country breathes, its face confident"),
      ("ocean", "a tiny window of coast opens at the river mouth"),
      ("narrow", "a boat squeezes in and can't even turn round"),
      ("gap", "Congo's face drops, and it sinks")],
     ["medium", ("narrow", "close")],
     ["dr congo", "river mouth", "boat"],
     round_=2, cams=[cam(None, fit=["Dem. Rep. Congo"], pad=120), cam("narrow", c=[12.4, -6.0], s=6000)],
     acts=[{"at": "narrow", "do": "boat", "route": "congo", "dur": 30, "fig": "coast"},
           crack("gap", ["Dem. Rep. Congo"])],
     style="drop", fig={"coast": "{cut_drc_coast}"}, detail="fine", hud={"card": {"name": "Dem. Rep. Congo", "title": "DR CONGO", "sub": "Coast {cut_drc_coast}"}})

beat("r2-europe", "level", "In Europe, Poland, Romania, the Netherlands and Belgium all have a coast, just not enough of it.",
     "Coast", "close on northern and eastern Europe's short coasts, boats running out of shore",
     [("Europe", "the camera flies north to Europe"),
      ("Poland", "a boat runs Poland's Baltic coast and stops"),
      ("Romania", "Romania's short Black Sea shore is done in a moment"),
      ("Netherlands", "the Netherlands sink back into the North Sea"),
      ("Belgium", "Belgium's tiny coast barely fits a boat"),
      ("enough", "all four sink at once")],
     ["medium", ("netherlands", "close")],
     ["boats", "poland", "romania", "netherlands", "belgium"],
     round_=2, cams=[cam(None, c=[15, 50], s=1100), cam("netherlands", c=[6, 52], s=2200)],
     acts=[{"at": "poland", "do": "boat", "route": "poland", "dur": 30}, {"at": "romania", "do": "boat", "route": "romania", "dur": 25},
           crack("Netherlands", ["Netherlands"]), crack("enough", ["Poland", "Romania", "Belgium"], dur=10)],
     style="drop", detail="fine")

beat("r2-algeria", "level", "And then there's Algeria. Its coast runs for {cut_algeria_coast}, right along the Mediterranean.",
     "Coast", "close on Algeria's Mediterranean coast, a boat setting off from the Moroccan border",
     [("Algeria", "the camera dives to North Africa, Algeria big and hopeful"),
      ("coast", "a boat sets off east from the Moroccan border"),
      ("runs", "its measuring line unspools along the shore"),
      ("right", "a plate with the coast's length swings down over Algeria"),
      ("Mediterranean", "the boat passes Algiers, the Mediterranean sparkling")],
     ["medium", ("runs", "close")],
     ["algeria", "boat", "measuring line", "algiers"],
     round_=2, cams=[cam(None, fit=["Algeria", "Tunisia", "Morocco"], pad=120), cam("runs", c=[3.0, 36.6], s=4200)],
     acts=[{"at": "coast", "do": "boat", "route": "algeria", "dur": 150, "stop": 0.6}, plate("right", "Algeria", text="{cut_algeria_coast}", dy=-160)],
     fig={"coast": "{cut_algeria_coast}"}, style="drop", detail="fine",
     hud={"card": {"name": "Algeria", "title": "ALGERIA", "sub": "Coast {cut_algeria_coast}"}})

beat("r2-algeria-miss", "level", "It reaches Tunisia and stops. {cut_algeria} short of the line. A short walk on the beach, and Algeria is deleted.",
     "Coast", "close on the Tunisian border, the boat stopped just short of the finish buoy",
     [("reaches", "the boat glides on to the Tunisian border"),
      ("stops", "it bumps the border and stops, the buoy just beyond"),
      ("line", "a tape stretches from the boat to the buoy, the gap on its sign"),
      ("walk", "a tiny walker sets off along the beach toward the buoy"),
      ("deleted", "Algeria sinks through the map, crying")],
     ["close", ("line", "extreme")],
     ["boat", "finish buoy", "gap tape", "walker", "algeria"],
     round_=2, cams=[cam(None, c=[7.5, 37.0], s=6000), cam("line", c=[8.4, 36.95], s=11000), cam("deleted", fit=["Algeria"], pad=150)],
     acts=[{"at": None, "do": "boat", "route": "algeria", "from": 0.6, "stop": 0.97, "dur": 40},
           {"at": "line", "do": "gap", "ll": [8.55, 36.95], "fig": "miss"},
           {"at": "walk", "do": "walker", "ll": [8.5, 36.95]},
           crack("deleted", ["Algeria"])],
     fig={"miss": "{cut_algeria}"}, style="drop", detail="fine",
     hud={"card": {"name": "Algeria", "title": "ALGERIA", "sub": "{cut_algeria} short"}})

beat("r2-count", "level", "{cut_out_2} more countries sink. Only {cut_left_2} are still standing, and every one of them has a long coast.",
     "Coast", "the world map with the round's last losers sinking and boats circling the survivors",
     [("countries", "the last losers of the round sink in a wave"),
      ("sink", "dust rings ripple across the emptied land"),
      ("standing", "the survivors puff up, proud"),
      ("long", "boats race round the coasts of Brazil, India and Australia")],
     ["wide", ("long", "medium")],
     ["world map", "sinking losers", "survivors", "boats"],
     round_=2, cams=[cam(None, c=[30, 15], s=380), cam("long", c=[60, 0], s=450)],
     acts=[{"at": "countries", "do": "sweep", "dur": 40}, {"at": "standing", "do": "flash"},
           {"at": "long", "do": "boat", "route": "india", "dur": 50}, {"at": "long", "do": "boat", "route": "australia", "dur": 50}],
     style="drop", hud={"count": "{cut_left_2}", "card": False})

beat("r2-tease", "tease", "Now comes the round that hits Europe and Asia hardest. Japan, Germany and the United Kingdom are all standing on the line.",
     "Coast", "the camera sweeping from Japan to Europe, three countries sweating",
     [("Europe", "the camera swings over Europe"),
      ("Asia", "and on across Asia"),
      ("Japan", "Japan's face turns worried"),
      ("Germany", "Germany starts to sweat"),
      ("Kingdom", "the United Kingdom looks across at the others"),
      ("line", "a surveyor's tape stretches across the map toward them")],
     ["wide", ("japan", "medium")],
     ["japan", "germany", "united kingdom", "surveyor's tape"],
     round_=3, cams=[cam(None, c=[60, 45], s=420), cam("japan", c=[138, 37], s=1200), cam("germany", c=[5, 52], s=1200)],
     acts=[{"at": "japan", "do": "flags", "names": ["Japan"]}, {"at": "germany", "do": "flags", "names": ["Germany"]}, {"at": "kingdom", "do": "flags", "names": ["United Kingdom"]}, {"at": "japan", "do": "worry", "names": ["Japan"]}, {"at": "germany", "do": "worry", "names": ["Germany", "United Kingdom"]},
           {"at": "line", "do": "tape", "from": [-12, 58], "to": [20, 58]}],
     hud={"card": False})

# ------------------------------------------------------------------ round 3: land
R3 = "#2e9e5b"
beat("r3-rule", "level", "Round three is land. A country needs at least {cut_min_3} of territory.",
     "Land", "the world map with a surveyor's tape and a square of land the size of the rule",
     [("Round", "the round three sign swings down"),
      ("land", "a surveyor's tape unrolls across Africa"),
      ("needs", "a square of land drops onto the map, as big as the rule"),
      ("territory", "the square slides across the map, sizing up the countries")],
     ["wide", ("needs", "medium")],
     ["round sign", "surveyor's tape", "rule square"],
     round_=3, cams=[cam(None, c=[20, 20], s=380), cam("needs", c=[25, 25], s=520)],
     acts=[sign("Round", "Round three", "Land {cut_min_3}", "land", color=R3),
           {"at": "land", "do": "tape", "from": [-15, 15], "to": [40, 15]}],
     fig={"min": "{cut_min_3}"}, hud={"step": 3, "card": False})

beat("r3-egypt", "level", "How big is that? About the size of Egypt, and Egypt itself only scrapes through, by {cut_egypt}. Just.",
     "Land", "close on Egypt, its outline lifted as the round's measuring stick",
     [("big", "a square of land the size of the rule slides across Africa"),
      ("size", "the camera dives to Egypt"),
      ("Egypt", "Egypt lifts off the map, its outline the round's measuring stick"),
      ("itself", "Egypt drops back into place and holds its breath"),
      ("scrapes", "the tape stretches round Egypt and just closes"),
      ("through", "Egypt grins with relief"),
      ("by", "a plate swings down over Egypt with its margin on it"),
      ("Just", "the tape round Egypt snaps tight, closing with nothing to spare")],
     ["medium", ("scrapes", "close")],
     ["egypt", "measuring tape", "egypt's outline"],
     round_=3, cams=[cam(None, fit=["Egypt", "Libya", "Sudan"], pad=150), cam("scrapes", fit=["Egypt"], pad=200)],
     acts=[{"at": "egypt", "do": "lift", "name": "Egypt", "to": [30.5, 27.5], "down": "itself"},
           {"at": "itself", "do": "flags", "names": ["Egypt"]}, {"at": "scrapes", "do": "wrap", "name": "Egypt"},
           {"at": "through", "do": "relief", "names": ["Egypt"]}, {**plate("by", "Egypt", text="{cut_egypt}", dy=-150), "hit": "just"}],
     fig={"miss": "{cut_egypt}"}, hud={"card": {"name": "Egypt", "title": "EGYPT", "sub": "Passes by {cut_egypt}"}})

beat("r3-europe", "level", "Now lay Egypt over Europe. The United Kingdom, Germany, Spain and France each fit inside it.",
     "Land", "Egypt's outline carried north and laid over western Europe at true scale",
     [("lay", "Egypt's outline lifts and flies north across the Mediterranean"),
      ("Europe", "it lands over western Europe, the camera following"),
      ("Kingdom", "the United Kingdom cracks inside the outline"),
      ("Germany", "Germany cracks and drops"),
      ("Spain", "Spain falls out of Iberia"),
      ("France", "France goes last, crying"),
      ("inside", "Portugal and Italy tumble after them")],
     ["medium", ("kingdom", "close")],
     ["egypt's outline", "united kingdom", "germany", "spain", "france"],
     round_=3, cams=[cam(None, c=[18, 42], s=900), cam("kingdom", c=[2, 48], s=1300)],
     acts=[{"at": "lay", "do": "lift", "name": "Egypt", "to": [3, 47]},
           crack("Kingdom", ["United Kingdom"]), crack("Germany", ["Germany"]), crack("Spain", ["Spain"]),
           crack("France", ["France"]), crack("inside", ["Portugal", "Italy", "Greece", "Ukraine", "Sweden"], dur=20)],
     hud={"card": {"name": "United Kingdom", "title": "EUROPE", "sub": "All under {cut_min_3}"}})

beat("r3-asia", "level", "In Asia, Japan, the Philippines, Turkey and Pakistan crack and fall. Even Pakistan, with its huge crowd.",
     "Land", "a sweep along Asia from Turkey to Japan, the outline riding along",
     [("Asia", "the outline flies east over Asia"),
      ("Japan", "Japan cracks along its islands"),
      ("Philippines", "the Philippines scatter into the sea"),
      ("Turkey", "Turkey drops out from between two seas"),
      ("Pakistan", "Pakistan shakes"),
      ("fall", "Sri Lanka, Yemen and the Emirates crack and drop after them"),
      ("Even", "Pakistan's crowd of dots swarms in from Karachi"),
      ("crowd", "its crowd can't hold it up, and Pakistan falls")],
     ["medium", ("crowd", "close")],
     ["egypt's outline", "japan", "philippines", "turkey", "pakistan", "crowd"],
     round_=3, cams=[cam(None, c=[90, 30], s=500), cam("japan", c=[130, 25], s=900), cam("crowd", fit=["Pakistan"], pad=180)],
     acts=[{"at": "asia", "do": "lift", "name": "Egypt", "to": [100, 30]},
           crack("Japan", ["Japan", "South Korea", "North Korea", "Taiwan"]), crack("Philippines", ["Philippines", "Vietnam", "Malaysia", "Thailand", "Myanmar"]),
           crack("Turkey", ["Turkey"]), crack("fall", ["Sri Lanka", "Yemen", "United Arab Emirates"]), {"at": "even", "do": "crowd", "name": "Pakistan", "n": 100, "from": [67.0, 24.9]},
           crack("crowd", ["Pakistan"])])

beat("r3-rest", "level", "Chile, Venezuela and Cuba go in the Americas, then Tanzania and Mozambique in Africa.",
     "Land", "the Americas, then East Africa, countries cracking off on their names",
     [("Chile", "the camera sweeps along Chile's long thin strip as it cracks"),
      ("Venezuela", "Venezuela drops out of the north"),
      ("Cuba", "Cuba and Ecuador tip into the sea"),
      ("Americas", "the camera flies across the Atlantic"),
      ("Tanzania", "Tanzania cracks in East Africa"),
      ("Mozambique", "Mozambique slides off the coast after it")],
     ["medium", ("tanzania", "medium")],
     ["chile", "venezuela", "cuba", "tanzania", "mozambique"],
     round_=3, cams=[cam(None, c=[-70, -10], s=600), cam("americas", c=[-20, -5], s=500), cam("tanzania", c=[36, -10], s=900)],
     acts=[crack("Chile", ["Chile"]), crack("Venezuela", ["Venezuela"]), crack("Cuba", ["Cuba", "Ecuador", "Haiti", "Dominican Rep."]),
           crack("Tanzania", ["Tanzania"]), crack("Mozambique", ["Mozambique", "Madagascar", "Somalia"])])

beat("r3-count", "level", "That's {cut_out_3} more gone. Only {cut_left_3} giants are left on the whole map.",
     "Land", "the whole world map nearly empty, a few huge countries left with proud faces",
     [("gone", "the round's last losers drop away together"),
      ("giants", "the survivors puff up, proud, on an emptied map"),
      ("whole", "the camera pulls back to the whole world")],
     ["medium", ("whole", "wide")],
     ["world map", "giants"],
     round_=3, cams=[cam(None, c=[30, 20], s=420), cam("whole", c=[10, 10], s=300)],
     acts=[{"at": "gone", "do": "sweep", "dur": 30}, {"at": "giants", "do": "flash"}],
     hud={"count": "{cut_left_3}", "card": False})

beat("recap", "tease", "So who's still in? The United States, Canada, Mexico, Brazil and Argentina. Russia, China, India and Australia.",
     "Land", "the camera touring the giants still standing, a name plate popping up over each",
     [("still", "the camera rides west to the Americas"),
      ("States", "a plate pops up over the United States"),
      ("Canada", "Canada's plate pops up above it"),
      ("Mexico", "Mexico waves from the south"),
      ("Brazil", "Brazil's plate pops up"),
      ("Argentina", "Argentina's plate pops up at the bottom"),
      ("Russia", "the camera swings across to Russia"),
      ("China", "China puffs up proudly"),
      ("India", "India grins"),
      ("Australia", "Australia's plate pops up last")],
     ["medium", ("russia", "wide")],
     ["giants", "name plates"],
     round_=4, cams=[cam(None, c=[-80, 15], s=420), cam("russia", c=[90, 25], s=360)],
     acts=[plate("States", "United States of America", out="mexico"), plate("Canada", "Canada", out="brazil"),
           plate("Mexico", "Mexico", out="argentina"), plate("Brazil", "Brazil", out="russia"), plate("Argentina", "Argentina", out="russia"),
           plate("Russia", "Russia", out="india"), plate("China", "China", out="australia"), plate("India", "India"), plate("Australia", "Australia")],
     hud={"card": False})

beat("recap-more", "tease", "Plus Indonesia, Saudi Arabia, Iran, Egypt, Colombia, Peru, Angola and South Africa. And the next round is the cruelest.",
     "Land", "the rest of the giants named across the map, then every one of them starting to sweat",
     [("Indonesia", "Indonesia's islands wave from the equator"),
      ("Arabia", "Saudi Arabia puffs up in the desert"),
      ("Iran", "Iran grins beside it"),
      ("Egypt", "Egypt holds its breath"),
      ("Colombia", "Colombia waves from South America"),
      ("Peru", "Peru waves beside it"),
      ("Angola", "Angola waves from the south"),
      ("Africa", "South Africa waves from the tip of the continent"),
      ("next", "the round four token swings in"),
      ("cruelest", "every giant starts to sweat")],
     ["wide", ("cruelest", "medium")],
     ["giants", "round four token"],
     round_=4, cams=[cam(None, c=[60, 5], s=380), cam("colombia", c=[-40, -5], s=420), cam("angola", c=[25, -15], s=420), cam("cruelest", c=[30, 15], s=400)],
     acts=[plate("Indonesia", "Indonesia", out="arabia"), plate("Arabia", "Saudi Arabia", out="iran"), plate("Iran", "Iran", out="egypt"), plate("Egypt", "Egypt", out="colombia"), plate("Colombia", "Colombia", out="peru"), plate("Peru", "Peru", out="angola"), plate("Angola", "Angola", out="africa"), plate("Africa", "South Africa", out="next"), {"at": "cruelest", "do": "worry", "names": OUT[4]}],
     hud={"card": False})

# ------------------------------------------------------------------ round 4: neighbours
R4 = "#8a4fc8"
beat("r4-rule", "level", "Round four is neighbours. How many countries touch yours? You need at least {cut_min_4}.",
     "Ties", "the map with hands reaching across land borders, the round's sign swinging in",
     [("Round", "the round four sign swings down"),
      ("neighbours", "hands reach from Brazil across its borders"),
      ("touch", "and from India to each country it touches"),
      ("yours", "each hand that meets one shakes it"),
      ("need", "the sign jolts on its chains")],
     ["wide", ("touch", "medium")],
     ["round sign", "handshakes", "land borders"],
     round_=4, cams=[cam(None, c=[20, 15], s=380), cam("touch", c=[80, 22], s=900)],
     acts=[sign("Round", "Round four", "{cut_min_4} neighbours", "neighbours", color=R4),
           {"at": "neighbours", "do": "ties", "from": "Brazil", "to": ["Argentina", "Peru", "Colombia", "Venezuela", "Bolivia"]},
           {"at": "touch", "do": "ties", "from": "India", "to": ["Pakistan", "China", "Nepal", "Bhutan", "Bangladesh", "Myanmar"]}],
     fig={"min": "{cut_min_4}"}, hud={"step": 4, "card": False})

beat("r4-australia", "level", "Australia goes first. It's an island continent with no land border at all.",
     "Ties", "close on Australia, alone in the ocean, its hands reaching out to nobody",
     [("Australia", "the camera dives to Australia, alone in the ocean"),
      ("island", "waves roll in all round it"),
      ("continent", "Australia reaches out across the water, and no hand meets it"),
      ("border", "Australia cracks and sinks, crying")],
     ["medium", ("continent", "close")],
     ["australia", "empty ocean", "reaching hands"],
     round_=4, cams=[cam(None, fit=["Australia", "Indonesia"], pad=120), cam("continent", fit=["Australia"], pad=150)],
     acts=[{"at": "island", "do": "surf", "name": "Australia"},
           {"at": "continent", "do": "reach", "name": "Australia"},
           crack("border", ["Australia"])],
     hud={"card": {"name": "Australia", "title": "AUSTRALIA", "sub": "No land neighbours"}})

beat("r4-us", "level", "The United States has just {cut_us_nb}: Canada and Mexico. Canada's second is Denmark, through a tiny island near Greenland.",
     "Ties", "close on North America, hands across the two US borders, then a tiny island off Greenland",
     [("States", "the camera swings to North America"),
      ("Canada", "a hand reaches north from the US and shakes Canada's"),
      ("Mexico", "a second hand reaches south to Mexico"),
      ("second", "Canada stretches a hand far north toward Greenland"),
      ("Denmark", "Denmark's hand meets it from across the strait"),
      ("tiny", "the camera dives to a tiny island split down the middle")],
     ["medium", ("tiny", "close")],
     ["united states", "canada", "mexico", "greenland", "tiny island"],
     round_=4, cams=[cam(None, fit=["United States of America", "Mexico"], pad=120), cam("second", c=[-60, 70], s=700), cam("tiny", c=[-66.5, 80.8], s=5000)],
     acts=[{"at": "states", "do": "flags", "names": ["United States of America"]}, {"at": "canada", "do": "flags", "names": ["Canada"]}, {"at": "mexico", "do": "flags", "names": ["Mexico"]}, {"at": "canada", "do": "ties", "from": "United States of America", "to": ["Canada"]},
           {"at": "mexico", "do": "ties", "from": "United States of America", "to": ["Mexico"]},
           {"at": "second", "do": "ties", "from": "Canada", "to": [[-66.45, 80.82]]},
           {"at": "tiny", "do": "isle", "ll": [-66.45, 80.82]}],
     fig={"nb": "{cut_us_nb}"}, hud={"card": {"name": "United States of America", "title": "UNITED STATES", "sub": "{cut_us_nb} neighbours"}})

beat("r4-us-out", "level", "That's nowhere near enough. Both North American giants crack, and Mexico, with {cut_mexico_nb}, goes with them.",
     "Ties", "North America from above, its three giants breaking apart",
     [("nowhere", "the camera pulls back over North America"),
      ("enough", "the United States and Canada sweat"),
      ("crack", "both crack from coast to coast"),
      ("Mexico", "Mexico's three handshakes let go"),
      ("goes", "all three drop away together")],
     ["medium", ("mexico", "close")],
     ["united states", "canada", "mexico"],
     round_=4, cams=[cam(None, fit=["Canada", "United States of America", "Mexico"], pad=100), cam("mexico", fit=["Mexico"], pad=200)],
     acts=[crack("crack", ["United States of America", "Canada"]), crack("goes", ["Mexico"])],
     fig={"nb": "{cut_mexico_nb}"})

beat("r4-india", "level", "India touches {cut_india_nb} countries, from Pakistan to Myanmar. Indonesia only {cut_indonesia_nb}. Both go.",
     "Ties", "close on South Asia, India's hands reaching to each neighbour, then Indonesia's islands",
     [("India", "the camera flies to India"),
      ("Pakistan", "India's first hand shakes Pakistan's"),
      ("Myanmar", "the last hand reaches east to Myanmar"),
      ("Indonesia", "the camera follows the islands down to Indonesia, three hands across its borders"),
      ("Both", "India and Indonesia crack and fall")],
     ["medium", ("both", "close")],
     ["india", "handshakes", "indonesia"],
     round_=4, cams=[cam(None, fit=["India", "Pakistan", "Myanmar"], pad=120), cam("indonesia", fit=["Indonesia"], pad=80), cam("both", c=[100, 10], s=900)],
     acts=[{"at": "india", "do": "flags", "names": ["India"], "out": "indonesia"}, {"at": "pakistan", "do": "ties", "from": "India", "to": ["Pakistan", "China", "Nepal", "Bhutan", "Bangladesh", "Myanmar"], "dur": 45},
           {"at": "indonesia", "do": "ties", "from": "Indonesia", "to": [[113.5, 2.5], [141, -5], [125.6, -9]]},
           crack("Both", ["India", "Indonesia"])],
     fig={"in": "{cut_india_nb}", "id": "{cut_indonesia_nb}"}, hud={"card": {"name": "India", "title": "INDIA", "sub": "{cut_india_nb} neighbours"}})

beat("r4-close", "level", "Who comes closest this time? Iran and Saudi Arabia. Each has {cut_iran_nb} neighbours, {cut_iran} short. Then they're gone too.",
     "Ties", "close on the Gulf, Iran and Saudi Arabia counting handshakes on either side of the water",
     [("Iran", "the camera swings to the Gulf, Iran reaching to its neighbours"),
      ("closest", "both hold their breath"),
      ("Arabia", "Saudi Arabia shakes hands with its neighbours on the peninsula"),
      ("short", "their last hand closes on nothing"),
      ("gone", "both crack and drop, crying")],
     ["medium", ("short", "close")],
     ["iran", "saudi arabia", "handshakes", "the gulf"],
     round_=4, cams=[cam(None, fit=["Iran", "Saudi Arabia"], pad=120), cam("short", c=[51, 26], s=1800)],
     acts=[{"at": "iran", "do": "ties", "from": "Iran", "to": ["Afghanistan", "Armenia", "Azerbaijan", "Iraq", "Pakistan", "Turkey", "Turkmenistan"], "dur": 40},
           {"at": "arabia", "do": "ties", "from": "Saudi Arabia", "to": ["Iraq", "Jordan", "Kuwait", "Oman", "Qatar", "United Arab Emirates", "Yemen"], "dur": 40},
           {"at": "short", "do": "reach", "name": "Iran"},
           crack("gone", ["Iran", "Saudi Arabia"])],
     fig={"nb": "{cut_iran_nb}", "miss": "{cut_iran}"}, hud={"card": {"name": "Iran", "title": "IRAN", "sub": "{cut_iran_nb} neighbours"}})

beat("r4-count", "level", "{cut_out_4} countries fall in one round. Only {cut_left_4} are left standing: Brazil, Russia and China.",
     "Ties", "the world map almost empty, three countries left with their hands joined to their neighbours",
     [("countries", "the round's last losers crack together"),
      ("round", "they drop away, the map emptying fast"),
      ("standing", "the camera pulls back over an almost empty world"),
      ("Brazil", "Brazil puffs up, proud"),
      ("Russia", "Russia puffs up across the top of the world"),
      ("China", "China puffs up beside it")],
     ["wide", ("brazil", "medium")],
     ["world map", "brazil", "russia", "china"],
     round_=4, cams=[cam(None, c=[20, 15], s=330), cam("brazil", fit=["Brazil"], pad=200), cam("russia", c=[80, 40], s=420)],
     acts=[{"at": "countries", "do": "sweep", "dur": 25}, plate("Brazil", "Brazil", out="russia"), plate("Russia", "Russia"), plate("China", "China")],
     hud={"count": "{cut_left_4}", "card": False})

beat("r4-brazil", "level", "Brazil touches {cut_brazil_nb}, including France, through French Guiana. Russia and China each touch {cut_china_nb}, the most on Earth.",
     "Ties", "Brazil's hands across South America, then the two giants of Asia with hands all along their borders",
     [("Brazil", "the camera drops to South America"),
      ("touches", "Brazil's hands reach to all ten neighbours"),
      ("France", "one hand reaches north to French Guiana, a tricolour flag on it"),
      ("Russia", "the camera flies to Asia, Russia's hands reaching out"),
      ("China", "China's hands reach to its neighbours"),
      ("most", "Russia and China shake each other's hand")],
     ["medium", ("russia", "wide")],
     ["brazil", "french guiana", "russia", "china", "handshakes"],
     round_=5, cams=[cam(None, fit=["Brazil"], pad=160), cam("russia", c=[90, 45], s=400)],
     acts=[{"at": "brazil", "do": "flags", "names": ["Brazil"]}, {"at": "russia", "do": "flags", "names": ["Russia"]}, {"at": "china", "do": "flags", "names": ["China"]}, {"at": "touches", "do": "ties", "from": "Brazil", "to": ["Argentina", "Bolivia", "Colombia", [-53.1, 3.9], "Guyana", "Paraguay", "Peru", "Suriname", "Uruguay", "Venezuela"], "dur": 40},
           {"at": "france", "do": "flagpin", "ll": [-53.1, 3.9], "name": "France"},
           {"at": "russia", "do": "ties", "from": "Russia", "to": ["Azerbaijan", "Belarus", "Estonia", "Finland", "Georgia", "Kazakhstan", "North Korea", "Latvia", "Lithuania", "Mongolia", "Norway", "Poland", "Ukraine"], "dur": 40},
           {"at": "china", "do": "ties", "from": "China", "to": ["Afghanistan", "Bhutan", "Myanmar", "India", "Kazakhstan", "North Korea", "Kyrgyzstan", "Laos", "Mongolia", "Nepal", "Pakistan", "Tajikistan", "Vietnam"], "dur": 40},
           {"at": "most", "do": "ties", "from": "Russia", "to": ["China"]}],
     fig={"br": "{cut_brazil_nb}", "cn": "{cut_china_nb}"})

beat("turn", "turn", "So what decides the last round? Not size, and not friends. It's about how high your land reaches.",
     "Peaks", "a side view of three mountain ranges under a wide sky, waiting to rise",
     [("decides", "the map tips up into a side view of three flat horizons"),
      ("last", "three flags wave over the three countries' foothills"),
      ("size", "Russia's and China's huge plains stretch side by side"),
      ("friends", "Brazil's flag flies over its jungle"),
      ("high", "the ground under all three starts to rumble and lift"),
      ("reaches", "a red rope line stretches across the sky above them")],
     ["wide", ("high", "medium")],
     ["side view", "three horizons", "red rope line", "flags"],
     round_=5, acts=[{"at": "high", "do": "rumble"}, {"at": "high", "do": "grow", "who": "all", "k": 0.2}, {"at": "reaches", "do": "rope"}],
     hud={"card": False})

# ------------------------------------------------------------------ round 5: highest point
R5 = "#e07a1f"
beat("r5-rule", "level", "Round five. To survive, your highest point must reach {cut_min_5}.",
     "Peaks", "the three peaks side by side, the rope line strung at the round's height",
     [("Round", "the round five sign swings down"),
      ("survive", "three climbers step up to the foot of three mountains"),
      ("highest", "the three mountains start to grow"),
      ("reach", "the red rope tightens at the line's height")],
     ["wide", ("highest", "medium")],
     ["round sign", "three mountains", "climbers", "rope line"],
     round_=5, acts=[sign("Round", "Round five", "Peak {cut_min_5}", "highest", color=R5),
                     {"at": "survive", "do": "climbers"}, {"at": "highest", "do": "grow", "who": "all", "k": 0.3}, {"at": "reach", "do": "rope"}],
     fig={"min": "{cut_min_5}", "br": "{cut_brazil_peak}", "ru": "{cut_russia_peak}", "cn": "{cut_everest}"}, hud={"step": 5, "card": False})

beat("r5-brazil", "level", "Brazil climbs first. Pico da Neblina, its highest peak, tops out at {cut_brazil_peak}.",
     "Peaks", "Brazil's mountain rising out of the rainforest, its climber scrambling up",
     [("Brazil", "Brazil's climber starts up through the rainforest"),
      ("climbs", "Brazil's mountain rises under the climber"),
      ("Neblina", "mist rolls round the peak as it grows"),
      ("highest", "the climber reaches the top and plants Brazil's flag"),
      ("tops", "the peak stops far below the rope, its height on a sign")],
     ["medium", ("highest", "close")],
     ["brazil's mountain", "climber", "flag", "rainforest", "height sign"],
     round_=5, acts=[{"at": "climbs", "do": "grow", "who": "br"}, {"at": "neblina", "do": "mist", "who": "br"},
                     {"at": "highest", "do": "summit", "who": "br"}],
     fig={"min": "{cut_min_5}", "br": "{cut_brazil_peak}", "ru": "{cut_russia_peak}", "cn": "{cut_everest}"},
     hud={"card": {"name": "Brazil", "title": "BRAZIL", "sub": "Peak {cut_brazil_peak}"}})

beat("r5-russia", "level", "Russia goes up Mount Elbrus in the Caucasus, {cut_russia_peak} of rock and ice.",
     "Peaks", "Russia's snowy mountain rising fast, its climber pushing up the ice",
     [("Russia", "Brazil's peak sinks away as Russia's climber sets off"),
      ("Elbrus", "Russia's mountain shoots up, snow on its two summits"),
      ("Caucasus", "clouds tear past the slopes"),
      ("rock", "Russia's climber scrambles up the rock toward the summit"),
      ("ice", "the climber hacks up the last ice wall and plants Russia's flag")],
     ["medium", ("elbrus", "close")],
     ["russia's mountain", "climber", "flag", "snow", "clouds"],
     round_=5, acts=[{"at": "russia", "do": "sink", "who": "br"}, {"at": "elbrus", "do": "grow", "who": "ru"},
                     {"at": "caucasus", "do": "clouds"}, {"at": "rock", "do": "summit", "who": "ru"}],
     fig={"min": "{cut_min_5}", "br": "{cut_brazil_peak}", "ru": "{cut_russia_peak}", "cn": "{cut_everest}"},
     hud={"card": {"name": "Russia", "title": "RUSSIA", "sub": "Peak {cut_russia_peak}"}})

beat("r5-russia-miss", "level", "Is that enough? So close. Russia ends {cut_russia} below the rope, and the giant of the north cracks.",
     "Peaks", "close on the gap between Russia's summit and the rope line, then the mountain breaking",
     [("enough", "Russia's climber reaches up for the rope"),
      ("close", "the camera pushes in on the gap between the summit and the rope"),
      ("ends", "a tape drops from the rope to the summit, the gap on its sign"),
      ("rope", "the climber jumps and can't reach it"),
      ("giant", "the mountain shakes"),
      ("cracks", "Russia's mountain cracks and crumbles, the flag tipping")],
     ["close", ("ends", "extreme")],
     ["russia's summit", "rope line", "gap tape", "climber"],
     round_=5, acts=[{"at": "ends", "do": "gap", "who": "ru"}, {"at": "rope", "do": "jump", "who": "ru"},
                     {"at": "giant", "do": "shake", "who": "ru"}, {"at": "cracks", "do": "crumble", "who": "ru"}],
     fig={"min": "{cut_min_5}", "br": "{cut_brazil_peak}", "ru": "{cut_russia_peak}", "cn": "{cut_everest}", "miss": "{cut_russia}"},
     hud={"card": {"name": "Russia", "title": "RUSSIA", "sub": "{cut_russia} short"}})

beat("r5-china", "level", "Then China. On its border with Nepal stands Mount Everest, {cut_everest}, the highest point on Earth.",
     "Peaks", "China's mountain rising past every cloud, through the rope line, to the top of the world",
     [("China", "China's climber steps up to the last mountain"),
      ("border", "the mountain starts to rise, a border post on its ridge"),
      ("Everest", "Everest shoots up past the clouds"),
      ("highest", "it breaks through the rope line"),
      ("point", "the clouds part round the summit"),
      ("Earth", "the climber plants China's flag on the summit, the sky turning gold")],
     ["medium", ("earth", "close")],
     ["china's mountain", "climber", "flag", "rope line", "border post"],
     round_=5, acts=[{"at": "border", "do": "grow", "who": "cn", "k": 0.4}, {"at": "everest", "do": "grow", "who": "cn"},
                     {"at": "highest", "do": "snap"}, {"at": "point", "do": "clouds"}, {"at": "earth", "do": "summit", "who": "cn"}],
     fig={"min": "{cut_min_5}", "br": "{cut_brazil_peak}", "ru": "{cut_russia_peak}", "cn": "{cut_everest}"},
     hud={"card": {"name": "China", "title": "CHINA", "sub": "Peak {cut_everest}"}})

beat("payoff", "payoff", "China is the last country standing, saved not by its people or its size, but by the top of the world.",
     "Survivor", "the world map with only China left on it, glowing, its mountain on its southern edge",
     [("China", "the map drops back into place, empty except for China"),
      ("standing", "China puffs up, proud, a gold halo round it"),
      ("people", "its crowd of dots swirls inside it"),
      ("size", "a tape wraps round it"),
      ("top", "Everest pushes up on its southern edge, its flag waving")],
     ["wide", ("standing", "medium"), ("top", "close")],
     ["world map", "china", "crowd", "tape", "everest"],
     round_=6, cams=[cam(None, c=[60, 25], s=330), cam("standing", fit=["China"], pad=180), cam("top", c=[87, 29], s=1400)],
     acts=[{"at": None, "do": "only", "names": ["China"]}, {"at": "standing", "do": "hi", "names": ["China"]}, plate("standing", "China", dy=-170),
           {"at": "people", "do": "crowd", "name": "China", "n": 120}, {"at": "size", "do": "wrap", "name": "China"},
           {"at": "top", "do": "peak", "ll": [86.9, 27.99], "fig": "everest"}],
     fig={"everest": "{cut_everest}"}, hud={"count": "{cut_survivors}", "card": {"name": "China", "title": "CHINA", "sub": "Last country standing"}})

beat("loop", "level", "Now every country comes back. Which round did yours fall in? Tell us below.",
     "Survivor", "every country rising back onto the map, gold again, ready for round one",
     [("Now", "the camera pulls back over the world"),
      ("every", "every country rises back up out of the sea onto the map"),
      ("back", "their faces pop back on, calm again"),
      ("Which", "a magnifying glass sweeps over the map"),
      ("round", "the round one token swings back in, the game about to start again"),
      ("Tell", "every country turns to look at the viewer")],
     ["medium", ("every", "wide")],
     ["world map", "every country", "magnifying glass", "round one token"],
     round_=6, cams=[cam(None, c=[60, 25], s=500), cam("every", c=[10, 20], s=300)],
     acts=[{"at": "every", "do": "back"},
           {"at": "which", "do": "glass", "via": [[-100, 45], [10, 50], [78, 22]], "dur": 50},
           {"at": "round", "do": "tokens", "dur": 20}],
     hud={"count": "{cut_start}", "card": False})

beats.append({"id": "end", "scene": "end", "role": "end", "params": {
    "cta": "Which round did your country fall in? Say it below", "follow": "Follow for more maps",
    "assumption": "Rounds use the CIA World Factbook's final edition; countries with all five numbers",
    "backdrop": "last"}})

# names each round's sweep must leave for its later beats: the sweep takes the rest
for r in range(1, 6):
    rb = [b for b in beats if (b.get("params") or {}).get("board", {}).get("round") == r]
    named = cracked[r]
    for i, b in enumerate(rb):
        later = [n for bb in rb[i + 1:] for a in bb["params"]["acts"] if a.get("do") == "crack" for n in a["names"]]
        for a in b["params"]["acts"]:
            if a.get("do") == "sweep":
                a["keep"] = later
H = {"br": "@cut.pick_brazil_peak", "ru": "@cut.pick_russia_peak", "cn": "@cut.pick_everest", "line": "@cut.min_5"}
PK = {
    "turn": ({"br": 0.12, "ru": 0.12, "cn": 0.12, "flags": 1}, [{"at": None, "x": 960, "y": 600, "z": 1.0}, {"at": "high", "x": 980, "y": 560, "z": 1.1}]),
    "r5-rule": ({"br": 0.2, "ru": 0.2, "cn": 0.2, "rope": 1, "flags": 1}, [{"at": None, "x": 960, "y": 560, "z": 1.0}, {"at": "highest", "x": 1000, "y": 600, "z": 1.12}]),
    "r5-brazil": ({"br": 0.3, "ru": 0.3, "cn": 0.3, "rope": 1, "climbers": 1, "flags": 1}, [{"at": None, "x": 1380, "y": 680, "z": 1.15}, {"at": "highest", "x": 1420, "y": 620, "z": 1.3}]),
    "r5-russia": ({"br": 1, "ru": 0.3, "cn": 0.3, "rope": 1, "climbers": 1, "flags": 1, "top": ["br"]}, [{"at": None, "x": 1200, "y": 620, "z": 1.12}, {"at": "elbrus", "x": 1120, "y": 500, "z": 1.3}]),
    "r5-russia-miss": ({"ru": 1, "cn": 0.3, "rope": 1, "climbers": 1, "flags": 1, "top": ["ru"], "gone": ["br"]}, [{"at": None, "x": 1120, "y": 440, "z": 1.3}, {"at": "cracks", "x": 1000, "y": 560, "z": 1.1}]),
    "r5-china": ({"cn": 0.3, "rope": 1, "climbers": 1, "flags": 1, "gone": ["br", "ru"]}, [{"at": None, "x": 760, "y": 620, "z": 1.15}, {"at": "everest", "x": 860, "y": 520, "z": 1.0}, {"at": "earth", "x": 680, "y": 300, "z": 1.3}]),
}
for b in beats:
    if (b.get("params") or {}).get("component") == "Peaks":
        b["params"]["heights"] = H
        st, pc = PK[b["id"]]
        b["params"]["start"] = st
        b["params"]["pcam"] = pc
    for n in named:
        assert n in OUT[r], (r, n)

maths = [{"name": "cut", "kind": "elimination",
          "rounds": [{"table": k, "min": th} for k, th in RULES],
          "picks": {"everest": ["highest_point", "China"], "russia_peak": ["highest_point", "Russia"],
                    "brazil_peak": ["highest_point", "Brazil"], "algeria_coast": ["coastline", "Algeria"],
                    "nigeria_coast": ["coastline", "Nigeria"], "drc_coast": ["coastline", "Dem. Rep. Congo"],
                    "us_nb": ["neighbours", "United States of America"], "mexico_nb": ["neighbours", "Mexico"],
                    "india_nb": ["neighbours", "India"], "indonesia_nb": ["neighbours", "Indonesia"],
                    "iran_nb": ["neighbours", "Iran"], "brazil_nb": ["neighbours", "Brazil"], "china_nb": ["neighbours", "China"]},
          "misses": {"algeria": [2, "Algeria"], "libya": [1, "Libya"], "egypt": [3, "Egypt"], "iran": [4, "Iran"],
                     "russia": [5, "Russia"]}}]

script = {
    "template": "long_story", "format": "long", "id": VID, "seed": 214111,
    "title": "Every Country vs 5 Real Map Rules: Only 1 Survives", "story": "long_elimination",
    "currency": "USD", "style": {"palette": "ember", "genre": "explorer", "key": "D", "bpm": 76},
    "feed_id": "2026-12-08-five-real-map-rules", "hook_style": "challenge",
    "cta": "Which round did your country fall in? Say it below", "shape": "the-race",
    "structure": {"progress": {"kind": "rounds", "steps": ["People", "Coastline", "Land", "Neighbours", "Highest point"], "label": "LEFT"}},
    "tables": [{k: t[k] for k in ("name", "label", "unit", "as_of", "source", "url", "values", "factbook")} for t in TABLES],
    "maths": maths, "beats": beats,
    "studied_skip": "an elimination on sourced tables: the study's rules for this format (HUD, faces, insets) are built into the elimination kit",
}
out = CH / "videos" / VID / "script.json"
old = json.loads(out.read_text()) if out.exists() else {}
for k in ("thumbnail", "thumbnails", "thumbnail_pick", "narrator", "experimentWaivers"):
    if k in old:
        script[k] = old[k]
out.write_text(json.dumps(script, ensure_ascii=False, indent=1) + "\n")
words = sum(len(b.get("say", "").split()) for b in beats)
print("beats", len(beats), "words", words, "moments", sum(len(b["params"].get("moments", [])) for b in beats if b["scene"] == "directed"))
