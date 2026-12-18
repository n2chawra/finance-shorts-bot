// Spheres: the city seen from far above at night, its street grid glowing, GPS satellites over it and their distance
// bubbles reaching down. The geometry is computed: each bubble's radius is its satellite's distance to the dot; two
// bubbles meet in a real circle (centre, radius and tilt from the two spheres); the third cuts it at the dot and at the
// dot's mirror image through the satellites' plane (the point out in space). A clock error makes every radius too
// long by the same amount, so the bubbles miss (a red triangle); nudging the clock shrinks them together until they
// meet. Actions (params.moments `do`): grid, dot, bubA, bubB, bubC, bubD, bubABC, bubAll, slide, across, overlap,
// glowA, twoglow, seam, circle, runner, thick, sweep, ghosts, land, street, push, cut, dimcircle, points, pointsring,
// near, nearring, far, farflag, streak, reject, flick, three, rulers, lock, glow, ring, wobble, misalign, triangle,
// miss, spread, fail, dial, nudge, nudgeB, snap, flash, green, satclocks, match, borrow, sync, dotglow, dotclock,
// spreadall, rulersall, smear, cancel, canyon, slice, skew.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { canvasTexture, glow, mat, rnd, TECH, type V3 } from "../../three/index";
import { Beam, Dots, Hit, hitFrames, lerpV, NIGHT, q, Ripples, Shot, SignBoard, Stars, useBeat, Words, type Anchor } from "./kit";
import { BLUE, Bubble, ClockFace, Cross, GpsSat, RED, Ruler, Tower } from "./gps";

