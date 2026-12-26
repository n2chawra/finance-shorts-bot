// Turntable: the Kavach track (kavachtrack.tsx). A broad-gauge line along +x: the approach with a pair of Kavach RFID
// tags on two sleepers and a kilometre post, the colour-light signal guarding the facing points, the 1 in 8.5 turnout
// (toe, blades, point machine, closure rails, crossing), then the main line and the diverging road running off toward
// -z, the cable trough along the +z side. Whole from four sides (frames 0-3), then two close-ups: the tag pair on its
// sleepers with the near tag's case see-through (coil, chip) among the clips and pads; and the switch toe with the
// point machine, its rods and the stretcher bars, the blades thrown for the turn.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { CableTrough, KavachTrack, KmPost, KT, POINTS, Points, SignalMast } from "../../three/daylight/kavachtrack";

const TOE = -14;
const A0 = -24;
const B0 = TOE + POINTS.len;
const B_LEN = 3;
const TAG = A0 + KT.sleeper.every * 7.5;
const DIV_LEN = 6;

const close1 = { look: [TAG + 0.3, KT.sleeperTop + 0.02, 0.05] as V3, from: [TAG + 1.55, KT.sleeperTop + 1.05, 1.05] as V3 };
const close2 = { look: [TOE + 0.4, KT.sleeperTop + 0.08, 1.25] as V3, from: [TOE + 3.4, 2.4, 4.7] as V3 };

const x1 = B0 + B_LEN;
const zLo = POINTS.divZ(POINTS.len) - Math.sin(POINTS.theta) * DIV_LEN - KT.bedHalf - KT.slopeRun;
const zHi = 3.75;
// the camera frames the line a little tighter than its full length (a 40 m track is a thin strip): the ends may crop
const SIZE: V3 = [(x1 - A0) * 0.7, 6.2, zHi - zLo];
const AT: V3 = [(A0 + x1) / 2, 0, (zLo + zHi) / 2];

const ModelTrack: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable size={SIZE} at={AT} ground="#8c8273" close={[close1, close2]}>
      <KavachTrack x0={A0} length={TOE - A0} tags={[TAG]} tagSee={f === 4 ? 0.75 : 0} tagLabel="KAVACH" seed="a" />
      <group position={[TOE, 0, 0]}>
        <Points throw={f === 5 ? 1 : 0} />
      </group>
      <KavachTrack x0={B0} length={B_LEN} seed="b" />
      <group position={[B0, 0, POINTS.divZ(POINTS.len)]} rotation-y={POINTS.theta}>
        <KavachTrack x0={0} length={DIV_LEN} seed="c" />
      </group>
      <SignalMast position={[TOE - 2.2, 0, 2.85]} yaw={Math.PI} aspect="red" plate="S 12" />
      <CableTrough x0={A0} x1={x1} z={3.5} open={[3, 4]} />
      <KmPost position={[TAG - 2.2, 0, 2.7]} yaw={0.5} text="214" />
    </ModelTurntable>
  );
};
export default ModelTrack;
