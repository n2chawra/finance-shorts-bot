// Air: "Why don't they touch? Touching would scratch them, so the heads ride on a thin cushion of air."
// A close cut-away side view (QA round 2): the disk's brown face running left under the head, the arm's finger coming
// down from the upper right to the head, the next disk above cut away to a sliver. "Why": the head hovers, the gap under
// it lit; "Touching": a red ghost head drops onto the face; "scratch": a red groove trails out behind it as the face runs
// under; "heads" (close on the gap): the ghost fades, the real head lights, clear of the face; "ride": it holds steady;
// "thin": a thin bright band fills the gap; "cushion": air streams through the gap with the face; "air" (medium): the
// magnetic spots passing under the head light as they are read.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { BevelGeometry, Camera3D, punch, Focus, glow, Label3D, mat, paintedMetal, brushedAluminium, Stage3D, TECH, type CamAnchor } from "../../three/index";
import { camKeys, k01, pulse, RecTag, ROOM } from "./props";

const LOCAL: Record<string, CamAnchor> = {
  cut: { look: [0, 0.35, 0], dir: [0.08, 0.16, 1], d: 4.2 },
  cutHead: { look: [0.1, 0.12, 0], dir: [0.1, 0.1, 1], d: 4.0 },
};
const GAP = 0.12;      // the head's underside above the face
const SPEED = 0.05;    // how fast the face runs under the head (units a frame)

type V = [number, number, number];
/** a bevelled box at a position */
const BB: React.FC<{ size: V; at: V; material: React.ComponentProps<"mesh">["material"] }> = ({ size, at, material }) => (
  <mesh position={at} material={material} castShadow receiveShadow><BevelGeometry args={size} radius={0.03} /></mesh>
);

/** the read head itself: a block whose underside lights; it punches on its words */
const Head: React.FC<{ f: number; hit: number[]; lit: number }> = ({ f, hit, lit }) => {
  const s = 1 + 0.05 * punch(f, hit);
  return (
    <group scale={[s, s, s]}>
      <BB size={[0.7, 0.24, 0.5]} at={[0, 0.12, 0]} material={paintedMetal("#33373e")} />
      <mesh position={[0, 0.006, 0]} material={lit > 0.02 ? glow(TECH.cyan, 0.4 + 0.5 * lit) : paintedMetal("#1d1f23")}><boxGeometry args={[0.66, 0.012, 0.46]} /></mesh>
    </group>
  );
};

const Air: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const why = m.at("why", 2);
  const touching = m.at("touching", 22);
  const scratch = m.at("scratch", 36);
  const heads = m.at("heads", 56);
  const ride = m.at("ride", 64);
  const thin = m.at("thin", 72);
  const cushion = m.at("cushion", 80);
  const air = m.at("air", 92);
  const oxide = mat("clay", "#8a4a24", { roughness: 0.35, metalness: 0.3 });
  const ghostK = k01(f, touching - 4, 6) * (1 - k01(f, heads - 2, 12));
  const ghostY = GAP + 0.17 - (GAP + 0.01) * k01(f, touching, 10);
  const groove = Math.max(0, f - scratch) * SPEED * (1 - k01(f, heads, 1));
  const grooveFade = 1 - k01(f, heads, 14);
  const headLit = k01(f, heads, 8);
  const bob = 0.006 * Math.sin(f / 5) * (1 - k01(f, ride, 10));
  const band = k01(f, thin, 8);
  const flow = k01(f, cushion, 10);
  const read = k01(f, air, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ROOM} floor={false} bloom={0.5} dof={0.25} blur={1} light={1} threshold={0.95} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={camKeys(p, m.at, LOCAL)} seed="v1322-air2" drift={0.006} />
        <Focus at={[0, GAP, 0]} range={1.5} />
        <directionalLight position={[2, 5, 4]} intensity={1.6} color="#fff1dc" />
        <pointLight position={[0.3, 1.2, 1.6]} intensity={6} color="#cfe3ff" />
        {/* the disk below: a slab of its face, cut so we see it edge-on and from a little above */}
        <BB size={[7, 0.22, 1.6]} at={[0, -0.11, 0]} material={oxide} />
        {/* the next disk above, cut away to a sliver at the top of the frame */}
        <BB size={[7, 0.22, 1.6]} at={[0, 1.55, -0.3]} material={mat("clay", "#6e3a1c", { transparent: true, opacity: 0.55, depthWrite: false })} />
        {/* magnetic spots on the face running left under the head */}
        {Array.from({ length: 22 }, (_, i) => {
          const x = 3.4 - ((f * SPEED + i * 0.31) % 6.8);
          const on = (i * 7) % 3 !== 0;
          const lit = read * pulse(x, 0, 0.3);
          return on ? <mesh key={i} position={[x, 0.004, 0.1]} material={glow(lit > 0.05 ? TECH.cyan : "#f2c46a", 0.55 + 0.45 * lit)}><boxGeometry args={[0.1, 0.008, 0.18]} /></mesh> : null;
        })}
        {/* the real head on its finger, coming down from the upper right */}
        <group position={[0, GAP + bob, 0.1]}>
          <Head f={f} hit={[why, heads, air]} lit={headLit} />
          <mesh position={[0.9, 0.5, -0.05]} rotation-z={0.5} material={brushedAluminium("#d6d9de")}><boxGeometry args={[1.6, 0.06, 0.3]} /></mesh>
        </group>
        {/* the thin band of air in the gap */}
        {band > 0.02 && <mesh position={[0, GAP / 2, 0.1]} material={glow("#bfe8ff", 0.35 * band)}><boxGeometry args={[0.74, GAP * 0.8, 0.5]} /></mesh>}
        {/* air streaming through the gap with the face */}
        {flow > 0.02 && Array.from({ length: 12 }, (_, i) => {
          const u = (f * 0.03 + i / 12) % 1;
          const x = 0.9 - 1.8 * u;
          return <mesh key={i} position={[x, GAP * (0.25 + 0.5 * ((i * 5) % 4) / 3), 0.36]} material={glow("#e6f6ff", 0.8 * flow * Math.sin(Math.PI * u))}><boxGeometry args={[0.16, 0.012, 0.012]} /></mesh>;
        })}
        {/* the ghost head that touches, and the groove it carves behind it */}
        {ghostK > 0.02 && <BB size={[0.7, 0.24, 0.5]} at={[0.05, ghostY + 0.12, -0.05]} material={mat("clay", "#ff5a3a", { transparent: true, opacity: 0.75 * ghostK, depthWrite: false })} />}
        {groove > 0.01 && grooveFade > 0.02 && <mesh position={[0.05 - groove / 2, 0.006, -0.05]} material={glow("#ff3b1f", grooveFade)}><boxGeometry args={[groove, 0.012, 0.05]} /></mesh>}
        <Label3D at={[-0.35, 0.24, 0.35]} offset={[-0.6, 0.55, 0.2]} text="head" start={why} end={thin} px={54} color={TECH.cyan} />
        <Label3D at={[-1.6, 0.0, 0.6]} offset={[-0.2, -0.45, 0.2]} text="disk" start={why + 6} end={heads} px={54} color={TECH.amber} />
        {band > 0.02 && <Label3D at={[0.38, GAP / 2, 0.4]} offset={[0.6, -0.4, 0.2]} text="air" start={thin} px={58} color={TECH.white} />}
      </Stage3D>
    </Freeze>
  );
};
export default Air;
