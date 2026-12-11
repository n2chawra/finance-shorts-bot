// Hover (2026-12-11, for the Hovertravel hovercraft Short): a passenger hovercraft in the style of the Solent craft
// (Griffon 12000TD layout: a flat buoyancy hull, a cabin with a row of windows, two ducted propellers side by side at
// the stern with rudders behind them, lift fans drawing air in on deck and blowing it down under the hull, a rubber
// skirt round the edge: an inflated bag with fingers under it), the sea with moving waves, a beach with a concrete
// pad and a terminal, spray round the skirt and the cushion air as dots. `Hovercraft` (nose toward +x, water at y = 0:
// `lift` 0 sitting on its deflated skirt → 1 riding on the cushion; `skirt` inflation; `fan` and `props` spin angles;
// `see` x-rays the near side so the fan, duct and cushion show; `air` shows the air path; `rudder` turns),
// `HOVER` (layout), `Sea` (`t`, `chop`), `Beach` (the slope out of the water at x > `HOVER.shore`, the pad and the
// terminal), `Spray` (mist round the skirt, `k`), `CushionAir` (dots in from the intake, down the duct and out
// under the skirt's edge, `k`, `t`), `TerminalBoard` (a dark board for a figure). Illustrations, not to scale.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { TECH, rnd, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { concrete, glass, paintedMetal, rubber, steel } from "./materials";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const qz = (x: number, n = 10) => Math.round(c01(x) * n) / n;

const BB: React.FC<{ args: V3; radius?: number; position?: V3; rotation?: V3; material: THREE.Material; castShadow?: boolean }> = ({ args, radius, material, position, rotation, castShadow = true }) => (
  <mesh position={position} rotation={rotation} material={material} castShadow={castShadow} receiveShadow>
    <BevelGeometry args={args} radius={radius} />
  </mesh>
);

/** Layout: hull length and width, the hull's underside height when lifted and when sitting, the shore line. */
export const HOVER = {
  L: 4.4,
  W: 1.8,
  hullUp: 0.55,
  hullDown: 0.22,
  shore: 6,
  /** lift fan intake on deck, local to the craft */
  fan: [-1.15, 0, 0] as V3,
  props: [[-2.0, 0, -0.45], [-2.0, 0, 0.45]] as V3[],
  white: "#eef1f4",
  blue: "#1f4f9c",
  red: "#c8302a",
};

/** The hull's underside height for `lift` 0..1. */
export const hullY = (lift: number) => HOVER.hullDown + (HOVER.hullUp - HOVER.hullDown) * c01(lift);

const Blades: React.FC<{ n: number; r: number; angle: number; color?: string; blur?: number }> = ({ n, r, angle, color = "#2b2d33", blur = 0 }) => (
  <group rotation-z={angle}>
    {Array.from({ length: n }, (_, i) => (
      <mesh key={i} rotation-z={(i / n) * Math.PI * 2} position={[0, 0, 0]} material={paintedMetal(color)}>
        <boxGeometry args={[0.06, r * 1.9, 0.02]} />
      </mesh>
    ))}
    {blur > 0.05 && <mesh material={mat("glass", "#9aa3ad", { transparent: true, opacity: 0.25 * qz(blur) })}><circleGeometry args={[r, 32]} /></mesh>}
    <mesh rotation-x={Math.PI / 2} material={steel("#b8bec6")}><cylinderGeometry args={[0.07, 0.07, 0.12, 16]} /></mesh>
  </group>
);

export type HovercraftProps = Group & { lift?: number; skirt?: number; fan?: number; props?: number; see?: number; air?: number; rudder?: number; fanLit?: number; skirtLit?: number; propLit?: number };

