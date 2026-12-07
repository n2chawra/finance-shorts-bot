// Phone: a phone lying on a dark desk, its screen lit; the camera dives into the screen's glass, where grey atoms sit in
// rows. Actions: glow, zoom, lattice, wave (a fat red light wave rolls over them), blur, fail, pull, ebeam, bubble, type.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, Phone as PhoneModel, TECH, type V3 } from "../../three/index";
import { Atoms, Beam, Dots, EBLUE, FloorGrid, latticePts, LRED, NIGHT, q, Shot, streamPts, useBeat, wavePts, Words, type Anchor } from "./kit";

const TOP = 0.3; // the screen's glass surface
const GLASS: V3 = [0.1, TOP, -0.35];

const Phone: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const glowK = has("glow") ? 0.5 + 0.5 * k("glow", 16) : 0.75;
  const lat = has("lattice") ? k("lattice", 18) : 0;
  const zoom = k("zoom", 20);
  const wave = k("wave", 30);
  const blur = k("blur", 20);
  const pull = k("pull", 30);
  const atomsShown = Math.max(lat, zoom * 0.6) * (1 - 0.7 * pull);
  const anchors: Record<string, Anchor> = {
    phone: { look: [0, 0.2, 0], dir: [0.35, 0.95, 0.75], d: 6 },
    screen: { look: [0, TOP, -0.2], dir: [0.2, 1, 0.45], d: 3.2 },
    glass: { look: [GLASS[0], TOP + 0.08, GLASS[2]], dir: [0.3, 0.75, 1], d: 2.4 },
  };
  const pos = (on: string): V3 => on === "glass" ? [GLASS[0] + 0.25, TOP + 0.25, GLASS[2]] : on === "screen" ? [0.4, TOP + 0.3, -0.6] : [0.9, 0.6, 0.6];
  const pts = latticePts(9, 2, 9, 0.07).map((x): V3 => [x[0] + GLASS[0], x[1] + TOP + 0.03, x[2] + GLASS[2]]);
  const wvPts = wave > 0 ? wavePts([GLASS[0] - 0.9, TOP + 0.2, GLASS[2] + 0.05], 1.8 * wave, 0.09, 0.7, f * 0.25) : [];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="phone" backdrop={NIGHT} floor="reflect" bloom={1.1} light={0.85}
      dust={{ c: [0, 1, 0], r0: 3, r1: 10, size: 0.12, color: "#8fc2ff" }} fog={{ color: "#03050c", near: 10, far: 30 }}>
      {/* the desk: a dark wooden top with a fine grain grid */}
      <Block size={[9, 0.2, 6]} radius={0.04} material={mat("clay", "#2a1e16", { roughness: 0.7 })} position={[0, -0.12, 0]} />
      <FloorGrid x0={-4.4} x1={4.4} z0={-2.9} z1={2.9} y={0.0} step={0.4} color="#3a2a1e" o={0.6} />
      <Block size={[1.4, 0.5, 1.4]} radius={0.08} material={mat("glossy", "#1b2030")} position={[-2.6, 0.25, -1.4]} />
      <mesh position={[-2.6, 0.75, -1.4]} material={glow("#ffd9a0", 0.6)}><sphereGeometry args={[0.18, 16, 12]} /></mesh>
      <group rotation-y={-0.25}>
        <PhoneModel glowScreen={glowK} />
      </group>
      <pointLight position={[0, 1.6, 0]} intensity={2 + 3 * glowK} distance={5} color="#7fb4ff" />
      {/* the atoms in the glass */}
      <Atoms pts={pts} r={0.026} seg={10} o={q(atomsShown * (1 - 0.6 * blur))} tone={(i) => (has("ebeam") && f >= at("ebeam") ? 0.6 + 0.4 * Math.sin(i + f * 0.2) : 0.1)} />
      {blur > 0.02 && <mesh position={[GLASS[0], TOP + 0.08, GLASS[2]]} rotation-x={-Math.PI / 2} material={glow("#ffb0a0", q(0.55 * blur))}><circleGeometry args={[0.45, 32]} /></mesh>}
      <Dots pts={wvPts} color={LRED} size={0.07} />
      {has("fail") && f >= at("fail") && (
        <group position={[GLASS[0], TOP + 0.35, GLASS[2]]} scale={k("fail", 8)}>
          <Beam a={[-0.3, -0.3, 0]} b={[0.3, 0.3, 0]} r={0.025} color={LRED} />
          <Beam a={[-0.3, 0.3, 0]} b={[0.3, -0.3, 0]} r={0.025} color={LRED} />
        </group>
      )}
      {has("ebeam") && f >= at("ebeam") && (
        <group>
          <Beam a={[GLASS[0], TOP + 3, GLASS[2]]} b={[GLASS[0], TOP + 0.05, GLASS[2]]} r={0.015} color={EBLUE} o={0.8 * k("ebeam", 10)} />
          <Dots pts={streamPts([GLASS[0], TOP + 3, GLASS[2]], [GLASS[0], TOP + 0.05, GLASS[2]], f - at("ebeam"), 16, 0.04, 0.04, "pe")} color={EBLUE} size={0.06} />
        </group>
      )}
      {has("bubble") && f >= at("bubble") && (
        <group position={[0.6, 1 + 0.7 * k("bubble", 18), 0.2]} scale={0.4 + 0.6 * k("bubble", 12)}>
          <Block size={[1.5, 0.75, 0.12]} radius={0.12} material={mat("white", "#eef3ff")} />
          {[-0.35, 0, 0.35].map((x, i) => (
            <mesh key={i} position={[x, 0, 0.08]} material={glow(TECH.cyan, q(has("type") && f >= at("type") ? 0.4 + 0.6 * Math.max(0, Math.sin(f * 0.25 - i)) : 0.5))}><sphereGeometry args={[0.08, 12, 8]} /></mesh>
          ))}
        </group>
      )}
      <Words b={b} pos={pos} px={46} />
    </Shot>
  );
};
export default Phone;
