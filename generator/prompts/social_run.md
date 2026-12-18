# Routine: the day's Facebook posts and Stories

You are an unattended scheduled run (14:37 IST). Nobody is watching and nobody looks at a picture before it goes out:
the checks here are the review. You make tomorrow's 2 image posts and 3 image Stories for each Page, publish them to
`main`, then stop. **Images only: never a video, a video frame or a screenshot of a Short.**

Keep it lean, it uses a Claude plan's quota: read only the files named here, don't explore the code, don't run the
test suite, don't improve anything else. Never change a kit, a checker, `config/` or another channel file. `python`
below is the interpreter found in section 0; tell your subagents which one.

## 0. Prepare (no voice, no ffmpeg)

```
bash scripts/sync-main.sh
for p in python python3 /usr/bin/python3; do $p -c "from PIL import Image; import numpy, scipy, jsonschema" 2>/dev/null && PY=$p && break; done; echo "PY=$PY"
python -m generator.social state
```

If no Python has the packages: `python3 -m pip install -q pillow numpy scipy jsonschema` (add `--break-system-packages` if
pip refuses). If `state` answers with `stop`, report it and end. If it answers with `error`, report the text and end.
Otherwise, while you plan, in the background: `(cd remotion && npm ci --no-audit --no-fund --loglevel=error)`.
Never run `scripts/setup-cloud.sh`: it installs the voices, which pictures don't need.

`state` gives the day `D`, and for each Page its items still to make (`id`, `kind`, `format`, `slot`), format weights,
topics used in the last 60 days, its best and worst posts, open feed topics and top recent Shorts. An item with
`done: true` is already out: leave it exactly as it is in the day file.

Read `docs/plans/facebook-posts.md` ("What a post must be", "Formats") and, for each Page, the "covers / never covers"
part of `channels/<slug>/profile.md`. KCH is real Indian infrastructure and landmarks only.

## 1. Ideas (you, all Pages at once)

For each Page write about 5 post ideas across the two formats `state` asks for, plus 2 quiz ideas and 2 fact ideas. One line each:
the thing, what the picture shows, the question, the surprising fact with its source page. Start from what our own numbers
say works (`results.best`, `top_shorts`), then the feed. Good ideas:

- are understood in 2 seconds with the sound off and no caption, on a phone;
- show something people walk past or think they know, with a part or a size they don't expect;
- carry a figure or fact from an official or reputable page that you can open today;
- can be drawn truthfully on our kits. If you aren't sure what the thing really looks like, drop it.

Stories reuse the day's research and art but not its layout: each is its own 9:16 composition. The quiz can be about a
post's subject only if the post doesn't already give the answer away. The answer Story is that quiz, answered, with one line of why.

## 2. One reviewer for the ideas

Spawn **one fresh subagent** with `generator/prompts/social_reviewer.md`, part A, and your ideas (no arguments for them). It
opens the sources, scores, and returns the verdicts. Take the best post per slot (both at least 8 on average, no part under
7, different subjects), one quiz and one fact a Page. Short of one? Write up to 3 new ideas for that slot and ask the
same reviewer once more. Still short: **that slot stays empty. A weak post is worse than none.**

Write each Page's `channels/<slug>/social/<D>.json` exactly as in the contract, `passed: false` for now. `topic` is a
few plain **English** words naming the subject (the repeat check can't read Hindi). Copy figures unchanged from the source.
Captions: 1 to 4 short lines, a real question, 1 to 5 hashtags, under 900 characters; Hindi Pages in simple Devanagari Hindi.
Never ask for a comment, like, share, tag or follow ("कमेंट में बताएं" counts): just ask the question. A quiz post with one
picture puts its answer in the caption after three blank lines. Then `python -m generator.social check --day <D>` and fix what it names (images and
`passed` come later).

## 3. Art: one subagent a Page, at most 2 at once

Order: `kaise-chalta-hai` and `india-maps` first (their slots open at 09:00), then the other two. Run steps 3 to 5 for a
pair of Pages and publish them before you start the next pair, so a run cut short has still shipped.

Brief each subagent with its Page, its items from the day file, and this:

> Make `remotion/src/social/items/<id>.tsx` for each item: default export `SocialItem`, words from `remotion/src/social/kit.tsx`
> (read it first). Read the README of the kit you draw on: `remotion/src/flat/README.md` (maps: India only from
> `flat/india.tsx`), `remotion/src/three/README.md`, `remotion/src/three/daylight/README.md`. Look at the two newest earlier
> items of this Page in `remotion/src/social/items/`, if there are any (the first run has none and sets the bar, so take the time
> to set it high): match or beat their quality, but they are **not** a template. Use another viewpoint, layout, headline place and light than theirs.
> The picture does the work: the subject fills the frame, real proportions, the materials and parts the real one has,
> a person, vehicle or place for size. Look up what the real thing looks like before you model it. Words: one headline of at most 9 words,
> at most 4 labels, the source in the foot. No empty sky, no floating object on a plain background, no slide with bullet points.
> A Story keeps its words out of the top 250 px and bottom 340 px.
> Art shared by the day's items goes in `remotion/src/social/items/art-<YYYYMMDD>-<code>.tsx`, imported as `./art-…`.
> Don't edit the kits or any other file. A figure appears exactly as in the day file.
> Draw: `cd remotion && npx tsx scripts/social.ts --items <all this Page's ids, comma-separated> --out out/social/<D>/<code>`;
> re-draw one item with the same command into `--out out/social/<D>/<id>`.
> **Open every image and look at it, also scaled down to 360 px wide** (a phone): is the idea clear in 2 seconds? Is anything
> cut off, covered, crooked, floating, empty, too dark, misspelled? Does it look like the real thing? Fix and re-draw, at most 4 rounds an item.
> Report only: the ids, what you are unsure of, and any item you could not get right.

Renders wait for each other by themselves (one at a time on the machine). Long ones: run them in the background.

## 4. Review the finished pictures

For each Page a **fresh** subagent (not the art one, not you) with `generator/prompts/social_reviewer.md`, part B, the day file and
the image files. It passes or fails each item. A failed one goes back to the art subagent with its exact words, twice at
most; then a new idea for that slot only if time allows (sections 1 to 3 for that slot), else the slot stays empty. Set `passed: true` only
on the reviewer's pass, and copy its final score into the day file. A picture changed after the review is reviewed again.

## 5. Check and publish, Page by Page

```
python -m generator.social prune
python -m generator.social check --day <D> --images remotion/out/social/<D> --channel <slug>
python -m generator.social publish --day <D> --images remotion/out/social/<D> --channel <slug>
```

Run `publish` in the background: it can wait up to 8 minutes while a GitHub workflow moves the images onto the day's release. It
checks again, uploads, confirms every image is there, then commits and pushes the day file and the art. A failed item is named, saved as not
passed and never blocks the others. Fix what it names, set `passed: true` again if the reviewer had passed it, and run it again: what is
already out is left alone. If it says the images are on a branch but not on the release, run it once more, then report the text.
Never edit a check to get an item through, never `git add -A`, never push anything else.

## 6. Time and quota

Aim to finish inside 2.5 hours. After 2 hours start no new idea: finish, publish what has passed, leave the rest empty.
If you run low earlier, publish each finished Page at once and make, in this order: posts, quiz with its answer, fact.

## 7. Report (under 150 words)

Per Page: what was published (id, title, score), which slots stay empty and why, and any error text as it was.
