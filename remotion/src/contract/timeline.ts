/**
 * The timeline Python hands to Remotion (renderer/timeline/build.py writes it). Everything a frame
 * needs is in here already resolved: figures are display strings, series are numbers computed in
 * Python, events are frame numbers. Remotion never computes a figure or a moment of its own.
 */
import { z } from "zod";

export const Word = z.object({ w: z.string(), s: z.number(), e: z.number() });
export const Phoneme = z.object({ p: z.string(), s: z.number(), e: z.number() });

export const BeatVoice = z.object({
  start: z.number().int(),            // frame within the beat where speech begins
  speaker: z.string(),
  words: z.array(Word),
  phonemes: z.array(Phoneme),
  // caption tokens as written ("₹60,000"), timed by the words that speak them; drawn big on screen
  // when the timeline's `captions` is on (fx/captions.tsx; owner, 2026-10-21)
  captions: z.array(z.object({ t: z.string(), s: z.number(), e: z.number() })).optional(),
});

export const Beat = z.object({
  id: z.string(),
  scene: z.string(),
  from: z.number().int().nonnegative(),
  frames: z.number().int().positive(),
  params: z.record(z.string(), z.unknown()),
  events: z.record(z.string(), z.number().int()),
  camera: z.string(),
  transition: z.string(),
  speaker: z.string(),
  chapter: z.string().nullable().optional(),
  say: z.string(),
  voice: BeatVoice.nullable(),
});

export const Palette = z.object({
  bg: z.string(), bgBottom: z.string(), text: z.string(), muted: z.string(), accent: z.string(),
  danger: z.string(), panel: z.string(), grid: z.string(), cast: z.array(z.string()).length(3),
});

export const Thumbnail = z.object({
  who: z.string().default(""),     // the card and story layouts need a cast member; "scene" does not
  pose: z.string().optional(),
  expression: z.string().optional(),
  prop: z.string().optional(),
  figure: z.string().default(""),     // one of `figures`, never typed ("" for the long types: no figure)
  words: z.string(),                  // four words at most
  sub: z.string().optional(),
  // what it leads with (renderer/timeline/build.py THUMB_ANGLES): number, question, reaction, versus, warning
  angle: z.string().optional(),
  // "story": one picture that tells the story (a small payment on the phone, a giant bill) and the
  // words alone, big; the default "card" is the older words + figure + character layout
  // "versus" (rich vs poor) and "secret" (what the rich know): the demand-first formats' covers
  // (compositions/ThumbFormats.tsx; 2026-10-21)
  // "scene" (default since 2026-10-24, owner: "the thumbnails look the same with different texts"):
  // a frame of the video itself (its custom hook by default) under the big words and the figure, so
  // every cover is a different picture in the channel's style (compositions/Thumbnail.tsx)
  layout: z.enum(["card", "story", "versus", "secret", "scene", "grid", "ladder", "extremes", "face", "custom"]).optional(),
  // "custom" (long videos since 2026-10-29, owner: "for each video its references are searched... make
  // something like that"): the video's own remotion/src/videos/<id>/<component>.tsx, modelled on the
  // topic's most viewed thumbnails (`references`, `pattern`: notes, never drawn; renderer/thumbs.py)
  component: z.string().optional(),
  pattern: z.string().optional(),
  // "3d" (2026-11-20, the tech channel's thumbnail playbook): a custom thumbnail drawn with the 3D kit,
  // compositions/LongThumb3D.tsx: the video's own Thumb3D.tsx (or `component`) inside one Stage3D with the
  // thumb look, and the overlay below on top (positions are shares of the frame, 0..1)
  engine: z.enum(["2d", "3d"]).optional(),
  // "stack": the words in studio/thumbType.tsx's StackWords (Anton, 2-3 stacked lines on the left, one
  // *starred* word yellow, a soft shadow); the default for engine "3d", and for a 2D "scene" cover on request
  type: z.enum(["stack", "bold"]).optional(),
  arrow: z.object({ from: z.tuple([z.number(), z.number()]), to: z.tuple([z.number(), z.number()]), bend: z.number().optional(), color: z.string().optional() }).optional(),
  ring: z.object({ at: z.tuple([z.number(), z.number()]), r: z.number(), color: z.string().optional() }).optional(),
  badge: z.object({ text: z.string(), at: z.tuple([z.number(), z.number()]), color: z.string().optional() }).optional(),
  // a magnifier inset (P3): another of the video's components (a 3D scene) shown in a ringed circle at `at`
  // (radius `r`, shares of the height), with a leader to `from`
  loupe: z.object({ component: z.string(), at: z.tuple([z.number(), z.number()]), r: z.number(), from: z.tuple([z.number(), z.number()]).optional() }).optional(),
  references: z.array(z.object({ id: z.string(), views: z.number().optional(), what: z.string().optional() }).passthrough()).optional(),
  // long-video types (compositions/LongThumbs.tsx; 2026-10-26): the things in a grid, the levels of a
  // ladder, the two ends of an extremes thumbnail; each a prop of the video or a cast member
  items: z.array(z.object({ prop: z.string().optional(), label: z.string().optional(), who: z.string().optional(), pose: z.string().optional(), expression: z.string().optional() })).max(12).optional(),
  levels: z.array(z.object({ prop: z.string().optional(), label: z.string().optional(), who: z.string().optional(), pose: z.string().optional(), expression: z.string().optional() })).max(7).optional(),
  ends: z.array(z.object({ word: z.string().optional(), prop: z.string().optional(), who: z.string().optional(), pose: z.string().optional(), expression: z.string().optional() })).max(2).optional(),
  color: z.string().optional(),
  // doc thumbnails (doc/thumb, 2026-11-20, Craze & Crash): P4's two figures, each one placeholder filled by Python
  // ("{fact1}" → "$847.4M"; drawn short by PriceJump), with optional words over them ("THEN", "NOW"); and the
  // verdict a VerdictTag stamps ("ALMOST DEAD?"), when it isn't the `words`
  jump: z.object({ from: z.string(), to: z.string(), labels: z.tuple([z.string(), z.string()]).optional(), dir: z.enum(["up", "down"]).optional() }).optional(),
  verdict: z.string().optional(),
  at: z.string().optional(),          // scene: the beat whose frame is the picture (default: the first hook beat)
  sec: z.number().min(0).optional(),  // scene: seconds into that beat on the story clock (default: near its end)
  who2: z.string().optional(),        // versus: the rich side's cast member (sharma by default)
  pose2: z.string().optional(),
  expression2: z.string().optional(),
  small: z.string().optional(),       // story layout: the small amount on the hero (one of `figures`)
  hero: z.enum(["card", "phone", "house", "car", "cash", "piggy"]).optional(),   // story layout: what the story is about
  tag: z.string().optional(),         // story layout: the words above `small` on the hero ("MINIMUM DUE")
  to: z.string().optional(),          // story layout: the words above the figure on the receipt ("YOU PAY")
});

