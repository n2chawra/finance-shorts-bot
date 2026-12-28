# Geography, maps & geopolitical mysteries

**Who it's for.** Curious viewers anywhere in the world who like a map that explains something: why a
country has a strange shape, why a border runs where it does, what would happen if the world changed.
English, global. Most of them are not students; they watch for the "huh, I never knew that" moment.

**What it covers.** Why countries, borders, resources and the world economy work the way they do,
told through places and drawn on the map. Since 2026-12-08 (owner; 40 Shorts of one kind, "one place, one
question", all stopped at about 1,000-1,400 views) the channel tells several kinds, each a format in
`research/formats.json` with its own share of every 14 Shorts and its own length. **Strict since 2026-12-21**
(owner: only the owner changes the mix; mix of that evening, after a live YouTube demand check): maps through time 5,
what if world 4 ("what if every country ___" only), map experiments 3, every continent 1, flag lookalikes 1 in every 14. Every other kind below is mix 0 and stays only as reference.

- **Map experiments** (3 in 14; our best new Short and the niche's strongest family): "Can countries ___?", one physical rule applied to every country (roll down a
  hill, float, balance on a pin, survive an earthquake), simulated in code, a winner at the end.
- **Every country on one map: find yours** (0): each country coloured by one sourced value, the viewer
  finds their own.
- **Shape play** (0): what a country's outline looks like or does (a chicken made of countries, the most
  perfect circle; our own devices, never another channel's "every part of this ___" series).
- **Why a place is shaped or placed like that** (0) and **what if one rule changed the whole world** (4, "what if every country ___" only):
  the old two, now only famous, odd places and whole-world rules, at 45-65 s (14 channels have a 100K+ Short in why-shaped;
  ours stalled on length and the explainer style, not the topic). They are the channel's floor (~1,100 views).
- **The biggest or most ___ of every continent** (1, true-size comparisons too), **how a map changed over time** (5), and
  **wars and empires told through the map** (0; were 3 in 14 at most, all four kinds together): alternate history,
  why a place is fought over, the map decides (two powers that never fought), empires and conquest.
  Military geography (bases, chokepoints, no-fly zones, routes) from public, sourced facts.
- Trials (1 in 14, flags only): why a place is called that and a journey at true scale are 0; flag lookalikes 1.

The mix counts only Shorts made from 9 Dec 2026 (`mixSince`), so the proven formats run from day one; a format
whose first 3 Shorts all stay under 700 views at 48 h pauses at once (`earlyStop`, owner 2026-12-08: "I don't
want my views to go down"); off for the three final formats since 2026-12-21 (`earlyStopOverride`).

Resources and the economy are told as place stories ("why is a desert country rich?"), not economics
lessons; money and control stories score worst and are retired as a format.

**What it never covers.** A war happening now as news or as a prediction; who would win a real war;
taking a side; death tolls; nuclear doom; religious or ethnic conflict maps; weapons hitting people (the
pictures are maps); a disputed area drawn as one side's; conspiracy theories; anything about a private
person; sports and celebrity topics that only use a map as decoration; breaking news for its own sake.

**Where facts come from.** Every figure and claim is sourced (CLAUDE.md, sourced facts): national
statistics offices, the CIA World Factbook, the World Bank, the UN, Britannica, peer-reviewed or
official sources for history; SIPRI, the IISS Military Balance and governments' own
figures for anything military; Natural Earth (public domain) for map shapes. A claim that rests on
reports ("according to multiple reports") is attributed on screen. Figures are simple: areas,
distances, populations, dates, counts; no financial advice.

**The rules of its field.** Maps are simplified and say so. Historical events are told as historians
agree on them; where they don't, the video says so. Real people appear as photo heads on our cartoon bodies
and never speak. No footage, no faces on camera. Wars and conflicts (owner, 2026-12-08):
- **Through the map only**: wars, empires and conflicts are told as what the map shows (terrain, seas,
  distance, borders, routes, who held what when). Never as news of a war happening now, never as a
  prediction, never "X wins"; no side is taken, no death toll is given, no nuclear doom.
- **A disputed area** is drawn with each side's claim, each labelled "claimed by X" and sourced (the plan's
  `topic.claims`); never one side's map as the truth, never left unlabelled. A map that only passes through
  a disputed area may leave it out (`hide`).
- **Thought experiments say so**: alternate history and "the map decides" say in the first lines and on
  screen that this is a thought experiment.
- **Military figures** (troops, ships, aircraft, bases, spending) only as sourced facts from SIPRI, the IISS
  Military Balance or an official government source.
- **Words stay neutral**: the place names and terms each side and the UN use, no loaded words (invaded,
  liberated, occupied, terrorist) except as the UN's own term or a source's quote,
  attributed.

**How it looks and sounds.** Flat political maps with small cartoon characters doing something in each
place, figures on signs and labels, a camera that pushes in, pulls out and follows routes; one British
narrator (`bm_george`), about 185 words a minute; 15-65 s by format (`research/formats.json` `length`).

**Long videos** (owner, 2026-12-08; `research/long-2026-12-08.md`; changed 2026-12-21). Three a week, out Tue, Thu and Sat (owner, 2026-12-24; two from 2026-12-21 to then),
4-6 min, **only border histories** (`long_map_history`: how a country's borders got their shape; owner, 2026-12-28, "keep only 1
best category, find it using facebook views"). Facebook plays per long video: border histories 5,277, 4,449 and 3,173; world rule 1,346 and 210; elimination 195 and 9. Elimination and
world-rule videos are retired. **No Shorts are made on this channel since 2026-12-28** (`dailyVideoTarget` 0). **Scout's demand rule on this channel**: a long topic's reference may be a video of the
country-evolution family in the 2026-12-08 scan (with its views, subscribers and URL in `demand`, `demand_family` naming the family)
instead of a 500K+ video, as long as the family still holds: before adding a topic, Scout re-checks the family in the
week's market data (`git show origin/market-data:geography-maps-geopolitical-mysteries/market.json`, `long`) and a
YouTube search filtered to this month, and records it in `demand_check` ("market 2026-12-15: 7 of 9 new country-evolution
videos past 10K"). When most of the family's recent videos no longer pass 10K, it says so in its report and still
keeps the feed filled (our own Facebook plays carry this format). Other channels keep Scout's 500K rule. The stop rule (`longStop`): a long video under 1,000
impressions or 3% click-through at 7 days kills its topic, and Scout never proposes that format's same angle again
(`state --format long` → `long_stop.killed`),
unless it got 1,000+ Facebook plays (`minFacebookPlays`, owner 2026-12-28): this channel is judged on Facebook. The pause (none of the first 4 past 2,000 views at 7 days) is off since
2026-12-21 (owner: the long videos go on; three a week since 2026-12-24).
