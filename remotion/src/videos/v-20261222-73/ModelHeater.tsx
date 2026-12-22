// Turntable: the fired heater beside the column, its lower front cut away (frames 0-3), then close on the floor
// burners (tiles, blue roots, flames) under the glowing radiant tubes, and on the cut-open convection section's finned
// tubes and header box.
import React from "react";
import { ModelTurntable } from "../../three/daylight/turntable";
import { FiredHeater, HEATER } from "../../three/daylight/refinery";

const ModelHeater: React.FC = () => (
  <ModelTurntable at={[HEATER.x, 0, 0]} size={[HEATER.w + 2, HEATER.legs + HEATER.h + HEATER.conv + HEATER.stack, HEATER.d + 2]}
    close={[{ look: [HEATER.x - 1, HEATER.legs + 1.0, 0], from: [HEATER.x + 1.5, HEATER.legs + 2.8, 6.5] },
            { look: [HEATER.x + 3.2, HEATER.legs + HEATER.h + 2, 0], from: [HEATER.x + 6.5, HEATER.legs + HEATER.h + 3.2, 5.5] }]}>
    <FiredHeater t={30} cut={0.6} fire={1} glow={0.8} />
  </ModelTurntable>
);
export default ModelHeater;