export const Timeline = z.object({
  version: z.literal(1),
  id: z.string(),
  format: z.enum(["short", "long"]),
  fps: z.literal(30),
  width: z.number().int(),
  height: z.number().int(),
  durationInFrames: z.number().int().positive(),
  seed: z.number().int(),
  template: z.string().nullable().optional(),
  palette: Palette,
  figures: z.record(z.string(), z.string()),
  beats: z.array(Beat).min(1),
  voices: z.record(z.string(), z.string()),
  speed: z.number(),
  // the video plays this much faster than its story clock (renderer/timeline/build.py TEMPOS):
  // frames here are real frames; scenes animate on the story clock (StoryVideo converts)
  tempo: z.number().positive().default(1),
  music: z.object({ genre: z.string(), key: z.string(), bpm: z.number() }),
  audio: z.object({ file: z.string(), peak_db: z.number(), mean_db: z.number() }),
  // the channel's own disclaimer (channel.json); channel #1's is "Illustrative only. Not financial advice."
  disclaimer: z.string().min(1),
  // the channel's corner logo (generator/pack.py logo): "sikka" (channel #1's mascot; also when absent, for
  // timelines built before 2026-11-18), a path under remotion/public (the channel's own avatar), or null (none)
  logo: z.string().nullable().default("sikka"),
  // the channel's cast (channel.json look.cast): "none" for a channel told without characters (the business
  // documentaries, 2026-11-19): its end card has no cast; absent for channel #1 and the others
  cast: z.literal("none").optional(),
  captions: z.boolean().default(false),   // big word-by-word captions over the picture
  voiceMode: z.enum(["kokoro", "estimate"]),
  // news: "Data: AMFI · Jun 2026", shown by every headline scene (sourced facts, hard rule)
  sources: z.string().nullable().optional(),
  thumbnail: Thumbnail.nullable().optional(),
  // the story's promised steps, drawn as a level tracker by studio/hud.tsx (2026-10-26)
  structure: z.object({
    levels: z.array(z.string()).max(6).default([]),
    // a long video's progress HUD (fx/progress.tsx, 2026-12-12)
    progress: z.object({ kind: z.enum(["rounds", "steps"]), steps: z.array(z.string()).min(2).max(30), label: z.string().optional() }).optional(),
  }).nullable().optional(),
  // extra thumbnails for YouTube's Test & Compare (long videos), rendered as thumbnail-b.png, thumbnail-c.png
  thumbnailVariants: z.array(Thumbnail).max(2).default([]),
  // the script's currency (renderer/engine/formatting.py): count-ups format in it; rupees before 2026-10-18
  currency: z.enum(["USD", "GBP", "EUR", "INR"]).default("INR"),
  // A/B variants for this video (generator/experiments.py); read them with flag() from ./flags
  experiments: z.record(z.string(), z.enum(["on", "off"])).default({}),
  // the board's look for this video (generator/looks.py, studio/board.tsx): stage, header, holder, entrance
  look: z.object({ stage: z.string(), header: z.string(), holder: z.string(), entrance: z.string() }).partial().nullable().optional(),
});

export type Timeline = z.infer<typeof Timeline>;
export type Beat = z.infer<typeof Beat>;
export type PaletteT = z.infer<typeof Palette>;
export type ThumbnailT = z.infer<typeof Thumbnail>;
