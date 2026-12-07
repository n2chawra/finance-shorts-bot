// Bounce: two metal contact leaves filling a dark stage, an oscilloscope screen glowing behind them. Actions
// (params.moments `do`): leaves, wobble, slam (they slam together with a spark), bounce, bounces (they bounce apart and
// back, sparking), still, scope, slow, stutter (the trace jumps on and off), high (it stays high), count (each spike
// lights), row (a row of J's types out), shake, clearrow, timer, fill (a timer ring fills while the trace settles), one
// (a single J), part, fall (the trace stutters down as they part), clean, exit, drop, crossj, ask. Figures only from
// params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, type V3 } from "../../three/index";
import { Beam, Cross, PulseRing, q, Shot, useBeat, VIOLET, Words, type Anchor } from "./kit";
import { COPPER, Glyph, firstHit, Hit, Wall } from "./kb";

const SCOPE: V3 = [0, 2.4, -2.2];
const SW = 4.4, SH = 1.8;

/** the signal along the screen (u 0..1): low, a stutter of on/off, then high; mirrored for a release */
function sig(u: number, release: boolean): number {
  const v = u < 0.22 ? 0 : u < 0.55 ? (Math.floor((u - 0.22) / 0.04) % 2 === 0 ? 1 : 0) : 1;
  return release ? 1 - v : v;
}

