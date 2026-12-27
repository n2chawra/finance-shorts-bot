// Turntable: the old bulk carrier on its last voyage to Alang, drawn at a quarter scale (the daylight stage's range).
// Whole from four sides (frames 0-3), then two close-ups: the bow (raked stem with flare, the bulbous forefoot, the
// anchors in their hawse pipes with rust tears, the forecastle bulwark, foremast, windlasses and chains, draft marks);
// and the bow cut away through hold 1 (`cutFrom`) with the fresh cut glowing: the shell plating in section, the double
// bottom and tank top, the hoppers and topside tanks, the deck and hatch coaming, the web frames and the corrugated
// bulkhead behind.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { AlangShip, AS_MID_X, AS_SIZE } from "../../three/daylight/alangship";

const S = 0.25;
const w = (p: V3): V3 => [(p[0] - AS_MID_X) * S, p[1] * S, p[2] * S];

const close1 = { look: w([84, 12, 2]), from: w([130, 24, 42]) };
const CUT = 0.22;
const close2 = { look: w([62, 10, 0]), from: w([106, 30, 32]) };

const ModelShip: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable size={[AS_SIZE[0] * S, AS_SIZE[1] * S, AS_SIZE[2] * S]} ground="#7f766a" close={[close1, close2]}>
      <group scale={S} position={[-AS_MID_X * S, 0, 0]}>
        <AlangShip cutFrom={f === 5 ? CUT : 0} rust={0.5} prop={0.4} />
      </group>
    </ModelTurntable>
  );
};
export default ModelShip;
