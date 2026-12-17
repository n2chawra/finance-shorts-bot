// Lift: "And the box can be heavy: it can grab {fact2} kilograms in one lift, and hold {fact3} kilograms steadily."
// The rack's lowest bay, a heavy crate on a bench scale at waist height in front of Atlas; the whole robot, crate and
// scale in frame. "box": Atlas bends its knees, hands going to the crate's sides; "heavy": the scale plate sinks and the
// crate's edges light amber; "grab": the hands close on it and its figure lands beside it; "lift": it comes up off the
// scale, knees dipping under the load and the plate springing back; "hold": the load turns into a smaller crate with the
// sustained figure, the camera easing a little closer; "steadily": Atlas holds it level while a cyan hold bar fills.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AtlasBot, Camera3D, CardBox, FigLabel3D, FloorScale, Focus, glow, PalletRack, paintedMetal, ShopHall, Stage3D, TECH } from "../../three/index";
import { glide, IllTag, k01, Punch } from "./props";

type Params = { fig?: { instant?: string; sustained?: string } };
const BENCH = 0.62;               // the bench top the scale stands on
const PLATE = BENCH + 0.105;      // the scale's plate
const BIG: [number, number, number] = [0.5, 0.42, 0.4];
const SMALL: [number, number, number] = [0.4, 0.3, 0.32];
const BZ = 0.52;                  // the crate's centre in front of Atlas
const HZ = 0.44;                  // the hands, on the crate's sides nearer the robot

const Lift: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const boxW = m.at("box", 16);
  const heavy = m.at("heavy", 34);
  const grab = m.at("grab", 61);
  const lift = m.at("lift", 108);
  const hold = m.at("hold", 128);
  const steady = m.at("steadily", 164);
  const reachK = k01(f, boxW, 22);
  const up = k01(f, lift, 22, Easing.bezier(0.5, 0, 0.3, 1.1));
  const sw = k01(f, hold, 12);
  const size: [number, number, number] = [BIG[0] + (SMALL[0] - BIG[0]) * sw, BIG[1] + (SMALL[1] - BIG[1]) * sw, BIG[2] + (SMALL[2] - BIG[2]) * sw];
  // knees: bend going for the crate, dip again under the weight as it comes up, then stand to hold it
  const crouch = 0.8 * reachK * (1 - up) + 0.9 * Math.sin(Math.PI * up) * (1 - sw) + 0.25 * sw;
  const cy = PLATE + BIG[1] / 2 + 0.36 * up;
  // hand targets live in the upper body's frame, which sinks with the knees: add the dip back so the crate meets them
  const dip = 0.09 * Math.min(1, Math.max(0, crouch));
  const hy = 0.9 + (cy - 0.9) * reachK + dip;
  const hx = 0.36 - (0.36 - size[0] / 2 - 0.02) * reachK;
  const held = f >= grab;
  const press = k01(f, heavy, 8, Easing.out(Easing.back(2))) * (1 - up);
  const bar = k01(f, steady, 24, (x) => x);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.85} overlay={<IllTag />}>
        <Camera3D keys={glide([
          { at: 0, look: [0, 0.95, 0.2], dir: [0.75, 0.38, 1], d: 4.2 },
          { at: hold, look: [0, 1.0, 0.25], dir: [0.72, 0.36, 1], d: 3.7, dur: 56 },
        ])} seed="v1721-lift" />
        <Focus at={[0, 1.0, 0.3]} range={1.8} />
        <ShopHall lights={0.7} fence={false} />
        <PalletRack position={[0, 0, -1.2]} bays={2} />
        {/* the bench and its scale */}
        <mesh position={[0, BENCH - 0.025, BZ]} material={paintedMetal("#3a3e46")} castShadow receiveShadow><boxGeometry args={[0.9, 0.05, 0.5]} /></mesh>
        {[[-0.4, -0.21], [0.4, -0.21], [-0.4, 0.21], [0.4, 0.21]].map(([x, z], i) => (
          <mesh key={i} position={[x!, (BENCH - 0.05) / 2, BZ + z!]} material={paintedMetal("#2a2d33")} castShadow><boxGeometry args={[0.05, BENCH - 0.05, 0.05]} /></mesh>
        ))}
        <FloorScale position={[0, BENCH, BZ]} rotation-y={Math.PI} press={press} />
        {!held && <CardBox position={[0, PLATE + BIG[1] / 2 - 0.012 * press, BZ]} size={BIG} outline={0.7 * k01(f, heavy, 8)} color={TECH.amber} />}
        <Punch f={f} hit={[heavy, grab, lift, hold]} at={[0, 0.9, 0.3]} amount={0.03}>
          <AtlasBot crouch={crouch} hands={[[-hx, hy, HZ], [hx, hy, HZ]]} grip={0.2 + 0.7 * k01(f, grab, 8)} lamp={0.9}>
            {held && <CardBox position={[0, hy, BZ]} size={size} outline={sw < 0.5 ? 0.7 : 0.4 + 0.6 * bar} color={sw < 0.5 ? TECH.amber : TECH.cyan} />}
          </AtlasBot>
        </Punch>
        {fig.instant && f < hold + 6 && <FigLabel3D fig={fig.instant} caption="kg" at={[-0.62, 1.55, BZ]} start={grab + 2} count={14} end={hold + 6} px={130} color={TECH.amber} />}
        {fig.sustained && f >= hold && <FigLabel3D fig={fig.sustained} caption="kg" at={[-0.62, 1.55, BZ]} start={hold + 2} count={12} px={130} color={TECH.cyan} />}
        {bar > 0.02 && <mesh position={[0.52, 1.0 + 0.25 * bar, BZ]} material={glow(TECH.cyan, 0.8)}><boxGeometry args={[0.035, Math.max(0.01, 0.5 * bar), 0.035]} /></mesh>}
      </Stage3D>
    </Freeze>
  );
};
export default Lift;
