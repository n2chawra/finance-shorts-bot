// Turntable: the Darjeeling hillside zig-zag set. Whole from four sides (frames 0-3), then two close-ups: the points at
// the foot of the headshunt half thrown (the two switch blades, stretcher bars and rod, the counterweighted ground lever,
// the points indicator, the long timbers, the frog where the upper leg's rail cuts across, the buffer stop beyond); and
// the loop's crossing, where the upper track rides a plate-girder bridge over its own entry in a stone-lined cutting.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { LOOP_CROSS, ZZ_AT, ZZ_POINTS, ZZ_SIZE, Zigzag } from "../../three/daylight/zigzag";

const [tx, ty, tz] = ZZ_POINTS.toe;
const close1 = { look: [tx - 2.2, ty - 0.1, -0.2] as [number, number, number], from: [tx + 2.6, ty + 3.4, 4.6] as [number, number, number] };
const close2 = { look: [LOOP_CROSS.x, LOOP_CROSS.yLow + 1.8, LOOP_CROSS.z] as [number, number, number], from: [LOOP_CROSS.x + 15, LOOP_CROSS.yHigh + 6, LOOP_CROSS.z - 13] as [number, number, number] };
void tz;

const ModelZigzag: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable size={ZZ_SIZE} at={ZZ_AT} ground="#6f6a5e" close={[close1, close2]}>
      <Zigzag throw={f === 4 ? 0.5 : 1} />
    </ModelTurntable>
  );
};
export default ModelZigzag;
