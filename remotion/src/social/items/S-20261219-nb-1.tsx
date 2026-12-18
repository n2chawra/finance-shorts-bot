/**
 * S-20261219-nb-1 (post, rank_map): India's official map with its 13 coastal states and union territories coloured by
 * coastline length (Survey of India, 2025 re-measurement; values copied from the day file), each with its rank as a
 * numbered marker; inland states stay pale. Ranks and colours are computed here from the lengths.
 */
import React from "react";

import { BRANDS, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { IndiaMap, frameOf, stateShape } from "../../flat/india";
import { useMap } from "../../flat/map";
import { INK } from "../../flat/kit";

const brand = BRANDS["india-maps"];
const KIND = "post" as const;
const W = 1080, H = 1350;

/** Coastline, km (Survey of India, circular of 29 Apr 2025). */
const COAST: Record<string, number> = {
  "Andaman and Nicobar": 3083.5, Gujarat: 2340.62, "Tamil Nadu": 1068.69, "Andhra Pradesh": 1053.07, Maharashtra: 877.97,
  "West Bengal": 721.02, Kerala: 600.15, Odisha: 574.71, Karnataka: 343.3, Goa: 193.95, Lakshadweep: 144.8,
  "Dadra and Nagar Haveli and Daman and Diu": 54.38, Puducherry: 42.65,
};
const TOTAL_NEW = "11,098.81 km", TOTAL_OLD = "7,516.6 km";
const RANKED = Object.entries(COAST).sort((a, b) => b[1] - a[1]).map(([n]) => n);
const rankOf = (n: string) => RANKED.indexOf(n) + 1;
const km = (v: number) => `${v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} km`;

/** Pale sea-green to deep sea-blue on a log scale of length: darkest is longest. */
const RAMP = ["#c9f0e4", "#7fd3c4", "#35a8b5", "#1f6f9e", "#173f78"];
const colourOf = (v: number) => {
  const lo = Math.log(Math.min(...Object.values(COAST))), hi = Math.log(Math.max(...Object.values(COAST)));
  const q = (Math.log(v) - lo) / (hi - lo) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(q)), k = q - i;
  const a = RAMP[i]!, b = RAMP[i + 1]!;
  const ch = (h: string, j: number) => parseInt(h.slice(1 + 2 * j, 3 + 2 * j), 16);
  return `#${[0, 1, 2].map((j) => Math.round(ch(a, j) + (ch(b, j) - ch(a, j)) * k).toString(16).padStart(2, "0")).join("")}`;
};

/** Where each rank marker sits ([lon, lat]) and, for a small one, the point on the coast its stem goes to. */
const MARK: Record<string, { at: [number, number]; to?: [number, number] }> = {
  "Andaman and Nicobar": { at: [90.4, 9.4], to: [92.6, 11.0] },
  Gujarat: { at: [71.2, 22.6] },
  "Tamil Nadu": { at: [78.3, 11.0] },
  "Andhra Pradesh": { at: [79.4, 15.6] },
  Maharashtra: { at: [75.6, 19.4] },
  "West Bengal": { at: [91.0, 21.0], to: [88.4, 22.2] },
  Kerala: { at: [74.7, 8.6], to: [76.5, 9.2] },
  Odisha: { at: [84.1, 21.1] },
  Karnataka: { at: [76.0, 14.4] },
  Goa: { at: [70.8, 15.6], to: [74.0, 15.35] },
  Lakshadweep: { at: [70.4, 11.4], to: [72.6, 10.6] },
  "Dadra and Nagar Haveli and Daman and Diu": { at: [69.4, 19.4], to: [72.8, 20.4] },
  Puducherry: { at: [81.9, 11.0], to: [79.83, 11.93] },
};

