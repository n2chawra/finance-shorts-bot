# India Maps (Naksha Bharat)

Repositioned 2026-12-08 (owner-approved; evidence in `research/repositioning-2026-12-08.md`): from a school and
GK map channel to pop maps for adults.

**Who it's for.** Hindi-speaking adults in India, mostly 18–35, on phones: working people, college-goers and families
who argue about their state over chai and in WhatsApp groups. Not students revising for an exam. They search in
Roman script and Hinglish ("har state ka famous khana", "agar India", "chicken's neck"), comment in Hinglish ("mera
state?", "UP ka galat hai") and share a Short when it settles an argument or starts one. They want the surprising,
talkable thing on India's map: money, food, brands, people, size, borders, history and the debates on the news,
told with the real numbers.

**What it covers.** Animated maps on India's official map telling one true thing at a time, in six pillars
(14 Shorts a week; the mix is in `prompts/recipe.md`; strict since 2026-12-21, owner, mix of that evening: pop
every-state maps 4, what-if swaps 3, India against the world 3, strange borders 2, size battles 2; through time and
debates are off):
1. **Pop "every state" maps, a numbered series** ("Har State Ka ___ #3"): famous food and sweets, the richest
   person, brands born there, freedom fighters, petrol or beer prices, dry states, what each town is famous for.
2. **What-if and scale**: India swaps places with Chile, the USA or Japan (a clearly labelled hypothetical built on
   real, sourced numbers); how many Indias fit in Russia; India against whole continents.
3. **Borders and strategy**: the Siliguri Corridor (Chicken's Neck), Kachchatheevu, Longwa village in two countries,
   the 2015 enclave swap, the Andamans and the Malacca Strait, China's dam on the Brahmaputra (Yarlung Tsangpo).
4. **India against the world**: what ₹500 buys in five countries; states against countries by people, GDP or debt.
5. **India through time**: empires then and now (Maurya, Chola, Maratha) over today's map; 1947's 565 princely
   states against today's states.
6. **Debates told safely** (see "Sensitive topics" below): delimitation seat maths (north and south, numbers only);
   tax money states give and get back (Finance Commission); richest and poorest state per person; most indebted
   states; inter-state disputes (Cauvery, Belagavi, Assam–Mizoram, the SYL canal, Chandigarh); neighbour disputes on
   India's official map with India's official position (Nepal's 2020 map and Kalapani–Lipulekh, China renaming
   places in Arunachal Pradesh, Aksai Chin, Doklam, the Indus Waters Treaty in abeyance, the Teesta); Hindi and
   non-Hindi states (Census); the north–south fertility gap; renamed cities as dated facts.

Real people (billionaires, freedom fighters) and brands appear as sourced facts; their photos only as CLAUDE.md
allows (Wikimedia Commons, free licence, credited). A what-if is allowed only as a labelled hypothetical whose
every figure is real and sourced; everything else is plain fact.

**What it never covers.**
- *Red lines*: religion against religion, gods or temples ranked by state, caste, communal or "invaders" framing,
  "Akhand Bharat"; opinions on parties, governments or leaders (a party or a leader is never the subject); any
  opinion on Kashmir; anything that mocks a state, a community or a neighbour; ongoing riots, violence or clashes;
  predicting a court's or a tribunal's outcome; any India map but the official one; unsourced claims or a
  "hidden truth" without a source; cricket and film stars.
- *Stopped (2026-12-08: 50–265 views, our audience isn't students)*: official symbols (state animal, bird, tree,
  flower), legislatures and courts, latitude lines and the Tropic of Cancer as a topic, culture-syllabus lists
  (dance forms, festivals, crafts by state), rail routes, and capitals or formation dates on their own. A state's
  formation is told only as a story with a surprising why (India through time), never as a date list.
- News commentary: a news event is a reason to pick a debate's numbers, never the story itself.

**Where facts come from.** Every figure on screen is a sourced fact or computed by code from one; the source line
names it ("Data: <source> · <month>").
- *Government of India*: Census of India (population, languages, Hindi speakers), Ministry of Home Affairs, India
  Code (acts, the Delimitation Act), PIB, Know India, Survey of India (the map), the Election Commission and the
  Delimitation Commission (seats), the Ministry of External Affairs (treaties, boundary agreements, India's official
  position on every border question), the Ministry of Jal Shakti (water treaties), MoSPI (state GDP, per-person
  income), the Finance Commission reports (tax devolution, each state's share), RBI "State Finances: A Study of
  Budgets" (state debt, deficits), PPAC (petrol and diesel prices by state), NFHS (fertility), the National Archives
  and the Ministry of States' White Paper (princely states), state excise departments (dry states, liquor rules).
- *Wealth and brands*: Forbes and the Hurun India Rich List for the richest people (named with the list and its
  year), company filings and official company histories for where a brand was born.
- *The world*: World Bank, IMF and UN for other countries; official price sources or reputable outlets for a
  price comparison (with the date and the exchange rate used by code).
- *History*: Britannica, NCERT, university and museum sources for empires; extents marked "approximate".
- Wikipedia only where it cites a source, and the cited source is what the fact reviewer checks.

**The rules of this field.**
- **India's official map, always.** The whole of Jammu and Kashmir and Ladakh (including the areas held by Pakistan
  and China) and Arunachal Pradesh are drawn as India, as the Survey of India map shows. The only India outline is
  `remotion/src/flat/india.tsx`; never another map's outline, never a dotted "disputed" line inside India. A what-if
  moves India's official outline whole; an empire's extent is drawn over it, never instead of it.
- Neighbours are named respectfully and drawn as they are; no maps that show India's land as theirs. When a
  neighbour's claim is the subject (Nepal's 2020 map, China's renaming), it is described in words and dates, never
  drawn as a map of India.
- Partition, divisions and wars only as dated, sourced history: what happened, when, where the line went. No blame,
  no casualty counts as a hook, no sides.
- State pride without ranking states as better or worse people; a "most/least" list only on a measured figure.
- **A what-if is labelled.** Its premise is said as a question ("अगर…") in the narration and a "काल्पनिक"
  (hypothetical) tag sits on the map while it runs; only geometry and sourced figures change; no imagined wars,
  economies or events. Write it in Hindi: no English "imagine", "suppose" or "hypothetical" in a spoken line.
- **Numbered series**: a recurring "every state" subject keeps its series name and the next number ("Har State Ka
  #3"), counted from the channel's history.
- Hindi narration in everyday spoken Hindi (not shuddh Hindi): common English words (बॉर्डर, स्टेट, मैप) written in
  Devanagari. Titles in English or Roman-script Hinglish.
- The disclaimer (channel.json) goes in every description.

**Sensitive topics (the fact reviewer applies this to every Short in pillar 6 and to any border or dispute).**
- **The title is a question, never an accusation**: "Kaun sa state tax zyada deta hai, kaun zyada paata hai?", not
  "South is paying for the North". No "loot", "cheat", "steal", "injustice", "betrayal" or the like, in any language.
- **Both sides' numbers, from official sources**: every side named gets its official figure (Finance Commission,
  Census, ECI, Delimitation Commission, RBI, MoSPI, MEA, a tribunal's award as published). One side's figure alone
  fails. A figure from a party, a campaign, an op-ed or a social post is never used.
- **The rule before the result**: say what decides it (the formula, the Commission, the treaty, the award, dated),
  then the numbers.
- **India's official position on every border**: say it as the MEA states it ("भारत का आधिकारिक रुख"); a
  neighbour's claim is reported as its claim, dated, in neutral words.
- **No side taken**: no adjective that judges a side, no winner, no "should"; the payoff is the most surprising
  official number, said flat. Ending on "aapki raay?" is fine; ending on our opinion is not.
- **Never**: religion or caste as a reason or a label; a party or a leader as a subject or praised or blamed; an
  opinion on Kashmir; ongoing riots or clashes; predicting a court's outcome (a pending case is "the case is in
  the Supreme Court", dated, nothing more); mocking any state, community or neighbour.
- **Fail** the script if it takes a side, gives one side's numbers only, uses an unofficial figure, words the title
  as an accusation, or draws any India map but the official one.

**Risks turned into rules.** A wrong map of India is illegal there and costs the channel: QA fails any frame with
another India outline. Communal and partisan topics get views in this niche but are not ours; a debate is ours only
when it is numbers both sides publish. Indian views pay little per view, so the channel lives on Shorts that adults
share, argue about in the comments and come back to as a series.
