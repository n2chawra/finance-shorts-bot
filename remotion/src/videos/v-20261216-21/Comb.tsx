// Comb (turn): "That's where it goes: the two tracks squeeze together, the steps sink flat as a floor, and slide
// under the comb."
// The top bend seen side-on, the near truss see-through (medium: the last of the climb, the bend and the landing with
// its comb): the lit step rides up into the bend; "tracks": both tracks light, cyan and amber, every wheel in its
// track's colour; "level": the amber track drops down onto the cyan one's level and TRACKS MEET writes on where they
// join; "sink": the risers close up as the steps sink into line; "floor": the treads lie flat in a row like the floor and the camera pushes in on the landing;
// "comb": the lit step slides under the comb's teeth and the comb flashes.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ESC, Focus, Label3D, type CamAnchor } from "../../three/index";
import { anc, EscScene, G, glideKeys, H, IllTag, k01, stepAt, TOP_COMB } from "./props";

const SPEED = 0.02;

const Comb: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fold = m.at("top", 18);
  const tracks = m.at("tracks", 49);
  const together = m.at("level", 69);
  const floor = m.at("floor", 119);
  const comb = m.at("comb", 154);
  const run = 11 + f * SPEED;
  const lit = stepAt(G.sAtTop(TOP_COMB + 0.1), 11 + (comb + 6) * SPEED);
  const litK = 0.7 * k01(f, fold - 6, 8) * (1 - k01(f, comb + 14, 8));
  const tk = k01(f, tracks, 8);
  const A: Record<string, CamAnchor> = {
    bend: anc([G.x1 + 0.75, H + 0.75, 6.6], [G.x1 + 0.45, H - 0.15, 0.3]),
    comb: anc([TOP_COMB - 0.1, H + 0.8, 3.9], [TOP_COMB - 0.35, H + 0.05, 0.3], "close"),
  };
  return (
    <Freeze frame={f}>
      <EscScene f={f} hit={[fold, together, m.at("sink", 98), comb]} esc={{ run, ghost: 1, rails: false, frontTrack: tk, backTrack: tk, pairLit: 0.5 * tk, lit: [[lit, litK]], litSides: true, combLit: 0.8 * k01(f, comb - 2, 6) }} shaft={false} overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 42)} seed="v1621-comb" drift={0.015} />
        <Focus at={f < comb ? [G.x1 + 0.5, H - 0.1, 0.5] : [TOP_COMB, H + 0.1, 0.4]} range={3.5} />
        <pointLight position={[G.x1 + 0.2, H - 0.6, 2.4]} intensity={14} distance={7} color="#dbe8ff" />
        <Label3D at={[G.x1 + 0.75, H - ESC.wheel - 0.03, ESC.zBack]} offset={[-0.3, 0.95, 0.3]} text="TRACKS MEET" start={together} end={comb - 4} px={56} color="#ffffff" />
        <Label3D at={[TOP_COMB, H + 0.25, 0.4]} offset={[-0.35, 0.55, 0.3]} text="COMB" start={comb} px={60} color="#f2c230" align="right" />
      </EscScene>
    </Freeze>
  );
};
export default Comb;
