/**
 * Full-frame and overlay pieces for the disasters channel: HonestyTag (the genre's trust device on every
 * realistic shot), CauseBoard (the ending scorecard), ReportPage (the real investigation report over the
 * doc kit's DocumentProp). HTML over AbsoluteFill, pure functions of the frame `t`.
 */
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { DocumentProp, type DocumentPropProps } from "../doc/DocumentProp";
import { fmtDate } from "../doc/theme";
import { ease, outCubic, typed } from "./Texture";
import { type LookProp, useDisasterLook } from "./looks";

/** channel.json look.honestyTags, by key (the texts are the channel's; keep them in step). */
export const HONESTY = {
  reconstruction: "3D reconstruction · not actual footage",
  reported: "as reported",
  principle: "general principle",
  paused: "time paused",
  speed: "2× speed",
} as const;
export type HonestyKey = keyof typeof HONESTY;

/** A tag that says the picture is a reconstruction (preset or own text): shown at the start of the shot, then fades. */
export const isReconstructionTag = (s: string) => s === "reconstruction" || /not actual footage/i.test(s);

/** The honesty tag in mono, a preset key or the channel's own text; fine print (data-probe="skip": legal line, like a
 * credit, not text to read), typed on in a corner, quiet (owner 2026-12-10: small, see-through plate, softened ink).
 * A reconstruction tag shows for the first `hold` seconds of the beat (default 2.5) and fades; every other tag
 * (reported, principle, paused, speed) stays the whole beat. `hold={0}` keeps a reconstruction tag up all beat.
 * `corner="topRight"` (long videos) keeps it off a board's or screen's title written top left, next to the channel
 * badge (L-20261205-41: the tag printed over the first letters of every case-board title); the default stays top left,
 * under the badge on a Short. */
export const HonestyTag: React.FC<LookProp & { t: number; tag: HonestyKey | string; at?: number; sub?: string; corner?: "topLeft" | "topRight"; hold?: number }> = ({ look, t, tag, at, sub, corner = "topLeft", hold = 2.5 }) => {
  const L = useDisasterLook(look);
  const { width: w, height: h, fps } = useVideoConfig();
  const v = h > w, u = Math.min(w, h) / 1080;
  const text = (tag in HONESTY ? HONESTY[tag as HonestyKey] : tag).toUpperCase();
  const fade = hold > 0 && isReconstructionTag(tag) ? 1 - ease(t, Math.max(at ?? 0, 0) + hold * fps, 12) : 1;
  const k = ease(t, at, 8) * fade;
  if (k <= 0) return null;
  const size = (v ? 20 : 16) * u;   // was 30 (Short) / 24 (long): ~65%
  return (
    <div data-probe="skip" style={{ position: "absolute", ...(corner === "topRight" && !v ? { right: 56 * u } : { left: (v ? 48 : 56) * u }), top: (v ? 200 : 48) * u, opacity: k * 0.85, fontFamily: L.fonts.mono, color: L.ink,
      fontSize: size, letterSpacing: size * 0.1, padding: `${size * 0.25}px ${size * 0.5}px`, borderLeft: `${3 * u}px solid ${L.label}`, borderRadius: 3 * u }}>
      {/* the plate: the look's panel colour at about half its weight, so the scene shows through */}
      <div style={{ position: "absolute", inset: 0, background: L.panel, opacity: 0.55, borderRadius: 3 * u }} />
      <div style={{ position: "relative", opacity: 0.78 }}>{typed(text, t, at, 2.2)}</div>
      {sub ? <div style={{ position: "relative", fontSize: size * 0.85, opacity: 0.6, marginTop: size * 0.2 }}>{sub}</div> : null}
    </div>
  );
};

export type Cause = { label: string; detail?: string; at?: number; verdict?: "cause" | "factor" | "ruled out" };

/** The ending scorecard: each cause slides in on its word and gets a stamp (red CAUSE, accent FACTOR,
 * grey RULED OUT). */
