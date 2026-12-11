// Clock: "The line won't wait: each car gets {fact4} seconds, and just {fact5} for loading."
// The cell wide from the loading side, the line of car shells behind it and the cycle dial on its post at the
// fence. "line": a shell glides past; "wait": the dial lights; "car" (one eased push to medium on the dial): the
// cycle figure writes on beside it; "seconds": the cyan ring sweeps round; "just": the amber load band fills to its
// share of the cycle with its figure; "loading": the humanoid carries its part in to the fixture.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CycleDial, FigLabel3D, Focus, Stage3D, TECH, type V3 } from "../../three/index";
import { CARRY, Cell, glide, k01, Loader, Punch, WeldFixture, RecTag } from "./props";

const DIAL: V3 = [-1.4, 2.2, 1.6];
const num = (s?: string) => { const n = parseFloat((s ?? "").replace(/[^0-9.]/g, "")); return Number.isFinite(n) ? n : 0; };

const Clock: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { cycle?: string; load?: string } }).fig ?? {};
  const share = num(fig.cycle) > 0 ? Math.min(1, num(fig.load) / num(fig.cycle)) : 0;
  const line = m.at("line", 6);
  const wait = m.at("wait", 18);
  const car = m.at("car", 30);
  const here = m.at("seconds", 40);
  const only = m.at("just", 60);
  const loading = m.at("loading", 90);
  const sweep = k01(f, here, 40, (x) => 1 - Math.pow(1 - x, 2));
  const load = share * k01(f, only, 30, (x) => 1 - Math.pow(1 - x, 2));
  const go = k01(f, loading - 6, 30);
  const pos: V3 = [-1.2 + 1.2 * go, 0, 0.9 - 0.35 * go];
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.7} overlay={<RecTag />}>
        {/* wide on the cell from the loading side, then one eased push to the dial on "car"; it holds there */}
        <Camera3D keys={glide([
          { at: 0, look: [-0.45, 1.35, 1.0], dir: [-0.3, 0.32, -1], d: 8.2 },
          { at: car - 3, look: [-1.0, 1.75, 1.3], dir: [-0.3, 0.2, -1], d: 5.6, dur: 36 },
        ])} seed="v1121-clock" />
        <Focus at={f >= car ? DIAL : [0, 1, 0.6]} range={2.8} />
        <Cell f={f} cellLight={0.8} lineZ={3.6} lineShift={2.2 + 3.2 * k01(f, line, 48, (x) => 1 - Math.pow(1 - x, 3))} />
        <WeldFixture showPins={false} showClamps={false} />
        <group position={DIAL} rotation-y={-Math.PI + 0.29}>
          <mesh position={[0, -1.1, 0.05]}><cylinderGeometry args={[0.04, 0.04, 2.2, 12]} /><meshStandardMaterial color="#e2b13a" /></mesh>
          <Punch f={f} hit={[wait, car, only]}><CycleDial sweep={sweep} load={load} lit={k01(f, wait, 8)} /></Punch>
        </group>
        {fig.cycle && <FigLabel3D fig={fig.cycle} caption="s per car" at={[DIAL[0] + 1.05, DIAL[1] + 0.3, DIAL[2] - 0.3]} start={car + 4} count={16} px={140} color={TECH.cyan} />}
        {fig.load && <FigLabel3D fig={fig.load} caption="s to load" at={[DIAL[0] + 1.05, DIAL[1] - 0.32, DIAL[2] - 0.3]} start={only} count={14} px={140} color={TECH.amber} />}
        <Loader c={CARRY} pos={pos} yaw={Math.PI - 0.6 * (1 - go)} walk={f >= loading - 6 && f < loading + 24 ? (f - loading + 6) / 3.6 : 0} visor={0.7} look={0.2} />
      </Stage3D>
    </Freeze>
  );
};
export default Clock;