const Bounce: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 1.4, -0.6], dir: [0.1, 0.25, 1], d: 6.0 },
    leaves: { look: [0, 0.9, 0], dir: [0.45, 0.25, 1], d: 3.4 },
    scope: { look: [SCOPE[0], SCOPE[1], SCOPE[2]], dir: [0.05, 0.1, 1], d: 4.4 },
  };
  const pos = (on: string): V3 => on === "scope" ? [SCOPE[0] + SW / 2 - 0.4, SCOPE[1] + SH / 2 + 0.3, SCOPE[2] + 0.2] : [0.6, 1.8, 0.2];
  const signAt = (): V3 => [0, 4.1, -2.3];
  const release = has("part") || has("fall");
  // the moving leaf's angle: apart at rest, slamming shut, bouncing with a decay, settled; slower in slow motion
  const slow = has("slow") && f >= at("slow") ? 0.35 : 1;
  const hitAt = has("slam") ? at("slam") : has("part") ? at("part") : has("bounce") ? at("bounce") : has("stutter") ? at("stutter") : 0;
  const t = Math.max(0, (f - hitAt) * slow);
  let ang = 0.38;
  if (has("slam") || has("bounce") || has("stutter") || has("off")) {
    if (f < hitAt) ang = 0.38 - 0.38 * k("slam", 8);
    else ang = 0.16 * Math.abs(Math.sin(t * 0.55)) * Math.exp(-t / 30);
  }
  if (has("still") && f >= at("still")) ang = 0;
  if (has("one") || has("high") && !has("slam")) ang = Math.min(ang, 0.04 * Math.abs(Math.sin(t * 0.5)) * Math.exp(-t / 20));
  if (release && f >= at("part", at("fall"))) ang = Math.min(0.38, 0.06 + 0.32 * k("part", 30)) + 0.05 * Math.abs(Math.sin(t * 0.6)) * Math.exp(-t / 25);
  if (has("wobble") && f >= at("wobble") && f < hitAt) ang += 0.04 * Math.sin((f - at("wobble")) * 0.5);
  const touching = ang < 0.02;
  const spark = !touching ? 0 : Math.abs(Math.sin(t * 0.55)) < 0.3 && t < 60 ? 1 : 0;
  // the trace draws from the left on its word, at the slowed pace
  const draw = has("stutter") || has("high") || has("fall") || has("count") ? Math.min(1, Math.max(k("stutter", 40), has("high") ? k("high", 20) : 0, k("fall", 40), has("count") || has("one") || has("timer") ? 1 : 0)) : 0;
  const N = 44;
  const pts: V3[] = Array.from({ length: N + 1 }, (_, i) => {
    const u = i / N;
    return [SCOPE[0] - SW / 2 + 0.2 + u * (SW - 0.4), SCOPE[1] - SH / 2 + 0.35 + (SH - 0.7) * sig(u, release && !has("one")), SCOPE[2] + 0.06];
  });
  const shown = Math.floor(draw * N);
  const rowN = has("row") ? Math.min(6, Math.floor(Math.max(0, f - at("row")) / 4)) : 0;
  const rowGone = k("clearrow", 10);
  const fill = k("fill", 34);
  const single = has("one") && f >= at("one");
  const exit = k("exit", 20);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="bounce" backdrop={VIOLET} floor="reflect" bloom={1.3} light={0.8}
      dust={{ c: [0, 1.5, 0], r0: 2.5, r1: 9, size: 0.05, color: "#c7b6ff" }}>
      <Wall z={-3} tint="#6a4aa0" />
      {/* the oscilloscope: a dark screen with a grid, and the trace */}
      <group>
        <Block size={[SW + 0.4, SH + 0.4, 0.3]} radius={0.08} material={mat("glossy", "#15171f")} position={[SCOPE[0], SCOPE[1], SCOPE[2] - 0.2]} />
        <mesh position={SCOPE} material={mat("screen", "#03100a", { emissive: "#0d3a22", emissiveIntensity: has("scope") ? 0.3 + 0.7 * k("scope", 14) : 1 })}><planeGeometry args={[SW, SH]} /></mesh>
        {Array.from({ length: 9 }, (_, i) => <mesh key={`v${i}`} position={[SCOPE[0] - SW / 2 + (i + 1) * (SW / 10), SCOPE[1], SCOPE[2] + 0.01]} material={glow("#1f6b45", 0.5)}><boxGeometry args={[0.008, SH, 0.005]} /></mesh>)}
        {Array.from({ length: 3 }, (_, i) => <mesh key={`h${i}`} position={[SCOPE[0], SCOPE[1] - SH / 2 + (i + 1) * (SH / 4), SCOPE[2] + 0.01]} material={glow("#1f6b45", 0.5)}><boxGeometry args={[SW, 0.008, 0.005]} /></mesh>)}
        {pts.slice(0, shown).map((a, i) => {
          const bb = pts[i + 1]!;
          const spike = has("count") && sig(i / N, false) > 0.5 && i / N < 0.55 && f >= at("count") + i ? 1 : 0;
          return (
            <group key={i}>
              <Beam a={a} b={[bb[0], a[1], a[2]]} r={0.018} color={spike ? "#ffffff" : "#6dff9e"} o={1} />
              {Math.abs(bb[1] - a[1]) > 0.01 && <Beam a={[bb[0], a[1], a[2]]} b={bb} r={0.018} color="#6dff9e" o={1} />}
            </group>
          );
        })}
        {/* the timer ring over the trace */}
        {has("timer") && (
          <group position={[SCOPE[0] + 1.3, SCOPE[1] + 0.2, SCOPE[2] + 0.1]} scale={k("timer", 10)}>
            <mesh material={glow("#ffffff", 0.25)}><ringGeometry args={[0.36, 0.42, 48]} /></mesh>
            {fill > 0.01 && <mesh position={[0, 0, 0.01]} material={glow("#ffd36b", 1)}><ringGeometry args={[0.36, 0.42, 48, 1, Math.PI / 2, -Math.PI * 2 * fill]} /></mesh>}
          </group>
        )}
      </group>
      {/* the row of letters one press would type, and the single clean one */}
      {rowN > 0 && rowGone < 1 && Array.from({ length: rowN }, (_, i) => (
        <Glyph key={i} ch="J" s={0.55} color="#ff6a6a" o={1 - rowGone} position={[-1.6 + i * 0.6 + (has("shake") ? 0.05 * Math.sin(f * 1.3 + i) : 0), SCOPE[1] + SH / 2 + 0.55, SCOPE[2] + 0.2]} />
      ))}
      {single && (
        <group position={[SCOPE[0] + 2.8 * exit, SCOPE[1] + SH / 2 + 0.55 - 0.2 * k("drop", 14), SCOPE[2] + 0.2]}>
          <Glyph ch="J" s={0.7} color="#ffffff" o={k("one", 8) * (1 - 0.7 * exit)} />
          {has("crossj") && <Cross position={[0, 0, 0.05]} s={0.55} k={k("crossj", 8)} />}
        </group>
      )}
      {has("clean") && f >= at("clean") && <PulseRing f={f} start={at("clean")} at={[SCOPE[0] + SW / 2 - 0.6, SCOPE[1] + 0.4, SCOPE[2] + 0.1]} r={0.5} color="#6dff9e" flat={false} />}
      {/* the two copper leaves: the fixed one upright, the moving one hinged at its foot */}
      <Hit f={f} hit={firstHit(b)} amp={0.05}>
      <group position={[0, 0, 0]}>
        <Block size={[2.2, 0.3, 1.2]} radius={0.06} material={mat("blackPlastic", "#22252d")} position={[0, 0.15, 0]} />
        <mesh position={[0, 1.1, 0]} material={mat("copper", COPPER, { emissive: COPPER, emissiveIntensity: has("leaves") ? 0.15 + 0.3 * k("leaves", 10) : 0.2 })}><boxGeometry args={[0.08, 1.6, 0.8]} /></mesh>
        <group position={[0.085, 0.3, 0]} rotation-z={-ang}>
          <mesh position={[0, 0.8, 0]} material={mat("copper", COPPER, { emissive: COPPER, emissiveIntensity: 0.2 })}><boxGeometry args={[0.08, 1.6, 0.7]} /></mesh>
        </group>
        {spark > 0 && (
          <group position={[0.045, 1.75, 0.2]}>
            <mesh material={glow("#fff4c0", 1)}><sphereGeometry args={[0.1, 10, 8]} /></mesh>
            <pointLight intensity={6} distance={2.5} color="#ffe6a0" />
          </group>
        )}
      </group>
      </Hit>
      <Words b={b} pos={pos} signAt={signAt} px={46} />
    </Shot>
  );
};
export default Bounce;
