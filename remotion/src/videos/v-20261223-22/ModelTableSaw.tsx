// Turntable: the cabinet table saw with its blade raised, whole from four sides, then close-ups of the brake cartridge
// behind the blade (cabinet and top seen through, the cartridge's lid open: spring, fuse wire, block) and of the blade's
// carbide teeth rising out of the throat plate.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { cartridgeCentre, TableSaw, toothTop } from "../../three/TableSaw";

const cart = cartridgeCentre(0);
const top = toothTop(0);

const ModelTableSaw: React.FC = () => {
  const f = useCurrentFrame();
  const inside = f === 4;
  return (
    <ModelTurntable size={[0.86, 0.94, 1.52]} at={[0.04, 0, 0.2]}
      close={[
        { look: [cart[0] + 0.01, cart[1] - 0.01, 0], from: [cart[0] + 0.05, 0.802, 0.24] },
        { look: [top[0] - 0.02, top[1] - 0.04, 0], from: [top[0] + 0.32, top[1] + 0.16, 0.3] },
      ]}>
      <TableSaw blade={0.2} see={inside ? 1 : 0} cartridgeOpen={inside ? 1 : 0} meter={0.2} f={f} />
    </ModelTurntable>
  );
};
export default ModelTableSaw;
