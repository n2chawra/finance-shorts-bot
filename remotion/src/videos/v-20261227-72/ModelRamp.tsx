// Turntable: the ramp and the haul at Thanjavur, framed on the upper part of a 125 m packed-earth ramp (terraced in
// tamped courses, rising about 4.9 degrees) and the Brihadisvara vimana under construction at its head: the moulded
// base, the pilastered wall with niches and its first cornice laid (16 granite courses), and on top the unfinished
// course (`CourseWork`): stones part way round the edge, blocks waiting on skids, the open core, scaffold up the faces,
// shear legs lifting a block. At the ramp's head a block on its sledge and rollers is levered and pulled onto the
// course by six men; lower down another is hauled by two elephants and a team of men. Whole from four sides (frames
// 0-3), then two close-ups: the elephants' heads in harness; the block going onto the top course.
import React from "react";
import { ModelTurntable } from "../../three/daylight/turntable";
import { Vimana, vimanaCut, vimanaHalf } from "../../three/daylight/vimana";
import type { V3 } from "../../three/daylight/stage";
import {
  BasketCarrier, CourseWork, Dust, Roller, Elephant, HaulBlock, Hauler, Labourer, Ramp, Rope, TREAD_TOP,
  elephantHitch, leverGrip, rampSlope, rampY, sledgeTie, type RampShape,
} from "../../three/daylight/cholaramp";

const BUILT = 16 / 81; // sixteen courses laid: the base, the wall and its first cornice
const H = vimanaCut(BUILT);
const RAMP: RampShape = { length: 125, height: H, width: 9 };
const HALF = vimanaHalf(H - 0.005); // the top course's outer half-width
const VX = RAMP.length + HALF; // the tower's centre: its face meets the ramp's head
const A = rampSlope(RAMP);
const gy = (x: number) => rampY(x, RAMP) + TREAD_TOP;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** a point in a HaulBlock's sloped frame (origin o) in the world */
const onSlope = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x * Math.cos(A) - y * Math.sin(A), o[1] + x * Math.sin(A) + y * Math.cos(A), z];

const BX = 100; // the hauled block's origin on the ramp
const B0: V3 = [BX, gy(BX), 0];
const TX = RAMP.length - 1.5; // the block at the ramp's head
const T0: V3 = [TX, gy(TX), 0];
const EX = 109.6; // the elephants
const WALK = 0.3, PULL = 0.8;
const X0 = 90, X1 = VX + 16; // the framed stretch

const close1 = { look: [EX + 2.0, gy(EX) + 2.2, 1.75] as V3, from: [EX + 6.8, gy(EX) + 3.0, 6.4] as V3 };
const close2 = { look: [RAMP.length + 2.0, H + 0.8, 0] as V3, from: [RAMP.length - 7.5, H + 6.5, 10.5] as V3 };

