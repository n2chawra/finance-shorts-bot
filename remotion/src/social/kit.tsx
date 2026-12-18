/**
 * Facebook image posts and Stories (owner, 2026-12-18; docs/plans/facebook-posts.md): what every still shares.
 * The picture is made new for each item (src/social/items/<id>.tsx) on the channel's own kit (flat, three,
 * three/daylight); this file only has the sizes, each Page's brand, and the few words laid over the picture.
 * Everything here is HTML over the art, sized for a phone. No video, no video frames.
 */
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { FONT } from "../design/fonts";

export type Kind = "post" | "story";
export const SIZE: Record<Kind, { w: number; h: number }> = { post: { w: 1080, h: 1350 }, story: { w: 1080, h: 1920 } };
/** Story text stays clear of Facebook's own header and reply bar; a post only needs a margin. */
export const SAFE: Record<Kind, { top: number; bottom: number; side: number }> = {
  post: { top: 56, bottom: 48, side: 60 }, story: { top: 250, bottom: 340, side: 70 },
};
/** The smallest text allowed (source line and brand mark excepted: 24). */
export const MIN_TEXT = 36;

export type Brand = { name: string; accent: string; ink: string; paper: string };
export const BRANDS = {
  "kaise-chalta-hai": { name: "Kaise Chalta Hai", accent: "#f0b429", ink: "#0f2c3b", paper: "#fff7e6" },
  "india-maps": { name: "Naksha Bharat", accent: "#ffc43d", ink: "#12283b", paper: "#fff8ea" },
  "how-tech-and-ai-actually-work-chips-ai-p": { name: "A Billion Switches", accent: "#57d4ff", ink: "#0b0f17", paper: "#f3f7fb" },
  "geography-maps-geopolitical-mysteries": { name: "The Why Atlas", accent: "#ffd84a", ink: "#1d1a2b", paper: "#fffaf0" },
} satisfies Record<string, Brand>;
export type Slug = keyof typeof BRANDS;

/** One item: its kind and its slides (1 for a Story; 1, or 3 to 5 for an album post). */
export type SocialItem = { channel: Slug; kind: Kind; slides: React.FC[] };

/** Reads every [data-text] box in the finished page and logs what is wrong as one "SOCIAL [...]" line (scripts/social.ts). */
function probe(root: HTMLElement, kind: Kind): string[] {
  const out: string[] = [], { w, h } = SIZE[kind], safe = kind === "story" ? SAFE.story : { top: 20, bottom: 20, side: 20 };
  const frame = root.getBoundingClientRect(), z = frame.width / w || 1;
  const boxes = Array.from(root.querySelectorAll<HTMLElement>("[data-text]")).filter((e) => e.textContent?.trim()).map((e) => {
    const r = document.createRange(); r.selectNodeContents(e);
    const b = r.getBoundingClientRect();
    return { text: e.textContent!.trim().slice(0, 40), x0: (b.left - frame.left) / z, y0: (b.top - frame.top) / z, x1: (b.right - frame.left) / z, y1: (b.bottom - frame.top) / z,
      size: parseFloat(getComputedStyle(e).fontSize), small: e.hasAttribute("data-small") };
  });
  for (const b of boxes) {
    if (b.size < (b.small ? 24 : MIN_TEXT)) out.push(`"${b.text}" is ${b.size}px`);
    if (b.x0 < 16 || b.x1 > w - 16 || b.y0 < safe.top - 12 || b.y1 > h - safe.bottom + 12) out.push(`"${b.text}" leaves the ${kind === "story" ? "safe area" : "frame"}`);
  }
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
    const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
    if (ox > 6 && oy > 10) out.push(`"${a.text}" overlaps "${b.text}"`);
  }));
  return out;
}

/** The sheet of one slide: `art` fills it edge to edge, `children` are the words over it. */
export const Slide: React.FC<{ kind: Kind; bg?: string; art: React.ReactNode; children?: React.ReactNode }> = ({ kind, bg = "#0b1724", art, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const hold = delayRender("social text check");
    void document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 300))).then(() => {
      if (ref.current) console.log(`SOCIAL ${JSON.stringify(probe(ref.current, kind))}`);
      continueRender(hold);
    });
  }, [kind]);
  return (
    <AbsoluteFill ref={ref} style={{ background: bg, overflow: "hidden", fontFamily: FONT, ...SIZE[kind] }}>
      <AbsoluteFill>{art}</AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: "none" }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

type Box = { x?: number; y?: number; bottom?: number; w?: number; align?: "left" | "center" | "right" };
const place = (kind: Kind, { x, y, bottom, w, align = "left" }: Box): React.CSSProperties => ({
  position: "absolute", left: x ?? SAFE[kind].side, width: w ?? SIZE[kind].w - 2 * SAFE[kind].side, textAlign: align,
  ...(bottom === undefined ? { top: y ?? SAFE[kind].top } : { bottom }),
});

