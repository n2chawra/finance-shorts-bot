# Champion recipe: India Maps

The writer and the director follow this over the shared prompts' defaults (which use English money stories and other
lengths as examples). The hard rules do not change: true, sourced facts; figures from code or from a sourced `facts`
entry; one narrator; captions of every word; India's official map only (profile.md).

Repositioned 2026-12-08 (owner-approved, `research/repositioning-2026-12-08.md`): pop maps for adults 18–35, six
pillars, no school or GK lists. The weekly loop still changes this recipe one tested change at a time.

## The story

- **One map, one question.** Every Short asks one question an adult would argue about and answers it on the map.
- **Topic kinds** (`research/formats.json` ids; 14 Shorts a week, so per 14). **Strict since 2026-12-21**, only the
  owner changes the mix; **mix of 2026-12-21 evening** (owner, after a live YouTube demand check and the first
  Instagram day; `formats.json` `mixNote`): `every_state` 4, `what_if_swap` 3, `india_and_world` 3,
  `borders_strategy` 2, `size_battle` 2; every other kind below is mix 0 and stays only as reference.
  - **Pop "every state" maps, a numbered series** (`every_state`, 4 in 14): **pop subjects only** (`formats.json`
    `fame: ["famous"]`, enforced by check-plan): famous food and sweets, famous people (the richest, singers, actors,
    freedom fighters, as Commons photo stickers), brands born there, money and prices, dry states, what each state
    gave India. Never an official symbol, legislature, court, capital, code or GK list: those flopped (median 483).
  - **What-if and scale** (5 in 14): `what_if_swap` 3 (India swaps places with Chile, the USA, Japan) and
    `size_battle` 2 (how many Indias fit in Russia, India against whole continents).
  - **Borders and strategy** (`borders_strategy`, 2 in 14): strange or vital places: Chicken's Neck, Kachchatheevu,
    Longwa, the 2015 enclave swap, Tripura's three Bangladesh sides, the Andamans and Malacca, the Brahmaputra dam.
  - **India against the world** (3 in 14): `india_and_world` 3 (what ₹500 buys in five countries, a state as big as
    a whole country, where brands come from); `state_vs_country` 0.
  - **India through time** (`india_through_time`, 0 in 14): empires then and now over today's map, 1947's 565
    princely states against today. `state_formation` 0.
  - **Debates told safely** (`sensitive_debate`, 0 in 14): delimitation seats, tax given and got back, richest and
    poorest per person, state debt, inter-state disputes, neighbour disputes with India's official position,
    Hindi and non-Hindi states, the fertility gap, renamed cities. Told by profile.md "Sensitive topics".
- **Stopped** (profile.md): official symbols, legislatures and courts, latitude lines, culture-syllabus lists, rail
  routes, capitals or formation dates on their own. Topics of those kinds still in the feed are skipped.
- **True:** every label and figure is sourced. An every-state video's labels come from the topic's `items` (one
  source per list), never typed from memory; a state the source lacks is left grey, never guessed.

### Numbered series

- A recurring every-state subject is a series: the title ends with its series tag and the next number, counted from
  the channel's history ("Har State Ka Famous Khana 🗺️ (Har State Ka #3)"; a sweet, a brand and a richest-person map
  are each the next number of the one "Har State Ka" series). The first line still asks the question; the number
  is never spoken in the first 2 s.
- The last line asks which subject comes next ("अगला नंबर: हर स्टेट की फेमस मिठाई?") instead of a bare comment ask.

### How a what-if is told (`what_if_swap`)

- The premise is a question: the title and the first line say "agar" / "अगर…", and a "काल्पनिक" (hypothetical) tag
  sits on the map from the first second until India flies home.
- Only what geometry and sourced figures say changes: the latitudes and sourced climate zones India would span,
  the coast it would have, the neighbours it would touch, how many of the other country fit in India (by code).
  No imagined wars, economies, weather events or people's reactions.
- No English "imagine", "suppose", "hypothetical" or "let's say" in a spoken line (the story check fails them); say
  it in Hindi ("अगर… तो").
- India's official outline moves whole, at true (equal-area) scale.

### How a debate is told (`sensitive_debate`, and any border dispute)

