// Turntable: the heavy freight diesel banker on a length of ghat line climbing at about 1 in 37 (concrete sleepers on a
// ballast bed with sloping shoulders and loose stones), coupled at its long-hood end to two open wagons loaded with iron
// ore: the train it pushes uphill (toward -x). Whole from four sides (frames 0-3), then two close-ups: the rear coupling
// (the knuckle couplers locked together, the cut levers, the joined brake hoses, buffers, the hazard-striped end and the
// wagon's end); and the leading bogie from low (wheels, axle boxes and coil springs, brake cylinders, push rods and
// blocks on the treads, the sandbox and its pipe to the rail, traction motor, fuel tank behind).
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { Rails } from "../../three/daylight/vandebharat";
import { BK, Banker, GhatBed, Rake, bankerCoupler } from "../../three/daylight/banker";

const GRADE = Math.atan(1 / 37);
const X0 = -34, X1 = 18;
const LIFT = 0.25;
/** how high the tilted line stands over the flat ground at x */
const lift = (x: number) => LIFT - x * Math.tan(GRADE);

const ModelBanker: React.FC = () => {
  const f = useCurrentFrame();
  const rear = bankerCoupler(0, -1);
  return (
    <ModelTurntable
      size={[2 * BK.coupler + 1.5, BK.top + 0.4, BK.width]}
      at={[-0.75, 0, 0]}
      ground="#7e7a6e"
      close={[
        { look: [rear - 0.05, 1.2 + lift(rear), 0.05], from: [rear - 0.1, 3.75 + lift(rear), 2.45] },
        { look: [BK.bogieX + 0.3, 0.95 + lift(BK.bogieX), 1.0], from: [BK.bogieX - 2.4, 0.95 + lift(BK.bogieX - 2.4), 4.9] },
      ]}
    >
      <group position={[0, LIFT, 0]} rotation-z={-GRADE}>
        <GhatBed x0={X0} x1={X1} />
        <Rails z={0} x0={X0} x1={X1} />
        <Banker x={0} dist={f * 0.4} smoke={0.55} headlight={1} t={f * 0.7} push={-1} coupled={-1} />
        <Rake from={rear} dir={-1} n={2} kind="boxn" />
      </group>
    </ModelTurntable>
  );
};
export default ModelBanker;
