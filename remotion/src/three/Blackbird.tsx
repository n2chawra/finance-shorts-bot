// Blackbird (2026-12-21, for v-20261221-21, how the SR-71's J58 turns into a ramjet at Mach 3): a Lockheed SR-71-shaped
// spy plane (long fuselage with chines, a thin delta wing, two engine pods at mid-span with sliding inlet cones, two
// inward-canted fins on the pods; matt black, no markings) and its engine pod cut open on its own: the J58 as the NASA
// Armstrong fact sheet describes it (a moveable conical spike in the inlet, a turbojet with an afterburner, air that
// "bypassed the engines, going directly to the afterburners and ejector nozzles, thus acting as ramjets"): the spike, the
// cowl lip, the shock cone off the spike's tip, the compressor, the core, the bypass doors at the front of the annulus,
// the bypass tubes along the core, the afterburner with its fuel rings and flame, and the ejector nozzle.
//   `J58Pod`      the pod cut open, inlet at x = 0, air flowing toward +x, pod radius 1 (props below)
//   `PodAir`      round air dots through the pod: fast ahead of the inlet, slowed and squeezed past the shock, split
//                 between the core and the bypass path by `bypass`
//   `Blackbird`   the whole plane, nose toward +x, wing in y = 0, span along z; the near (+z) pod can be cut open
//   `ThrustBar3D` a bar on a dark plate: the engine's slice and the inlet-and-nozzle slice (`split`, `share`)
//   `Altimeter3D` a round cockpit altimeter whose needle rolls with `k` (its figure comes from params via FigLabel3D)
//   `POD`, `BB`   shared proportions (where the spike, compressor, tubes, afterburner and nozzle sit)
// Pure functions of their props (`f` frames): no clocks, no Math.random. Figures never live here. Illustrations, not to scale.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "./core";
import type { V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { Dots3D } from "./Face3D";
import { BevelGeometry } from "./Bevel";
import { paintedMetal, steel } from "./materials";
import { BladeRow, punch } from "./Turbofan";

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;
const DS = { side: THREE.DoubleSide };

/** The pod's proportions in its own frame (radius 1, inlet lip at x = 0, flow toward +x). */
export const POD = {
  lipR: 0.86, // inner radius at the lip
  outR: 1.0,
  spikeLen: 1.9, spikeR: 0.6,
  /** the spike tip's x, forward (spike 0) and aft (spike 1) */
  tip0: -1.75, tip1: -1.0,
  compX: [2.2, 3.8] as [number, number],
  coreR: 0.6, coreX1: 5.2,
  combX: [3.95, 4.45] as [number, number],
  turbX: [4.55, 5.1] as [number, number],
  doorX: 1.95, // the bypass doors at the front of the annulus
  tubeR: 0.77, tubeX: [2.9, 5.7] as [number, number],
  abX: [5.2, 7.0] as [number, number], abR: 0.74,
  nozX: [7.0, 8.0] as [number, number],
  L: 8.0,
  colors: { cold: "#dff6ff", hot: "#ffb340", bypass: "#38e1ff", shock: "#e8f4ff", flame: "#ff8a2a", spike: "#38e1ff" },
} as const;

/** spike tip x for a spike position 0..1 */
export const spikeTip = (spike: number) => POD.tip0 + (POD.tip1 - POD.tip0) * c01(spike);

/** A shell of revolution along x, radius r0 → r1, with `open` 0..1 cutting the +z (camera) half away. */
const Shell: React.FC<{ x0: number; x1: number; r0: number; r1: number; open: number; material: THREE.Material; seg?: number }> = ({ x0, x1, r0, r1, open, material, seg = 48 }) => {
  const o = q(open, 20);
  return (
    <mesh position={[(x0 + x1) / 2, 0, 0]} rotation-z={-Math.PI / 2} material={material} {...sh}>
      <cylinderGeometry args={[r1, r0, x1 - x0, seg, 1, true, (Math.PI / 2) * o, Math.PI * 2 - Math.PI * o]} />
    </mesh>
  );
};

export type J58PodProps = {
  f?: number; hit?: number | number[];
  /** the spike's travel: 0 forward (low speed), 1 back (Mach 3) */
  spike?: number;
  /** the spike glowing cyan 0..1 */
  spikeLit?: number;
  /** the shock cone off the spike's tip, 0..1 */
  shock?: number;
  /** 0 whole, 1 the near half of the cowl, core and afterburner cut away */
  open?: number;
  /** compressor and turbine angle (radians) */
  spin?: number;
  /** compressor face lit 0..1 */
  compLit?: number;
  /** bypass doors 0 closed → 1 open; `doorLit` glows their seams */
  doors?: number; doorLit?: number;
  /** bypass tubes lit 0..1 */
  tubes?: number;
  /** the core dimmed to grey (0 normal, 1 dark, the "small part") */
  dim?: number;
  /** the core lit amber 0..1 */
  coreLit?: number;
  /** the afterburner flame 0..1, the fuel rings spraying 0..1 */
  burn?: number; fuel?: number;
  /** a red back-pressure band ahead of the compressor, 0..1 */
  pile?: number;
  /** skin colour (default the Blackbird's black) */
  skin?: string;
  /** (added 2026-12-21) light the tubes and the flame below the bloom threshold, so they stay cyan and orange with
   * a hot core instead of blowing out to white slabs on a close shot */
  soft?: boolean;
};

/** The J58 pod, cut open. Inlet lip at x = 0, flow toward +x, radius 1. */
export const J58Pod: React.FC<J58PodProps> = ({
  f = 0, hit, spike = 0, spikeLit = 0, shock = 0, open = 1, spin = 0, compLit = 0, doors = 0, doorLit = 0, tubes = 0, dim = 0, coreLit = 0, burn = 0.4, fuel = 0, pile = 0, skin = "#1b1d23", soft = false,
}) => {
  const k = 1 + 0.03 * punch(f, hit);
  const tip = spikeTip(spike);
  const cowl = paintedMetal(skin);
  const inner = mat("brushed", "#5b636f", DS);
  const spikeM = spikeLit > 0.04 ? mat("brushed", "#a9c6d8", { emissive: POD.colors.spike, emissiveIntensity: q(spikeLit * 0.8) }) : mat("brushed", "#3a3f48", { roughness: 0.35 });
  const compM = compLit > 0.04 ? mat("brushed", "#b8c2cf", { emissive: "#38e1ff", emissiveIntensity: q(compLit * 0.5) }) : dim > 0.5 ? mat("brushed", "#555a62") : mat("brushed", "#a3acb9");
  const coreM = coreLit > 0.04 ? mat("brushed", "#8a7a66", { emissive: POD.colors.hot, emissiveIntensity: q(coreLit * 0.6) }) : dim > 0.04 ? mat("brushed", "#3b3f46", { roughness: 0.6 }) : mat("brushed", "#7d8592", DS);
  const tubeM = tubes > 0.04 ? (soft ? mat("white", "#1fb8e6", { emissive: "#0fa6d8", emissiveIntensity: 0.25 + 0.5 * q(tubes), roughness: 0.5 }) : glow(POD.colors.bypass, 0.35 + 0.55 * q(tubes))) : steel("#8b929c");
  const doorM = doorLit > 0.04 ? mat("brushed", "#7d8592", { emissive: POD.colors.bypass, emissiveIntensity: q(doorLit * 0.7) }) : mat("brushed", "#6c7480");
  const flameL = 0.4 + 2.4 * q(burn, 20);
  const cut = open > 0.5;
  return (
    <group scale={k}>
      {/* the cowl: lip, barrel and the ejector nozzle's flare */}
      <Shell x0={-0.05} x1={1.4} r0={POD.lipR + 0.05} r1={POD.outR} open={open} material={cowl} />
      <Shell x0={1.4} x1={POD.abX[1]} r0={POD.outR} r1={POD.outR} open={open} material={cowl} />
      <Shell x0={POD.nozX[0]} x1={POD.nozX[1]} r0={POD.outR} r1={0.97} open={open} material={cowl} />
      <Shell x0={0} x1={POD.L} r0={POD.lipR} r1={0.9} open={open} material={inner} seg={40} />
      {/* the lip ring, so the cut edge reads */}
      <mesh position={[0, 0, 0]} rotation-y={Math.PI / 2} material={steel("#c9ced6")}><torusGeometry args={[POD.lipR + 0.06, 0.05, 10, 48, cut ? Math.PI : Math.PI * 2]} /></mesh>
      {/* the spike: a cone and its centre body, sliding along x with `spike` */}
      <group position={[tip, 0, 0]}>
        <mesh position={[POD.spikeLen / 2, 0, 0]} rotation-z={Math.PI / 2} material={spikeM} {...sh}><coneGeometry args={[POD.spikeR, POD.spikeLen, 40]} /></mesh>
        <mesh position={[POD.spikeLen + 0.6, 0, 0]} rotation-z={-Math.PI / 2} material={spikeM} {...sh}><cylinderGeometry args={[0.42, POD.spikeR, 1.2, 40]} /></mesh>
        {/* the spike's rail inside the centre body */}
        <mesh position={[POD.spikeLen + 1.6, 0, 0]} rotation-z={-Math.PI / 2} material={steel("#9aa2ac")}><cylinderGeometry args={[0.08, 0.08, 1.4, 12]} /></mesh>
      </group>
      {/* the shock cone: apex at the spike's tip, opening to the lip (on the lip when the spike is back) */}
      {shock > 0.03 && (
        <mesh position={[(tip + 0.02) / 2, 0, 0]} rotation-z={Math.PI / 2} material={xray(POD.colors.shock, 0.45 + 0.55 * q(shock))}>
          <coneGeometry args={[(POD.lipR + 0.06) * q(shock, 20), Math.max(0.05, -tip), 40, 1, true]} />
        </mesh>
      )}
      {/* bypass doors: a ring of louvres across the annulus, closed across the flow → open along it */}
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        if (cut && Math.cos(a) > 0.2) return null;
        const r = (POD.coreR + 0.9) / 2;
        return (
          <group key={i} position={[POD.doorX, Math.sin(a) * r, Math.cos(a) * r]} rotation-x={-a}>
            <mesh rotation-z={(Math.PI / 2) * q(doors, 20)} material={doorM}><BevelGeometry args={[0.04, 0.26, 0.3]} /></mesh>
          </group>
        );
      })}
      {/* the compressor */}
      <mesh position={[(POD.compX[0] + POD.compX[1]) / 2, 0, 0]} rotation-z={-Math.PI / 2} material={inner}><cylinderGeometry args={[0.28, 0.4, POD.compX[1] - POD.compX[0], 24]} /></mesh>
      {Array.from({ length: 9 }, (_, i) => (
        <BladeRow key={i} x={POD.compX[0] + i * ((POD.compX[1] - POD.compX[0]) / 8)} n={18 - i} r0={0.3 + i * 0.012} r1={0.58 - i * 0.012} angle={spin * (i % 2 ? 1 : -0.6) + i * 0.3} chord={0.12} material={compM} />
      ))}
      {/* the core casing (the turbojet itself), the combustor glow and the turbine */}
      <Shell x0={POD.compX[0] - 0.1} x1={POD.coreX1} r0={POD.coreR} r1={POD.coreR * 0.92} open={open} material={coreM} />
      <mesh position={[(POD.combX[0] + POD.combX[1]) / 2, 0, 0]} rotation-y={Math.PI / 2} material={glow(dim > 0.5 ? "#8a5a30" : POD.colors.hot, 0.5 + 0.4 * (1 - q(dim)))}>
        <torusGeometry args={[0.38, 0.07, 10, 36, cut ? Math.PI : Math.PI * 2]} />
      </mesh>
      {Array.from({ length: 3 }, (_, i) => (
        <BladeRow key={`t${i}`} x={POD.turbX[0] + i * 0.25} n={22} r0={0.26} r1={0.5} angle={-spin * 1.3 + i} chord={0.1} pitch={-0.6} material={coreM} />
      ))}
      <mesh position={[(POD.compX[0] + POD.coreX1) / 2, 0, 0]} rotation-z={-Math.PI / 2} material={steel("#b0b6bf")}><cylinderGeometry args={[0.07, 0.07, POD.coreX1 - POD.compX[0], 12]} /></mesh>
      {/* the bypass tubes along the core, from the compressor to the afterburner */}
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
        if (cut && Math.cos(a) > 0.55) return null;
        return (
          <mesh key={i} position={[(POD.tubeX[0] + POD.tubeX[1]) / 2, Math.sin(a) * POD.tubeR, Math.cos(a) * POD.tubeR]} rotation-z={-Math.PI / 2} material={tubeM} {...sh}>
            <cylinderGeometry args={[0.065, 0.065, POD.tubeX[1] - POD.tubeX[0], 12]} />
          </mesh>
        );
      })}
      {/* the afterburner: fuel spray rings and the flame */}
      {[0.45, 0.25].map((r, i) => (
        <mesh key={i} position={[POD.abX[0] + 0.35 + i * 0.25, 0, 0]} rotation-y={Math.PI / 2} material={fuel > 0.04 ? glow("#ffe08a", 0.4 + 0.6 * q(fuel)) : steel("#8b929c")}>
          <torusGeometry args={[r, 0.035, 8, 36, cut ? Math.PI : Math.PI * 2]} />
        </mesh>
      ))}
      {burn > 0.03 && (
        <group>
          <mesh position={[POD.abX[0] + 0.6 + flameL / 2, 0, 0]} rotation-z={Math.PI / 2} material={soft ? xray(POD.colors.flame, 0.5 + 0.5 * q(burn)) : glow(POD.colors.flame, 0.45 + 0.45 * q(burn))}>
            <coneGeometry args={[0.5, flameL, 32, 1, true]} />
          </mesh>
          <mesh position={[POD.abX[0] + 0.6 + flameL * 0.4, 0, 0]} rotation-z={Math.PI / 2} material={soft ? mat("white", "#ffb35a", { emissive: "#ff8a2a", emissiveIntensity: 0.5 + 0.4 * q(burn), transparent: true, opacity: 0.85 }) : glow("#ffd27a", 0.5 + 0.4 * q(burn))}>
            <coneGeometry args={[0.28, flameL * 0.8, 24, 1, true]} />
          </mesh>
          {/* the exhaust out of the nozzle, with shock diamonds */}
          {Array.from({ length: 4 }, (_, i) => (
            <mesh key={i} position={[POD.L + 0.5 + i * 0.75 + 0.05 * Math.sin(f / 3 + i), 0, 0]} scale={[1.6, 1, 1]} material={glow(i % 2 ? "#ffb36b" : "#9fd3ff", (0.25 + 0.5 * q(burn)) * (1 - i * 0.18))}>
              <sphereGeometry args={[0.32 - i * 0.04, 16, 12]} />
            </mesh>
          ))}
        </group>
      )}
      {/* back pressure piling ahead of the compressor */}
      {pile > 0.03 && (
        <mesh position={[POD.compX[0] - 0.35 - 0.5 * q(pile), 0, 0]} rotation-y={Math.PI / 2} material={glow("#ff4a4a", 0.25 + 0.4 * q(pile))}>
          <cylinderGeometry args={[0.85, 0.85, 0.12 + 0.7 * q(pile), 40, 1, false, cut ? Math.PI / 2 : 0, cut ? Math.PI : Math.PI * 2]} />
        </mesh>
      )}
    </group>
  );
};

