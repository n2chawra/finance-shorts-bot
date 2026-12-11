// Weld: "Then six-axis welding robots take over, and the humanoid walks back for the next part."
// The cell from above (medium). "six-axis": the two orange arms wake and swing; "welding": they reach in over the
// fixture; "take": the guns pinch the steel, sparks; "over": weld spots glow along the part; "walks" (wide): the
// humanoid turns and walks back toward the rack; "next": it reaches the rack.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FIX, Focus, Humanoid, PartsRack, SheetPart, Sparks3D, Stage3D } from "../../three/index";
import { Cell, glide, k01, Punch, S, SEAT_Y, WeldFixture, RecTag } from "./props";

const Weld: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const six = m.at("sixaxis", 2);
  const welding = m.at("welding", 16);
  const take = m.at("take", 26);
  const over = m.at("over", 32);
  const walks = m.at("walks", 66);
  const next = m.at("next", 90);
  const reach = 0.15 * k01(f, six, 10) + 0.85 * k01(f, welding, 14);
  const squeeze = f >= take ? 0.5 + 0.5 * Math.sin((f - take) / 2.5) : 0;
  const turn = k01(f, walks, 14);
  const go = k01(f, walks + 8, Math.max(10, next - walks + 6));
  // it lets go and steps back out of the robots' reach as they wake, then turns and walks to the rack
  const back = k01(f, six, 20);
  const pos: [number, number, number] = [S[0] - 1.6 * go, 0, S[2] + 0.45 * back + 0.1 * go - 0.15 * go * go];
  const yaw = Math.PI - (Math.PI / 2 + 0.2) * turn;
  const stepping = f >= walks && f < next + 6 ? (f - walks) / 3.6 : f >= six && f < six + 20 ? -(f - six) / 3.2 : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.7} overlay={<RecTag />}>
        {/* steeply above the fixture so the two arms, guns and sparks read with nothing in front; on "walks" one
            eased pull back to the whole cell as the humanoid heads to the rack */}
        <Camera3D keys={glide([
          { at: 0, look: [0, 1.0, -0.25], dir: [0.25, 1.6, 0.6], d: 4.3 },
          { at: walks - 2, look: [-0.7, 0.9, 0.0], dir: [0.45, 0.75, 1], d: 7.2, dur: 42 },
        ])} seed="v1121-weld" />
        <Focus at={f >= walks ? [-0.8, 1, 0.4] : [0, 0.95, 0]} range={2.2} />
        <Cell f={f} cellLight={1} reach={reach} squeeze={squeeze} sparks={<Sparks3D at={[0, 0, 0]} dir={[0, 0.4, 1]} k={f >= take ? 1 : 0} f={f} seed="v1121-sp" n={18} reach={0.45} />} />
        <WeldFixture showPins={false} showClamps={false} />
        <Punch f={f} hit={[take, over]} at={[0, SEAT_Y, 0]} amount={0.05}><SheetPart position={[0, SEAT_Y, 0]} welds={f >= over ? Math.min(1, (f - over) / 24) : 0} /></Punch>
        <PartsRack position={FIX.rack} rotation-y={Math.PI / 2} taken={1} rise={1} lit={k01(f, next, 8)} />
        <Humanoid position={pos} rotation-y={yaw} walk={stepping} visor={0.7} look={0.15} grip={0.2} />
      </Stage3D>
    </Freeze>
  );
};
export default Weld;
