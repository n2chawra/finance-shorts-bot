# Studied: rules from videos the owner picked

Written by `workers/study.ts` from the dashboard's Study page and `study/rules.json`; never edit by hand.
Each rule is a technique Gemini saw in a video the owner chose, mapped onto our kit. Use the
technique in your own words, cast and pictures: never their words, characters, art or story beat
for beat. A lesson in `lessons.md`, the recipe or a hard rule wins over anything here.

The director uses a rule with `Our kit` on every beat whose line matches its `when` and records
`params.studied: "<rule id>"`; a rule with only `Build first` waits for the improver to build the piece.

## Rules (most-seen first)

- **R-country-fill-on-mention** (map, seen in 1 study): when when narrator names a target country: Animate vector territory stroke and apply glowing color fill over 0.3s.. Our kit: TexturedTerritory
- **R-leader-portrait-pop** (character, seen in 1 study): when when naming key historical figures: Fade in vignette cutouts of historical figures at top corners of the screen.. Build first: A character piece in remotion/src/flat/ that does "Dual portrait overlay": Fade in vignette cutouts of historical figures at top corners of the screen.
- **R-route-path-animation** (map, seen in 1 study): when when describing troop or message travel: Draw dashed/solid line path across map connecting two points with icon sliding along path.. Build first: A map piece in remotion/src/flat/ that does "Animated trajectory line": Draw dashed/solid line path across map connecting two points with icon sliding along path.
- **R-glowing-border-draw** (map, seen in 1 study): when when region boundaries or parallel lines are introduced: Trim path stroke animation from 0% to 100% with outer bloom glow effect.. Our kit: BorderLine
- **R-kinetic-date-fly-in** (text, seen in 1 study): when when a historical year is spoken: Fly oversized typography from top edge into screen center with fast motion blur over 10 frames.. Our kit: DateFlyIn
- **R-territory-color-fill** (map, seen in 1 study): when when narration mentions ownership or political change: Animate vector path fill color opacity from 0 to 100% while scaling boundary stroke.. Our kit: RegionFill
- **R-word-triggered-icon-pop** (character, seen in 1 study): when when narration names a key topic noun or obstacle: Scale graphic element from 0% to 105% over 6 frames with overshoot spring motion.. Our kit: IconPop
- **R-magnifying-glass-callout** (map, seen in 1 study): when when introducing small or intricate sub-regions: Overlay circular glass graphic frame at 8.5s with subtle blur outside circle, scaling interior map view by 150%.. Our kit: Magnifier, camera zoom punch, transition zoom-through, fx zoom-through
- **R-percentage-stat-badge** (text, seen in 1 study): when when mentioning land area proportions: Scale in bold white text with dark drop shadow and leader line connected to specific polygon territory.. Our kit: ShareBadge
- **R-symbolic-metaphor-icon** (character, seen in 1 study): when when explaining political concepts like partition or coup: Drop thematic isolated PNG/3D asset (e.g. knife cutting land at 50.5s or rifle moving along trajectory at 56.5s).. Build first: A character piece in remotion/src/flat/ that does "Metaphoric Action Objects": Drop thematic isolated PNG/3D asset (e.g. knife cutting land at 50.5s or rifle moving along trajectory at 56.5s).
- **R-territory-fill-anim** (map, seen in 1 study): when when describing political occupation or historic empire reach: Animate vector mask fill opacity from 0 to 80% with colored stroke boundary over 0.4 seconds.. Our kit: RegionFill

## Owner asked / Gemini answered

### Napoleon & Tipu Sultan's Plan to Take India 🇮🇳 (owner asked: How things are animated while being said, pace, how to keep viewers engaged, hook , script)
- Animations sync instantly with spoken nouns and dates using visual pop-ins, glowing outlines, and flying line paths.
- Pacing is rapid with camera cuts or movements every 1.5 to 3 seconds.
- Engagement is maintained by alternating dynamic 2D/3D map routes with detailed 3D narrative micro-scenes.

### Oklahoma Panhandle 🇺🇸 Why Does Oklahoma Have It and Not Texas? 🤔 (owner asked: Small things are animated sp great . It feels engaging and wow factor. Everything which is said is animated .)
- Every key noun or event immediately spawns an animated visual element.
- Icons bounce, scales tip, borders glow, and territories fill in direct sync with spoken narration.
- Smooth camera moves keep map context clear during rapid topic transitions.

### Why Cyprus Is Divided 🇨🇾🤯 Europe’s Strangest Island 🇪🇺 (owner asked: Script,hook, animations, pace, how to show small things in animation)
- Script builds tension by revealing unexpected breakdown from 1 state to 2, then 4 power zones.
- Hook presents a geographic anomaly immediately challenging viewer assumptions.
- Animations use clear color coding, flags, percentage overlays, and direct symbolic icons (knife, rifle).
- Pace stays high at ~2.5 words per second, changing visuals every 2-3 seconds.
- Small features are highlighted using magnifying glass lenses, zoom punches, and percentage flags.