/** The air through the pod as round dots, x from `x0` (ahead of the inlet) to past the nozzle. `slow` 0..1 makes the dots
 * fast ahead of the lip and slow (bunched) behind it, as the shock squeezes them; `hot` turns the squeezed air amber;
 * `bypass` 0..1 sends that share round the core (cyan) instead of into it; `pile` stacks the core's dots at the compressor
 * face. `k` fades them in. */
export const PodAir: React.FC<{ f: number; k?: number; slow?: number; hot?: number; bypass?: number; pile?: number; x0?: number; n?: number; speed?: number; seed?: string; size?: number; dimCore?: number }> = ({
  f, k = 1, slow = 0, hot = 0, bypass = 0, pile = 0, x0 = -4.5, n = 260, speed = 0.012, seed = "podair", size = 0.07, dimCore = 0,
}) => {
  const x1 = POD.L + 2.5;
  const L0 = -x0, L1 = x1;
  // the share of each dot's trip spent ahead of the lip: uniform speed at slow 0, a fast dash at slow 1
  const t0 = (L0 / (L0 + L1)) * (1 - 0.55 * c01(slow));
  const ahead: V3[] = [], squeezed: V3[] = [], coreIn: V3[] = [], coreHot: V3[] = [], by: V3[] = [];
  const m = Math.round(n * c01(k));
  for (let i = 0; i < m; i++) {
    const u = (rnd(seed, i) + f * speed) % 1;
    let x = u < t0 ? x0 + L0 * (u / t0) : L1 * ((u - t0) / (1 - t0));
    const a = rnd(seed, i + 300) * Math.PI * 2;
    const goBy = rnd(seed, i + 900) < bypass;
    const rr = rnd(seed, i + 600);
    if (!goBy && pile > 0 && x > POD.compX[0] - 1.2) {
      // the core can't take it: these dots stack up ahead of the compressor
      const stop = POD.compX[0] - 0.2 - 1.0 * rr * c01(pile);
      x = Math.min(x, stop + (x - stop) * (1 - c01(pile)));
    }
    let r: number;
    if (x < 0) r = 0.95 * Math.sqrt(rr) + Math.max(0, (-x - 2) * 0.05);
    else if (x < POD.doorX) r = POD.spikeR * 0.7 + (POD.lipR - POD.spikeR * 0.7) * rr;
    else if (goBy) r = x < POD.tubeX[1] ? POD.coreR + 0.06 + 0.22 * rr : 0.6 * rr;
    else r = x < POD.coreX1 ? (0.28 + 0.28 * rr) * (x < POD.compX[1] ? 1 : 0.85) : 0.55 * rr;
    const p: V3 = [x, Math.sin(a) * r, Math.cos(a) * r];
    if (x < 0) ahead.push(p);
    else if (x < POD.doorX) squeezed.push(p);
    else if (goBy) by.push(p);
    else if (x > POD.combX[1]) coreHot.push(p);
    else coreIn.push(p);
  }
  const sq = hot > 0.5 ? POD.colors.hot : POD.colors.cold;
  return (
    <group>
      {ahead.length > 0 && <Dots3D points={ahead} color={POD.colors.cold} size={size} />}
      {squeezed.length > 0 && <Dots3D points={squeezed} color={sq} size={size * 1.15} bright={hot > 0.5 ? 1.5 : 1} />}
      {coreIn.length > 0 && <Dots3D points={coreIn} color={dimCore > 0.5 ? "#7a8290" : sq} size={size} opacity={dimCore > 0.5 ? 0.6 : 1} />}
      {coreHot.length > 0 && <Dots3D points={coreHot} color={dimCore > 0.5 ? "#9a7a5a" : POD.colors.hot} size={size * 1.1} bright={dimCore > 0.5 ? 0.8 : 1.6} />}
      {by.length > 0 && <Dots3D points={by} color={POD.colors.bypass} size={size * 1.15} bright={1.5} />}
    </group>
  );
};