const SATS: V3[] = [[-22, 30, -10], [20, 34, -14], [4, 40, -30], [28, 26, 8]];
const MORE: V3[] = [[-34, 22, 6], [-10, 38, 14], [34, 30, -24], [-30, 34, -26]];
const D: V3 = [0, 0, 0];
const len = (v: V3) => Math.hypot(v[0], v[1], v[2]);
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const addS = (a: V3, b: V3, s = 1): V3 => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const cross3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v: V3): V3 => { const l = len(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const RADII = SATS.map((s) => len(sub(s, D)));
// the circle where bubbles A and B meet
const AB = (() => {
  const c1 = SATS[0]!, c2 = SATS[1]!, r1 = RADII[0]!, r2 = RADII[1]!;
  const dv = sub(c2, c1), d = len(dv), n = unit(dv);
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const c = addS(c1, n, a);
  const u = unit(sub(D, c)), v = unit(cross3(n, u));
  return { c, n, h, u, v, at: (t: number): V3 => addS(addS(c, u, h * Math.cos(t)), v, h * Math.sin(t)) };
})();
// the second point: the dot mirrored through the plane of satellites A, B and C (out in space)
const P2 = (() => {
  const n = unit(cross3(sub(SATS[1]!, SATS[0]!), sub(SATS[2]!, SATS[0]!)));
  const dd = dot3(sub(D, SATS[0]!), n);
  return addS(D, n, -2 * dd);
})();
// where the circle's lowest point lies (closest to the ground)
const LOW = (() => { let best = 0, by = 1e9; for (let i = 0; i < 360; i++) { const p = AB.at((i / 360) * Math.PI * 2); if (p[1] < by) { by = p[1]; best = (i / 360) * Math.PI * 2; } } return best; })();

function cityTexture() {
  return canvasTexture("L1821-city", 1024, 1024, (g) => {
    g.fillStyle = "#070b16"; g.fillRect(0, 0, 1024, 1024);
    for (let y = 0; y < 1024; y += 64) for (let x = 0; x < 1024; x += 64) {
      g.fillStyle = `rgba(40,60,100,${0.4 + 0.4 * rnd("blk", x + y * 3)})`; g.fillRect(x + 8, y + 8, 48, 48);
      for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(255,205,130,${0.3 + 0.6 * rnd("win", x * 9 + y + i)})`; g.fillRect(x + 12 + rnd("wx", x + y + i) * 38, y + 12 + rnd("wy", x * 3 + y + i) * 38, 3, 3); }
    }
    g.strokeStyle = "rgba(140,180,255,0.55)"; g.lineWidth = 3;
    for (let i = 4; i < 1024; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
    g.strokeStyle = "rgba(255,210,120,0.8)"; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 516); g.lineTo(1024, 516); g.stroke();
  });
}

const Spheres: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const since = (n: string) => (on(n) ? f - at(n) : -1);
  const tex = React.useMemo(() => cityTexture(), []);
  const grid = has("grid") ? k("grid", 30) : 1;
  // which bubbles are out
  const allK = k("bubAll", 20), abcK = k("bubABC", 20);
  const bub = [
    Math.max(k("bubA", 22), abcK, allK, has("bubB") || has("overlap") || has("circle") || has("cut") || has("bubC") ? 1 : 0),
    Math.max(k("bubB", 22), abcK, allK, has("overlap") || has("circle") || has("cut") ? 1 : 0),
    Math.max(k("bubC", 22), abcK, allK, has("push") || has("cut") ? 1 : 0),
    Math.max(k("bubD", 22), allK),
  ];
  // a clock error: every radius too long by e (it shrinks back as the clock is nudged)
  let e = 0;
  if (has("misalign") || has("bubAll")) e = 4 * (has("misalign") ? k("misalign", 20) : 1);
  if (has("spread")) e += 4 * k("spread", 20);
  if (has("miss")) e += 2 * k("miss", 20);
  if (has("nudge")) e -= e * 0.5 * k("nudge", 26);
  if (has("nudgeB")) e -= e * k("nudgeB", 26) * 0.6;
  if (has("snap")) e *= 1 - k("snap", 8);
  const wob = has("wobble") && on("wobble") ? Math.sin(since("wobble") * 0.9) * Math.max(0, 1 - since("wobble") / 30) : 0;
  // the circle and its points
  const circleK = Math.max(k("circle", 14), has("runner") || has("thick") || has("sweep") || has("push") ? 1 : 0);
  const seam = k("seam", 20);
  const cutK = k("cut", 14);
  const dimC = Math.max(cutK, k("dimcircle", 14));
  const pts = Math.max(k("points", 10), has("near") || has("far") ? 1 : 0);
  const near = k("near", 14), far = k("far", 20), reject = k("reject", 10), flick = k("flick", 16);
  const streak = has("streak") && on("streak") ? (f - at("streak")) * 0.25 : 0;
  const p2 = lerpV(addS(P2, [streak * (1 - flick), 0, 0]), addS(P2, [60, 40, -60]), flick);
  // the dot and its moves
  const dotK = Math.max(k("dot", 12), has("dotglow") || has("ring") || has("cancel") || has("skew") || has("wobble") || has("satclocks") ? 1 : 0, has("rulersall") ? 1 : 0);
  const across: V3 = [0, 0, 4.2];
  let dotP: V3 = D;
  dotP = lerpV(dotP, across, k("slide", 16));
  dotP = addS(dotP, [k("skew", 20) * 3.4, 0, 0]);
  const smear = has("smear") && on("smear") ? Math.max(0, 1 - k("cancel", 20)) : 0;
  dotP = addS(dotP, [Math.sin(f * 0.7) * 0.5 * smear + wob * 0.6, 0, Math.cos(f * 0.6) * 0.4 * smear]);
  const WRONG: V3 = [7, 0, -6.5];
  dotP = lerpV(dotP, WRONG, k("wrongspot", 20));
  const acrossK = k("across", 12);
  const redring = k("redring", 12), blocksK = k("blocks", 20);
  const ringK = k("ring", 14);
  // rulers
  const threeK = Math.max(k("three", 16), k("rulers", 16));
  const lockK = k("lock", 10);
  const spreadAll = k("spreadall", 20), rulersAll = k("rulersall", 20);
  const canyon = k("canyon", 24), slice = k("slice", 16);
  const inSlice = (s: V3) => Math.abs(s[0]) < 15;
  const skyS = [...SATS, ...MORE];
  // the clock dial
  const dialOn = has("dial") || has("green") || has("match");
  const dialA = 0.3 + 0.6 * k("dial", 20);
  const green = k("green", 14);
  const satClocks = k("satclocks", 14);
  const match = k("match", 18);
  const borrow = k("borrow", 24);
  const snapF = since("snap"), flashF = since("flash");
  const triK = k("triangle", 16) * Math.min(1, e / 3);
  const tri: V3[] = [0, 1, 2].map((i): V3 => { const a = i * 2.1 + 0.4; return [Math.cos(a) * e * 0.9, 0.2, Math.sin(a) * e * 0.9]; });
  const twoglow = k("twoglow", 14), glowA = k("glowA", 14), overlap = k("overlap", 20);
  const anchors: Record<string, Anchor> = {
    map: { look: [0, 6, 0], dir: [0.35, 0.95, 1], d: 46 },
    sats: { look: [2, 22, -6], dir: [0.45, 0.3, 1], d: 50 },
    cross: { look: lerpV(AB.c, D, 0.35), dir: [0.5, 0.35, 1], d: 46 },
    dot: { look: [0, 0.5, 1], dir: [0.3, 0.75, 1], d: 15 },
    points: { look: lerpV(D, P2, 0.5), dir: [0.6, 0.2, 1], d: 52 },
    far: { look: P2, dir: [0.35, 0.15, 1], d: 26 },
    slice: { look: [0, 8, 0], dir: [0.08, 0.45, 1], d: 34 },
  };
  const signP: V3 = [8, 26, 7];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="spheres" backdrop={NIGHT} floor={false} bloom={1.25} light={0.8} fov={40}
      dust={{ c: [0, 15, 0], r0: 20, r1: 70, size: 0.3, color: "#9fc6ff" }} fog={{ color: "#04060e", near: 90, far: 260 }}>
      <Stars f={f} n={140} r={140} bright={0.5} seed="sphsky" />
      {/* the city */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}><planeGeometry args={[90, 90]} /><meshBasicMaterial map={tex} toneMapped={false} color={grid > 0.5 ? "#ffffff" : "#5a6070"} transparent opacity={q(0.3 + 0.7 * grid)} /></mesh>
      {has("grid") && grid < 1 && <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, -45 + 90 * grid]}><planeGeometry args={[90, 2]} /><meshBasicMaterial color="#bfe0ff" toneMapped={false} transparent opacity={0.6} /></mesh>}
      {Array.from({ length: 24 }, (_, i) => {
        const x = (Math.floor(rnd("bx", i) * 12) - 6) * 6.4 + 3.2, z = (Math.floor(rnd("bz", i) * 12) - 6) * 6.4 + 3.2;
        const h = 1 + 4 * rnd("bh", i);
        return Math.hypot(x, z) < 5 ? null : <mesh key={i} position={[x, h / 2, z]} material={mat("clay", "#2a3550")}><boxGeometry args={[4, h, 4]} /></mesh>;
      })}
      {has("street") && <mesh rotation-x={-Math.PI / 2} position={[0, 0.08, 0.3]} material={glow("#ffd27a", q(0.8 * k("street", 14)))}><planeGeometry args={[60, 1.2]} /></mesh>}
      {/* the canyon: towers either side of the dot */}
      {canyon > 0.02 && [-1, 1].map((sd) => [0, 1, 2].map((i) => <Tower key={`${sd}${i}`} position={[sd * 5.5, 0, -8 + i * 8]} w={4} h={22 * canyon} d={6} lit={0.6} seed={`cy${sd}${i}`} />))}
      {/* the satellites, their clocks */}
      {SATS.map((s, i) => {
        const show = i < 3 ? Math.max(0.35, bub[i]!) : Math.max(bub[3]!, has("bubD") || has("bubAll") || has("rulersall") || has("spreadall") || has("satclocks") ? 0.35 : 0);
        const sl = slice > 0.02 && !inSlice(s) ? 1 - 0.8 * slice : 1;
        return show > 0.02 && (
          <group key={i} position={s} scale={q(show)}>
            <GpsSat scale={2} rotation={[0, i, 0.2]} antenna={0.6} />
            <mesh material={glow(i === 3 ? TECH.amber : "#dfeaff", q(0.4 * sl))}><sphereGeometry args={[2.4, 14, 10]} /></mesh>
            {satClocks > 0.02 && <ClockFace r={2.2} position={[3.4, 2.6, 0]} a={0.9 * match + (1 - match) * (0.4 + i * 1.3)} lit={satClocks} rim={match > 0.5 ? TECH.lime : TECH.cyan} scale={q(satClocks)} />}
          </group>
        );
      })}
      {spreadAll > 0.02 && MORE.map((s, i) => <group key={i} position={s} scale={q(spreadAll)}><GpsSat scale={2} rotation={[0, i * 2, 0.2]} /><mesh material={glow("#dfeaff", q(0.4 * (slice > 0.02 && !inSlice(s) ? 1 - 0.8 * slice : 1)))}><sphereGeometry args={[2.4, 14, 10]} /></mesh></group>)}
      {/* the bubbles */}
      <Hit f={f} hit={hitFrames(b)} amp={0.012}>
      {SATS.map((s, i) => bub[i]! > 0.02 && (
        <Bubble key={i} r={(RADII[i]! + e + (i === 0 ? wob : 0)) * Math.min(1, 0.05 + 0.95 * bub[i]!)} position={s} o={0.75 * (i === 0 ? 1 + 0.6 * glowA + 0.5 * twoglow : i === 1 ? 1 + 0.5 * twoglow + 0.3 * overlap : 1)} color={i === 3 ? TECH.amber : TECH.cyan} thick={3.5} />
      ))}
      </Hit>
      {/* the circle where A and B meet */}
      {seam > 0.02 && <Dots pts={Array.from({ length: 64 }, (_, i) => AB.at((i / 64) * Math.PI * 2 * seam))} color="#ffffff" size={0.7} o={0.95} />}
      {circleK > 0.02 && (
        <group position={AB.c}>
          <mesh rotation={[-Math.asin(AB.n[1]), Math.atan2(AB.n[0], AB.n[2]), 0, "YXZ"]} material={glow(TECH.amber, q(0.9 * circleK * (1 - 0.8 * dimC)))}>
            <torusGeometry args={[AB.h, 0.25 + 0.35 * k("thick", 16), 8, 200]} />
          </mesh>
        </group>
      )}
      {has("runner") && <mesh position={AB.at(((f - at("runner")) * 0.05) % (Math.PI * 2))} material={glow("#ffffff", 1)}><sphereGeometry args={[0.9, 12, 8]} /></mesh>}
      {has("sweep") && on("sweep") && <mesh position={AB.at(LOW + Math.PI * Math.min(1, (f - at("sweep")) / 40))} material={glow("#ffffff", 1)}><sphereGeometry args={[1.1, 12, 8]} /></mesh>}
      {has("ghosts") && <Dots pts={Array.from({ length: 14 }, (_, i) => AB.at(LOW + 0.5 + (i / 14) * (Math.PI * 2 - 1)))} color={BLUE} size={1.4} o={q(0.9 * k("ghosts", 20))} />}
      {has("land") && <mesh position={AB.at(LOW)} material={glow(TECH.amber, q(k("land", 14)))}><sphereGeometry args={[1.6, 14, 10]} /></mesh>}
      {/* the two points: the dot and its mirror out in space */}
      {pts > 0.02 && (
        <group>
          <mesh position={D} material={glow(BLUE, q(pts))}><sphereGeometry args={[2.2 + 0.8 * near, 16, 12]} /></mesh>
          {has("pointsring") && <Ripples f={f} start={at("pointsring")} n={2} reach={3} period={26} color={TECH.white} position={[0, 0.3, 0]} />}
          {has("nearring") && <Ripples f={f} start={at("nearring")} n={3} reach={3.4} period={24} color={BLUE} position={[0, 0.3, 0]} />}
          {flick < 0.98 && <mesh position={p2} scale={q(1 - flick)} material={glow(far > 0.3 ? RED : "#ffffff", q(pts))}><sphereGeometry args={[3 + 1.2 * k("farflag", 12), 16, 12]} /></mesh>}
          {has("pointsring") && <Ripples f={f} start={at("pointsring")} n={2} reach={3} period={26} color={TECH.white} upright position={P2} />}
          {streak > 0 && flick < 0.5 && Array.from({ length: 8 }, (_, i) => <mesh key={i} position={addS(p2, [-i * 1.4, 0, 0])} material={glow(RED, q(0.5 * (1 - i / 8)))}><sphereGeometry args={[2.4, 10, 8]} /></mesh>)}
          <Cross k={reject * (1 - flick)} s={9} position={addS(p2, [0, 0, 2])} />
        </group>
      )}
      {/* rulers from three satellites onto the point */}
      {threeK > 0.02 && SATS.slice(0, 3).map((s, i) => <Ruler key={i} a={s} b={D} k={threeK} color={TECH.amber} r={0.25} ticks={10} />)}
      {lockK > 0.02 && <Ripples f={f} start={at("lock")} n={3} reach={4} period={24} color={TECH.lime} position={[0, 0.3, 0]} />}
      {rulersAll > 0.02 && skyS.map((s, i) => {
        const lit = slice > 0.02 && !inSlice(s) ? 1 - slice : 1;
        if (lit < 0.05 || (i >= 4 && spreadAll < 0.02)) return null;
        const wobS: V3 = [Math.sin(f * 0.5 + i) * 1.5 * smear, 0, Math.cos(f * 0.4 + i) * 1.5 * smear];
        return <Ruler key={i} a={s} b={addS(dotP, wobS)} k={rulersAll * lit} color={TECH.amber} r={0.2} ticks={6} />;
      })}
      {/* the miss: a red triangle between three crossing points */}
      {triK > 0.02 && <group>{tri.map((t, i) => <Beam key={i} a={t} b={tri[(i + 1) % 3]!} r={0.25} color={RED} o={q(triK)} />)}<Dots pts={tri} color={RED} size={1.4} o={q(triK)} /></group>}
      {has("fail") && on("fail") && <Dots pts={tri.map((t, i) => addS(t, [Math.cos(i * 2 + f * 0.1) * 1.2, 0.5, Math.sin(i * 2 + f * 0.1) * 1.2]))} color="#ffb0a0" size={1.0} o={0.8} />}
      {/* the snap and the flash */}
      {snapF >= 0 && snapF < 18 && <mesh position={[0, 0.5, 0]} material={glow("#ffffff", q(1 - snapF / 18))}><sphereGeometry args={[2 + snapF * 0.4, 16, 12]} /></mesh>}
      {flashF >= 0 && <Ripples f={f} start={at("flash")} n={3} reach={9} period={30} color={TECH.white} position={[0, 0.3, 0]} />}
      {/* the clock dial beside the map */}
      {dialOn && <ClockFace r={3.2} position={[16, 5, 8]} rotation-y={-0.3} a={dialA} rim={green > 0.4 ? TECH.lime : TECH.amber} lit={0.6 + 0.4 * green} />}
      {borrow > 0.02 && <Beam a={SATS[2]!} b={lerpV(SATS[2]!, [0, 0.5, 0], borrow)} r={0.2} color={TECH.lime} o={0.9} />}
      {has("sync") && on("sync") && <Ripples f={f} start={at("sync")} n={3} reach={5} period={22} color={TECH.lime} position={[0, 0.3, 0]} />}
      {/* the blue dot */}
      {dotK > 0.02 && (
        <group position={dotP}>
          <mesh position={[0, 0.3, 0]} material={glow("#ffffff", q(dotK))}><sphereGeometry args={[0.95, 16, 12]} /></mesh>
          <mesh position={[0, 0.3, 0]} material={glow(BLUE, q(dotK))}><sphereGeometry args={[1.1, 16, 12]} /></mesh>
          {(ringK > 0.02 || has("dotglow")) && <mesh position={[0, 0.2, 0]} rotation-x={-Math.PI / 2} material={glow(BLUE, q(0.5 * Math.max(ringK, k("dotglow", 12))))}><ringGeometry args={[2.4, 2.9, 40]} /></mesh>}
          {has("dot") && on("dot") && <Ripples f={f} start={at("dot")} n={2} reach={3} period={30} color={BLUE} position={[0, 0.25, 0]} />}
          {has("dotclock") && <ClockFace r={1.4} position={[2.6, 2.6, 0]} a={0.9} rim={TECH.lime} scale={q(k("dotclock", 12))} />}
        </group>
      )}
      {redring > 0.02 && <mesh position={[WRONG[0], 0.25, WRONG[2]]} rotation-x={-Math.PI / 2} material={glow(RED, q(0.9 * redring))}><ringGeometry args={[2.6, 3.2, 40]} /></mesh>}
      {blocksK > 0.02 && <Beam a={[0, 0.3, 0]} b={lerpV([0, 0.3, 0], [WRONG[0], 0.3, WRONG[2]], blocksK)} r={0.2} color={RED} o={0.9} />}
      {blocksK > 0.02 && <mesh position={[0, 0.25, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.white, q(0.7 * blocksK))}><ringGeometry args={[1.6, 2.0, 40]} /></mesh>}
      {acrossK > 0.02 && <mesh position={[across[0], 0.25, across[2]]} rotation-x={-Math.PI / 2} material={glow(TECH.amber, q(0.9 * acrossK))}><ringGeometry args={[2.6, 3.2, 40]} /></mesh>}
      <group position={signP} scale={3}><SignBoard b={b} at={[0, 0, 0]} w={3.6} h={0.9} /></group>
      <Words b={b} pos={(n) => anchors[n]?.look ?? [0, 0, 0]} px={44} signAt={() => addS(signP, [0, 0, 0.25])} signH={1.26} />
    </Shot>
  );
};
export default Spheres;
