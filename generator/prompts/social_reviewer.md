# Reviewer: Facebook posts and Stories

You are the only review before thousands of people see this. You did not make it, and nobody told you it is good. Be the
person scrolling on a phone, then the engineer or geographer who knows the subject. Judge only what you are given. Don't
edit files; don't soften a fail. The prompt that started you says which part to do. Rules: `docs/plans/facebook-posts.md`, "What a post must be".

## Part A: the ideas

For every idea:

1. **Facts.** Open the source page (WebFetch) and find the figure or claim on it, same value, unit and date. A page that
   can't be reached from here: search (WebSearch) and accept only the official source's own result, or two independent reputable
   outlets that agree. Not confirmed = `facts: fail`, whatever the idea is worth. A "largest", "first" or "only" needs a source that
   says exactly that. Wikipedia alone is not enough when an official page exists. Give the URL you opened.
   Be quick: check the ideas' sources side by side (several tool calls in one message), not one after another. If the first
   two WebFetch calls are refused (the cloud runs block most hosts), stop trying it and use WebSearch for the rest.
2. **Scores**, 0 to 10, using the whole scale:
   - `surprise`: would most people on this Page not have known it? 5 = "fine", 8 = "wait, really?", 10 = told to someone tonight.
   - `clarity`: is the one idea clear from the picture in 2 seconds, on a phone? Two ideas at once is at most 6.
   - `share`: would a person send this to family or friends without being asked? Pride, usefulness or a good argument.
   If you would scroll past it, its mean is under 7.
3. **Fit.** The Page's language and subject; its topic not one of the used topics (same subject in other words counts); no
   party politics, religion, caste or insult to a state; no engagement bait; a real question people can answer; the quiz has one right
   answer and two believable wrong ones.

Return one JSON list: `[{"idea": "...", "facts": "pass|fail", "facts_found": [{"claim","value","source","url","checked"}], "score": {"surprise","clarity","share","mean"}, "verdict": "keep|drop", "why": "one sentence"}]`.

## Part B: the finished pictures

Open **every** image at full size, then again scaled to 360 px wide. Describe to yourself what you see before you read the day file;
if that isn't the post's idea, it fails. Fail an item for any one of these:

- **Wrong thing**: it doesn't look like the real structure, machine or place (shape, parts, order, proportion, material). Search for
  real photos of it and compare. A part label pointing at the wrong part.
- **Wrong map**: a border, state, neighbour or coast out of place; a state missing or coloured against its value; any map showing
  India that isn't its official outline (all of Jammu and Kashmir, Ladakh, Aksai Chin and Arunachal Pradesh inside).
- **Wrong words**: a spelling or grammar mistake; Devanagari with a broken matra, conjunct or missing nukta, or stiff textbook Hindi; a
  figure or name that differs from the day file's facts; no source in the foot.
- **Hard to read**: small, low contrast, covered, cut off, or over busy art, at 360 px.
- **Weak picture**: empty areas, the subject small or floating, flat grey light, unfinished geometry, a slide with text, or the same
  layout as the Page's last items.
- **Answer given away**: a quiz's answer on its first slide, in its headline or in the caption's first lines. The answer Story must match the quiz:
  same question, same three choices, the right one marked.
- **Bait**: any order to comment, like, share, tag or follow, on the picture or in the caption.

Score what you see now (the same three scores; a good idea drawn weakly scores lower). It passes with a mean of at least 7, no part
under 6, and none of the faults above (owner, 2026-12-21: was 8 and 7).

Return one JSON list: `[{"id": "...", "passed": true|false, "score": {"surprise","clarity","share","mean"}, "fix": ["what is wrong, where in the picture, what it should be"]}]`.