/** The plane's layout (units ~2.5 m): nose tip at +x, the pods at z = ±BB.podZ with their lips at x = BB.lipX. */
export const BB = {
  nose: 6.6, tail: -6.4, r: 0.36,
  podZ: 1.75, lipX: 1.5,
  /** the pod's scale inside the plane: stretched long and slim like the real nacelles */
  podScale: [0.75, 0.4, 0.4] as V3,
  span: 3.4,
} as const;

function wingShape() {
  // one half of the delta, x forward, y = span
  const s = new THREE.Shape();
  s.moveTo(1.4, 0.3);
  s.lineTo(-3.9, 3.25);
  s.quadraticCurveTo(-4.4, 3.45, -4.9, 3.3);
  s.lineTo(-5.5, 0.9);
  s.lineTo(-5.7, 0.3);
  s.closePath();
  return s;
}
function chineShape() {
  // the flat chine along the forebody, blending into the wing root
  const s = new THREE.Shape();
  s.moveTo(BB.nose - 0.3, 0.02);
  s.quadraticCurveTo(3.5, 0.55, 1.4, 0.9);
  s.lineTo(1.0, 0.3);
  s.lineTo(BB.nose - 0.3, 0.0);
  s.closePath();
  return s;
}
const Flat: React.FC<{ shape: () => THREE.Shape; depth: number; m: THREE.Material; side: 1 | -1; y?: number }> = ({ shape, depth, m, side, y = 0 }) => {
  const g = useMemo(() => new THREE.ExtrudeGeometry(shape(), { depth, bevelEnabled: true, bevelThickness: depth * 0.4, bevelSize: 0.02, bevelSegments: 2 }), [shape, depth]);
  return (
    <group scale={[1, 1, side]}>
      <mesh geometry={g} rotation-x={Math.PI / 2} position={[0, y + depth / 2, 0]} material={m} {...sh} />
    </group>
  );
};