const Markers: React.FC = () => {
  const { proj, path } = useMap();
  const lak = stateShape("Lakshadweep")!, an = stateShape("Andaman and Nicobar")!;
  const [[lx0, ly0], [lx1, ly1]] = path.bounds(lak);
  const [[ax0, ay0], [ax1, ay1]] = path.bounds(an);
  return (
    <g>
      {/* the islands are thin at this size: a dashed frame finds them */}
      <rect x={lx0 - 10} y={ly0 - 10} width={lx1 - lx0 + 20} height={ly1 - ly0 + 20} rx={12} fill="none" stroke="#ffffff" strokeWidth={3} strokeDasharray="8 6" />
      <rect x={ax0 - 10} y={ay0 - 10} width={ax1 - ax0 + 20} height={ay1 - ay0 + 20} rx={14} fill="none" stroke="#ffffff" strokeWidth={3} strokeDasharray="8 6" />
      {RANKED.map((n) => {
        const m = MARK[n]!, [x, y] = proj(m.at)!, to = m.to ? proj(m.to)! : null, r = rankOf(n), big = r <= 2;
        const R = big ? 36 : 30;
        return (
          <g key={n}>
            {to ? <line x1={x} y1={y} x2={to[0]} y2={to[1]} stroke="#ffffff" strokeWidth={4} /> : null}
            {to ? <circle cx={to[0]} cy={to[1]} r={6} fill="#ffffff" stroke={INK} strokeWidth={2} /> : null}
            <circle cx={x + 3} cy={y + 5} r={R} fill="#0b1724" opacity={0.4} />
            <circle cx={x} cy={y} r={R} fill={big ? brand.accent : "#ffffff"} stroke={INK} strokeWidth={4} />
            <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="middle" fontFamily="Poppins" fontWeight={800} fontSize={36} fill={INK}>{r}</text>
          </g>
        );
      })}
    </g>
  );
};

/** The map sits a little low, under the headline. */
const base = frameOf(["India"], W, H - 210, 40);
const FRAME = { center: [base.center[0] - 0.4, base.center[1] + (45 / base.scale) * (180 / Math.PI)] as [number, number], scale: base.scale };

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <IndiaMap w={W} h={H} frame={FRAME} dim={0.5} sheet="#f6efe0"
      states={Object.fromEntries(Object.entries(COAST).map(([n, v]) => [n, { fill: colourOf(v) }]))}>
      <Markers />
    </IndiaMap>
  </svg>
);

/** The two number ones, each with its marker's colour, in the Bay of Bengal. */
const Top: React.FC<{ n: string; line: string }> = ({ n, line }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
    <span data-text style={{ flex: "none", width: 64, height: 64, borderRadius: 32, background: brand.accent, border: `4px solid ${INK}`, color: INK, fontSize: 38, fontWeight: 800, display: "grid", placeItems: "center" }}>{rankOf(n)}</span>
    <div style={{ lineHeight: 1.12 }}>
      <div data-text style={{ fontSize: 38, fontWeight: 800, whiteSpace: "nowrap" }}>{n === "Gujarat" ? "गुजरात" : "अंडमान-निकोबार"}</div>
      <div data-text style={{ fontSize: 38, fontWeight: 800, whiteSpace: "nowrap", color: "#1f6f9e" }}>{km(COAST[n]!)}</div>
      <div data-text style={{ fontSize: 36, fontWeight: 600, opacity: 0.8, whiteSpace: "nowrap" }}>{line}</div>
    </div>
  </div>
);

const Post: React.FC = () => (
  <Slide kind={KIND} art={<Art />}>
    
    <Headline kind={KIND} x={540} w={480} align="right" size={64} accent={brand.accent}>भारत की तटरेखा: <span style={{ whiteSpace: "nowrap" }}>{TOTAL_OLD} नहीं,</span> <b style={{ whiteSpace: "nowrap" }}>{TOTAL_NEW}</b></Headline>
    <div style={{ position: "absolute", left: 622, top: 800, width: 430, display: "flex", flexDirection: "column", gap: 12, background: brand.paper, color: INK, padding: "18px 22px", borderRadius: 22, boxShadow: "0 10px 30px rgba(0,0,0,.4)" }}>
      <Top n="Andaman and Nicobar" line="कुल नंबर 1" />
      <Top n="Gujarat" line="राज्यों में नंबर 1" />
    </div>
    <Foot kind={KIND} brand={brand} source="स्रोत: Survey of India · अप्रैल 2025" />
  </Slide>
);

const item: SocialItem = { channel: "india-maps", kind: KIND, slides: [Post] };
export default item;
