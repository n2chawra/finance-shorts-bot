// Payoff: "That's {fact1} separate ways to bend and turn in one body, and none has a back: any way Atlas faces is its
// front. And its feet never moved."
// The aisle from a little above, Atlas holding the crate, the whole robot in frame and its figure beside it. "separate":
// its joints light one after another from the ankles up; "bend": the figure counts up beside it; "body": the whole body
// glows as one; "back": the torso starts turning on its hips, a cyan dial on the floor following its chest with no end
// mark; "faces": halfway round its face lamp flares as the head points the other way; "front": it comes the full turn
// round and settles facing us; "feet": its two footprints flash cyan and pulse rings out of them, untouched, as the camera pulls back wide through
// "never".
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AtlasBot, ATLAS, Camera3D, CardBox, FigLabel3D, Focus, Footprints, glow, Stage3D, TECH, TwistArc } from "../../three/index";
import { Aisle, glide, IllTag, k01, Punch } from "./props";

type Params = { fig?: { dof?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const sep = m.at("separate", 34);
  const bend = m.at("bend", 57);
  const body = m.at("body", 88);
  const back = m.at("back", 121);
  const faces = m.at("faces", 165);
  const front = m.at("front", 186);
  const feet = m.at("feet", 214);
  const never = m.at("never", 223);
  const lit = k01(f, sep, Math.max(20, body - sep), (x) => x);
  const glowAll = k01(f, body, 8) * (1 - k01(f, back + 10, 20));
  // one full turn: half way round on "faces", landing (a small overshoot and settle) just after "front"
  const half = k01(f, back, Math.max(20, faces - back), Easing.in(Easing.quad));
  const rest = k01(f, faces, Math.max(16, front + 8 - faces), Easing.bezier(0.2, 0.6, 0.3, 1.06));
  const aw = Math.PI * (half + rest);
  const flare = Math.max(0, 1 - Math.abs(f - faces - 4) / 10);
  const hands: [[number, number, number], [number, number, number]] = [[-0.23, 1.05, 0.38], [0.23, 1.05, 0.38]];
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.8} overlay={<IllTag />}>
        <Camera3D keys={glide([
          { at: 0, look: [0.05, 1.0, 0], dir: [0.3, 0.42, 1], d: 3.9 },
          { at: feet, look: [0, 0.95, 0], dir: [0.25, 0.5, 1], d: 5.4, dur: 40 },
        ])} seed="v1721-payoff" />
        <Focus at={[0, 1.0, 0]} range={2.2} />
        <Aisle lights={0.75} />
        <Footprints f={f} prints={[[-ATLAS.footX, 0.07, 0, feet - 2], [ATLAS.footX, 0.07, 0, feet - 2]]} color={TECH.cyan} />
        {/* "feet": a pulse rings out from each planted foot, twice */}
        {[-ATLAS.footX, ATLAS.footX].map((x, i) => [0, Math.max(8, never - feet)].map((d) => {
          const k = k01(f, feet + d, 22, Easing.out(Easing.cubic));
          if (k <= 0.01 || k >= 0.99) return null;
          return <mesh key={`${i}-${d}`} position={[x, 0.01, 0.07]} rotation-x={-Math.PI / 2} scale={0.6 + 1.6 * k} material={glow(TECH.cyan, Math.round((1 - k) * 10) / 10)}><ringGeometry args={[0.1, 0.13, 40]} /></mesh>;
        }))}
        <Punch f={f} hit={[bend, body, faces, front]} at={[0, 1.1, 0]} amount={0.03}>
          <AtlasBot waist={aw} lamp={0.8 + 0.2 * flare} lit={Math.max(lit, glowAll)} hips={glowAll} ring={Math.max(glowAll, k01(f, back, 8))} hands={hands} grip={0.8}>
            <CardBox position={[0, 1.05, 0.38]} size={[0.4, 0.28, 0.3]} />
          </AtlasBot>
        </Punch>
        {f >= back && <TwistArc angle={Math.max(0.02, Math.min(Math.PI * 2, aw))} y={0.03} r={0.52} width={0.032} color={TECH.cyan} />}
        {fig.dof && <FigLabel3D fig={fig.dof} caption="ways to move" at={[0.72, 1.5, 0.1]} start={bend} count={22} px={120} color={TECH.cyan} />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