/** The hovercraft, nose toward +x, its position the point on the water under its centre. */
export const Hovercraft: React.FC<HovercraftProps> = ({ lift = 1, skirt = 1, fan = 0, props = 0, see = 0, air = 0, rudder = 0, fanLit = 0, skirtLit = 0, propLit = 0, ...g }) => {
  const y0 = hullY(lift);
  const inf = c01(skirt);
  const { L, W } = HOVER;
  const white = paintedMetal(HOVER.white);
  const blue = paintedMetal(HOVER.blue);
  const skirtM = rubber("#2a2c30");
  const ghost = see > 0.05;
  const shellM = ghost ? xray(TECH.cyan, 0.6) : white;
  const bagH = 0.12 + 0.2 * inf;
  return (
    <group {...g}>
      {/* the skirt: an inflated bag round the hull's edge, fingers under it down to the water */}
      <group position={[0, y0 - 0.02, 0]}>
        {[-1, 1].map((s) => (
          <group key={`l${s}`} position={[0, -bagH / 2, s * (W / 2 + 0.06)]} scale={[1, bagH / 0.3, 1]}>
            <mesh rotation-z={Math.PI / 2} material={skirtM} castShadow>
              <capsuleGeometry args={[0.15, L - 0.3, 6, 16]} />
            </mesh>
          </group>
        ))}
        {[-1, 1].map((s) => (
          <group key={`e${s}`} position={[s * (L / 2 + 0.06), -bagH / 2, 0]} scale={[1, bagH / 0.3, 1]}>
            <mesh rotation-x={Math.PI / 2} material={skirtM} castShadow>
              <capsuleGeometry args={[0.15, W - 0.2, 6, 16]} />
            </mesh>
          </group>
        ))}
        {Array.from({ length: 28 }, (_, i) => {
          const u = i / 28;
          const per = 2 * (L + W);
          let d = u * per, x = 0, z = 0;
          if (d < L) { x = -L / 2 + d; z = W / 2 + 0.1; } else if ((d -= L) < W) { x = L / 2 + 0.1; z = W / 2 - d; } else if ((d -= W) < L) { x = L / 2 - d; z = -W / 2 - 0.1; } else { d -= L; x = -L / 2 - 0.1; z = -W / 2 + d; }
          const fh = Math.max(0.03, y0 - bagH - 0.01);
          return (
            <mesh key={i} position={[x, -bagH - fh / 2 + 0.04, z]} material={skirtM}>
              <cylinderGeometry args={[0.07, 0.04, fh + 0.04, 8]} />
            </mesh>
          );
        })}
        {skirtLit > 0.02 && [-1, 1].map((s) => (
          <mesh key={`g${s}`} position={[0, -bagH / 2, s * (W / 2 + 0.23)]} material={glow(TECH.amber, qz(skirtLit))}><boxGeometry args={[L, 0.02, 0.01]} /></mesh>
        ))}
      </group>
      {/* hull and deck */}
      <group position={[0, y0, 0]}>
        <BB args={[L, 0.22, W]} radius={0.06} position={[0, 0.11, 0]} material={ghost ? xray(TECH.cyan, 0.4) : blue} />
        <BB args={[L - 0.1, 0.04, W - 0.1]} position={[0, 0.24, 0]} material={ghost ? xray(TECH.cyan, 0.3) : paintedMetal("#5b6270")} />
        {/* the cabin */}
        <group position={[0.35, 0.26, 0]}>
          <BB args={[2.9, 0.62, 1.5]} radius={0.12} position={[0, 0.31, 0]} material={shellM} />
          {[-1, 1].map((s) => Array.from({ length: 8 }, (_, i) => (
            <mesh key={`${s}${i}`} position={[-1.15 + i * 0.32, 0.4, s * 0.755]} rotation-y={s > 0 ? 0 : Math.PI} material={glass("#16304a", { opacity: 0.85 })}>
              <planeGeometry args={[0.24, 0.2]} />
            </mesh>
          )))}
          <mesh position={[1.46, 0.42, 0]} rotation-y={Math.PI / 2} rotation-x={-0.35} material={glass("#16304a", { opacity: 0.85 })}><planeGeometry args={[1.2, 0.26]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[0, 0.16, s * 0.752]} rotation-y={s > 0 ? 0 : Math.PI} material={paintedMetal(HOVER.red)}><planeGeometry args={[2.8, 0.06]} /></mesh>)}
        </group>
        {/* the lift fan: an intake grille on deck, the fan under it, a duct down into the cushion */}
        <group position={[HOVER.fan[0], 0.26, 0]}>
          <mesh position={[0, 0.12, 0]} material={paintedMetal("#3a3e46")}><cylinderGeometry args={[0.34, 0.36, 0.24, 28, 1, true]} /></mesh>
          <group position={[0, 0.2, 0]} rotation-x={-Math.PI / 2}><Blades n={9} r={0.3} angle={fan} blur={air} /></group>
          {fanLit > 0.02 && <mesh position={[0, 0.25, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.cyan, qz(fanLit))}><ringGeometry args={[0.34, 0.38, 32]} /></mesh>}
          {ghost && <mesh position={[0, -0.12, 0]} material={xray(TECH.cyan, 0.8)}><cylinderGeometry args={[0.3, 0.42, 0.26, 24, 1, true]} /></mesh>}
        </group>
        {/* the two ducted propellers and their rudders */}
        {HOVER.props.map((p, i) => (
          <group key={i} position={[p[0], 0.26 + 0.55, p[2]]}>
            <mesh rotation-y={Math.PI / 2} material={blue} castShadow><torusGeometry args={[0.42, 0.06, 12, 36]} /></mesh>
            <group rotation-y={Math.PI / 2}><Blades n={5} r={0.38} angle={props + i * 0.4} blur={c01(Math.abs(props) > 0.01 ? 1 : 0) * 0.8} /></group>
            {propLit > 0.02 && <mesh rotation-y={Math.PI / 2} material={glow(TECH.cyan, qz(propLit))}><torusGeometry args={[0.5, 0.012, 8, 36]} /></mesh>}
            <mesh position={[0.02, -0.42, 0]} material={paintedMetal("#3a3e46")}><boxGeometry args={[0.12, 0.3, 0.08]} /></mesh>
            {[-0.2, 0.2].map((z) => (
              <group key={z} position={[-0.32, 0, z]} rotation-y={rudder}>
                <mesh position={[-0.12, 0, 0]} material={white} castShadow><boxGeometry args={[0.24, 0.72, 0.03]} /></mesh>
              </group>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
};

/** The sea: a wide plane whose vertices rise and fall in moving waves (`t` frames, `chop` 0..1). */
export const Sea: React.FC<Group & { t: number; chop?: number; size?: number; color?: string; gloss?: number }> = ({ t, chop = 0.5, size = 60, color = "#1f5b7a", gloss = 1, ...g }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(size, size, 120, 120), [size]);
  /** `gloss` 1 = the mirror-like default; lower it so a camera facing the sun gets no blown-out glare. */
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.18 + 0.5 * (1 - gloss), metalness: 0.1 * gloss, clearcoat: gloss, clearcoatRoughness: 0.15 + 0.4 * (1 - gloss) }), [color, gloss]);
  useLayoutEffect(() => {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const a = 0.035 + 0.06 * chop;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      const z = a * (Math.sin(x * 1.3 + t * 0.12) + 0.6 * Math.sin(y * 1.7 - t * 0.09 + x * 0.4) + 0.35 * Math.sin((x + y) * 3.1 + t * 0.2));
      pos.setZ(i, z);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }, [geo, t, chop]);
  return <group {...g}><mesh geometry={geo} material={m} rotation-x={-Math.PI / 2} receiveShadow /></group>;
};

/** The beach: sand rising out of the water at x > HOVER.shore, a concrete pad and the terminal building behind. */
export const Beach: React.FC<Group & { lights?: number }> = ({ lights = 0.5, ...g }) => {
  const sand = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9b48a", roughness: 0.95 }), []);
  const padM = useMemo(() => concrete("#a9a59c", [3, 3]), []);
  return (
    <group {...g}>
      <mesh position={[HOVER.shore + 6, -0.25, 0]} rotation-z={0.06} material={sand} receiveShadow><boxGeometry args={[14, 0.6, 40]} /></mesh>
      <mesh position={[HOVER.shore + 6.2, 0.27, 0]} rotation-z={0.06} material={padM} receiveShadow><boxGeometry args={[7, 0.06, 6]} /></mesh>
      <group position={[HOVER.shore + 10.5, 0.55, -1.2]}>
        <BB args={[3.6, 1.6, 2.4]} radius={0.08} position={[0, 0.8, 0]} material={paintedMetal("#e9ecef")} />
        <mesh position={[-1.81, 0.95, 0]} rotation-y={-Math.PI / 2} material={glow("#ffe7b0", 0.3 + 0.5 * qz(lights))}><planeGeometry args={[1.8, 0.5]} /></mesh>
        <BB args={[3.8, 0.12, 2.6]} position={[0, 1.66, 0]} material={paintedMetal(HOVER.blue)} />
      </group>
    </group>
  );
};

/** Mist and spray thrown out round the skirt's edge, `k` 0..1, `t` frames. Rides with the craft. */
export const Spray: React.FC<{ k: number; t: number; seed?: string; n?: number }> = ({ k, t, seed = "spray", n = 70 }) => {
  if (k <= 0.02) return null;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        if (rnd(seed, i) > k) return null;
        const u = rnd(seed, i + 1) * Math.PI * 2;
        const life = ((t * (0.6 + rnd(seed, i + 2) * 0.5) + rnd(seed, i + 3) * 30) % 30) / 30;
        const rx = (HOVER.L / 2 + 0.2) * Math.cos(u), rz = (HOVER.W / 2 + 0.2) * Math.sin(u);
        const out = 1 + life * 0.35;
        const p: V3 = [rx * out, 0.05 + life * 0.5 - life * life * 0.3, rz * out];
        return (
          <mesh key={i} position={p} material={glow("#e8f4ff", qz(0.55 * (1 - life)))}>
            <sphereGeometry args={[0.03 + 0.05 * life, 6, 5]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** The air's path as dots: in at the lift fan's intake, down the duct, spreading under the hull and out under the
 * skirt's edge. Local to the craft; `lift` keeps it under the hull. */
export const CushionAir: React.FC<{ k: number; t: number; lift?: number; escape?: number; seed?: string; n?: number }> = ({ k, t, lift = 1, escape = 1, seed = "cushion", n = 80 }) => {
  if (k <= 0.02) return null;
  const y0 = hullY(lift);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        if (rnd(seed, i) > k) return null;
        const ph = ((t / 50 + rnd(seed, i + 1)) % 1);
        const a = rnd(seed, i + 2) * Math.PI * 2;
        let p: V3;
        if (ph < 0.3) {
          const s = ph / 0.3;
          p = [HOVER.fan[0], y0 + 1.1 - s * 1.0, 0];
          p = [p[0] + 0.2 * Math.cos(a) * (1 - s), p[1], 0.2 * Math.sin(a) * (1 - s)];
        } else {
          const s = (ph - 0.3) / 0.7;
          const rx = (HOVER.L / 2) * Math.cos(a), rz = (HOVER.W / 2) * Math.sin(a);
          const reach = Math.min(1, s * 1.15) * (s > 0.85 ? 1 + 0.3 * escape * (s - 0.85) / 0.15 : 1);
          p = [HOVER.fan[0] + (rx - HOVER.fan[0]) * reach, Math.max(0.06, y0 * 0.5 - (s > 0.85 ? 0.1 * escape : 0)), rz * reach];
        }
        return (
          <mesh key={i} position={p} material={glow("#7fe0ff", 0.9)}>
            <sphereGeometry args={[0.035, 8, 6]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** A dark board on two posts for a figure from the beat (`w` × `h`), lit along its top edge. */
export const TerminalBoard: React.FC<Group & { w?: number; h?: number; lit?: number; color?: string }> = ({ w = 1.8, h = 1.0, lit = 0, color = TECH.amber, ...g }) => (
  <group {...g}>
    <BB args={[w, h, 0.07]} material={mat("blackPlastic", "#0d1016")} />
    {[-1, 1].map((s) => <mesh key={s} position={[s * (w / 2 - 0.1), -h / 2 - 0.5, -0.02]} material={steel("#8a9099")}><cylinderGeometry args={[0.04, 0.04, 1.0, 10]} /></mesh>)}
    {lit > 0.02 && <mesh position={[0, h / 2 - 0.03, 0.04]} material={glow(color, qz(lit))}><boxGeometry args={[w - 0.06, 0.025, 0.01]} /></mesh>}
  </group>
);
