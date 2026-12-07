// Cast: "यहाँ पूरा {fact1} मीटर का टुकड़ा, एक ही बार में ढलता है।"
// Frame 0 (wide): over the casting yard, the long steel mould holds a full-length rebar cage; "टुकड़ा" (medium): the
// yard board beside it shows the span's length; "बार": the pump's boom swings over and concrete pours; "ढलता" (close):
// the concrete rises along the whole mould at once, covering the cage.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Mould, PumpBoom, SiteBoard } from "../../three/daylight/viaduct";
import { Cam, camAt, drift, k01, Yard } from "./props";

type Params = { fig?: { length?: string } };

const Cast: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const len = (p.beat.params as Params).fig?.length ?? "";
  const piece = m.at("टुकड़ा", 30);
  const once = m.at("बार", 56);
  const cast = m.at("ढलता", 80);
  const pour = k01(f, once - 4, 10);
  const level = 0.04 + 0.96 * k01(f, once, m.end - once - 6);
  const pose = drift(camAt(f, [
    { at: 0, pos: [46, 26, 52], look: [0, 2, 0], fov: 44 },
    { at: piece, pos: [-4, 6, 30], look: [-24, 4, 9], fov: 44 },
    { at: once, pos: [22, 13, 26], look: [0, 3, 0], fov: 44 },
    { at: cast, pos: [9, 6.5, 11], look: [0, 2.2, 1], fov: 44 },
  ], 16), f);
  return (
    <Yard f={f}>
      <Cam pose={pose} />
      <Mould at={[0, 0, 0]} cast={level} open={0} />
      <PumpBoom at={[2, 3.6, 0]} pour={pour} f={f} swing={0.6 * (1 - k01(f, once - 20, 20))} />
      <SiteBoard at={[-25, 5.5, 9]} label="ONE PIECE · LENGTH" text={`${len} m`} k={k01(f, piece - 6, 14)} yaw={0.5} />
    </Yard>
  );
};
export default Cast;
