// Reach: "Its hips swing the body round, so its arms come round facing the box, reaching as far as {fact4} metres."
// The rack face from the side, Atlas standing with its back to it, the whole robot and the top shelf in frame. "hips":
// the hip rings light; "swing": the upper body starts turning over still feet; "round": the chest lands facing the
// rack; "arms" / "come": both arms rise from its sides toward the top shelf; "facing": the box up there outlines in
// cyan; "box": the hands close on its sides; "reaching": it lifts the box up off the shelf, arms stretched; "far": a
// cyan ruler climbs the upright beside it; "metres": the reach figure lands at the top of the ruler.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { AtlasBot, Camera3D, CardBox, FigLabel3D, Focus, PalletRack, ShopHall, Stage3D, TECH } from "../../three/index";
import { glide, IllTag, k01, Punch } from "./props";

type Params = { fig?: { reach?: string } };
const RZ = -0.72;            // the rack's front
const AX = -0.3, AZ = -0.4;  // where Atlas stands, its back to the rack
const LEVELS = [0.15, 0.95, 1.6];
const BOX: [number, number, number] = [0.38, 0.3, 0.3];
const BOX_Y = LEVELS[2]! + 0.06 + BOX[1] / 2;
const FWD = AZ - (RZ - 0.18);  // how far in front of the turned chest the box sits

const Reach: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const hips = m.at("hips", 15);
  const swing = m.at("swing", 23);
  const round = m.at("round", 43);
  const arms = m.at("arms", 74);
  const come = m.at("come", 83);
  const facing = m.at("facing", 98);
  const box = m.at("box", 111);
  const reaching = m.at("reaching", 134);
  const far = m.at("far", 149);
  const metres = m.at("metres", 183);
  // the upper body: a heavy half turn, easing out and settling a touch past on "round"
  const turnK = k01(f, swing - 4, Math.max(24, round + 12 - swing + 4), Easing.bezier(0.45, 0, 0.25, 1.08));
  const aw = Math.PI * turnK;
  // hands (upper body frame, +z its front): at its sides -> swung out -> on the box's sides -> box lifted up and in
  const up = k01(f, arms, 30);
  const sw = k01(f, come, 14) * (1 - up * 0.6);
  const lift = k01(f, reaching, 22);
  const restY = 0.9, restZ = 0.06;
  const hy = restY + (BOX_Y - restY) * up + 0.24 * lift;
  const hz = restZ + (FWD - restZ) * up - 0.2 * lift;
  const hx = 0.24 + 0.12 * sw * (1 - up) - 0.03 * up;
  const grip = 0.25 + 0.65 * k01(f, box, 10);
  const held = f >= box;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.85} overlay={<><IllTag /><SourceLine p={p} y={290} /></>}>
        <Camera3D keys={glide([
          { at: 0, look: [AX, 1.15, -0.55], dir: [-1, 0.32, 0.8], d: 5.0 },
          { at: arms, look: [AX, 1.35, -0.65], dir: [-1, 0.28, 0.7], d: 4.3, dur: 44 },
        ])} seed="v1721-reach" />
        <Focus at={[AX, 1.4, -0.6]} range={2.2} />
        <ShopHall lights={0.75} fence={false} />
        <PalletRack position={[0, 0, RZ]} bays={1} levels={LEVELS} ruler={k01(f, far, 26)} rulerTop={2.3} hideBox={[2, 0]} />
        <group position={[AX, 0, AZ]}>
          <Punch f={f} hit={[hips, round, box]} at={[0, 1.0, 0]} amount={0.03}>
            <AtlasBot waist={aw} hips={k01(f, hips, 8) * (1 - 0.6 * k01(f, round + 20, 20))} ring={k01(f, swing, 8) * (1 - k01(f, round + 20, 20))} lamp={0.9} hands={[[-hx, hy, hz], [hx, hy, hz]]} grip={grip}>
              {held && <CardBox position={[0, hy, hz]} size={BOX} outline={1 - k01(f, box + 14, 14)} />}
            </AtlasBot>
          </Punch>
        </group>
        {!held && <CardBox position={[AX, BOX_Y, RZ - 0.18]} size={BOX} outline={k01(f, facing, 10)} />}
        {fig.reach && <FigLabel3D fig={fig.reach} caption="m reach" at={[-0.85, 2.05, RZ + 0.1]} start={metres - 8} count={14} px={120} color={TECH.cyan} />}
      </Stage3D>
    </Freeze>
  );
};
export default Reach;
