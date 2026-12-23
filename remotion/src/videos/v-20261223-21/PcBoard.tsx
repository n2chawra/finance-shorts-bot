// PcBoard: "A gaming PC can't. Its graphics card keeps its own memory, out in a slot across the motherboard."
// The gaming tower in the studio (wide), its fans spinning behind the glass. "PC": the glass side panel slides off;
// "can't": the CPU under its cooler glows and the RAM sticks beside it light; "card" (medium, the card): the graphics card
// draws out of its slot and tips its fans toward us; "own": its shroud goes see-through and its own memory chips glow
// round its chip; "memory": the chips pulse one by one; "slot" (close, the slot): the empty x16 slot's gold contacts
// glow; "motherboard": a lit bus runs across the motherboard from the RAM past the CPU down to the slot.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, PC, TECH } from "../../three/index";
import { A_PC, camKeys, k01, PcWorld, RecTag, Studio, Punch } from "./props";

const PcBoard: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pc = m.at("pc", 25);
  const cant = m.at("cant", 39);
  const card = m.at("card", 77);
  const own = m.at("own", 98);
  const memory = m.at("memory", 104);
  const slot = m.at("slot", 135);
  const board = m.at("motherboard", 156);
  // the chips pulse in turn from "memory", then stay lit
  const chipPulse = f < memory ? 0 : 0.5 + 0.5 * Math.abs(Math.sin((f - memory) * 0.35));
  return (
    <Studio f={f} motes={[0, 2.5, 0]} overlay={<RecTag />}>
      <Camera3D keys={camKeys(p, A_PC)} seed="v2321-pc" />
      <Focus at={f < card ? A_PC.tower!.look : f < slot ? PC.chip : PC.slot} range={3} />
      <Punch f={f} hit={[card, own, slot]} at={PC.chip}><PcWorld f={f} panel={k01(f, pc, 22)} cpu={0.15 + 0.85 * k01(f, cant, 10)} ram={0.2 + 0.8 * k01(f, cant + 4, 10)}
        lift={k01(f, card, 20)} see={0.85 * k01(f, own, 12)} vram={k01(f, own, 8) * (f < memory ? 0.6 : chipPulse)} gpu={0.3}
        slot={0.1 + 0.9 * k01(f, slot, 8)} bus={k01(f, board, 10)} /></Punch>
      <Label3D at={[-0.6, 3.55, 0.6]} offset={[0.9, 0.9, 0.3]} text="CPU" start={cant} end={card} px={56} color={TECH.amber} />
      <Label3D at={[0.3, 4.15, -0.4]} offset={[0.8, 0.5, 0.3]} text="RAM" start={cant + 4} end={card} px={56} color={TECH.cyan} />
      <Label3D at={[PC.chip[0] + 0.5, PC.chip[1] - 0.2, PC.chip[2] + 0.55]} offset={[0.5, -0.65, 0.2]} text="ITS OWN MEMORY" start={own} end={slot} px={54} color={TECH.pink} />
      <Label3D at={PC.slot} offset={[0.6, -0.55, 0.3]} text="PCIe SLOT" start={slot + 2} px={58} color={TECH.amber} />
    </Studio>
  );
};
export default PcBoard;
