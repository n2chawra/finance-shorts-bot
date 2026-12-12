/**
 * The progress HUD and name card of a long video (2026-12-12, from the long-video study:
 * channels/geography-maps-geopolitical-mysteries/style-study/2026-12-12-long-references.md). Every hit studied keeps a
 * scoreboard on screen from the hook to the end ("ROUND 6/15", eras that fill, a checklist ticking down), so a viewer
 * always knows how far the video still has to go, and a name card for the thing on screen. Drawn by StoryVideo over
 * every beat of a landscape video but its `end`, from the script:
 *
 *   structure.progress = { kind: "rounds" | "steps", steps: ["Equator", "Tropics", …], label?: "LEFT" }
 *   beat.params.hud    = { step?: 3, count?: "{left_3}", card?: { name?: "Poland", title: "POLAND", sub?: "…" } | false, hide?: true }
 *
 * `step` (1-based), `count` and `card` carry from beat to beat until a beat changes them. The step number and the
 * total are counts of the script's own steps (code); `count` is Python's string (a placeholder), rolled up to on the
 * beat that sets it; `sub` is resolved by Python too. The HUD sits in the top-right corner, the card bottom left just
 * above the captions: a directed beat keeps both clear (generator/prompts/director.md).
 */
import React from "react";
import type { Beat, Timeline } from "../contract/timeline";
import { FlagArt, hasFlag } from "../flat/flags";
import { countText, INK } from "../flat/kit";
import { textWidth } from "../design/fit";
import { LONG_CAPTION_TOP } from "./captionZone";

export type ProgressSpec = { kind: "rounds" | "steps"; steps: string[]; label?: string };
type Card = { name?: string; title?: string; sub?: string };
type HudParams = { step?: number; count?: string; card?: Card | false; hide?: boolean };

