// Turntable: Dave's old teal sedan (nose toward -z, the driver's side -x). Drawn with the passenger door a little
// open, the driver's window half down, the indicator on and the freshener swinging, so the moving parts show.
// Close-ups: the dashboard from the driver's eyes (wheel, binnacle with the speedometer, vents, radio, the rear-view
// mirror and freshener, the bonnet through the windscreen), then the passenger's door card and pull handle from the
// back seat's side.
import React from "react";
import { ModelTurntable } from "../../three/daylight/turntable";
import { TealCar, CARPT, TEALCAR_SIZE } from "../../three/daylight/tealcar";
import type { V3 } from "../../three/daylight/stage";

// the sheet's views expect the length along x-ish with the front toward +z: the car is turned half round here only
const T = (p: V3): V3 => [-p[0], p[1], -p[2]];
const e = T(CARPT.eyeDriver);
const h = T(CARPT.doorHandleR);

const ModelCar: React.FC = () => (
  <ModelTurntable
    size={TEALCAR_SIZE}
    ground="#6f6d68"
    close={[
      { look: [e[0] - 0.3, e[1] - 0.04, e[2] + 1.0] as V3, from: [e[0] + 0.02, e[1] + 0.05, e[2] - 0.22] as V3 },
      { look: h, from: [h[0] + 0.55, h[1] + 0.35, h[2] - 0.55] as V3 },
    ]}
  >
    <group rotation-y={Math.PI}>
      <TealCar wheelSpin={0.6} steer={0.25} speed={0.45} indicator={1} frame={0} doorR={0.35} winL={0.5} sway={0.35} />
    </group>
  </ModelTurntable>
);
export default ModelCar;