/** An inward-canted fin on a pod, root along x from x0 to x1. */
const Fin: React.FC<{ m: THREE.Material; z: number; cant: number }> = ({ m, z, cant }) => {
  const g = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-3.3, 0); s.lineTo(-4.6, 1.45); s.lineTo(-5.15, 1.45); s.lineTo(-5.3, 0); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1 });
  }, []);
  return <group position={[0, 0.3, z]} rotation-x={cant}><mesh geometry={g} position={[0, 0, -0.025]} material={m} {...sh} /></group>;
};

export type BlackbirdProps = {
  f?: number; hit?: number | number[];
  /** spike travel 0..1 in both pods */
  spike?: number;
  /** afterburner 0..1 */
  burn?: number;
  /** cut the near (+z) pod open 0..1 (its inside drawn by J58Pod) */
  cut?: number;
  /** extra props for the near pod's inside */
  pod?: Omit<J58PodProps, "spike" | "f" | "open">;
  /** air dots through the near pod (0 hides) */
  air?: number; airProps?: { slow?: number; hot?: number; bypass?: number };
  /** the near pod's outline glowing (so it reads at a distance) */
  podLit?: number;
};

/** The plane: nose toward +x, wing in y = 0. The near pod sits at z = +BB.podZ. */
export const Blackbird: React.FC<BlackbirdProps> = ({ f = 0, hit, spike = 0, burn = 0.5, cut = 0, pod, air = 0, airProps, podLit = 0 }) => {
  const k = 1 + 0.02 * punch(f, hit);
  const skin = paintedMetal("#16181d");
  const R = BB.r;
  const bodyX0 = -5.2, bodyX1 = 3.2;
  return (
    <group scale={k}>
      {/* fuselage: the body, the long pointed nose, the tail cone, the canopy */}
      <mesh position={[(bodyX0 + bodyX1) / 2, 0.05, 0]} rotation-z={Math.PI / 2} material={skin} {...sh}><cylinderGeometry args={[R, R * 0.9, bodyX1 - bodyX0, 32]} /></mesh>
      <mesh position={[bodyX1 + (BB.nose - bodyX1) / 2, 0.05, 0]} rotation-z={-Math.PI / 2} material={skin} {...sh}><cylinderGeometry args={[0.01, R, BB.nose - bodyX1, 32]} /></mesh>
      <mesh position={[bodyX0 - 0.6, 0.05, 0]} rotation-z={Math.PI / 2} material={skin} {...sh}><cylinderGeometry args={[R * 0.9, R * 0.35, 1.2, 28]} /></mesh>
      <mesh position={[3.9, R * 0.75, 0]} scale={[1.6, 0.45, 0.42]} material={mat("glass", "#2a3a52")}><sphereGeometry args={[0.5, 24, 16]} /></mesh>
      {/* chines and the wing */}
      {[1, -1].map((s) => <Flat key={`c${s}`} shape={chineShape} depth={0.05} m={skin} side={s as 1 | -1} y={0.02} />)}
      {[1, -1].map((s) => <Flat key={`w${s}`} shape={wingShape} depth={0.07} m={skin} side={s as 1 | -1} />)}
      {/* the two pods: the far one whole, the near one cut open on `cut` */}
      {[1, -1].map((s) => {
        const near = s > 0;
        const open = near ? cut : 0;
        return (
          <group key={`p${s}`} position={[BB.lipX, 0.02, s * BB.podZ]} rotation-z={Math.PI} scale={BB.podScale}>
            <J58Pod f={f} spike={spike} open={open} burn={burn} {...(near ? pod : {})} spin={f * 0.6} />
            {near && air > 0.02 && <PodAir f={f} k={air} {...airProps} size={0.12} n={200} x0={-5} />}
            {near && podLit > 0.03 && (
              <mesh position={[POD.L / 2, 0, 0]} rotation-z={-Math.PI / 2} material={xray("#38e1ff", 0.4 + 0.6 * q(podLit))}>
                <cylinderGeometry args={[1.08, 1.08, POD.L + 0.2, 40, 1, true]} />
              </mesh>
            )}
          </group>
        );
      })}
      {/* the canted fins on the pods */}
      <Fin m={skin} z={BB.podZ} cant={-0.26} />
      <Fin m={skin} z={-BB.podZ} cant={0.26} />
    </group>
  );
};

