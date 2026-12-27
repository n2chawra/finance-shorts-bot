// Shared pieces for "What if every country gave back the land it bought?" (v-20261227-11). The look: a refund desk
// laid over the vintage map. Every sale is a paper REFUND receipt (its price from params.fig, never typed here), a
// NOW SERVING ticket counter at the top calls each seller in turn, and the small things standing on the map (a
// Russian fort, a British warship, cactus, port cranes, a ferry, tents, flag poles) are built from the flat kit's
// shapes. Oman's flag is drawn here (the flag table has no Oman).
import React from "react";
import { Ball, Block, INK, Limb, shade } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import type { Fill } from "../../flat/map";

export type LL = [number, number];

export const SEA = "#4f93a8";
export const PAPER = "#fbf5e6";
export const RED = "#d8323c";

/** Named colours: params name them, so no colour code sits in the script. */
export const COL: Record<string, string> = {
  gold: "#ffd84a", red: "#e8453c", blue: "#2f63c8", french: "#2f5fc0", ru: "#3b6fb6", mx: "#2e8b57", dk: "#c8102e",
  se: "#1d5fa8", om: "#c8102e", pk: "#1f6b3a", sand: "#e6b55a", pale: "#cfe6ff", ink: INK, white: "#ffffff",
};
export const col = (name?: string, dflt = "#ffffff"): string => (name ? COL[name] ?? dflt : dflt);

/** Each country's own flag when a beat fills it (the flag table's names). */
export const FLAGS: Record<string, Fill> = {
  russia: { fill: "#3b6fb6", flag: "Russia" },
  canada: { fill: "#d52b1e", flag: "Canada" },
  usa: { fill: "#3c5a9a", flag: "United States of America" },
  mexico: { fill: "#2e8b57", flag: "Mexico" },
  denmark: { fill: "#c8102e", flag: "Denmark" },
  pakistan: { fill: "#1f6b3a", flag: "Pakistan" },
  sweden: { fill: "#1d5fa8", flag: "Sweden" },
  france: { fill: "#2f5fc0", flag: "France" },
  haiti: { fill: "#1d3f8f", flag: "Haiti" },
  uk: { fill: "#2c3f8a", flag: "United Kingdom" },
};

/** The light over each place: its sea and a wash over the paper. */
export const LOOKS = {
  north: { sea: "#4a8aa3", tint: "#dfe8f2", tintO: 0.12 },
  old: { sea: "#4f8a9e", tint: "#f0d9a8", tintO: 0.16 },
  desert: { sea: "#58a0b4", tint: "#ffe2b0", tintO: 0.12 },
  tropic: { sea: "#3fa3b8", tint: "#fff4dc", tintO: 0.04 },
  gulf: { sea: "#4e9cb0", tint: "#ffe9c8", tintO: 0.1 },
  dusk: { sea: "#447f98", tint: "#c9c2dc", tintO: 0.14 },
  day: { sea: "#5aa6bd", tint: "#ffffff", tintO: 0 },
};
export type Look = { sea: string; tint: string; tintO: number };

// ------------------------------------------------------------------ the refund desk

/**
 * A paper refund receipt hanging from its top middle at (x, y): a red REFUND header, who it goes `to`, a dashed rule,
 * the `price` (a string from params.fig) and a zig-zag torn edge. `k` 0 → 1 unrolls it down from the top; `price` prints
 * on `printed` (0..1); `sealed` (0..1) covers it with a wax seal and a big "?" (the refund still to come); `tear` 0..1
 * rips the seal open; `len` stretches it (a pricier receipt is longer). `s` scales the whole receipt.
 */
