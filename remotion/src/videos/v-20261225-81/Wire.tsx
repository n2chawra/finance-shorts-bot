// Wire: "Next a thin wire slides through the pinch, and the stent rides along it,"
// Back inside the artery cut open, the yellow lump ahead, the catheter's end at the left. "wire": a thin silver wire
// pokes out of the tube. "slides": it threads through the crack past the lump. "stent" (close): the folded mesh appears
// behind it. "rides": the mesh slides along the wire into the narrowing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { ArteryCut, Camera3D, Focus } from "../../three/index";
import { BlueStage, camKeys, CUTA, IllTag, k01, Label3D, Upright } from "./props";

const Wire: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wire = m.at("wire", 6), slides = m.at("slides", 22), stent = m.at("stent", 60), rides = m.at("rides", 80), pinch = m.at("pinch", 40);
  const w = 0.12 * k01(f, wire, 12) + 0.88 * k01(f, slides, 30);
  const ride = 0.05 * k01(f, stent - 4, 10) + 0.95 * k01(f, rides, Math.max(30, p.beat.frames - rides - 8));
  return (
    <BlueStage f={f} overlay={<IllTag />} motes={[0, 0, 0]} spread={4} warm={[0, 0.5, 3]}>
      <Camera3D keys={camKeys(p, CUTA, [{ sec: 0, size: "medium", on: "inside" }, { at: "stent", size: "close", on: "stent" }])} seed="wire" drift={0.004} />
      <Focus at={[0, 0, -0.2]} range={4} />
      <Upright>
      <ArteryCut f={f} hit={rides} plaque={0.9} flow={0.4} wire={w} ride={ride} />
      <Label3D at={[1.6, -0.02, 0]} offset={[0.6, -1.1, 0.5]} text="WIRE" start={pinch} end={stent + 10} px={60} color="#e9eef7" />
      <Label3D at={[-3.4 + 3.4 * ride, 0.35, 0]} offset={[-0.4, 1.3, 0.6]} text="STENT" start={stent} px={64} color="#ffd877" align="right" />
      </Upright>
    </BlueStage>
  );
};
export default Wire;
