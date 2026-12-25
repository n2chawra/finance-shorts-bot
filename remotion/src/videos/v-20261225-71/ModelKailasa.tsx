// Turntable: the Kailasa temple at Ellora, finished (trench 1, carve 1), in its rock-cut pit, from four sides
// (frames 0-3; turned so its west gateway faces the first view, framed on the temple), then two close-ups: the
// north court elephant on its pedestal, and a carve
// stage (frame 5, carve 0.35): the three trenches cut, the finished tower standing out of the rough block.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { Kailasa, KailasaScale, ks } from "../../three/daylight/kailasa";

/** the model is turned half round (west to +x): a point of the temple (metres) on the stage */
const w = (p: V3): V3 => ks([-p[0], p[1], -p[2]]);
/** the north court elephant on its pedestal, from the court beside the Nandi mandapa */
const close1 = { look: w([-32.6, 2.5, 11.5]), from: w([-22, 3.6, 19.5]) };
const close2 = { look: w([12, 16, 0]), from: w([-22, 50, 30]) };

const ModelKailasa: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable size={ks([66, 30, 48])} ground="#8f8678" close={[close1, close2]}>
      <group rotation-y={Math.PI}>
        <KailasaScale>
          <Kailasa trench={1} carve={f === 5 ? 0.35 : 1} />
        </KailasaScale>
      </group>
    </ModelTurntable>
  );
};
export default ModelKailasa;