export const Receipt: React.FC<{
  x: number; y: number; to?: string; price?: string; k?: number; printed?: number; sealed?: number; tear?: number;
  len?: number; s?: number; rot?: number; flag?: string;
}> = ({ x, y, to, price = "", k = 1, printed = 1, sealed = 0, tear = 0, len = 1, s = 1, rot = 0, flag }) => {
  if (k <= 0) return null;
  const W = 420, H = (430 + 120 * (len - 1));
  const h = H * Math.min(1, k);
  const body = `M${-W / 2},0 L${W / 2},0 L${W / 2},${h} ` +
    Array.from({ length: 12 }, (_, i) => { const xr = W / 2 - (i + 0.5) * (W / 12), xl = W / 2 - (i + 1) * (W / 12); return `L${xr},${h + 16} L${xl},${h}`; }).join(" ") + " Z";
  const clip = `rc${Math.round(x)}${Math.round(y)}${Math.round(W * len)}`;
  const pr = Math.max(0, Math.min(1, printed));
  // every word on the receipt stays at least 50 px on screen however small the receipt is drawn (layout gate)
  const fsMin = 50 / Math.max(0.1, s);
  const fHead = Math.max(62, fsMin), fTo = Math.max(56, fsMin), fPrice = Math.max(70, fsMin);
  const hHead = Math.max(96, fHead + 34);
  const toW = to ? to.length * fTo * 0.66 : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d={body} fill={INK} opacity={0.28} transform="translate(10 12)" />
      <path d={body} fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <defs><clipPath id={clip}><path d={body} /></clipPath></defs>
      <g clipPath={`url(#${clip})`}>
        <rect x={-W / 2} y={0} width={W} height={hHead} fill={RED} />
        <text x={0} y={hHead / 2 + fHead * 0.36} fontFamily="Poppins" fontWeight={900} fontSize={fHead} textAnchor="middle" fill="#ffffff" letterSpacing={4}>REFUND</text>
        {to ? <text x={0} y={hHead + 20 + fTo * 0.8} fontFamily="Poppins" fontWeight={800} fontSize={fTo} textAnchor="middle" fill={INK}
          {...(toW > W - 40 ? { textLength: W - 40, lengthAdjust: "spacingAndGlyphs" } : {})}>{to}</text> : null}
        <line x1={-W / 2 + 26} y1={hHead + 36 + fTo} x2={W / 2 - 26} y2={hHead + 36 + fTo} stroke={INK} strokeWidth={4} strokeDasharray="12 10" />
        {[0, 1].map((i) => <rect key={i} x={-W / 2 + 30} y={222 + i * 26} width={W - 60 - i * 90} height={10} rx={5} fill="#c9bea2" />)}
        {flag ? <g transform={`translate(${W / 2 - 96} 214)`}><FlagArt name={flag} w={66} h={44} /></g> : null}
        {price && pr > 0 ? (
          <text x={0} y={H - 64} fontFamily="Poppins" fontWeight={900} fontSize={fPrice} textAnchor="middle" fill={INK}
            opacity={pr} transform={`translate(0 ${(1 - pr) * 14})`}>{price}</text>
        ) : null}
      </g>
      {sealed > 0 ? <Seal y={h * 0.62} k={sealed} tear={tear} /> : null}
    </g>
  );
};

