// The pilgrims of the today beats of v-20261226-72 (Today, Share): people walking up to Bhim Shila behind the temple
// and folding their hands at its railing, in valley metres (the rock's flat face toward +z at z = -32.5).
import React from "react";
import { random } from "remotion";
import type { V3 } from "../../three/daylight/stage";
import { KV, Pilgrim, SHILA } from "./props";

const SHIRTS = ["#e9e2cf", "#2f5f7a", "#7a3a2a", "#d9b25a", "#4d5a3a", "#f1eee6"];
const SARIS = ["#b0306a", "#2f6a4a", "#c2602a", "#6a3a8a"];
const SHAWLS = ["#8a2b2b", "#5b4a7a", "#c98a2a", "#3f5f5a", "#9a6a4a", "#b5b0a2"];

/** a standing place at the railing in front of the rock (valley metres) for pilgrim i of n */
export const railSpot = (i: number, n: number): V3 => [KV.shila[0] + (i - (n - 1) / 2) * 1.05 + (random(`rsx${i}`) - 0.5) * 0.2, 0, KV.shila[2] + SHILA.railZ + 0.45 + random(`rsz${i}`) * 0.25];

/** a pilgrim walking from `from` to `to` (valley metres) between frames a and b, then standing facing the rock; hands
 * swinging as they walk, folded from frame `hit` */
export const Walking: React.FC<{ f: number; from: V3; to: V3; a: number; b: number; hit: number; i: number; lean?: number }> = ({ f, from, to, a, b, hit: fold, i, lean = 0.08 }) => {
  const u = Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
  const e = u * u * (3 - 2 * u);
  const x = from[0] + (to[0] - from[0]) * e, z = from[2] + (to[2] - from[2]) * e;
  const walking = u > 0 && u < 1;
  const dir = Math.atan2(-(to[2] - from[2]), to[0] - from[0]);
  // turning to face the rock (-z: yaw pi/2) over the last steps
  const yaw = dir + (Math.PI / 2 - dir) * Math.min(1, Math.max(0, (u - 0.8) / 0.2));
  const ph = (f - a) * 0.32 + i;
  const bob = walking ? Math.abs(Math.sin(ph)) * 0.035 : 0;
  const feet: V3 = [x, bob, z];
  const fw: V3 = [Math.cos(yaw), 0, -Math.sin(yaw)], sd: V3 = [Math.sin(yaw), 0, Math.cos(yaw)];
  const k = Math.min(1, Math.max(0, (f - fold) / 10));
  const hand = (s: number): V3 => {
    const sw = walking ? Math.sin(ph) * 0.22 * s : 0;
    const down: V3 = [feet[0] + sd[0] * s * 0.27 + fw[0] * sw, 0.82, feet[2] + sd[2] * s * 0.27 + fw[2] * sw];
    const folded: V3 = [feet[0] + fw[0] * 0.27 + sd[0] * s * 0.015, 1.22, feet[2] + fw[2] * 0.27 + sd[2] * s * 0.015];
    return [down[0] + (folded[0] - down[0]) * k, down[1] + (folded[1] - down[1]) * k, down[2] + (folded[2] - down[2]) * k];
  };
  return <Pilgrim feet={feet} yaw={yaw} hands={[hand(-1), hand(1)]} lean={lean + 0.08 * k} shirt={SHIRTS[i % SHIRTS.length]} shawl={SHAWLS[i % SHAWLS.length]} kind={i % 2 ? "woman" : "man"} sari={SARIS[i % SARIS.length]} />;
};

/** a pilgrim walking a route of points (valley metres) reached at the given frames, then turning to `face` (a yaw:
 * 0 faces +x, pi/2 faces -z); the right hand goes to `touch.at` from frame `touch.from` (pressing on the rock at `hit`),
 * or both hands fold from `fold` */
export const Route: React.FC<{ f: number; pts: V3[]; times: number[]; face: number; i: number; touch?: { at: V3; from: number }; fold?: number; hit?: number; lean?: number; shirt?: string; shawl?: string; kind?: "man" | "woman" }> = ({
  f, pts, times, face, i, touch, fold = 1e9, hit, lean = 0.08, shirt, shawl, kind,
}) => {
  let seg = 0;
  while (seg < times.length - 2 && f > times[seg + 1]!) seg++;
  const a = times[seg]!, b = times[seg + 1]!;
  const u = Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
  const P = pts[seg]!, Q = pts[seg + 1]!;
  const x = P[0] + (Q[0] - P[0]) * u, z = P[2] + (Q[2] - P[2]) * u;
  const done = f >= times[times.length - 1]!;
  const walking = f > times[0]! && !done;
  const dir = Math.atan2(-(Q[2] - P[2]), Q[0] - P[0]);
  const settle = Math.min(1, Math.max(0, (f - times[times.length - 1]!) / 10));
  let dy = face - dir;
  while (dy > Math.PI) dy -= 2 * Math.PI;
  while (dy < -Math.PI) dy += 2 * Math.PI;
  const yaw = done ? dir + dy * settle : dir;
  const ph = f * 0.3 + i;
  const bob = walking ? Math.abs(Math.sin(ph)) * 0.035 : 0;
  const feet: V3 = [x, bob, z];
  const fw: V3 = [Math.cos(yaw), 0, -Math.sin(yaw)], sd: V3 = [Math.sin(yaw), 0, Math.cos(yaw)];
  const kf = Math.min(1, Math.max(0, (f - fold) / 10));
  const kt = touch ? Math.min(1, Math.max(0, (f - touch.from) / 12)) : 0;
  // the press: the hand settles flat onto the stone on `hit`
  const press = hit === undefined || f < hit || f > hit + 12 ? 0 : Math.sin(((f - hit) / 12) * Math.PI) * 0.03;
  const hand = (s: number): V3 => {
    const sw = walking ? Math.sin(ph) * 0.22 * s : 0;
    const down: V3 = [feet[0] + sd[0] * s * 0.27 + fw[0] * sw, 0.82, feet[2] + sd[2] * s * 0.27 + fw[2] * sw];
    const folded: V3 = [feet[0] + fw[0] * 0.27 + sd[0] * s * 0.015, 1.22, feet[2] + fw[2] * 0.27 + sd[2] * s * 0.015];
    let h: V3 = [down[0] + (folded[0] - down[0]) * kf, down[1] + (folded[1] - down[1]) * kf, down[2] + (folded[2] - down[2]) * kf];
    if (s > 0 && touch) h = [h[0] + (touch.at[0] + fw[0] * press - h[0]) * kt, h[1] + (touch.at[1] - press - h[1]) * kt, h[2] + (touch.at[2] + fw[2] * press - h[2]) * kt];
    return h;
  };
  return <Pilgrim feet={feet} yaw={yaw} hands={[hand(-1), hand(1)]} lean={lean + 0.1 * Math.max(kf, kt)} shirt={shirt ?? SHIRTS[i % SHIRTS.length]} shawl={shawl ?? SHAWLS[i % SHAWLS.length]} kind={kind} sari={SARIS[i % SARIS.length]} />;
};
export default {};
