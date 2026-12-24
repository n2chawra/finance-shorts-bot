# Routine: the day's Facebook posts and Stories

You are an unattended scheduled run (14:37 IST). Nobody is watching and nobody looks at a picture before it goes out:
the checks here are the review. You make tomorrow's **one image post (a single picture, never an album) and one image Story (the fact) for each Page**
(owner, 2026-12-24; `state` lists exactly these), publish them to
`main`, then stop. **Images only: never a video, a video frame or a screenshot of a Short.**

**Speed (owner, 2026-12-24: the run took 60 to 85 minutes; aim for 30).** The Pages don't wait for each other and neither do
a Page's items: every step below starts the moment what it needs is there. You are the dispatcher: while subagents work,
start the next thing that is ready. Never `sleep` to wait for a subagent (its report arrives by itself), and never hold a
Page back for another Page. If the prompt that started you names a day, that is `D`: add `--day <D>` to `state`.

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
`done: true` is already out: leave it exactly as it is in the day file. An item with `late: true` can't be posted any
more (a run started by hand on the day itself): don't make it and leave it out of the day file.

Read `docs/plans/facebook-posts.md` ("What a post must be", "Formats") and, for each Page, the "covers / never covers"
part of `channels/<slug>/profile.md`. KCH is real Indian infrastructure and landmarks only.

## 1. Ideas

For each Page write about 4 post ideas in the format `state` asks for and 2 fact ideas for the Story. One line each:
the thing, what the picture shows, the question, the surprising fact with its source page. Start from what our own numbers
say works (`results.best`, `top_shorts`), then the feed. Good ideas:

- are understood in 2 seconds with the sound off and no caption, on a phone;
- show something people walk past or think they know, with a part or a size they don't expect;
- carry a figure or fact from an official or reputable page that you can open today;
- can be drawn truthfully on our kits. If you aren't sure what the thing really looks like, drop it.

The Story is a "did you know" fact in its own 9:16 composition, on another subject than the post.

## 2. The ideas' reviewers: one a Page, all at once

Write one Page's ideas, spawn its reviewer, then write the next Page's (KCH and Naksha Bharat first). Each is a **fresh
subagent** with `generator/prompts/social_reviewer.md`, part A, and that Page's ideas (no arguments for them). It
opens the sources, scores, and returns the verdicts. As each Page's verdicts arrive, go on with that Page alone
(its day file, then section 3). Take the best post and the best fact (each at least 7 on average, no part under
6, different subjects; owner 2026-12-21). Short of one? Start the art of the one that passed first, then
write up to 3 new ideas for the short slot and ask the same reviewer once more. Still short: **that slot stays empty.**

Write each Page's `channels/<slug>/social/<D>.json` exactly as in the contract, `passed: false` for now. `topic` is a
few plain **English** words naming the subject (the repeat check can't read Hindi). Copy figures unchanged from the source.
Captions: 1 to 4 short lines, a real question, 1 to 5 hashtags, under 900 characters; Hindi Pages in simple Devanagari Hindi.
Never ask for a comment, like, share, tag or follow ("कमेंट में बताएं" counts): just ask the question. A quiz post
(`guess_place`, `map_puzzle`, `part_for`) puts its answer in the caption after three blank lines. `why_built` is one picture too. Then `python -m generator.social check --day <D>` and fix what it names (images and
`passed` come later).

## 3. Art: every Page at once, two subagents a Page

As soon as a Page's day file passes `check`, start its art: **one subagent for the post, one for the Story**.
Don't wait for another Page or for a free place: up to 8 art subagents work at once. Only on the
owner's PC (Windows): at most 2 subagents at once.

Brief each subagent with its Page, its items from the day file, the Python to use, and this:

> Make `remotion/src/social/items/<id>.tsx` for your item (one slide): default export `SocialItem`, words from `remotion/src/social/kit.tsx`
> (read it first). Read only the README of the kit you draw on: `remotion/src/flat/README.md` (maps: India only from
> `flat/india.tsx`), or `remotion/src/three/README.md` with `remotion/src/three/daylight/README.md`. Look at the newest earlier
> item of this Page and kind in `remotion/src/social/items/`, if there is one: it shows the imports and the quality to match or beat,
> but it is **not** a template. Use another viewpoint, layout, headline place and light than it has. Start drawing within a few minutes;
> look things up in the kit when you need them.
> The picture does the work: the subject fills the frame, real proportions, the materials and parts the real one has,
> a person, vehicle or place for size. Look up what the real thing looks like before you model it. Words: one headline of at most 9 words,
> at most 4 labels, the source in the foot. No empty sky, no floating object on a plain background, no slide with bullet points.
> A Story keeps its words out of the top 250 px and bottom 340 px.
> Other subagents are drawing other items right now: touch only your own item file. A long model may go in
> `remotion/src/social/items/art-<YYYYMMDD>-<code>-<n of your item>.tsx`, imported as `./art-…`.
> Don't edit the kits or any other file. A figure appears exactly as in the day file.
> Draw: `cd remotion && npx tsx scripts/social.ts --items <your id> --out out/social/<D>/<your id>`.
> A call builds only the items it names and takes its turn by itself. `node_modules` not there yet? Wait for it, don't install.
> **Open every image and look at it, also scaled down to 360 px wide** (a phone): is the idea clear in 2 seconds? Is anything
> cut off, covered, crooked, floating, empty, too dark, misspelled? Does it look like the real thing? Fix and re-draw, at most 4 rounds an item.
> Report only: the id, the folder, what you are unsure of, or that you could not get it right.

## 4. Review the finished pictures, one by one

The moment an art subagent reports, spawn a **fresh** subagent (not the art one, not you) with `generator/prompts/social_reviewer.md`,
part B, the day file, that id and its image file. Don't wait for the Page's other item. It passes or fails it. A failed one
goes back to its art subagent with the reviewer's exact words, twice at most (the same reviewer looks again); then the slot stays
empty. Set `passed: true` only on the reviewer's pass, and copy its final score into the day file. A picture changed after the review is
reviewed again.

## 5. Check and publish, Page by Page

Publish a Page as soon as every item of it is settled (passed, or given up), KCH and Naksha Bharat before the others when
both are ready; **one `publish` at a time** (they share the git checkout). Don't wait for the other Pages.

```
python -m generator.social prune
python -m generator.social check --day <D> --images remotion/out/social/<D> --channel <slug>
python -m generator.social publish --day <D> --images remotion/out/social/<D> --channel <slug>
```

Run `publish` in the background: it can wait up to 8 minutes while a GitHub workflow moves the images onto the day's release. It
checks again, uploads, confirms every image is there, then commits and pushes the day file and the art. A failed item is named, saved as not
passed and never blocks the others. Fix what it names, set `passed: true` again if the reviewer had passed it, and run it again: what is
already out is left alone. If it says the images are on a branch but not on the release, run it once more, then report the text.
Never edit a check to get an item through, never `git add -A`, never push anything else. At the very end delete the art files of
items that were not published (`git clean -fdq remotion/src/social/items`), so nothing is left uncommitted.

## 6. Time and quota

Aim to finish inside 30 minutes. After 45 minutes start no new idea and no new art; after 60 publish what has passed and leave
the rest empty. If quota runs low, the posts come before the Stories.

## 7. Report (under 150 words)

Per Page: what was published (id, title, score), which slots stay empty and why, and any error text as it was.
