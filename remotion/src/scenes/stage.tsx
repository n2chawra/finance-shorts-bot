/**
 * Character scenes: the cast acting on a set, chapter cards, a checklist the cast presents, and
 * the end card. Parameters come from the storyboard, already resolved by Python.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Sikka } from "../cast/Sikka";
import type { Expression } from "../cast/face";
import { blinkAt, settle } from "../cast/acting";
import { FONT } from "../design/fonts";
import { FlagArt, hasFlag } from "../flat/flags";
import { LONG_CAPTION_TOP } from "../fx/captionZone";
import { Actor, type ActorSpec, at, Chip, clamp, DataSet, ease, easeOut, Kinetic, pop, type SceneProps, sec, SETS, str } from "./kit";

interface SikkaSpec { x: number; at?: string; expression?: Expression; cheer?: boolean; drop?: boolean }

export const StageScene: React.FC<SceneProps> = (p) => {
  const { width: w, height: h } = p.tl;
  const params = p.beat.params as { set?: string; actors?: ActorSpec[]; chip?: { text: string; at?: string }; sikka?: SikkaSpec };
  const Set = SETS[(params.set ?? "home") as keyof typeof SETS] ?? SETS.home;
  const ground = h * 0.9;
  const t = sec(p);
  const sk = params.sikka;
  const skStart = sk ? at(p, sk.at, 0.3) : 0;
  const drop = sk?.drop ? settle((t - skStart) / 0.7) : 1;
  return (
    <AbsoluteFill>
      <Set w={w} h={h} ground={ground} t={t} />
      <svg width={w} height={h} style={{ position: "absolute" }}>
        {(params.actors ?? []).map((a, i) => <Actor key={a.who + i} p={p} spec={a} ground={ground} index={i} />)}
        {sk && t >= skStart - 0.01 && (
          <Sikka x={sk.x * w} y={ground - 120 - (1 - drop) * 700 + (sk.cheer ? -Math.abs(Math.sin(t * 6)) * 30 : 0)} size={130}
            expression={sk.expression ?? "happy"} armsUp={sk.cheer} blink={blinkAt(t, 9)} spin={sk.cheer ? Math.sin(t * 3) * 0.4 : 0} />
        )}
      </svg>
      {params.chip && (
        <div style={{ position: "absolute", top: 60, width: w, textAlign: "center" }}>
          {/* the video's first beat shows its stake on frame 0: the first frame is the hook */}
          <Chip text={params.chip.text} k={p.beat.from === 0 ? 1 : pop(p, at(p, params.chip.at, 0.4))} bg={p.tl.palette.accent} fg="#1b1b1b" size={42} />
        </div>
      )}
    </AbsoluteFill>
  );
};

