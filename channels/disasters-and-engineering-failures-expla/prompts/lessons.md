# Lessons from our own videos

Each lesson is a mistake that cost viewers, written by the reviewer (agents/reviewer.md) from where viewers
left. The writer follows them and QA enforces them. A new channel starts with channel #1's general ones.

## 0. The second beat moves from its first word, on the whole thing (reviewer, 2026-11-25; raised 2026-11-28, 2026-12-02, 2026-12-05, 2026-12-09)
**Owner, 2026-12-10: the fix is now the recipe's rule** (`recipe.md`, Short, "The second beat"): beat 2 shows the
failure starting on the hook's own subject, and any number comes later on a gauge or sign. Where this lesson's older
fix differs, the recipe wins.

Seen in 16 of 16 measured Shorts: the 3–8 s beat is the channel's biggest drop every time.
**Since 5 Dec** (7 Shorts made 3–6 Dec, every format `promo_*`): questions and setup clauses are mostly gone, but the drop
splits cleanly by what beat 2 *does* in its first second:
- A condition, not an event, lost the most: v-20261205-41 (Edmund Fitzgerald), −31.0% at 5.4 s on "Waves up to 35 feet
  high were breaking right over its deck" over the ship riding intact, no sea over the deck in the 5 s still;
  v-20261204-42 (Imperial Sugar; stayed 36.5%, 17 points under the 53.6% median), −30.6% at 5.0 s on "Fine sugar dust lay
  thick on the beams and floors" over clean grey shelving with two figures, no dust visible; v-20261205-42 (Ocean Ranger),
  −22.8% at 5.3 s on "That February night, waves up to 18 m were hitting it" (a setup clause; planned 5 minutes before the
  5 Dec lesson merged) over the rig's legs standing still.
- **Repeated after it was written:** v-20261206-41 (Aloha, made 6 Dec), −25.6% at 5.2 s: the line names the failure, but
  number-first ("18 feet of its upper skin tore away") so the peel waits for "tore" (~5.4 s, `cue(t, e("tore"))` in
  `Sky.tsx`); the 5 s still is the jet cruising with its roof on.
- A spec or backstory lost less: v-20261203-41 (Dreamworld), −14.5% at 5.4 s, "That same pump had already failed 2 times
  that day" over a parked pump; v-20261203-42 (Big Dig), −13.6% at 4.7 s, "Its ceiling was made of concrete panels" over
  a bare ceiling, the 4,600 box not up in the 5 s still.
- The failure already happening at the cut lost least: v-20261204-41 (Atlantic Southeast), −11.9% at 5.25 s: "It hit
  nothing. But at 18,100 feet, the engine shook…" over the engine shaking on the wing from the beat's first frame (and
  earlier v-20261201-41, Air Midwest, −10.2%: "its nose pitched up and wouldn't come down" over the plane climbing wrong).
