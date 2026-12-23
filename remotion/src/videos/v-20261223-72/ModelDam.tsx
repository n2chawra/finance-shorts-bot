// Turntable: Tehri dam in its gorge, whole from four sides (frames 0-3), then two close-ups: the cut section with the
// clay core between the rock shoulders, and the crest road with its parapets and lamps above the downstream berms.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { Gorge, TehriDam, Cofferdam, TunnelPortal, Water, TH, damDownX, damUpX, TehriScale, ts } from "../../three/daylight/tehri";

const ModelDam: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable size={ts([1900, TH.H + 40, 520])} at={ts([-100, 0, 0])} ground="#5d5a4f"
      close={[{ look: ts([0, 150, 0]), from: ts([70, 230, 430]) }, { look: ts([TH.cofUp, 20, 30]), from: ts([TH.cofUp + 160, 80, -40]) }]}>
      <TehriScale>
      <Gorge ghost={f === 1 || f === 4 ? 0.9 : f < 4 ? 0.42 : 0} />
      <TehriDam k={1} cut={f === 1 || f === 4 ? 1 : 0} />
      <Cofferdam x={TH.cofUp} k={1} />
      <Cofferdam x={TH.cofDown} k={1} />
      {[0, 1, 2, 3].map((i) => <TunnelPortal key={i} i={i} end={0} gate={0} />)}
      <Water f={0} x0={-1700} x1={TH.cofUp - 85} level={30} flow={0.02} rapids={0.2} />
      <Water f={0} x0={TH.cofUp + 85} x1={TH.cofDown - 85} level={0.5} flow={0} k={0.5} />
      <Water f={0} x0={560} x1={1700} level={4} flow={0.02} rapids={0.3} />
      </TehriScale>
    </ModelTurntable>
  );
};
export default ModelDam;
