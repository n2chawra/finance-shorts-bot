// Pure helpers for the flat kit's CountUpBig (countup.tsx, study rule `rapid-number-countup`, 2026-12-17): the
// count's progress and its landing punch as functions of the frame, tested in remotion/test/countup.test.ts.

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** How far a rapid count has run at frame `t`: 0 before `start`, then fast at first and slowing (ease-out, power
 * 3) to exactly 1 on `land`, the frame of the word that says the figure. */
export function rollK(t: number, start: number, land: number): number {
  if (t < start) return 0;
  if (t >= land) return 1;
  const u = clamp01((t - start) / Math.max(1, land - start));
  return 1 - Math.pow(1 - u, 3);
}

/** The punch on landing: 1 before `land`, jumps to `peak` on it and settles back to 1 over `settle` frames. */
export function landPunch(t: number, land: number, peak = 1.15, settle = 8): number {
  if (t < land) return 1;
  const k = clamp01((t - land) / Math.max(1, settle));
  return 1 + (peak - 1) * (1 - k);
}

/** A figure string at progress k (0..1): its first number scaled by k with the same decimals and grouping, the
 * words around it kept ("4,000 km" at 0.5 is "2,000 km"); at 1 it is the figure unchanged. Same rule as the kit's
 * countText, here so tests need no fonts. */
export function rollText(final: string, k: number): string {
  const m = final.match(/(\d[\d,]*(?:\.\d+)?)/);
  if (!m || m.index === undefined) return final;
  const raw = m[1]!;
  const value = parseFloat(raw.replace(/,/g, ""));
  const decimals = raw.includes(".") ? raw.split(".")[1]!.length : 0;
  const v = value * clamp01(k);
  const shown = decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString("en-US");
  return final.slice(0, m.index) + (raw.includes(",") || decimals ? shown : shown.replace(/,/g, "")) + final.slice(m.index + raw.length);
}
