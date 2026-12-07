// Title (the site hut board): chapter cards light one by one on the words that name them (the evening red), then the
// title chalks on: Silver Bridge. The beat opens on a drop to silence (the drone returns under it).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DisasterLookProvider, LookBackground, Texture } from "../../disaster/index";
import { ANTON, CHALK, ChalkText, MONO, moments, ramp, RECIPE, RED, YEL } from "./ui";

const PARTS: [string, string][] = [["bridge", "THE BRIDGE"], ["chain", "THE CHAIN"], ["", "THE HIDDEN PLACE"], ["", "FORTY YEARS"],
  ["evening", "THE EVENING"], ["", "THE FINDINGS"], ["rule", "WHAT CHANGED"]];

const Title: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const between = (i: number) => {
    // unnamed cards light between their neighbours' words
    const prev = PARTS.slice(0, i).reverse().find(([k]) => k)?.[0], next = PARTS.slice(i + 1).find(([k]) => k)?.[0];
    const a = prev ? e(prev) : 0, b = next ? e(next) : m.end;
    const n = PARTS.slice(0, i).reverse().findIndex(([k]) => k) + 1;
    return a + ((b - a) * n) / 3;
  };
  const title = ramp(t, e("rule") + 6, 14);
  const z = 1.02 + 0.05 * (t / Math.max(1, m.end));
  return (
    <DisasterLookProvider value={RECIPE}>
      <AbsoluteFill>
        <LookBackground />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(960 540) scale(${z}) translate(-960 -540)`}>
            <rect x={60} y={30} width={1800} height={1020} rx={10} fill="#6b4a2c" />
            <rect x={84} y={52} width={1752} height={976} fill="#2b2f31" />
            {PARTS.map(([k, name], i) => {
              const on = ramp(t, k ? e(k) : between(i), 8);
              const c = name === "THE EVENING" ? RED : YEL;
              const y = 160 + i * 112;
              return (
                <g key={name} transform={`translate(${-30 * (1 - on)} 0)`}>
                  <rect x={170} y={y - 52} width={640} height={86} rx={6} fill="rgba(236,234,228,0.06)" stroke={CHALK} strokeWidth={4} opacity={0.4 + 0.6 * on} />
                  <rect x={170} y={y - 52} width={20} height={86} fill={c} opacity={0.15 + 0.85 * on} />
                  <text x={220} y={y + 8} fontFamily={MONO} fontWeight={700} fontSize={44} fill={CHALK} opacity={0.35 + 0.65 * on} letterSpacing={4}>{name}</text>
                </g>
              );
            })}
            <g opacity={title} transform={`translate(${(1 - title) * 60} 0)`}>
              <text x={960} y={480} fontFamily={ANTON} fontSize={170} fill={CHALK}>SILVER</text>
              <text x={960} y={650} fontFamily={ANTON} fontSize={170} fill={CHALK}>BRIDGE</text>
              <ChalkText x={966} y={730} t={t} at={e("rule") + 6} text="POINT PLEASANT · CASE FILE" size={36} color={YEL} />
              <rect x={960} y={760} width={600} height={14} fill={RED} />
            </g>
          </g>
        </svg>
        <Texture t={t} />
      </AbsoluteFill>
    </DisasterLookProvider>
  );
};

export default Title;