/** The wax seal and big "?" over a sealed receipt; `tear` rips it in two halves that fall apart. */
const Seal: React.FC<{ y: number; k: number; tear: number }> = ({ y, k, tear }) => {
  const o = Math.min(1, k * 2) * (1 - Math.max(0, tear - 0.6) / 0.4);
  if (o <= 0) return null;
  const sp = tear * 90;
  const half = (side: -1 | 1) => (
    <g transform={`translate(${side * sp} ${tear * tear * 60}) rotate(${side * tear * 24})`}>
      <path d={side < 0 ? "M0,-150 L-170,-150 L-170,150 L0,150 L-14,80 L12,20 L-10,-40 L10,-100 Z" : "M0,-150 L170,-150 L170,150 L0,150 L-14,80 L12,20 L-10,-40 L10,-100 Z"}
        fill="#efe4c8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
  return (
    <g transform={`translate(0 ${y}) scale(${0.6 + 0.4 * Math.min(1, k)})`} opacity={o}>
      {half(-1)}{half(1)}
      {tear < 0.2 ? (
        <g>
          <circle r={84} fill="#b3262e" stroke={INK} strokeWidth={6} />
          <circle r={64} fill="none" stroke="#e05a5a" strokeWidth={5} />
          <text x={0} y={46} fontFamily="Poppins" fontWeight={900} fontSize={140} textAnchor="middle" fill="#ffd84a" stroke={INK} strokeWidth={10} paintOrder="stroke">?</text>
        </g>
      ) : null}
    </g>
  );
};

/**
 * The NOW SERVING ticket counter fixed at the top of the frame: a red box on a bracket with the seller being served
 * (`text`, a name from params); when the name changes it flips over (`flip` = frames since the change).
 */
export const Counter: React.FC<{ W: number; y?: number; text: string; flip: number; k?: number }> = ({ W, y = 150, text, flip, k = 1 }) => {
  if (k <= 0) return null;
  const fs = 60, w = Math.max(440, text.length * fs * 0.68 + 80);
  const turn = flip >= 0 && flip < 10 ? Math.abs(Math.cos((flip / 10) * Math.PI)) : 1;
  const x = W / 2;
  return (
    <g opacity={Math.min(1, k * 2)}>
      <Limb a={[x, y - 60]} b={[x, y]} w={10} color="#6b6b78" />
      <rect x={x - w / 2 + 6} y={y + 8} width={w} height={170} rx={22} fill={INK} opacity={0.3} />
      <rect x={x - w / 2} y={y} width={w} height={170} rx={22} fill="#2a2433" stroke={INK} strokeWidth={6} />
      <text x={x} y={y + 54} fontFamily="Poppins" fontWeight={800} fontSize={48} textAnchor="middle" fill="#ffb3a8" letterSpacing={3}>NOW SERVING</text>
      <g transform={`translate(${x} ${y + 120}) scale(1 ${turn})`}>
        <text x={0} y={22} fontFamily="Poppins" fontWeight={900} fontSize={fs} textAnchor="middle" fill="#ff5a4a" letterSpacing={2}>{text}</text>
      </g>
    </g>
  );
};

/** The seller called at frame `t` from `serving` ([{at: frame, text}], in order): the name and frames since it changed. */
export const servingAt = (t: number, serving: { at: number; text: string }[]): { text: string; flip: number } => {
  let text = "", since = 1e9;
  for (const s of serving) if (t >= s.at) { text = s.text; since = t - s.at; }
  return { text, flip: since };
};

// ------------------------------------------------------------------ small things on the map
type P = { x: number; y: number; s?: number; t?: number };

/** Oman's flag (white over red over green, a red band at the hoist), drawn here because the flag table lacks it. */
export const OmanFlag: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g>
    <rect x={x} y={y} width={w} height={h / 3} fill="#ffffff" />
    <rect x={x} y={y + h / 3} width={w} height={h / 3} fill="#db161b" />
    <rect x={x} y={y + (2 * h) / 3} width={w} height={h / 3} fill="#008000" />
    <rect x={x} y={y} width={w * 0.26} height={h} fill="#db161b" />
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={4} />
  </g>
);

/**
 * A flag on a pole with its foot at (x, y): `name` (a flag-table name, or "Oman"), `raise` 0..1 runs the cloth up the
 * pole, `sag` 0..1 droops it, the cloth waving with `t`; `k` pops the pole in.
 */
