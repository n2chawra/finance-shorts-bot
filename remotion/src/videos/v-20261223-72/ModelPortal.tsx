// Turntable: a diversion tunnel's inlet portal in its rock cut on the Bhagirathi's left bank, the river running past
// its apron, the steel gate half down; turned so the portal faces between the side and rear 3/4 views. Close-ups on the gate in
// its slots, and on the hoist deck (drum, motor, gearbox, ropes).
import React from "react";
import { ModelTurntable } from "../../three/daylight/turntable";
import { TunnelPortal, Water, tunnelPath, TH, TehriScale, ts } from "../../three/daylight/tehri";

const p = tunnelPath(0).getPointAt(0);
const ModelPortal: React.FC = () => (
  <ModelTurntable size={ts([46, 40, 46])} at={[0, 0, 0]} ground="#6d6556"
    close={[{ look: ts([0, 4, 0]), from: ts([-8.5, 9, 18.4]) }, { look: ts([-1.4, TH.tr + 18, 1.4]), from: ts([-13, TH.tr + 26, 19]) }]}>
    <group rotation-y={Math.PI / 4}>
      <TehriScale>
        <group position={[-p.x, 0, -p.z]}>
          <Water f={0} x0={p.x - 400} x1={p.x + 80} level={3} flow={0.02} rapids={0.3} />
          <TunnelPortal i={0} end={0} gate={1} />
        </group>
      </TehriScale>
    </group>
  </ModelTurntable>
);
export default ModelPortal;