/** A thrust bar on a dark plate, facing +z, width 3: the engine's slice (amber, `share` 0..1 of the bar) and the
 * inlet-and-nozzle slice (cyan), split apart on `split` 0..1; `fill` 0..1 draws the whole bar (the hook drains it with
 * `drain`, leaving only the engine's slice lit). */
export const ThrustBar3D: React.FC<{ fill?: number; split?: number; share?: number; drain?: number; lit?: number; f?: number; soft?: boolean }> = ({ fill = 1, split = 0, share = 0.2, drain = 0, lit = 0, f = 0, soft = false }) => {
  if (soft) return <ThrustBarSoft fill={fill} split={split} share={share} drain={drain} lit={lit} f={f} />;
  const W = 3, H = 0.34;
  const eng = W * share * q(fill, 20), rest = W * (1 - share) * q(fill, 20) * (1 - q(drain, 20));
  const gap = 0.18 * q(split, 20);
  const x0 = -W / 2;
  return (
    <group>
      <mesh position={[0, 0, -0.06]} material={paintedMetal("#0e1118")}><BevelGeometry args={[W + 0.4, H + 0.36, 0.08]} radius={0.03} /></mesh>
      {eng > 0.005 && <mesh position={[x0 + eng / 2, 0, 0]} material={glow("#ffb340", 0.85 + 0.15 * lit * Math.abs(Math.sin(f / 4)))}><boxGeometry args={[eng, H, 0.05]} /></mesh>}
      {rest > 0.005 && <mesh position={[x0 + eng + gap + rest / 2, 0, 0]} material={glow("#38e1ff", 0.8)}><boxGeometry args={[rest, H, 0.05]} /></mesh>}
      {/* the empty track where the bar drained, so the loss reads */}
      {drain > 0.02 && <mesh position={[x0 + eng + gap + (W * (1 - share) - rest) / 2 + rest, 0, -0.01]} material={paintedMetal("#2a2f3a")}><boxGeometry args={[Math.max(0.01, W * (1 - share) - rest), H * 0.8, 0.03]} /></mesh>}
    </group>
  );
};

