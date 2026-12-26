// Cancel: "and the bicarbonate cancels the acid before it can reach a single cell."
// Close in the gel. "bicarbonate": drops plunge in. "cancels": each turns blue, shrinks and fizzes. "reach": one drop fades
// halfway down. "cell": the cells under the gel glow untouched.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AcidDrop, Camera3D, Focus, StomachWall } from "../../three/index";
import { BlueStage, camKeys, IllTag, k01, pulse, WA } from "./props";

const Cancel: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bic = m.at("bicarbonate", 6), cancels = m.at("cancels", 20), reach = m.at("reach", 70), cell = m.at("cell", 100);
  // five big drops plunge into the gel one after another from "bicarbonate"; each turns blue and fizzes away inside it,
  // the one on "reach" fading halfway down; none reaches the cells
  const TOP = 0.46, hero = [
    { x: -0.22, z: 0.42, t0: bic - 8 }, { x: 0.12, z: 0.5, t0: bic + 4 }, { x: 0.36, z: 0.38, t0: cancels - 6 },
    { x: -0.05, z: 0.55, t0: cancels + 8 }, { x: 0.22, z: 0.48, t0: reach - 22 },
  ].map((d) => {
    const fall = k01(f, d.t0, 18, Easing.in(Easing.quad));
    const sink = k01(f, d.t0 + 18, 26, Easing.out(Easing.quad));
    return { ...d, y: 0.95 - (0.95 - TOP) * fall - 0.14 * sink, neutral: sink, ring: f >= d.t0 + 18 ? (f - d.t0 - 18) / 22 : -1, k: f >= d.t0 - 4 ? 1 : 0 };
  });
  return (
    <BlueStage f={f} dof={0.12} overlay={<IllTag />} warm={[0.2, 0.5, 1.0]}>
      <Camera3D keys={camKeys(p, { ...WA, gelM: { look: [0.1, 0.42, 0.3], dir: [0.15, 0.2, 1], d: 1.5 }, gelC: { look: [0.05, 0.38, 0.35], dir: [0.2, 0.22, 1], d: 1.15 } }, [{ sec: 0, size: "medium", on: "gelM" }, { at: "reach", size: "medium", on: "gelC" }, { at: "cell", size: "medium", on: "surface" }])} seed="cancel" drift={0.003} />
      <Focus at={[0, 0.34, 0.3]} range={1.0} />
      <StomachWall f={f} hit={[cancels, cell]} mucus={1} bicarb={1 + 0.5 * pulse(f, cancels + 4, 14)} rain={0.6} cancel={0.4 + 0.6 * k01(f, cancels, 10)} layers={0.6} />
      {hero.map((d, i) => <AcidDrop key={i} position={[d.x, d.y, d.z]} k={d.k * 1.3} neutral={d.neutral} ring={d.ring} />)}
    </BlueStage>
  );
};
export default Cancel;
