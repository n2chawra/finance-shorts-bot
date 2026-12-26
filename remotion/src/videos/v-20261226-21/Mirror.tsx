// Mirror: "A curved mirror sends that glow on to the wafers: more light, more chips each hour."
// Its own framings: down into the gold collector bowl from high over the vessel's open front (medium), the plasma
// blazing above it. "curved": the collector's coating lights from its rim to its centre. "sends" (wide, from the side):
// rays from the plasma fan out onto the mirror and fold into one cone. "glow": the cone narrows up to the exit and leaves
// the vessel as a beam, "TO THE SCANNER" on it. "wafers" (cut to the wafer stage seen from above): the violet beam comes
// down onto one die. "light": its spot brightens. "chips": it steps die by die across the wafer, each lighting as it is
// printed. "hour": finished wafers stack up in the rack beside the stage, faster and faster.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BevelGeometry, Camera3D, Focus, glow, Label3D, LITHO, mat, TECH, type CamAnchor, type V3 } from "../../three/index";
import { euvPoint, TinDrop } from "../../three/EuvSource";
import { A, camKeys, CutFlash, F, FabStage, IllTag, k01, SourceStage } from "./props";

const SLOTS = 8;

/** A rack of finished wafers beside the wafer stage: `n` slots filled (fractional: the next one sliding in). */
const Rack: React.FC<{ n: number }> = ({ n }) => {
  const post = mat("brushed", "#9aa1ad");
  return (
    // in front of the column's lower right, inside the column shot (it stood off the frame's left edge)
    <group position={[-1.05, 0.45, 1.0]} scale={0.7}>
      <mesh position={[0, 0.06, 0]} material={mat("ceramic", "#3b3f47")}><BevelGeometry args={[0.9, 0.12, 0.9]} radius={0.03} /></mesh>
      {[-0.42, 0.42].map((x) => <mesh key={x} position={[x, 0.85, -0.3]} material={post}><BevelGeometry args={[0.05, 1.6, 0.05]} radius={0.012} /></mesh>)}
      {[-0.42, 0.42].map((x) => <mesh key={`b${x}`} position={[x, 0.85, 0.3]} material={post}><BevelGeometry args={[0.05, 1.6, 0.05]} radius={0.012} /></mesh>)}
      {Array.from({ length: SLOTS }, (_, i) => {
        const k = Math.min(1, Math.max(0, n - i));
        if (k <= 0) return null;
        const slide = 1.6 * (1 - k);
        return (
          <group key={i} position={[slide, 0.25 + i * 0.18, 0]}>
            <mesh material={mat("silicon")}><cylinderGeometry args={[0.36, 0.36, 0.02, 40]} /></mesh>
            <mesh position={[0, 0.012, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.cyan, 0.45)}><circleGeometry args={[0.3, 32]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** This beat's own framings: down into the collector bowl from high over the open front, the cone from the side,
 * the wafer stage from above (not the euv beat's column). */
const M: Record<string, CamAnchor> = {
  bowl: { look: [0, -0.45, 0], dir: [0.12, 1.7, 0.55], d: 3.0 },
  side: { look: [0, 1.1, 0], dir: [0.8, 0.08, 1], d: 3.6 },
  waferTop: { look: [-0.3, 0.8, 0.35], dir: [-0.05, 1, 0.22], d: 4.0 },
};

/** The wafer's dies in the order the scanner prints them (LITHO's ChipGrid layout: r 0.82, 6 a side, back and forth). */
const DIES: V3[] = (() => {
  const r = 0.82, n = 6, cell = (r * 2) / n, out: V3[] = [];
  for (let j = 0; j < n; j++) {
    const row: V3[] = [];
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * cell, z = (j - (n - 1) / 2) * cell;
      if (Math.hypot(Math.abs(x) + cell / 2, Math.abs(z) + cell / 2) < r * 1.02) row.push([x, LITHO.waferY + 0.06, z]);
    }
    out.push(...(j % 2 === 0 ? row : row.reverse()));
  }
  return out;
})();

const Mirror: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const curved = m.at("curved", 13);
  const sends = m.at("sends", 33);
  const glowW = m.at("glow", 44);
  const wafers = m.at("wafers", 63);
  const light = m.at("light", 98);
  const chips = m.at("chips", 118);
  const hour = m.at("hour", 134);
  const keys = camKeys(p, { ...A, ...F, ...M });
  if (f < wafers) {
    const plasma = 1.9 + 0.1 * Math.sin(f * 0.9);
    return (
      <SourceStage f={f} stream={{ clear: 0.3 }} bloom={0.75}
        hit={[curved, sends, glowW]} vessel={{ mirrorLit: 0.2 + 0.8 * k01(f, curved, 14), rays: k01(f, sends, 22), cone: 0.55 * k01(f, sends + 8, 14) + 0.45 * k01(f, glowW, 14) }}
        overlay={<IllTag />}>
        <Camera3D keys={keys} seed="v2621-mirror" drift={0.006} />
        <Focus at={[0, 0.4, 0]} range={4} />
        <TinDrop state={plasma} size={0.04} f={f} seed="v2621-mirror" />
        <Label3D at={euvPoint("collectorRim")} offset={[0.25, -0.45, 0.4]} text="CURVED MIRROR" sub="the collector" start={curved + 2} px={54} color="#ffc23a" />
        <Label3D at={euvPoint("exit")} offset={[0.45, 0.35, 0.3]} text="TO THE SCANNER" start={glowW + 4} px={54} color="#d8c2ff" />
      </SourceStage>
    );
  }
  const g = f - wafers;
  const feed = k01(g, 0, 8);
  const beam = k01(g, 4, 22);
  // the beam comes down onto one die, then steps die by die, faster from "chips"
  const done = Math.min(1, 0.06 * k01(g, 10, 20) + 0.25 * k01(f, light, 20) + 0.69 * Math.pow(k01(f, chips, Math.max(10, m.end - chips - 4), (t) => t), 1.3));
  const die = DIES[Math.min(DIES.length - 1, Math.floor(done * DIES.length))]!;
  const bright = 0.55 + 0.4 * k01(f, light, 10);
  const n = f < hour ? 0 : SLOTS * Math.min(1, Math.pow((f - hour) / 16, 1.5));
  return (
    <FabStage f={f} cover={1} hit={[wafers, light]}
      scanner={{ feed, beam: 0, column: false, maskLit: 0.6 + 0.4 * k01(f, light, 10), slit: 1, chips: done, printed: 0, f, whit: [chips, hour] }}
      vessel={{ mirrorLit: 1, cone: 1 }}
      overlay={<><IllTag /><CutFlash f={f} at={wafers} /></>}>
      <Camera3D keys={keys} seed="v2621-mirror" drift={0.008} />
      <Focus at={M.waferTop!.look} range={3} />
      <Rack n={n} />
      {/* the violet beam coming down onto the die being printed, its spot on the die */}
      {beam > 0.02 && (
        <group position={[die[0], die[1], die[2]]}>
          <mesh position={[0, 0.8 * beam, 0]} material={glow(LITHO.euv, Math.round(bright * 0.7 * 20) / 20)}><cylinderGeometry args={[0.06 + 0.04 * k01(f, light, 10), 0.11, 1.6 * beam, 20, 1, true]} /></mesh>
          <mesh position={[0, 0.012, 0]} rotation-x={-Math.PI / 2} material={glow("#efe4ff", Math.round(bright * 20) / 20)}><planeGeometry args={[0.24, 0.24]} /></mesh>
        </group>
      )}
      <Label3D at={[0.3, 0.85, 0.5]} offset={[0.2, 0.3, 0.5]} text="WAFER" sub="chips printed by the light" start={wafers + 14} end={hour} px={52} color={TECH.cyan} />
      <Label3D at={[-1.05, 1.4, 1.0]} offset={[0.1, 0.7, 0.3]} text="MORE CHIPS" sub="each hour" start={hour + 2} px={54} color={TECH.white} />
    </FabStage>
  );
};
export default Mirror;