/** `ThrustBar3D soft` (added 2026-12-21): the same gauge lit below the bloom threshold so its colours stay amber and cyan
 * instead of blowing out white, an outlined empty track so the whole bar reads before it fills, the engine's slice
 * rising a little off the plate when it splits off and pulsing on `lit`. */
const ThrustBarSoft: React.FC<{ fill: number; split: number; share: number; drain: number; lit: number; f: number }> = ({ fill, split, share, drain, lit, f }) => {
  const W = 3, H = 0.34;
  const eng = W * share * q(fill, 20), rest = W * (1 - share) * q(fill, 20) * (1 - q(drain, 20));
  const gap = 0.22 * q(split, 20);
  const x0 = -W / 2;
  const lift = 0.12 * q(split, 20);
  const pulseK = 0.35 + 0.25 * lit * Math.abs(Math.sin(f / 5));
  const amber = mat("white", "#ffb340", { emissive: "#ff9a1a", emissiveIntensity: q(pulseK, 20), roughness: 0.6 });
  const cyan = mat("white", "#0f9ccc", { emissive: "#0a86b8", emissiveIntensity: 0.3, roughness: 0.6 });
  return (
    <group>
      <mesh position={[0, 0, -0.06]} material={mat("white", "#0b0e15", { roughness: 1, metalness: 0 })}><BevelGeometry args={[W + 0.4, H + 0.36, 0.08]} radius={0.03} /></mesh>
      {/* the empty track, outlined */}
      <mesh position={[0, 0, -0.012]} material={mat("white", "#344056", { roughness: 0.9 })}><boxGeometry args={[W, H, 0.02]} /></mesh>
      {[1, -1].map((s) => <mesh key={s} position={[0, s * (H / 2 + 0.025), 0]} material={mat("white", "#8a98b0", { emissive: "#8a98b0", emissiveIntensity: 0.2, roughness: 0.9 })}><boxGeometry args={[W + 0.05, 0.035, 0.03]} /></mesh>)}
      {eng > 0.005 && <mesh position={[x0 + eng / 2, lift, 0.02 + lift * 0.5]} material={amber}><boxGeometry args={[eng, H, 0.06]} /></mesh>}
      {rest > 0.005 && <mesh position={[x0 + eng + gap + rest / 2, 0, 0.01]} material={cyan}><boxGeometry args={[rest, H, 0.05]} /></mesh>}
    </group>
  );
};