export const Pole: React.FC<P & { name: string; raise?: number; sag?: number; k?: number; tilt?: number }> = ({ x, y, s = 1, t = 0, name, raise = 1, sag = 0, k = 1, tilt = 0 }) => {
  if (k <= 0) return null;
  const H = 230, fw = 120, fh = 80;
  const top = -H + (1 - Math.max(0, Math.min(1, raise))) * (H - fh - 20);
  const wav = Math.sin(t / 6) * 4 * (1 - sag);
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s * Math.min(1.1, k)})`}>
      <ellipse cx={0} cy={4} rx={30} ry={8} fill={INK} opacity={0.3} />
      <Limb a={[0, 0]} b={[0, -H]} w={8} color="#8a8f99" />
      <Ball x={0} y={-H - 6} r={9} fill="#ffd84a" />
      <g transform={`translate(6 ${top}) skewY(${wav + sag * 40}) scale(${1 - sag * 0.35} 1)`}>
        {name === "Oman" ? <OmanFlag x={0} y={0} w={fw} h={fh} /> : <FlagArt name={name} x={0} y={0} w={fw} h={fh} wave />}
      </g>
    </g>
  );
};

/** A log fort with a stockade and a blockhouse (Russian America's capital, New Archangel). */
export const Fort: React.FC<P & { sag?: number }> = ({ x, y, s = 1, t = 0, sag = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={120} ry={14} fill={INK} opacity={0.25} />
    {Array.from({ length: 11 }, (_, i) => (
      <path key={i} d={`M${-110 + i * 20},0 L${-110 + i * 20},-58 L${-100 + i * 20},-72 L${-90 + i * 20},-58 L${-90 + i * 20},0 Z`} fill={shade("#8a5a32", (i % 3) * 0.06)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    ))}
    <Block x={-40} y={-120} w={80} h={64} fill="#a8743f" />
    <path d="M-52,-120 L0,-150 L52,-120 Z" fill="#6b4a2a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-12} y={-100} width={24} height={22} fill="#3a2a1a" />
    <Pole x={70} y={-60} s={0.7} t={t} name="Russia" sag={sag} />
  </g>
);

/** A steam-and-sail warship in profile, its Union flag at the stern, bobbing on the swell. */
export const Warship: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 9) * 4}) rotate(${Math.sin(t / 13) * 2}) scale(${s})`}>
    <path d="M-130,0 L130,0 L104,40 L-110,40 Z" fill="#2f2f3a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-120} y={12} width={230} height={8} fill="#c8a24a" />
    {[-80, -40, 0, 40, 80].map((px) => <circle key={px} cx={px} cy={26} r={5} fill="#c8a24a" />)}
    <Block x={-20} y={-40} w={34} h={40} fill="#3a3a46" />
    {[0, 1, 2].map((i) => <circle key={i} cx={-4 + i * 6} cy={-56 - i * 22 - ((t * 1.2) % 22)} r={12 + i * 5} fill="#dcdcdc" opacity={0.65 - i * 0.18} />)}
    {[-70, 50].map((mx) => (
      <g key={mx}>
        <Limb a={[mx, 0]} b={[mx, -140]} w={6} color="#6b4a2a" />
        <path d={`M${mx + 4},-130 Q${mx + 44 + Math.sin(t / 7) * 4},-90 ${mx + 4},-40 Z`} fill="#f4ecd8" stroke={INK} strokeWidth={4} />
      </g>
    ))}
    <g transform="translate(-150 -60)"><FlagArt name="United Kingdom" w={78} h={52} wave /></g>
    <Limb a={[-128, 0]} b={[-128, -62]} w={4} color="#6b4a2a" />
  </g>
);

/** A saguaro cactus that sways a little. */
export const Cactus: React.FC<P & { sway?: number }> = ({ x, y, s = 1, t = 0, sway = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(t / 16) * 2 + sway * 8}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={34} ry={8} fill={INK} opacity={0.25} />
    <path d="M-14,0 L-14,-120 Q0,-140 14,-120 L14,0 Z" fill="#4f9a4a" stroke={INK} strokeWidth={5} />
    <path d="M-14,-60 L-36,-60 L-36,-96 Q-28,-106 -22,-96 L-22,-74 L-14,-74" fill="#4f9a4a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M14,-44 L36,-44 L36,-84 Q28,-94 22,-84 L22,-58 L14,-58" fill="#4f9a4a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <line x1={0} y1={-110} x2={0} y2={-10} stroke="#3a7a38" strokeWidth={3} />
  </g>
);

/** A container crane on a quay whose boom swings out by `swing` (0..1), a box hanging from it. */
export const Crane: React.FC<P & { swing?: number }> = ({ x, y, s = 1, t = 0, swing = 0 }) => {
  const a = -20 + swing * 40;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={70} ry={10} fill={INK} opacity={0.25} />
      <Limb a={[-40, 0]} b={[-30, -160]} w={10} color="#e0a030" />
      <Limb a={[40, 0]} b={[30, -160]} w={10} color="#e0a030" />
      <Limb a={[-30, -110]} b={[30, -110]} w={8} color="#e0a030" />
      <g transform={`rotate(${a} 0 -160)`}>
        <Limb a={[-60, -160]} b={[150, -160]} w={12} color="#e0a030" />
        <Limb a={[120, -160]} b={[120, -96 + Math.sin(t / 10) * 4]} w={3} color={INK} />
        <Block x={96} y={-96 + Math.sin(t / 10) * 4} w={48} h={30} fill="#3a78c0" />
      </g>
    </g>
  );
};