export const CauseBoard: React.FC<LookProp & { t: number; title: string; causes: Cause[]; titleAt?: number }> = ({ look, t, title, causes, titleAt }) => {
  const L = useDisasterLook(look);
  const { width: w, height: h } = useVideoConfig();
  const v = h > w, u = Math.min(w, h) / 1080;
  const size = (v ? 46 : 40) * u;
  const tk = ease(t, titleAt, 10);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${L.bg[0]}, ${L.bg[1]})`, padding: v ? `${300 * u}px ${70 * u}px` : `${90 * u}px ${180 * u}px`, display: "flex", flexDirection: "column", justifyContent: "center", gap: size * 0.6 }}>
      <div style={{ fontFamily: L.fonts.title, fontWeight: 700, fontSize: size * 1.5, color: L.ink, opacity: tk, transform: `translateY(${(1 - tk) * 20}px)`, marginBottom: size * 0.4 }}>{title}</div>
      {causes.map((c, i) => {
        const k = ease(t, c.at, 10);
        const sk = c.at === undefined ? 1 : outCubic((t - c.at - 12) / 6);
        const verdict = c.verdict ?? "cause";
        const col = verdict === "cause" ? L.fail : verdict === "factor" ? L.accent : L.muted;
        return (
          <div key={i} style={{ position: "relative", opacity: k, transform: `translateX(${(1 - k) * -40 * u}px)`, background: L.panel, borderLeft: `${8 * u}px solid ${k > 0 && sk > 0 ? col : L.muted}`,
            padding: `${size * 0.5}px ${size * 0.7}px`, paddingRight: size * 6, borderRadius: 6 * u }}>
            <div style={{ fontFamily: L.fonts.mono, fontWeight: 700, fontSize: size, color: L.ink, letterSpacing: size * 0.06 }}>{typed(c.label.toUpperCase(), t, c.at, 1.8)}</div>
            {c.detail ? <div style={{ fontFamily: L.fonts.body, fontSize: size * 0.72, color: L.muted, marginTop: size * 0.15 }}>{c.detail}</div> : null}
            {sk > 0 ? (
              <div style={{ position: "absolute", right: size * 0.6, top: "50%", transform: `translateY(-50%) rotate(-8deg) scale(${1.7 - 0.7 * sk})`, opacity: sk,
                border: `${5 * u}px solid ${col}`, color: col, fontFamily: L.fonts.value, fontSize: size * 0.9, padding: `0 ${size * 0.3}px`, letterSpacing: size * 0.06, borderRadius: 6 * u }}>
                {verdict.toUpperCase()}
              </div>
            ) : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** The investigation report on screen: DocumentProp with the agency's header (agency on the small caps line,
 * so a long agency name never wraps into the body), the report's page number
 * and date chips, and the highlighter on the finding (DocumentProp's `hiAt`). */
export const ReportPage: React.FC<LookProp & Omit<DocumentPropProps, "w" | "h" | "header" | "source" | "surface"> & {
  agency: string; report: string; page: number; date: string; kind?: string;
  /** false leaves out the page and date chips (their fine print is under a Short's 44 px minimum) */
  chips?: boolean;
  /** false leaves out the source credit at the foot of the page (a Short draws its own above the captions) */
  credit?: boolean;
}> = ({ look, agency, report, page, date, kind = "Accident report", chips = true, credit = true, ...doc }) => {
  const L = useDisasterLook(look);
  const { width: w, height: h } = useVideoConfig();
  const v = h > w, u = Math.min(w, h) / 1080;
  const size = (v ? 34 : 32) * u;
  const chip: React.CSSProperties = { fontFamily: L.fonts.mono, fontWeight: 700, fontSize: size, letterSpacing: size * 0.1, color: L.ink, background: L.panel, padding: `${size * 0.3}px ${size * 0.6}px`, borderRadius: 4 * u };
  return (
    <AbsoluteFill>
      <DocumentProp {...doc} w={w} h={h} surface={L.surface} header={{ form: agency, title: `${kind}: ${report}` }} source={credit ? `${agency} · ${fmtDate(date)}` : undefined} />
      {chips ? (
        <div style={{ position: "absolute", right: (v ? 48 : 56) * u, top: (v ? 210 : 48) * u, display: "flex", gap: size * 0.4 }}>
          <div style={chip}>{`P. ${page}`}</div>
          <div style={{ ...chip, color: L.label }}>{fmtDate(date).toUpperCase()}</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