/** A round altimeter facing +z, radius 0.8; the needle turns with `k` 0..1 (three turns), a drum window at the top. */
export const Altimeter3D: React.FC<{ k?: number; lit?: number }> = ({ k = 0, lit = 0 }) => (
  <group>
    <mesh rotation-x={Math.PI / 2} material={paintedMetal("#0d1016")}><cylinderGeometry args={[0.9, 0.9, 0.12, 48]} /></mesh>
    <mesh position={[0, 0, 0.065]} material={mat("white", "#151a22")}><circleGeometry args={[0.8, 48]} /></mesh>
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return <mesh key={i} position={[Math.sin(a) * 0.68, Math.cos(a) * 0.68, 0.07]} rotation-z={-a} material={glow("#e8f0ff", 0.9)}><boxGeometry args={[0.04, 0.14, 0.01]} /></mesh>;
    })}
    <group position={[0, 0, 0.09]} rotation-z={-k * Math.PI * 6}>
      <mesh position={[0, 0.3, 0]} material={glow(lit > 0.3 ? "#ffb340" : "#f4f7ff", 1)}><boxGeometry args={[0.05, 0.6, 0.01]} /></mesh>
    </group>
    <mesh position={[0, 0, 0.1]} rotation-x={Math.PI / 2} material={steel("#9aa2ac")}><cylinderGeometry args={[0.06, 0.06, 0.03, 16]} /></mesh>
  </group>
);

