// Payoff: "Whichever flashes first is the direction. Only light touches those wheels, so there's nothing left to wear
// away."
// The same detector block, the two traces running. "Whichever": the wheel stops and turns back: now sensor B flashes
// first. "flashes": the lead swaps on the traces. "first": B's trace lights up. "direction" (medium on the wheel): the
// arrow over the wheel flips to point the other way. "Only" (medium, the pair): the camera pulls back: Apple's wheel
// beside the old mouse's contact disk and brushes. "light": the beam through the spinning slots, a clear gap all round.
// "touches": the old brushes scrape their disk, dust falling. "wheels": Apple's wheel spins on, untouched. "nothing":
// the brushes worn to stubs, crossed out. "wear" (close on Apple's wheel): it keeps spinning, unmarked.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ContactDisk, Focus, Label3D, MOUSE, TECH } from "../../three/index";
import { angleFrom, Arrow3, BigDetector, BY, camKeys, Cross, DISK_AT, DISK_S, dpt, k01, RecTag, STUDIO, StudioStage, Traces } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const whichever = m.at("whichever", 9);
  const flashes = m.at("flashes", 24);
  const first = m.at("first", 39);
  const direction = m.at("direction", 54);
  const only = m.at("only", 86);
  const touches = m.at("touches", 103);
  const wheels = m.at("wheels", 122);
  const nothing = m.at("nothing", 152);
  const wear = m.at("wear", 171);
  // forward as at the end of the sensors beat, then a stop and back the other way from "Whichever"
  const speed = (t: number) => (t < whichever ? 0.03 * (1 - (t / Math.max(1, whichever))) : -0.03 * k01(t, whichever, 8));
  const angleAt = angleFrom(speed, 0);
  const angle = angleAt(f);
  const top = dpt(0, BY + 4.4, 1.5);
  const flip = k01(f, direction, 8);
  const tracesK = 1 - k01(f, only, 10);
  return (
    <StudioStage f={f} overlay={<><RecTag /><Traces f={f} angleAt={angleAt} from={-70} k={tracesK} y={1130} lead={1} leadK={k01(f, first, 8)} /></>} motes={[1.5, 2.6, 0]} floor={false}>
      <Camera3D keys={camKeys(p, STUDIO)} seed="v2422-payoff" drift={0.003} />
      <Focus at={f < only ? dpt(0, BY, 0) : f < wear ? [1.8, 2.5, 0] : dpt(0, 0, 0)} range={4} />
      <BigDetector f={f} hit={[whichever, direction, wear]} angle={angle} see={0.8} hiB={k01(f, flashes, 6) * (1 - k01(f, only, 10))} hiWheel={0.6 * k01(f, wheels, 8) * (1 - k01(f, nothing, 10)) + 0.4 * k01(f, wear, 8)} />
      {/* the direction arrow over the wheel: forward until "direction", then the other way */}
      <Arrow3 at={[top[0] + 0.4 * (1 - flip) - 0.4 * flip, top[1], top[2]]} dir={[flip > 0.5 ? 1 : -1, 0, 0]} len={0.8} k={(1 - k01(f, only, 10)) * (flip > 0.5 ? (flip - 0.5) * 2 : 1 - flip * 2)} color={flip > 0.5 ? MOUSE.colors.litB : MOUSE.colors.litA} r={0.06} />
      {/* the old mouse's contact disk and its brushes, beside it */}
      <group position={DISK_AT} scale={DISK_S * (0.6 + 0.4 * k01(f, only - 6, 14))}>
        <ContactDisk angle={-angle * 1.4 + (f > only ? (f - only) * 0.05 : 0)} wear={k01(f, touches, nothing - touches + 10)} hi={0.6 * k01(f, touches, 6) * (1 - k01(f, nothing, 10))} seed="pay" />
      </group>
      <Cross at={[DISK_AT[0], DISK_AT[1] + 1.65 * DISK_S * 6, DISK_AT[2] + 0.4]} s={1.1} k={k01(f, nothing, 10)} />
      <Label3D at={[DISK_AT[0], DISK_AT[1] + 1.9, DISK_AT[2]]} offset={[0, 0.4, 0.2]} text="OLD BRUSHES" start={only + 4} px={56} color={TECH.white} align="center" />
      <Label3D at={dpt(0, 9, 0)} offset={[0, 0.5, 0.3]} text="ONLY LIGHT" start={wheels} px={58} color={MOUSE.colors.litA} align="center" />
    </StudioStage>
  );
};
export default Payoff;