/** The headline: at most ~9 words. Wrap the word that matters in <b> (it takes the accent). */
export const Headline: React.FC<Box & { kind: Kind; size?: number; color?: string; accent?: string; shadow?: boolean; children: React.ReactNode }> = ({ kind, size = 88, color = "#ffffff", accent = "#ffd84a", shadow = true, children, ...box }) => (
  <div data-text className="social-headline" style={{ ...place(kind, box), fontWeight: 800, fontSize: size, lineHeight: 1.16, letterSpacing: "-0.01em", color, textWrap: "balance" as never,
    textShadow: shadow ? "0 3px 18px rgba(0,0,0,.55), 0 2px 3px rgba(0,0,0,.5)" : undefined }}>
    <style>{`.social-headline b{color:${accent};font-weight:900}`}</style>{children}
  </div>
);

/** A smaller line: the question people answer, or one line of explanation. `bg` puts it on a solid strip. */
export const Line: React.FC<Box & { kind: Kind; size?: number; color?: string; bg?: string; weight?: number; children: React.ReactNode }> = ({ kind, size = 44, color = "#ffffff", bg, weight = 700, children, ...box }) => (
  <div style={place(kind, box)}>
    <span data-text style={{ display: "inline-block", fontSize: size, fontWeight: weight, lineHeight: 1.3, color, textShadow: bg ? undefined : "0 2px 10px rgba(0,0,0,.6)", ...(bg ? { background: bg, padding: "16px 26px", borderRadius: 18 } : {}) }}>{children}</span>
  </div>
);

/** Two to four answers of a quiz, one under another; `right` marks the answer (the Answer Story). */
export const Choices: React.FC<Box & { kind: Kind; brand: Brand; options: string[]; right?: number; size?: number }> = ({ kind, brand, options, right, size = 48, ...box }) => (
  <div style={{ ...place(kind, box), display: "flex", flexDirection: "column", gap: 20 }}>
    {options.map((o, i) => {
      const on = right === i, off = right !== undefined && !on;
      return (
        <div key={o} style={{ display: "flex", alignItems: "center", gap: 26, padding: "20px 30px", borderRadius: 24, background: on ? brand.accent : brand.paper, opacity: off ? 0.55 : 1, color: brand.ink, boxShadow: "0 8px 24px rgba(0,0,0,.3)" }}>
          <span data-text style={{ flex: "none", width: 66, height: 66, borderRadius: 33, background: brand.ink, color: brand.paper, fontSize: 38, fontWeight: 800, display: "grid", placeItems: "center" }}>{"ABCD"[i]}</span>
          <span data-text style={{ fontSize: size, fontWeight: 700, lineHeight: 1.2 }}>{o}</span>
          {on ? <svg width={54} height={54} viewBox="0 0 24 24" style={{ marginLeft: "auto", flex: "none" }}><path d="M4 12.5 10 18 20 6" fill="none" stroke={brand.ink} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
        </div>
      );
    })}
  </div>
);

/** A part's name with a line to the part: `at` is the point on the art, `x`/`y` the label's middle (px). */
export const Callout: React.FC<{ kind: Kind; at: [number, number]; x: number; y: number; text: string; brand: Brand; size?: number }> = ({ kind, at, x, y, text, brand, size = 40 }) => (
  <>
    <svg width={SIZE[kind].w} height={SIZE[kind].h} style={{ position: "absolute", inset: 0 }}>
      <line x1={x} y1={y} x2={at[0]} y2={at[1]} stroke={brand.ink} strokeWidth={10} strokeLinecap="round" opacity={0.6} />
      <line x1={x} y1={y} x2={at[0]} y2={at[1]} stroke={brand.accent} strokeWidth={5} strokeLinecap="round" />
      <circle cx={at[0]} cy={at[1]} r={13} fill={brand.accent} stroke={brand.ink} strokeWidth={5} />
    </svg>
    <div data-text style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", whiteSpace: "nowrap", background: brand.paper, color: brand.ink, fontSize: size, fontWeight: 700, lineHeight: 1.2, padding: "12px 22px", borderRadius: 14, boxShadow: "0 6px 18px rgba(0,0,0,.35)" }}>{text}</div>
  </>
);

/** Darkens the art behind words: "top", "bottom" or both. */
export const Scrim: React.FC<{ top?: number; bottom?: number; color?: string }> = ({ top = 0, bottom = 0, color = "8,16,26" }) => (
  <>
    {top ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: top, background: `linear-gradient(rgba(${color},.86), rgba(${color},.6) 55%, rgba(${color},0))` }} /> : null}
    {bottom ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bottom, background: `linear-gradient(rgba(${color},0), rgba(${color},.6) 45%, rgba(${color},.88))` }} /> : null}
  </>
);

/** The foot of every slide: the source of its facts on the left, the Page's name on the right. */
export const Foot: React.FC<{ kind: Kind; brand: Brand; source?: string; color?: string }> = ({ kind, brand, source, color = "#ffffff" }) => (
  <div style={{ position: "absolute", left: SAFE[kind].side, right: SAFE[kind].side, bottom: SAFE[kind].bottom, display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 30, color, textShadow: "0 1px 6px rgba(0,0,0,.6)" }}>
    <span data-text data-small style={{ fontSize: 24, fontWeight: 500, opacity: 0.85 }}>{source ?? ""}</span>
    <span data-text data-small style={{ fontSize: 30, fontWeight: 800, whiteSpace: "nowrap" }}>{brand.name}</span>
  </div>
);
