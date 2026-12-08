// Wing (3D, the orbiter alone on a dark backdrop): the left wing seen from ahead and above, its leading edge a row of
// grey carbon panels. They light root to tip on "row"; on "carbon" one panel slides forward out of the row and back;
// on "heat" re-entry plasma washes over the edge and streams back over the wing; RE-ENTRY types on "home".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, cue, DisasterStage, Focus, type CamKey, type V3, ReentryPlasma, ShuttleOrbiter, shuttlePanelLocal } from "../../three/index";
import { AMBER, Chip, moments, Over, RED, orbit } from "./ui";

type Pose = { pos: V3; look: V3; fov: number };
const P8 = shuttlePanelLocal(8);
const MED: Pose = { pos: [-10.5, 18, 9.5], look: [-2.6, 7.6, -0.6], fov: 44 };
const CLOSE: Pose = { pos: [-5.6, 13.6, 4.2], look: [P8[0], P8[1], P8[2]], fov: 42 };
const HEAT: Pose = { pos: [-11.5, 17, 7], look: [-2.2, 7.2, -0.6], fov: 46 };

const Wing: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const end = Math.max(m.end, 30);
  const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });
  const keys = [k(MED, 0), k(MED, e("panels") - 6), k(CLOSE, e("panels") + 10), k(CLOSE, e("heat") - 6), k(HEAT, e("heat") + 12), k(HEAT, end + 10)];
  const row = e("edge") + 6;
  const panelHot = (i: number) => {
    const at = row + (i - 1) * 1.1;
    const on = t >= at && t < at + 14 ? 1 - (t - at) / 14 : 0;
    return Math.max(on * 0.7, i === 8 ? 0.45 * cue(t, e("carbon"), 6) : 0);
  };
  const out8 = cue(t, e("carbon"), 10) - cue(t, e("panels") + 4, 12);
  const panelOut = (i: number) => (i === 8 ? out8 : 0);
  const heat = cue(t, e("heat") - 2, 14);

  return (
    <DisasterStage look="nightGrid" floor={false} dof={1} shadowBox={20} light={0.9}
      backdrop={{ top: "#0d1626", bottom: "#03060c", glow: "rgba(255,170,90,0.06)" }}
      overlay={
        <Over t={t}>
          <Chip t={t} at={e("edge")} text="LEFT WING" top={310} size={48} />
          <Chip t={t} at={e("carbon")} text="CARBON PANEL" top={410} size={54} color={AMBER} border={AMBER} hit={e("panels")} />
          <Chip t={t} at={e("re-entry")} text="RE-ENTRY HEAT" top={510} size={54} color={RED} border={RED} />
        </Over>
      }>
      <ambientLight intensity={0.35} color="#9fb6d6" />
      <directionalLight position={[-14, 24, 18]} intensity={2.4} color="#fff4e2" castShadow />
      <hemisphereLight args={["#6f9ad0", "#0a1420", 0.35]} />
      <Camera3D keys={orbit(keys, 0.0024, 1)} frame={t} drift={0.09} />
      <Focus at={P8} range={12} />
      <group rotation-y={0.05 * Math.sin(t / 60)}>
        <ShuttleOrbiter panelHot={panelHot} panelOut={panelOut} heat={heat * 0.6} />
        <ReentryPlasma k={heat} f={t} />
      </group>
      {heat > 0.05 ? <pointLight position={[-3, 9, 1]} intensity={40 * heat} distance={14} color="#ff9a4a" /> : null}
    </DisasterStage>
  );
};
export default Wing;
