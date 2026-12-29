# Lessons from our own videos

Each lesson is a mistake that cost viewers, written by the reviewer (agents/reviewer.md) from where viewers
left. The writer follows them and QA enforces them. A new channel starts with channel #1's general ones.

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

## 5. Narration is never slow (general)
Seen in: the owner's notes on How Tech Works (Shorts), Disaster Desk (long) and Rise & Fall: "increase the pace".
Fix: no channel's narrator speaks under about 164 words a minute in a Short or 189 in a long video (generator/pack.py MIN_SPEED enforces it).

## 6. Show what happens, not only the count (general)
Seen in: Disaster Desk's Hyatt long video, 22 Nov: "only showing death counts is not enough. Make that scenes."
Fix: when a line says what happened to people or things, the beat shows it happening in the place (the crowd under the walkway, the cars on the bridge), never gory (director.md).

## 7. Every picture once (general)
Seen in: Rise & Fall, 20 Nov: "the same 3 sneaker photos reused and almost no effects" (two Shorts marked stale).
Fix: a photo or picture is in one beat of a Short (the loop beat may repeat the first), two of a long video at most; the code check fails a repeat (renderer/remotion.py picture_once_problems).

## 8. A named place, company or person shows its real mark (general)
Seen in: Geography's Russia Short, 23 Nov: "Where is the flag of Russia??" (its area grew in plain red); channel #1's Squid Game and Apple/Google notes.
Fix: a country on the map shows its flag (the code check fails a map video whose named country never gets one), a company its logo, a person their photo head.

## 9. A long video's first sentence states the stakes (general)
Seen in: Disaster Desk's Hyatt long video, 22 Nov: the hook was "good only for people who want to see the full video".
Fix: the first sentence says the small cause and how big it got, in plain words (agents/studio.md); the title stays free of it.

## 10. The hook's event keeps going (owner, 2026-12-27; corrected 2026-12-29)
Seen in: v-20261226-92 (pool): the pool was back in the ground by 5 s, 55.3% left at 10 s. v-20261226-91 (toilet): it left the toilet from 25 s.
Fix: beat 2 carries the hook's event further in the same place (`params.stage` on the beats of the first 10 s, `"acts": true`; renderer/craft.py opening_problems). One place is the rule for the first 10 s only: after that the video travels (lesson 14).

## 11. Joined up as in a real house (owner, 2026-12-27)
Seen in: v-20261226-91: the tank floated above the bowl with nothing between them.
Fix: every part touches what holds it; check each joint on the stills.

## 12. Ground only when the story is underground (owner, 2026-12-27; corrected 2026-12-29)
Seen in: both first videos: flat brown soil or bare floor under the picture. The fix then, soil layers in every frame, became a soil strip across the bottom quarter of every video: v-20261229-91 is about a bedroom wall and has the yard's soil and a footing under 10 of 13 beats.
Fix: soil and what is buried in it are drawn only in a beat whose `params.view` is `"under"`, and full there (roots, gravel, pipes, the water table). Every other scene fills the frame down to its own floor, sidewalk or lawn.

## 13. The room first, then the wall opens (owner, 2026-12-29)
Seen in: four Reels kept 96 to 99% at 3 s and 39 to 55% at 10 s. The pool (v-20261226-92, 5.4K plays) opens on a back yard everyone knows with something impossible in it; v-20261227-91 opens inside a stud bay, v-20261227-92 under a lawn, v-20261229-92 on electrons in a wire: nobody recognises frame 0.
Fix: frame 0 is the room, yard or street as people see it (`params.view` `"lived"`), not cut open, with the odd thing happening at human size. The opening-up is an event at 3 to 5 s on a spoken word (`"reveal": true`). QA fails a Short whose frame 0 is already cut open.

## 14. A journey, not one diagram (owner, 2026-12-29)
Seen in: v-20261227-91 (frozen pipe): the same stud bay in 10 of 13 beats, 38.7% at 10 s, 4.8% to the end. v-20261229-92: one place named in 12 of 14 beats. v-20261229-91: one cut wall in 10 of 13.
Fix: from 10 s on at least four different places of clearly different sizes (street, house, room, part), each with its own light (hour, lamp, window). A new angle on the same cavity is not a new place. About 70% of the pictures are places people know.

## 15. No diagram symbols (owner, 2026-12-29: "technical visualization rather than interestingly visual")
Seen in: a "?" badge in 4 of 5 videos; red X stamps, floating arrows and label tags; a gauge standing in mid-air (`LevelGauge`) in v-20261227-91 and v-20261229-92.
Fix: none of them. The thing itself shows the flow (frost creeping, copper bulging, specks in the water); a real object in the scene shows what is at stake (a thermometer dropping through the night, a clock, a water line on a wall); one short label at a time at most. QA and the animator send a beat with a symbol back.

## 16. The harm at room size, with someone acting (owner, 2026-12-29)
Seen in: v-20261227-91: the burst was a small red circle inside the wall. No video had a person doing anything: "no reaction shots" (lesson 3) had removed people altogether.
Fix: the harm happens in the room, large, once (`"harm": true` in a `"lived"` beat): the ceiling comes down wet, water crosses the floor. A person acts in it (grabs a bucket, shuts a valve). Lesson 3 still holds: never a face reacting or a person only watching. QA fails harm shown only as a mark inside a wall.

## 17. An event, not a mechanism (owner, 2026-12-29)
Seen in: the scripts of 26 to 29 Dec explain a part from the first line (v-20261227-91 gives pounds per square inch in beat 2, before anything has happened to anyone); 5 to 16% reached the end.
Fix: one night, one house, what happened, then why. One mechanism a video. A unit becomes a comparison computed by code ("80 times normal").