export const ChapterScene: React.FC<SceneProps> = (p) => {
  const { width: w, height: h, palette: pal } = p.tl;
  const kicker = str(p.beat.params.kicker), title = str(p.beat.params.title);
  const t = sec(p);
  const bar = easeOut(t / 0.5);
  const out = clamp((t - (p.beat.frames / p.fps - 0.35)) / 0.35);
  // where we are in the video: one segment per chapter, this one filling in (no numerals on screen)
  const chapters = p.tl.beats.filter((b) => b.scene === "chapter");
  const index = chapters.findIndex((b) => b.id === p.beat.id);
  const seg = 150, gap = 18, row = chapters.length * seg + (chapters.length - 1) * gap;
  const drift = 1 + 0.035 * ease(t / (p.beat.frames / p.fps));
  return (
    <AbsoluteFill style={{ background: pal.bg, overflow: "hidden" }}>
      <DataSet pal={pal} w={w} h={h} t={t} seed={p.beat.id} />
      <div style={{ position: "absolute", left: 0, top: 0, width: w * bar, height: h, background: pal.accent, transform: `translateX(${out * w}px)` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: w * ease((t - 0.12) / 0.5), height: h, background: pal.bg, transform: `translateX(${out * w}px)` }} />
      <AbsoluteFill style={{ transform: `scale(${drift})` }}>
        <Kinetic text={kicker.toUpperCase()} p={p} start={0.35} size={44} color={pal.accent} weight={700} y={h * 0.34} />
        <Kinetic text={title} p={p} start={0.5} size={120} color={pal.text} y={h * 0.42} stagger={0.08} />
      </AbsoluteFill>
      {index >= 0 && chapters.length > 1 && (
        <div style={{ position: "absolute", left: (w - row) / 2, top: h * 0.7, display: "flex", gap, opacity: easeOut((t - 0.6) / 0.4) * (1 - out) }}>
          {chapters.map((c, i) => {
            const fill = i < index ? 1 : i === index ? easeOut((t - 0.8) / 0.8) : 0;
            return (
              <div key={c.id} style={{ width: seg, height: 12, borderRadius: 6, background: pal.panel, overflow: "hidden" }}>
                <div style={{ width: seg * fill, height: 12, background: i === index ? pal.accent : pal.muted }} />
              </div>
            );
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};

const ICONS: Record<string, (c: string) => React.ReactNode> = {
  autopay: (c) => (<g><rect x={-34} y={-30} width={68} height={60} rx={10} fill="none" stroke={c} strokeWidth={7} /><path d="M-18,0 l12,12 l24,-26" stroke={c} strokeWidth={8} fill="none" strokeLinecap="round" /></g>),
  emi: (c) => (<g>{[-22, 0, 22].map((x, i) => <rect key={i} x={x - 8} y={-30 + i * 12} width={16} height={60 - i * 12} rx={4} fill={c} />)}</g>),
  debit: (c) => (<g><rect x={-38} y={-24} width={76} height={48} rx={8} fill="none" stroke={c} strokeWidth={7} /><rect x={-38} y={-10} width={76} height={9} fill={c} /></g>),
  check: (c) => (<path d="M-22,0 l14,14 l30,-32" stroke={c} strokeWidth={10} fill="none" strokeLinecap="round" />),
};

export const ChecklistScene: React.FC<SceneProps> = (p) => {
  const { width: w, height: h, palette: pal } = p.tl;
  const v = h > w;                  // a Short: full-width rows, text at 44 px and up
  const items = (p.beat.params.items as { text: string; icon?: string }[]) ?? [];
  const active = Number(p.beat.params.active ?? 0);
  const actor = p.beat.params.actor as ActorSpec | undefined;
  const t = sec(p);
  const ground = h * 0.95;
  return (
    <AbsoluteFill>
      <DataSet pal={pal} w={w} h={h} t={t} seed={p.beat.id} />
      <Kinetic text={str(p.beat.params.title, "What to do")} p={p} start={0.1} size={v ? 72 : 64} color={pal.text} x={v ? 70 : 120} y={90} width={v ? w - 140 : w * 0.6} align="left" />
      {items.map((it, i) => {
        const done = i < active, now = i === active, later = i > active;
        const k = now ? pop(p, 0.15) : 1;
        const y = (v ? 300 : 230) + i * (v ? 250 : 210);
        const bg = now ? pal.accent : done ? pal.panel : pal.panel;
        const fg = now ? "#1b1b1b" : pal.text;
        return (
          <div key={i} style={{
            position: "absolute", left: v ? 70 : 120, top: y, width: v ? w - 140 : w * 0.55, height: v ? 210 : 170, borderRadius: 28, background: bg,
            opacity: later ? 0.35 : 1, transform: `translateX(${(1 - k) * -80}px) scale(${now ? 1 + 0.03 * Math.sin(t * 3) : 0.97})`,
            boxShadow: now ? `0 20px 50px rgba(0,0,0,0.35)` : "none", display: "flex", alignItems: "center",
          }}>
            <svg width={150} height={170} style={{ flexShrink: 0 }}>
              <g transform={`translate(75,85) scale(${now ? 1 + 0.08 * Math.sin(t * 5) : 1})`}>{(done ? ICONS.check! : ICONS[it.icon ?? "check"] ?? ICONS.check!)(done ? pal.cast[0]! : fg)}</g>
            </svg>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: v ? 48 : 40, color: fg, lineHeight: 1.2, paddingRight: 30, textDecoration: done ? "none" : "none" }}>{it.text}</div>
          </div>
        );
      })}
      {actor && (
        <svg width={w} height={h} style={{ position: "absolute" }}>
          <Actor p={p} spec={actor} ground={ground} index={0} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

/** A channel told without characters (timeline `cast: "none"`, the business documentaries, 2026-11-19): the end card
 * is a dark charcoal page with the question, the follow line and the sources, and no cast (the disclaimer lives in the description since 2026-11-20). */
const PlainEnd: React.FC<SceneProps> = (p) => {
  const { width: w, height: h } = p.tl;
  const t = sec(p);
  const v = h > w;
  const left = v ? 80 : 150, width = v ? w - 160 : w * 0.72;
  const fade = (from: number) => ({ opacity: clamp((t - from) / 0.5), transform: `translateY(${(1 - easeOut((t - from) / 0.5)) * 24}px)` });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 30% 35%, #2b2a28 0%, #1a1918 60%, #121111 100%)" }}>
      <div style={{ position: "absolute", left, top: v ? 300 : 190, width: 90, height: 8, background: "#e8261c", ...fade(0.1) }} />
      <div style={{ position: "absolute", left, top: v ? 340 : 230, width, fontFamily: FONT, fontWeight: 800, fontSize: v ? 110 : 96, lineHeight: 1.05, color: "#f4efe6", ...fade(0.2) }}>
        {str(p.beat.params.cta)}
      </div>
      <div style={{ position: "absolute", left, top: v ? 640 : 470, width, fontFamily: FONT, fontWeight: 600, fontSize: v ? 56 : 46, color: "#f2c94c", ...fade(0.8) }}>
        {str(p.beat.params.follow)}
      </div>
      <div style={{ position: "absolute", left, top: v ? 820 : 640, width, fontFamily: FONT, fontWeight: 500, fontSize: v ? 44 : 32, lineHeight: 1.35, color: "#b9b2a6", ...fade(1.3) }}>
        {str(p.beat.params.assumption)}
      </div>
    </AbsoluteFill>
  );
};

// The end card draws no characters (owner, 2026-12-11, on L-20261211-11): the studio cast (Rohan, Priya,
// Sharma, Sikka) belonged to the deleted finance channel and read as another channel's characters on
// geography's long videos. Every channel's end card is its text on its own palette.
interface BoardRow { name: string; text: string; share?: number }

/** An end card over the last map (params.backdrop "last"; StoryVideo draws the previous beat dimmed underneath):
 * the question and follow line on a translucent dark card, and, with params.board, a ranked top list beside it
 * (rank, flag, name, the figure string Python resolved; a bar only from the row's own `share` 0..1). */
const MapEnd: React.FC<SceneProps> = (p) => {
  const { width: w, height: h, palette: pal } = p.tl;
  const t = sec(p);
  const rows = (Array.isArray(p.beat.params.board) ? (p.beat.params.board as BoardRow[]) : []).filter((r) => r && typeof r.name === "string").slice(0, 10);
  const board = rows.length > 0;
  const capTop = h * LONG_CAPTION_TOP;
  const cardL = 70, cardT = 60, cardW = board ? 700 : 1000;
  const rowH = Math.min(84, (capTop - 40 - cardT) / Math.max(rows.length, 1));
  const boardL = cardL + cardW + 50, boardW = w - boardL - 70;
  const assumption = str(p.beat.params.assumption);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: cardL, top: cardT, width: cardW, padding: "36px 44px", borderRadius: 28, boxSizing: "border-box",
        background: "rgba(10,14,26,0.74)", opacity: clamp(t / 0.4), transform: `translateY(${(1 - easeOut(t / 0.5)) * 20}px)` }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: board ? 56 : 70, lineHeight: 1.1, color: pal.text }}>{str(p.beat.params.cta)}</div>
        <div style={{ marginTop: 28, fontFamily: FONT, fontWeight: 700, fontSize: board ? 40 : 46, color: pal.accent, opacity: clamp((t - 0.7) / 0.4) }}>{str(p.beat.params.follow)}</div>
        {assumption && <div style={{ marginTop: 22, fontFamily: FONT, fontWeight: 500, fontSize: 32, lineHeight: 1.3, color: pal.muted, opacity: clamp((t - 1.2) / 0.4) }}>{assumption}</div>}
      </div>
      {board && rows.map((r, i) => {
        const k = easeOut((t - 0.4 - i * 0.22) / 0.4);
        const top = cardT + i * rowH;
        const fh = Math.round(rowH * 0.5), fw = Math.round(fh * 1.5);
        const barMax = boardW * 0.36;
        return (
          <div key={i} style={{ position: "absolute", left: boardL, top, width: boardW, height: rowH - 8, borderRadius: 16, boxSizing: "border-box",
            background: "rgba(10,14,26,0.74)", display: "flex", alignItems: "center", gap: 20, padding: "0 24px", opacity: k, transform: `translateX(${(1 - k) * 60}px)` }}>
            <div style={{ width: 52, fontFamily: FONT, fontWeight: 800, fontSize: 36, color: pal.accent, textAlign: "right" }}>{i + 1}</div>
            <svg width={fw} height={fh} style={{ flexShrink: 0 }}>{hasFlag(r.name) && <FlagArt name={r.name} w={fw} h={fh} wave={false} />}</svg>
            <div style={{ flex: 1, fontFamily: FONT, fontWeight: 700, fontSize: 34, color: pal.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.name}</div>
            {typeof r.share === "number" && <div style={{ width: barMax, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
              <div style={{ width: barMax * clamp(r.share) * k, height: 14, background: pal.accent }} />
            </div>}
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: pal.text, minWidth: 130, textAlign: "right" }}>{r.text}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const EndScene: React.FC<SceneProps> = (p) => {
  if (p.beat.params.backdrop === "last" && p.tl.width > p.tl.height) return <MapEnd {...p} />;
  if (p.tl.cast === "none") return <PlainEnd {...p} />;
  const { width: w, height: h, palette: pal } = p.tl;
  const t = sec(p);
  const v = h > w;                  // a Short: text stacked on top, at Shorts sizes (44 px and up)
  const left = v ? 80 : 110, width = v ? w - 160 : w * 0.72;   // the whole card is text now (was 0.5 beside the cast)
  const y = v ? { cta: 150, follow: 420, note: 560, disc: 740 } : { cta: 180, follow: 470, note: 620, disc: 760 };
  return (
    <AbsoluteFill>
      <DataSet pal={pal} w={w} h={h} t={t} seed={p.beat.id} />
      <Kinetic text={str(p.beat.params.cta)} p={p} start={0.2} size={v ? 96 : 78} color={pal.text} x={left} y={y.cta} width={width} align="left" />
      <Kinetic text={str(p.beat.params.follow)} p={p} start={0.9} size={v ? 56 : 46} color={pal.accent} weight={700} x={left} y={y.follow} width={width} align="left" />
      <div style={{ position: "absolute", left, top: y.note, width: v ? width : w * 0.66, fontFamily: FONT, fontWeight: 500, fontSize: v ? 44 : 32, color: pal.muted, opacity: clamp((t - 1.4) / 0.4), lineHeight: 1.3 }}>
        {str(p.beat.params.assumption)}
      </div>
    </AbsoluteFill>
  );
};