const ModelRamp: React.FC = () => {
  const tie = (z: number) => add(B0, sledgeTie(0, 0, A, z));
  const hitch = (z: number): V3 => add([EX, gy(EX) - TREAD_TOP, z], elephantHitch(WALK, PULL, A));
  const grip = (o: V3, s: 1 | -1) => add(o, leverGrip(0, 0, A, s));
  const levermen = (o: V3, k: string) => ([-1, 1] as const).map((s) => {
    const g = grip(o, s);
    const fx = g[0] - 0.7;
    return <Labourer key={`${k}${s}`} feet={[fx, gy(fx) - TREAD_TOP, s * 1.05]} hands={[[g[0] + 0.05, g[1] - 0.02, s * 0.86], [g[0] - 0.25, g[1] - 0.07, s * 0.96]]} lean={0.5} crouch={0.4} turban={s > 0 ? "#d9832b" : "#f2ede0"} walk={s > 0 ? 0.1 : 0.6} />;
  });
  const topTie = add(T0, sledgeTie(0, 0, A, 0));
  return (
    <ModelTurntable size={[X1 - X0, H + 7, 34]} at={[(X0 + X1) / 2, 0, 0]} ground="#9a7a5c" close={[close1, close2]}>
      <Ramp {...RAMP} />
      {/* the temple under construction, its face where the ramp ends, its unfinished top course */}
      <group position={[VX, 0, 0]}>
        <Vimana built={BUILT} court={false} porch={false} />
      </group>
      <group position={[VX, H, 0]}>
        <CourseWork half={HALF} height={H} poleOut={15.5} laid={0.55} />
      </group>
      {/* the block at the ramp's head, levered from behind and pulled onto the course */}
      <group position={T0}>
        <HaulBlock pos={0} slope={A} levers chock={1} seed="t" />
      </group>
      {levermen(T0, "tl")}
      {[0, 1, 2].map((k) => {
        const fx = RAMP.length + 3.2 + k * 1.1, z = (k - 1) * 0.45;
        return <Labourer key={`p${k}`} feet={[fx, H, z]} yaw={Math.PI} hands={[[fx - 0.35, H + 0.95, z - 0.02], [fx - 0.65, H + 0.92, z + 0.02]]} lean={0.45} crouch={0.3} turban={["#b8362b", "#f2ede0", "#c9a43a"][k]} walk={k * 0.3} />;
      })}
      <Rope a={topTie} b={[RAMP.length + 6.2, H + 0.3, 0]} through={[topTie, [RAMP.length + 2.6, H + 0.92, 0], [RAMP.length + 4.3, H + 0.95, 0], [RAMP.length + 5.6, H + 0.5, 0.2], [RAMP.length + 6.4, H + 0.05, 0.5]]} r={0.04} />
      {/* a man bringing the next roller up to the front */}
      {(() => {
        const a = onSlope(T0, 3.2, 0.25, 1.6), b = onSlope(T0, 3.2, 0.25, -0.4);
        return (
          <>
            <Roller a={a} b={b} />
            <Labourer feet={[TX + 2.6, gy(TX + 2.6) - TREAD_TOP, 1.2]} hands={[[a[0], a[1] + 0.12, 1.25], [b[0], b[1] + 0.15, 0.5]]} lean={0.7} crouch={0.6} turban="#efe6cf" />
          </>
        );
      })()}
      <group position={B0}>
        <HaulBlock pos={0} slope={A} levers chock={1} />
      </group>
      {levermen(B0, "bl")}
      {/* two elephants in harness, their ropes to the sledge's front bar (one a tusker, one without) */}
      {[-1.75, 1.75].map((z, i) => (
        <group key={z}>
          <group position={[EX + (i ? 0.6 : 0), gy(EX + (i ? 0.6 : 0)) - TREAD_TOP, z]}>
            <Elephant walk={WALK + i * 0.37} pull={PULL} slope={A} curl={i ? 0.75 : 0.2} tusks={i === 0} />
          </group>
          <Rope a={tie(z > 0 ? 0.6 : -0.6)} b={add(hitch(z), [i ? 0.6 : 0, 0, 0])} tension={0.9} sag={0.6} r={0.05} />
          <Dust at={[EX + (i ? 0.6 : 0) - 1.1, gy(EX) + 0.02, z]} t={1.2 + i * 0.9} amount={0.8} spread={1.0} seed={`de${i}`} />
        </group>
      ))}
      {/* the men on the centre rope */}
      <Hauler from={[BX + 4.2, gy(BX + 4.2) - TREAD_TOP, 0]} to={[118.5, gy(118.5) - TREAD_TOP, 0]} n={11} walk={0.2} pull={0.85} tie={tie(0)} />
      {/* earth coming up in baskets, empty ones going down */}
      <BasketCarrier feet={[92, gy(92) - TREAD_TOP, 3.9]} yaw={0} walk={0.2} full={1} turban="#d9832b" />
      <BasketCarrier feet={[97, gy(97) - TREAD_TOP, -3.6]} yaw={0} walk={0.6} full={1} turban="#f2ede0" />
      <BasketCarrier feet={[113, gy(113) - TREAD_TOP, -3.7]} yaw={Math.PI} walk={0.4} full={0} turban="#b8362b" />
      <BasketCarrier feet={[120.5, gy(120.5) - TREAD_TOP, -3.4]} yaw={0} walk={0.1} full={1} turban="#c9a43a" />
      <Dust at={[BX - 2.2, gy(BX - 2.2), 0]} t={0.6} amount={0.6} spread={1.6} seed="d3" />
      <Dust at={[BX + 7, gy(BX + 7), 0]} t={1.7} amount={0.5} seed="d4" spread={1.6} />
    </ModelTurntable>
  );
};
export default ModelRamp;