/** A cloud deck of puffy clusters (added 2026-12-21, after the single flat ellipsoids of `SkyDeck` read as pink discs
 * in v-20261221-21): each cloud is 4-6 overlapping puffs on a flat, shadowed base, streaming toward -x with `speed`.
 * Same props as `SkyDeck`; deterministic (positions from the index, no clock). */
export const PuffDeck: React.FC<{ f: number; y?: number; speed?: number; n?: number; tint?: string; shade?: string; z0?: number; zSpan?: number; span?: number; size?: number; opacity?: number; stretch?: number }> = ({
  f, y = -22, speed = 0.4, n = 40, tint = "#f3dccb", shade, z0 = -70, zSpan = 50, span = 140, size = 1, opacity = 0.85, stretch = 1,
}) => {
  const top = useMemo(() => new THREE.MeshStandardMaterial({ color: tint, roughness: 1, transparent: opacity < 1, opacity }), [tint, opacity]);
  const base = useMemo(() => new THREE.MeshStandardMaterial({ color: shade ?? new THREE.Color(tint).multiplyScalar(0.62).getStyle(), roughness: 1, transparent: opacity < 1, opacity }), [tint, shade, opacity]);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const fx = rnd("puff-x", i), fz = rnd("puff-z", i);
        const x = ((((fx * span - f * speed) % span) + span) % span) - span / 2;
        const s = (2.4 + 3.6 * rnd("puff-s", i)) * size;
        const k = 4 + Math.floor(rnd("puff-k", i) * 3);
        return (
          <group key={i} position={[x, y + fz * 2, z0 + fz * zSpan]} scale={[stretch, 1, 1]}>
            <mesh position={[0, -0.05 * s, 0]} scale={[s * 1.9, s * 0.28, s * 1.1]} material={base}><sphereGeometry args={[1, 16, 10]} /></mesh>
            {Array.from({ length: k }, (_, j) => {
              const a = rnd("puff-a", i * 7 + j) * Math.PI * 2, r = 0.45 + 0.6 * rnd("puff-r", i * 7 + j);
              const ps = s * (0.45 + 0.35 * rnd("puff-p", i * 7 + j));
              return <mesh key={j} position={[Math.cos(a) * r * s, ps * 0.35, Math.sin(a) * r * s * 0.6]} scale={[ps * 1.15, ps * 0.75, ps]} material={top}><sphereGeometry args={[1, 18, 12]} /></mesh>;
            })}
          </group>
        );
      })}
    </group>
  );
};
