# Lessons from our own videos

Each lesson is a mistake that cost viewers, written by the reviewer (agents/reviewer.md) from where viewers
left. The writer follows them and QA enforces them. A new channel starts with channel #1's general ones.

## 16. A counter lands on its word, never at the end of the beat (reviewer, 2026-12-05)
Seen in:
- v-20261202-43 (Edenville Dam; stayed 44.5%, 10 points under the 54.6% median): the `record` beat (8.5–12.0 s) says
  "Its old record was only 2.5" at about 9.4 s, but the OLD RECORD plate still reads 0.4 in the 10 s still, because its
  counter runs to the end of the beat (`cnt("old", w("old"), m.end - 8)` in `remotion/src/videos/v-20261202-43/Dam.tsx`);
  −7.5% at 9.45 s. In `lake` the 5.5 plate wasn't up in the 5 s still either (−25.4% at 5.25 s).
- v-20261201-41 (Air Midwest): the REAL WEIGHT · LB box is blank in the 10 s still while the voice says "It really
  weighed about"; 17,700 lands around 12.5 s, where viewers left (−13% at 12.5 s).
- Earlier: Lac-Mégantic (dial read 3 while the voice said 65), Kobe Bryant (`toll` counter at 0 while the voice said
  "two minutes").
Fix (director): a counting figure finishes counting on the frame its word is spoken (end the count at `w("<word>")`,
never at `m.end`), and its box is on screen, with a label fully typed, before that word starts. A figure the line
doesn't say yet isn't counted yet.

## 0. The second beat stays on the whole thing, in plain words (reviewer, 2026-11-25; raised 2026-11-28, 2026-12-02, 2026-12-05)
Seen in 9 of 9 measured Shorts: the 3–8 s beat is the channel's biggest drop every time (outside the old promo ending).
**Since 2 Dec** (made 29 Nov–2 Dec): the questions are gone from beat 2, but the drop is not, and two broke the rest:
- v-20261202-43 (Edenville Dam; stayed 44.5%, 10 points under median), −25.4% at 5.25 s, the channel's biggest at that
  point: the hook names the sand, then beat 2 (`lake`, 3.6–8.5 s) leaves the dam for a bare lake gauge on the upstream
  face, opens on a setup ("In a May storm,") and the 5.5 plate isn't up in the 5 s still. The sand returns at 12 s.
- v-20261130-42 (Schoharie Creek; 1,344 views, 56.3%), −16.8% at 5.5 s: `slab` (4.0–11.0 s, 7 s) opens on the toll
  ("10 people died.") then describes the footing ("That pier sat on a concrete slab… ringed with heavy stones").
- v-20261129-43 (Herald of Free Enterprise), −17.5% at 5.4 s on "None of them did." over the glowing open bow door.
- v-20261201-42 (Grayrigg) followed every clause and still lost −25% at 5.4 s: the cut at 4 s went from the head-on
  train to a side close of two intact coaches with the 95 board; the derailment it names ("all 9 of its coaches left
  the rails") isn't on screen until later (another −7.3% at 9 s).
- v-20261201-41 (Air Midwest) lost least, −10.2% at 5.5 s: beat 2 shows the failure starting on the hook's own plane
  ("But seconds after takeoff, its nose pitched up and wouldn't come down"), the plane big and climbing wrong.
**Repeated after it was written** (made 26–29 Nov, all ending or opening beat 2 with a question):
- v-20261126-41 (Colgan Air, stall warning; stayed 44.1%, the channel's lowest of 100+ views), −19.5% at 5.5 s:
  the `wing` beat (4.1–11.8 s) pulled out to a small airliner in the cloud with a half-typed "COL" label, restated
  the hook ("Near Buffalo, that shaking was the stall warning. It fires before a wing stalls.") and ended on
  "So what should a pilot do?" (another −8.8% at 10.6 s on those words).
- v-20261127-41 (BP Texas City; the best, 63.3%), −14.2% at 5.3 s: the `inside` beat said "158 feet" but the 5 s
  still shows the tower with no figure yet (the 158/170 boxes are up by 10 s); it ended on "Where does it go?"
  (−6.9% at 9.1 s).
- v-20261128-41 (Colgan Air, stick pusher), −16% at 7.8 s: the `how` beat (3.8–14.6 s, 10.8 s long) opened on
  "So why didn't it save the plane?" over a half-typed "WHY DIDN" label, then explained how a stick pusher works.
- v-20261129-41 (Mars Climate Orbiter; only 29 views, support), −58% at 5.8 s in `heights`; and −16.7% at 16.8 s
  on "So how did it sink so low?".
Earlier:
- v-20261122-41 (Mississippi tanker), −15.5% at 5.3 s: the `rudder` beat cut from the tanker to a glowing orange
  slab with no hull or river in frame, over "Its rudder had stuck to starboard" (a sailor's word).
- v-20261125-41 (Titan), −21.1% at 7.0 s: the `deep` beat (4.4–10.8 s) left the lit 3D sub for a flat green sonar
  column where Titan is a dot, then stalled on "So what happened?".
- v-20261123-41 (Kobe Bryant's helicopter), −16.6% at 5.2 s: the `climb` beat (3.7–10.8 s) pulled out of the cloud
  to a speck of a helicopter over sunny desert hills; the 1,500 and 2,400 figures only came at 7.4 s. Its `toll`
  counter still read 0 while the voice said "two minutes" (30 s).
- v-20261124-41 (Tacoma Narrows; only 39 views, so support), −31.3% at 5.5 s: the `gertie` beat was backstory
  ("It was four months old, and its builders called it Galloping Gertie") on a calm deck with a calendar sign.
- v-20261121-42 (Lac-Mégantic), −11.3% at 5.4 s: the dial read 3 while the voice said 65.
Fix: the 3–8 s beat keeps the subject from frame 1 big and whole in its place (push in on it; never a pull-out to a
speck, a flat diagram or a cutaway with the vehicle gone; diagrams come after 10 s), moves the story forward with the
next hard fact in everyday words (never a question like "So what happened?", never backstory such as its age or
nickname, never a sailor's or pilot's term), and lands any figure on screen on the word that says it (a counter
reaches its value by that word, never after).
The beat is one or two short statements, at most about 6 s, with no "?" anywhere in it and no "So what/why/how…"
opener; it never restates the hook or explains how a system works (that comes after 10 s, if at all). No beat
before the loop ends on a question. Every label in the beat is fully typed by 4.5 s, and the figure box is on screen
on its word. Never open beat 2 on a setup clause ("In a May storm,", "None of them did.") or the toll; the toll belongs to the
payoff. The best beat 2 shows the failure starting, on the hook's own subject, as the words say it: Air Midwest
(v-20261201-41, −10.2%): "But seconds after takeoff, its nose pitched up and wouldn't come down" over the plane climbing
wrong. When the line says something happened (coaches left the rails), it happens on screen on those words.

## 7. The failure moment is the hero shot (2026-11-21; raised 2026-12-05)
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