const FONT = "Poppins";
const YELLOW = "#ffd84a", GREEN = "#7cf0b2", PANEL = "rgba(16,18,32,0.78)";
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const x = clamp01(v); return 1 - Math.pow(1 - x, 3); };
const back = (v: number) => { const x = clamp01(v); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

/** The HUD at beat `index`: the last step, count and card set at or before it, and the beats that set them. */
export function carriedProgress(beats: Beat[], index: number) {
  let step = 0, stepBeat = -1, count: string | undefined, prevCount: string | undefined, countBeat = -1;
  let card: Card | undefined, cardBeat = -1;
  for (let i = 0; i <= index && i < beats.length; i++) {
    const h = (beats[i]!.params.hud ?? {}) as HudParams;
    if (typeof h.step === "number" && h.step !== step) { step = h.step; stepBeat = i; }
    if (typeof h.count === "string" && h.count !== count) { prevCount = count; count = h.count; countBeat = i; }
    if (h.card === false) { card = undefined; cardBeat = i; }
    else if (h.card && JSON.stringify(h.card) !== JSON.stringify(card)) { card = h.card; cardBeat = i; }
  }
  return { step, stepBeat, count, prevCount, countBeat, card, cardBeat };
}

/** The progress (0..1) across the steps at this frame: whole steps done plus the share of the current step's beats played. */
function across(beats: Beat[], index: number, frame: number, n: number, step: number): number {
  if (n <= 0 || step <= 0) return 0;
  // the current step runs from the beat that set it to the beat before the next step change (or the end)
  let a = index, b = index;
  const stepOf = (i: number) => carriedProgress(beats, i).step;
  while (a > 0 && stepOf(a - 1) === step) a--;
  while (b < beats.length - 1 && stepOf(b + 1) === step && beats[b + 1]!.scene !== "end") b++;
  const f0 = beats[a]!.from, f1 = beats[b]!.from + beats[b]!.frames;
  const inStep = clamp01((frame - f0) / Math.max(1, f1 - f0));
  return clamp01((step - 1 + inStep) / n);
}

export const ProgressHud: React.FC<{ tl: Timeline; index: number; beat: Beat; frame: number; fps: number }> = ({ tl, index, beat, frame, fps }) => {
  const spec = (tl as Timeline & { structure?: { progress?: ProgressSpec } | null }).structure?.progress;
  const W = tl.width, H = tl.height;
  if (!spec || H > W || beat.scene === "end") return null;
  const hud = (beat.params.hud ?? {}) as HudParams;
  if (hud.hide) return null;
  const beats = tl.beats;
  const { step, stepBeat, count, prevCount, countBeat, card, cardBeat } = carriedProgress(beats, index);
  const n = spec.steps.length;
  const sec = (f: number) => ((frame - f) / fps) * tl.tempo;     // story seconds since frame f
  const firstShow = beats.findIndex((b) => typeof ((b.params.hud ?? {}) as HudParams).step === "number");
  const enter = firstShow >= 0 ? ease(sec(beats[firstShow]!.from) / 0.5) : 0;
  const stepT = stepBeat >= 0 ? sec(beats[stepBeat]!.from) : 99;
  const punch = stepT >= 0 && stepT < 0.5 ? Math.sin((Math.PI * stepT) / 0.5) : 0;
  const prog = across(beats, index, frame, n, step);

  // the counter: rolls from its last string to the new one over 1 s on the beat that sets it
  let shown = count;
  if (count && countBeat === index) {
    const k = ease(sec(beat.from + 6) / 1);
    // the first value counts up from zero; a later one swaps in on a pulse (a count down can't roll on a string)
    shown = prevCount ? (k < 0.5 ? prevCount : count) : k <= 0 ? undefined : countText(count, k);
  }
  const countPulse = count && countBeat === index ? Math.max(0, Math.sin(Math.PI * clamp01(sec(beat.from + 6) / 1.2))) : 0;

  const right = W - 40, top = 30;
  const els: React.ReactNode[] = [];
  if (step > 0 && enter > 0) {
    if (spec.kind === "rounds") {
      const big = `${step} / ${n}`;
      const bw = Math.max(textWidth(big, 64, true) + 60, 300);
      const cw = count ? Math.max(textWidth(shown ?? "", 56, true), textWidth(spec.label ?? "", 30, true)) + 56 : 0;
      const total = bw + (count ? cw + 14 : 0);
      const x0 = right - total;
      els.push(
        <g key="rounds" transform={`translate(${x0 + total / 2} ${top + 80}) scale(${back(enter) * (1 + 0.08 * punch)}) translate(${-(x0 + total / 2)} ${-(top + 80)})`}>
          <rect x={x0 + 6} y={top + 8} width={bw} height={150} rx={22} fill="#000" opacity={0.3} />
          <rect x={x0} y={top} width={bw} height={150} rx={22} fill={PANEL} stroke={INK} strokeWidth={5} />
          <text x={x0 + bw / 2} y={top + 38} fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing={4} textAnchor="middle" dominantBaseline="central" fill="#ffffff">ROUND</text>
          <text x={x0 + bw / 2} y={top + 92} fontFamily={FONT} fontWeight={900} fontSize={64} textAnchor="middle" dominantBaseline="central" fill={YELLOW} stroke={INK} strokeWidth={8} paintOrder="stroke">{big}</text>
          {/* one tick per round: done, now, to come */}
          {spec.steps.map((_, i) => {
            const tw = (bw - 40) / n, x = x0 + 20 + i * tw;
            return <rect key={i} x={x + 2} y={top + 130} width={Math.max(2, tw - 4)} height={10} rx={4} fill={i + 1 < step ? GREEN : i + 1 === step ? YELLOW : "rgba(255,255,255,0.25)"} />;
          })}
          {count ? (
            <g>
              <rect x={x0 + bw + 14 + 6} y={top + 8} width={cw} height={150} rx={22} fill="#000" opacity={0.3} />
              <rect x={x0 + bw + 14} y={top} width={cw} height={150} rx={22} fill={PANEL} stroke={INK} strokeWidth={5} />
              {spec.label ? <text x={x0 + bw + 14 + cw / 2} y={top + 38} fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing={4} textAnchor="middle" dominantBaseline="central" fill="#ffffff">{spec.label}</text> : null}
              <text x={x0 + bw + 14 + cw / 2} y={top + (spec.label ? 96 : 75)} fontFamily={FONT} fontWeight={900} fontSize={56 * (1 + 0.12 * countPulse)} textAnchor="middle" dominantBaseline="central"
                fill="#ffffff" stroke={INK} strokeWidth={8} paintOrder="stroke">{shown ?? ""}</text>
            </g>
          ) : null}
        </g>,
      );
    } else {
      // steps: a row of medallions joined by a line that fills as the video goes, the current step's name under it
      const gap = Math.min(64, 560 / Math.max(1, n - 1)), r = Math.min(20, gap * 0.36);
      const rowW = gap * (n - 1);
      const name = spec.steps[step - 1] ?? "";
      const nameW = textWidth(name.toUpperCase(), 34, true) + 40;
      const cw = count ? textWidth(shown ?? "", 50, true) + 50 : 0;
      const pw = Math.max(rowW + 2 * r + 60, nameW + (count ? cw + 20 : 0) + 30);
      const x0 = right - pw, cy = top + 40;
      const fillTo = rowW * clamp01((prog * n - 0.5) / Math.max(1, n - 1));
      els.push(
        <g key="steps" transform={`translate(${right - pw / 2} ${top + 70}) scale(${back(enter)}) translate(${-(right - pw / 2)} ${-(top + 70)})`}>
          <rect x={x0 + 6} y={top + 8} width={pw} height={150} rx={22} fill="#000" opacity={0.3} />
          <rect x={x0} y={top} width={pw} height={150} rx={22} fill={PANEL} stroke={INK} strokeWidth={5} />
          <g transform={`translate(${x0 + (pw - rowW) / 2} ${cy})`}>
            <line x1={0} y1={0} x2={rowW} y2={0} stroke="rgba(255,255,255,0.25)" strokeWidth={8} strokeLinecap="round" />
            <line x1={0} y1={0} x2={Math.max(0, fillTo)} y2={0} stroke={GREEN} strokeWidth={8} strokeLinecap="round" />
            {spec.steps.map((_, i) => {
              const now = i + 1 === step, done = i + 1 < step;
              const s = now ? 1.25 + 0.25 * punch : 1;
              return (
                <g key={i} transform={`translate(${i * gap} 0) scale(${s})`}>
                  <circle r={r} fill={done ? GREEN : now ? YELLOW : "#2a2d44"} stroke={INK} strokeWidth={4} />
                  {done ? <path d={`M ${-r * 0.45} 0 L ${-r * 0.1} ${r * 0.35} L ${r * 0.5} ${-r * 0.35}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
                </g>
              );
            })}
          </g>
          <text x={x0 + 30} y={top + 112} fontFamily={FONT} fontWeight={900} fontSize={34} dominantBaseline="central" fill={YELLOW} stroke={INK} strokeWidth={6} paintOrder="stroke"
            opacity={clamp01(stepT / 0.25)}>{name.toUpperCase()}</text>
          {count ? (
            <text x={right - 30} y={top + 110} fontFamily={FONT} fontWeight={900} fontSize={50 * (1 + 0.12 * countPulse)} textAnchor="end" dominantBaseline="central"
              fill="#ffffff" stroke={INK} strokeWidth={8} paintOrder="stroke">{shown ?? ""}</text>
          ) : null}
        </g>,
      );
    }
  }

  // the name card, bottom left above the captions: slides in when the subject changes
  if (card && cardBeat >= 0 && (card.title || card.name)) {
    const k = ease(sec(beats[cardBeat]!.from + 4) / 0.45);
    const title = (card.title ?? card.name ?? "").toUpperCase();
    const fl = !!card.name && hasFlag(card.name);
    const fw = fl ? 84 : 0;
    const tw = Math.max(textWidth(title, 46, true), card.sub ? textWidth(card.sub, 30) : 0);
    const cw = Math.min(900, tw + fw + (fl ? 26 : 0) + 64);
    const ch = card.sub ? 128 : 88;
    const yb = Math.round(H * LONG_CAPTION_TOP) - 20;
    const x = 40 - (1 - k) * (cw + 60), y = yb - ch;
    els.push(
      <g key="card" opacity={clamp01(k * 1.5)}>
        <rect x={x + 6} y={y + 8} width={cw} height={ch} rx={18} fill="#000" opacity={0.3} />
        <rect x={x} y={y} width={cw} height={ch} rx={18} fill="#fffaf0" stroke={INK} strokeWidth={5} />
        <rect x={x} y={y} width={14} height={ch} rx={7} fill={YELLOW} stroke={INK} strokeWidth={4} />
        {fl ? (
          <g>
            <FlagArt name={card.name!} x={x + 34} y={y + (ch - 56) / 2} w={fw} h={56} wave={false} />
            <rect x={x + 34} y={y + (ch - 56) / 2} width={fw} height={56} fill="none" stroke={INK} strokeWidth={3} />
          </g>
        ) : null}
        <text x={x + 34 + fw + (fl ? 26 : 0)} y={y + (card.sub ? 44 : ch / 2)} fontFamily={FONT} fontWeight={900} fontSize={46} dominantBaseline="central" fill={INK}>{title}</text>
        {card.sub ? <text x={x + 34 + fw + (fl ? 26 : 0)} y={y + 94} fontFamily={FONT} fontWeight={700} fontSize={30} dominantBaseline="central" fill="#4a4660">{card.sub}</text> : null}
      </g>,
    );
  }
  if (!els.length) return null;
  return (
    <svg data-hud viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {els}
    </svg>
  );
};