- **Title**: a question that names the subject, never an accusation ("Delimitation: kis state ki kitni seatein
  badhengi?").
- **Order**: the question → the rule that decides it, dated (the formula, the Commission, the treaty, the award) →
  side A's official figure on its map label → side B's official figure on its label → the turn (the figure both
  sides agree on, or the one nobody quotes) → the payoff, the most surprising official number said flat →
  "आपकी राय?" and the loop.
- Both sides lit on the map in two neutral colours of equal weight (never red for one side), each with its own
  figure on a label and its source line.
- A neighbour's claim is said as its claim, dated; India's official position as the MEA states it. The map is
  always India's official map; a neighbour's map is described, never drawn.
- No party, leader, religion, caste, court prediction or adjective that judges a side. The fact reviewer fails a
  script that takes a side (profile.md).

## The first second

- **Frame 0 is India on the map**, already lit where the story is: the state or place in the title already
  painted, all of India waiting to be filled for an every-state video, India lifting off for a swap, both sides
  lit for a debate. Never a title card, never a person.
- The **first line is the title's question**, under 12 words, in Hindi ("हर स्टेट का सबसे फेमस खाना क्या है?");
  the state, place or subject named within 1 s.
- No figure in the first 2 s. Before beat 3 a figure is only a short "×", per cent or ratio that raises the stakes,
  on a label on the map; a year, an exact km² or a long count waits for beat 3 or later and sits on a label, never
  spoken in full in beat 2 (see "The first ten seconds").
- Talk to the viewer once ("आपका स्टेट कौन-सा है?").
- **Titles** name a place, a state, a person, a brand or a figure (check-plan needs a name or a figure), as a
  question.

## The first ten seconds (owner, 2026-12-21)

On 46 Shorts **52.5% stayed to watch** (47.5% swiped in the first second), then **38% of those who stayed left
between 4 and 10 s**, on beat 2, the fall starting at 5 s on nearly every Short. The voice is not the cause (Parler
Shorts held better at 4-10 s than Kokoro ones). The story editor tests the first ten seconds of every Short
(`generator/prompts/story_editor.md` "The first ten seconds"), the director builds them (`prompts/director.md`) and
QA checks the frames (check 6c).

**The hook line**
- **The surprise is in the first four words.** Hindi puts the verb last, so a hook that saves its point for the end
  lands it at 3-4 s, after viewers have decided. "चिली भारत से लंबा है, फिर भी भारत से बहुत छोटा।" (70%, our best)
  says the odd thing at once; "महाराष्ट्र के पास कानून का दूसरा सदन है…" (34%) says nothing in its first words.
- **At most two names**: India and one big name (a country, a person, a river). Three or more names at once
  averaged 49%: "यूपी, एमपी, महाराष्ट्र, तीनों…" (37%), "मणिपुर, मेघालय और त्रिपुरा…" (47%), "मेक्सिको और सेंट्रल
  अमेरिका…" (36%). Hooks with one big world name averaged 55%, hooks with only Indian states 50%.
- **A contrast, a paradox or an action already happening**, with the question left open: "X, फिर भी Y" ("साउथ
  कोरिया छोटा, फिर भी ज़्यादा भीड़ कैसे?" 66%), an action under way ("केरलम उठाकर रूस पर बिछाइए, गिनती रुकेगी नहीं।"
  62%), a famous name with a twist ("महाराष्ट्र के मुकेश अंबानी, अब भारत में नंबर वन नहीं रहे।" 61%), real stakes for
  India ("गंगा का कितना पानी बांग्लादेश, कितना भारत?" 63%).
- **Never the answer**: "यूपी, एमपी, महाराष्ट्र, तीनों यूरोप के देशों जितने।" (37%) says the whole point. **Never a
  school-GK fact**: the second house, number-plate codes, the High Court, the Tropic of Cancer, the sunrise clock were
  our worst (34-43%).

**Frame 0**
- **Two clean shapes or one oddity, big and readable on a phone**, the answer not yet shown: Chile tall and thin
  next to India (70%). Never a pile of flags and shapes (Mexico and all of Central America already laid over India,
  36%; India with three state tags plus the UK, Poland and Italy around it, 37%), never text chips standing for the
  story ("विधान सभा / विधान परिषद", 34%).

**Beat 2 (about 4-9 s)** moves the hook's question, on the hook's own picture. On 46 Shorts, beat 2s that did kept
67% of the 4 s audience at 10 s; the 31 that didn't kept 59%, and all 9 of the worst were among them. Three moves:
- **act**: the experiment starts: "इंडोनेशिया अकेला ही, भारत का 58% ढक लेता है।" (81% kept), "अगर साउथ कोरिया भारत की
  जगह आ जाए…" (82%), Algeria lifted onto India (63%).
- **bigger**: the hook's thing grows or gets stranger (Ambani at "नंबर दो पर" before Adani is named, 80%).
- **sharpen**: a new piece that makes the question harder to leave ("जवाब, इन दोनों में से कोई नहीं।", 70%).
Beat 2 never:
- **answers** the question: "सबसे पतली जगह पर, बस 22 km के आसपास।", "बंगाल के रसगुल्ले को जीआई टैग मिला, 2017 में।";
- **opens on a year or background** (the worst, 58% kept): "1972 की जनवरी, एक ही सुबह, ये 3 पूरे स्टेट बन गए।" (41%,
  our worst), "राजधानी पाटलिपुत्र, यानी आज का पटना…";
- **reads out a long figure**: spoken in Hindi, "38,863 km², और भूटान की 38,390 km²" takes seconds and answers the
  question too (46%). A figure in beat 2 is only a short "×", per cent or ratio that raises the stakes; the exact km²
  stays on a label or sign;
- **starts a list with item one** ("1950 में यूनाइटेड प्रोविंसेज़ बना उत्तर प्रदेश।", "चलिए, उत्तर से।"): a list format
  still sharpens the question first.
**The answer waits**: no earlier than beat 4 and the script's second half. Beat 3 adds the next piece, never the answer.

Per format:
- **size_battle**: beat 2 drops the first shape onto India (or India onto the other side) and a running share
  starts; never the two areas read out.
- **india_and_world**: beat 2 puts the first comparison on the map (the first country's tag lands, the first line
  runs out from India); never the rule or the source read first.
- **what_if_swap**: beat 2 has India already flying to its new place and the first thing that changes lands (a
  latitude, a coast, a neighbour); never where India is today.

## Length and pace

- **25–50 seconds** (every-state fills and debates up to 50; the others 25–40). Narration by Indic Parler-TTS, speaker
  Rohit (owner, 2026-12-09; `channel.json` `voices`); `voiceSpeed` does not apply to it.
- Every-state: a new state every 1–2 seconds on its own spoken label, in a route across the map (north to south,
  or a loop); one surprising state gets a longer beat. The others: a new map change every 2–3 seconds.
- The payoff is the most surprising fact, near the end; then the map pulls back and the last line loops to frame 0
  or asks "aapka state?" / the next series number.

## The look (our own, research/2026-11-24 build spec)

- **The map is the whole stage**: `IndiaMap` (`remotion/src/flat/india.tsx`) on the shaded-relief base, the world
  outside India dimmed, India a pale paper sheet with white state lines. No rooms, no characters standing around.
- **A state is made on screen on its word**: its outline draws (`draw`), the colour brushes in from a point
  (`paint`), it lifts off the sheet with its shadow (`lift`), a bright line runs round its border (`trace`). Painted
  states stay painted: an every-state video ends on a full map.
- **Labels on the map**: `StateTag` pills in Devanagari (state names, the item: "लिट्टी चोखा", "₹94"); a big year
  label on a key date; Commons photos as die-cut stickers dropping onto a state (a dish, a person's photo head, a
  monument), with the credit in the description.
- **Camera**: push in from all of India to the state or place, pull back to show the result, follow a route; at
  least three shot sizes (all India, a region, one state or place).
- **Every video its own device**, one per kind: the fill-up route (every state); India lifting and landing in the
  other country's place, with the "काल्पनिक" tag (what-if swap); shapes dropping into one outline with a running
  count (size battle); the zoom to the corridor, strait or village with its measure on a sign (borders); the old
  extent drawn over today's official India with the year on a label (through time); the map split in two lit
  sides with a figure each (debate); the straight line or the price tags across countries (India and the world).
  Never the same device and palette two videos running.
- **Colour**: one strong colour per state from the palette, never two neighbours the same; the subject state in the
  brightest tone; text white on ink pills, Devanagari in Poppins. A debate's two sides in two neutral tones of
  equal weight.
- **Future look challenger** (weekly loop, not the champion): cartoon country characters in a size battle
  (countryball-style faces on the country shapes; the 1.2M/945K/857K size battles on a 6.9K-subscriber channel use
  them). India's character is always India's official outline. Queued in `cycle/backlog.json`
  (`im-country-characters`); nothing to build until the loop picks it.

## Words

- Everyday spoken Hindi, short sentences, common English words in Devanagari (स्टेट, मैप, बॉर्डर).
- Numbers only from placeholders, spoken as Hindi words by code; years the Hindi way (उन्नीस सौ छप्पन).
- No "क्या आप जानते हैं" as a first line more than once in five videos.
- Adults, not students: no "exam mein aayega", "yaad kar lo", "GK", "UPSC" in a title, line or hashtag.

## Sound

- The channel's own beds (`tanpura` for every-state and India-and-world, `monsoon` for history, borders and
  debates), about 25 dB under the voice; a whoosh on every camera move and paint-in, a low hit on the key date and
  the payoff, about 12 effects a minute; a short drop before the payoff.

## The line people pass on (owner, 2026-12-25)

Every Short has the script's `share` line (`generator/prompts/writer.md` "A line people pass on"). On this channel the person
it names is someone from the state, city or side in the video: "जिसका दोस्त त्रिपुरा से है, वो ये रास्ता जानता है।" Affection or surprise, never
mocking a state. In spoken Hindi, never "share karo" or "comment karo".