Earlier (Nov 21–Dec 2, 9 Shorts): questions in beat 2 (Colgan −19.5%, Texas City −14.2%, Titan −21.1%), backstory
(Tacoma −31.3%), a cutaway with the vehicle gone (Mississippi tanker −15.5%, Kobe Bryant −16.6%), a setup clause or the
toll (Edenville −25.4%, Schoharie −16.8%, Herald −17.5%), a named event not on screen (Grayrigg −25%).
Fix: beat 2 is the failure (or its first sign) *happening* on the hook's own subject, and the picture is already moving
on the beat's first frame: the sea comes over the deck, the dust lifts, the skin peels, the engine shakes. The line puts
the subject and the action verb first ("The roof tore open: 18 feet of skin, gone."; "A sea broke over its deck: 35-foot
waves."), never a figure, a time ("That February night,"), a condition ("dust lay thick", "waves were hitting it"), a spec
("Its ceiling was made of…"), backstory, the toll or a question. The director starts the beat's main moment at the beat's
first word (never cued to a verb at the end of the line), keeps the subject big and whole in its place (no pull-out to a
speck, no diagram or cutaway before 10 s), and lands any figure on its word (lesson 16). One or two short statements, at
most about 6 s, no "?" and no "So what/why/how…" opener; no beat before the loop ends on a question.

## 16. A counter lands on its word, never at the end of the beat (reviewer, 2026-12-05; seen again 2026-12-09)
Seen in:
- v-20261202-43 (Edenville Dam; stayed 44.5%, 10 points under the 54.6% median): the `record` beat (8.5–12.0 s) says
  "Its old record was only 2.5" at about 9.4 s, but the OLD RECORD plate still reads 0.4 in the 10 s still, because its
  counter runs to the end of the beat (`cnt("old", w("old"), m.end - 8)` in `remotion/src/videos/v-20261202-43/Dam.tsx`);
  −7.5% at 9.45 s. In `lake` the 5.5 plate wasn't up in the 5 s still either (−25.4% at 5.25 s).
- v-20261201-41 (Air Midwest): the REAL WEIGHT · LB box is blank in the 10 s still while the voice says "It really
  weighed about"; 17,700 lands around 12.5 s, where viewers left (−13% at 12.5 s).
- v-20261203-42 (Big Dig, made 3 Dec, before this lesson): −14.5% at 28.1 s on "About 26 tons came down"; the FELL · TONS
  box still reads 25 in the 30 s still.
- Earlier: Lac-Mégantic (dial read 3 while the voice said 65), Kobe Bryant (`toll` counter at 0 while the voice said
  "two minutes").
Fix (director): a counting figure finishes counting on the frame its word is spoken (end the count at `w("<word>")`,
never at `m.end`), and its box is on screen, with a label fully typed, before that word starts. A figure the line
doesn't say yet isn't counted yet.

## 7. The failure moment is the hero shot (2026-11-21; raised 2026-12-05, 2026-12-09)
Seen in (raised 2026-12-09): v-20261203-41 (Dreamworld), −21.0% at 1.8 s on "and 4 riders killed" over a calm raft
drifting on a sunny river: an all-clear frame under a toll. v-20261205-42 (Ocean Ranger), −15.3% at 1.4 s: the rig
standing level in the storm, nothing failing. **Repeated after it was raised:** v-20261206-41 (Aloha, made 6 Dec), −11.3%
at 1.4 s: the jet cruising whole, the seam only faintly tinted. Atlantic Southeast (v-20261204-41) opened on the red
failing blade and had no drop before 5 s; Big Dig and Edmund Fitzgerald, no measured drop before 4.7 s.
Seen in (raised 2026-12-05): v-20261201-41 (Air Midwest), −17.6% at 1.5 s: frame 1 is the plane parked fine on the
runway under a green "LOAD SHEET: UNDER LIMIT ✓" plate, over "On paper, Air Midwest's plane was under its limit": an
all-clear, nothing wrong in the picture. v-20261130-42 (Schoharie Creek), −12.3% at 1.4 s: "One pier… stood on a hole"
over the whole bridge with no hole or scour in sight. Frames that showed the danger lost little in the first 2 s
(Grayrigg's amber moving rail, −6.9%; Herald and Edenville, no drop before 5 s).
Earlier: the Short's failure was invisible, and the long's first cut was a small orange block.
Fix: the failing part fills the frame in 3D cutaway: stress grey to amber to red on the exact part, 0.6–1 s
silence, the part giving way (shear, hinge, tear) with metal debris and sparks, the sub-boom, then the wide
shot of the consequence (no bodies). The Short's first frame is this part a second before failure, already amber.

## 1. The first frame names the subject (general)
Seen in: channel #1's first month, 55–76% swiped away when the title and first second held the subject back.
Fix: the title and the first spoken sentence name who or what the video is about.

## 2. Only what is true (general)
Seen in: channel #1, invented examples lost to real, named stories.
Fix: a true channel tells sourced facts about real, named people or things; a fiction channel says so.

## 3. No reaction shots (general)
Seen in: channel #1, shots of a character reacting were where viewers left.
Fix: every picture shows the thing being said.

## 4. The payoff is the most surprising fact (general)
Fix: hold the most surprising figure or fact for the payoff, and make the last line loop into the first.

## 5. Realistic 3D, never grey boxes (owner review of the samples, 2026-11-21)
Seen in: samples L-20261121-41 and v-20261121-41 (Hyatt walkways). The atrium and walkways read as blocky grey
boxes, and the Short's 3D was washed-out pale blue with no subject. The hits (Fault Lines' Learjet 3D, 1.94M)
are smooth, lit and cinematic, and viewers judge the 3D in the first 3 seconds.
Fix: every 3D shot has proper materials (steel, concrete, glass, paint, with roughness and wear), a light
setup with a key light, shadows and a dark background, the real structure's detail (rails, bolts, beams,
windows, people-free crowd hints such as tables and chairs), the subject big in frame, and a smooth camera move
(push-in, orbit or drop). QA fails a 3D shot that is flat-lit, pale, empty or box-like.

