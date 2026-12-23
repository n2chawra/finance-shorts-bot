// Copy: "So every photo is copied across that slot before the card touches a pixel, then copied back."
// Inside the open tower (medium, along the bus from the RAM to the card's slot). "photo": the photo sits on the RAM
// sticks; "copied": it breaks into blocks that file into the glass pipe; "slot": the blocks reach the slot and queue up;
// "before" (close, the card): the card's chip waits dim while a progress bar on its side creeps; "touches": the blocks
// tick through one at a time; "pixel": the last block lands, the card's chip and its memory light and the photo forms
// in front of the card; "back" (medium): the edited photo breaks into blocks again and files back the other way.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CopyPipe, Focus, Label3D, PC, PhotoTile, TECH } from "../../three/index";
import { A_PC, BUS_FROM, BUS_TO, camKeys, CARD_PHOTO, k01, PcWorld, PHOTO_RAM, RecTag, Studio, Punch } from "./props";

const Copy: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const photo = m.at("photo", 26);
  const copied = m.at("copied", 44);
  const slot = m.at("slot", 69);
  const before = m.at("before", 77);
  const touches = m.at("touches", 98);
  const pixel = m.at("pixel", 110);
  const back = m.at("back", 150);
  // the file of blocks: in on "copied", jammed at the slot from "slot", ticking through from "touches", gone by "pixel"
  const inK = k01(f, copied, slot - copied + 6) * 0.62 + 0.38 * k01(f, touches, pixel - touches + 4);
  const jam = k01(f, slot, 8) * (1 - k01(f, pixel, 6));
  const out = k01(f, back, 18);
  const lit = k01(f, pixel, 8);
  const bar = f < before ? 0 : f < pixel ? 0.08 + 0.55 * k01(f, before, pixel - before, (x) => x) : 0.63 + 0.37 * k01(f, pixel, 6);
  return (
    <Studio f={f} motes={[0, 2.5, 0]} overlay={<RecTag />}>
      <Camera3D keys={camKeys(p, A_PC)} seed="v2321-copy" />
      <Focus at={f < before ? A_PC.bus!.look : f < back ? A_PC.stream!.look : A_PC.bus!.look} range={2.5} />
      <Punch f={f} hit={[copied, pixel, back]} at={A_PC.bus!.look}><PcWorld f={f + 181} panel={1} ram={0.8} slot={0.3 + 0.6 * k01(f, slot, 6)} bus={0.35} gpu={0.05 + 0.9 * lit} vram={0.1 + 0.9 * lit} cpu={0.4}
        pipe={f < back ? { flow: inK, jam } : null} bar={bar} /></Punch>
      {f >= back && <CopyPipe from={BUS_FROM} to={BUS_TO} flow={out} jam={0} dir={-1} n={8} r={0.075} color={TECH.lime} />}
      {/* the photo on the RAM, breaking into blocks as it is copied */}
      <group position={PHOTO_RAM} scale={k01(f, photo, 10)}>
        <PhotoTile w={0.8} upright split={k01(f, copied, 14)} grid={[6, 4]} opacity={1 - k01(f, copied + 10, 12)} people />
      </group>
      {/* the photo formed in the card's memory, then edited and broken up again to go back */}
      {f >= pixel && (
        <group position={CARD_PHOTO} scale={k01(f, pixel, 10)}>
          <PhotoTile w={0.85} upright bright={0.6} split={k01(f, back, 14)} grid={[6, 4]} opacity={1 - k01(f, back + 10, 12)} people />
        </group>
      )}
      <Label3D at={[PC.card.x - 0.2, PC.card.y - 0.36, PC.card.z + 0.65]} offset={[0.4, -0.5, 0.2]} text="COPYING..." start={before + 2} end={pixel} px={56} color={TECH.amber} />
      <Label3D at={BUS_TO} offset={[-0.2, 0.55, 0.3]} text="COPY BACK" start={back + 4} px={56} color={TECH.lime} />
    </Studio>
  );
};
export default Copy;
