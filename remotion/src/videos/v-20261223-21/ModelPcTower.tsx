// Turntable: the gaming PC tower (glass side panel on +z, motherboard, CPU under a tower cooler, RAM, a graphics card in
// the top PCIe x16 slot, case fans). Frames 0-3 whole with the panel on, then two close-ups with the panel off: the slot
// and the card's memory chips (shroud as x-ray), and the CPU, cooler and RAM with the bus lit.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { PC, PcTower } from "../../three/Unified";

const ModelPcTower: React.FC = () => {
  const f = useCurrentFrame();
  const close = f >= 4;
  return (
    <ModelTurntable size={[PC.box.l, PC.box.h, PC.box.w]}
      close={[{ look: [PC.slot[0] + 0.3, PC.card.y - 0.2, -0.2], from: [1.2, 1.2, 3.4] }, { look: [-0.3, PC.cpu[1] - 0.3, -0.4], from: [1.6, 3.4, 3.6] }]}>
      <PcTower panel={close ? 1 : 0} ramLit={0.8} vramLit={0.8} slotLit={f === 4 ? 1 : 0.3} busLit={f === 5 ? 1 : 0.4} cardSee={f === 4 ? 0.8 : 0} cpuLit={0.6} f={f * 3} />
    </ModelTurntable>
  );
};
export default ModelPcTower;