## 6. Reconstruction first, diagrams as inserts (2026-11-21)
Seen in: the long sample spent most of its time on flat blue blueprint diagrams.
Fix: at least half of every video's runtime is in the lit 3D world (the place, the vehicle or structure, the
failure). Diagrams are quick inserts of 3–6 s that explain one thing and cut back to the 3D. The same look
never covers more than ~30 s in a row.

## 8. Nothing collides, nothing is cut (2026-11-21)
Seen in: the Short's captions sat on diagram labels ("hanger ran through" over "2ND FLOOR WALKWAY"), labels
were clipped ("ITS O", "DESIG"), and a callout overflowed its box.
Fix: diagrams and labels stay above the caption band (captions end 340 px above a Short's bottom edge); every
label box is sized to its text; labels ≥44 px in Shorts. QA checks every still for overlap and clipping.

## 9. Judge the real format (2026-11-21)
Seen in: the long sample was a 65 s cut, which can't show whether an 8–10 min story holds viewers.
Fix: the long video's first 60 s must work as a complete hook (the whole arc, the promise of the cause chain),
and every chapter opens with a new 3D place or angle. Retention is decided over minutes 1–3, so pace those as
carefully as the opening.

## 10. The voice must carry tension (2026-11-21)
Seen in: Kokoro's narration is clean but flatter than the references' human narrators.
Fix: short sentences, a pause after each, the speed slowed for the failure line and quickened for the
build-up, silence used as a tool, and the music rising in the gaps (the bed's duck). Never a long list read
in one breath.

## 11. Narration is never slow (general)
Seen in: the owner's notes on How Tech Works (Shorts), Disaster Desk (long) and Rise & Fall: "increase the pace".
Fix: no channel's narrator speaks under about 164 words a minute in a Short or 189 in a long video (generator/pack.py MIN_SPEED enforces it).

## 12. Show what happens, not only the count (general)
Seen in: Disaster Desk's Hyatt long video, 22 Nov: "only showing death counts is not enough. Make that scenes."
Fix: when a line says what happened to people or things, the beat shows it happening in the place (the crowd under the walkway, the cars on the bridge), never gory (director.md).

## 13. Every picture once (general)
Seen in: Rise & Fall, 20 Nov: "the same 3 sneaker photos reused and almost no effects" (two Shorts marked stale).
Fix: a photo or picture is in one beat of a Short (the loop beat may repeat the first), two of a long video at most; the code check fails a repeat (renderer/remotion.py picture_once_problems).

## 14. A named place, company or person shows its real mark (general)
Seen in: Geography's Russia Short, 23 Nov: "Where is the flag of Russia??" (its area grew in plain red); earlier notes on the first finance channel's Shorts.
Fix: a country on the map shows its flag (the code check fails a map video whose named country never gets one), a company its logo, a person their photo head.

## 15. A long video's first sentence states the stakes (general)
Seen in: Disaster Desk's Hyatt long video, 22 Nov: the hook was "good only for people who want to see the full video".
Fix: the first sentence says the small cause and how big it got, in plain words (agents/studio.md); the title stays free of it.