/** A cargo ship in profile with a stack of boxes; `dock` 0..1 brings it in to the quay from the right. */
export const Freighter: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 10) * 3}) scale(${s})`}>
    <path d="M-120,0 L120,0 L96,38 L-104,38 Z" fill="#b5452e" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {[["#3a78c0", -90], ["#e0a030", -50], ["#2e8b57", -10], ["#c8463a", 30]].map(([c, bx], i) => <Block key={i} x={bx as number} y={-34} w={38} h={34} fill={c as string} />)}
    <Block x={70} y={-60} w={36} h={60} fill="#f4ecd8" />
    <rect x={78} y={-52} width={20} height={10} fill="#3a5a7a" />
  </g>
);

/** A small ferry with a flag on its stern. */
export const Ferry: React.FC<P & { flag: string; a?: number }> = ({ x, y, s = 1, t = 0, flag, a = 0 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 8) * 3}) rotate(${a}) scale(${s})`}>
    <path d={`M-90,12 q-30,6 -60,2`} fill="none" stroke="#eef8fa" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
    <path d="M-70,0 L70,0 L54,28 L-58,28 Z" fill="#f4ecd8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <Block x={-30} y={-30} w={60} h={30} fill="#ffffff" />
    {[-18, 0, 18].map((wx) => <rect key={wx} x={wx - 5} y={-22} width={10} height={10} fill="#3a5a7a" />)}
    <Limb a={[-60, 0]} b={[-60, -56]} w={4} color="#6b4a2a" />
    <g transform="translate(-56 -56)"><FlagArt name={flag} w={54} h={36} wave /></g>
  </g>
);

/** An army camp tent; `sag` 0..1 slumps it. */
export const Tent: React.FC<P & { sag?: number }> = ({ x, y, s = 1, sag = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s} ${s * (1 - sag * 0.4)})`}>
    <ellipse cx={0} cy={4} rx={60} ry={9} fill={INK} opacity={0.25} />
    <path d={`M-56,0 Q${-20 + sag * 10},${-40 + sag * 20} 0,-70 Q${20 - sag * 10},${-40 + sag * 20} 56,0 Z`} fill="#e8dcc0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M0,-70 L-10,0 L10,0 Z" fill="#5b4a3a" />
  </g>
);

/** An empty coin purse turned inside out, a moth fluttering out of it (`k` 0..1). */
export const Purse: React.FC<P & { k?: number }> = ({ x, y, s = 1, t = 0, k = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30,-10 Q-36,30 0,34 Q36,30 30,-10 Z" fill="#8a5a32" stroke={INK} strokeWidth={4} />
    <path d={`M-30,-10 Q0,${-10 - 24 * k} 30,-10`} fill="#c9a46a" stroke={INK} strokeWidth={4} />
    {k > 0.2 ? (
      <g transform={`translate(${Math.sin(t / 3) * 14} ${-30 - 60 * k})`} opacity={Math.min(1, (k - 0.2) * 3)}>
        <ellipse cx={-9} cy={0} rx={10} ry={6 + Math.sin(t / 1.5) * 4} fill="#d8d0bc" stroke={INK} strokeWidth={2} />
        <ellipse cx={9} cy={0} rx={10} ry={6 - Math.sin(t / 1.5) * 4} fill="#d8d0bc" stroke={INK} strokeWidth={2} />
      </g>
    ) : null}
  </g>
);

/** The sun turning into the moon and back (a night going by): `turn` 0..1 runs one whole night. */
export const SunMoon: React.FC<{ x: number; y: number; turn: number; r?: number }> = ({ x, y, turn, r = 70 }) => {
  const night = Math.sin(Math.PI * Math.max(0, Math.min(1, turn)));
  const a = turn * 360;
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <circle r={r * 1.6} fill="#ffe9a0" opacity={0.25 * (1 - night)} />
      {Array.from({ length: 10 }, (_, i) => (
        <line key={i} x1={0} y1={-r * 1.2} x2={0} y2={-r * 1.5} stroke="#ffc43d" strokeWidth={10} strokeLinecap="round" transform={`rotate(${i * 36})`} opacity={1 - night} />
      ))}
      <circle r={r} fill={night > 0.5 ? "#e8e6f2" : "#ffd23d"} stroke={INK} strokeWidth={6} />
      {night > 0.5 ? <circle cx={r * 0.4} cy={-r * 0.2} r={r * 0.85} fill="#2a3a5a" opacity={(night - 0.5) * 2} /> : null}
    </g>
  );
};

const props = { COL, FLAGS, LOOKS };
export default props;
