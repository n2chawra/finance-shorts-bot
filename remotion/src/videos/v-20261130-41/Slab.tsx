// Slab: "{fact4} people died. That pier sat on a concrete slab in the creek bed, ringed with heavy stones."
// Cars with their drivers roll on the deck above pier three ("people"); the camera drops down the pier ("pier").
// Beside pier three at the water line: the whole pier big in frame, the deck above, the flood rushing past ("Each");
// the cutaway below the water draws, the wide slab under the pier glows and SLAB types on ("slab"); the creek bed's
// gravel shows around it ("bed"); heavy stones drop one after another into a ring round the slab ("ringed"); the ring
// lights and STONES types on ("stones").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Focus, Label3D } from "../../three/index";
import { AMBER, Banks, BED, Bed, Bridge, Car, CREAM, DECK, Flood, P3, RainFall, Shot3D, Stones } from "./World";

const Slab: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pier = m.at("pier", 40), slab = m.at("slab", 30), bed = m.at("bed", 50), ringed = m.at("ringed", 70), stones = m.at("stones", 95);
  const ring = m.lerp([ringed, stones + 4], [0, 1]);
  const keys = direct({}, [
    { at: 0, move: "push", look: [P3, 2.2, 0], dir: [0.45, 0.12, 1], from: 9.5, to: 9, dur: Math.max(10, pier), fov: 44 },
    { at: pier, move: "push", look: [P3, 0.8, 0], dir: [0.45, 0.1, 1], from: 9, to: 8.4, dur: Math.max(10, slab - pier) },
    { at: slab, move: "push", look: [P3, BED + 0.4, 0], dir: [0.45, 0.05, 1], from: 8.2, to: 7.2, dur: Math.max(10, stones - slab) },
    { at: stones, move: "push", look: [P3, BED + 0.1, 0], dir: [0.5, 0.25, 1], from: 6.2, to: 5.4, dur: Math.max(10, m.end - stones) },
  ]);
  const cut = m.lerp([slab - 6, slab + 8], [0, 1]);
  return (
    <Shot3D f={f} dof={0.3}>
      <Camera3D keys={keys} seed="sch-slab" drift={0.01} />
      <Focus at={[P3, 0.5, 0]} range={6} />
      <Banks />
      <group position={[P3 - 2 + f * 0.03, DECK + 0.06, -0.45]}><Car /></group>
      <group position={[P3 + 2 - f * 0.03, DECK + 0.06, 0.45]} rotation-y={Math.PI}><Car color="#c9b27a" /></group>
      <Bridge piers={{ 3: { hot: f >= slab ? 0.7 : 0 } }} />
      {/* the creek bed, cut open below the water (it rises into view as the cutaway draws) */}
      <group position={[P3, BED + 0.1 - 1.5 * (1 - cut), 0]}>
        <Bed scour={0} />
        {ring > 0 ? <Stones left={ring} wash={0} lit={f >= stones ? 1 : 0} seed="rip" /> : null}
      </group>
      <group position={[P3, 0, 0]}><Flood f={f} size={30} under={cut > 0.5} /></group>
      <RainFall f={f} center={[P3, 4, 4]} size={[12, 8, 12]} />
      {f >= slab ? <Label3D at={[P3 + 0.65, BED - 0.05, 1.45]} offset={[0.8, -0.35, 0.3]} text="SLAB" start={slab} color={AMBER} px={56} /> : null}
      {f >= stones ? <Label3D at={[P3 - 0.9, BED + 0.05, 1.5]} offset={[-1.1, 0.35, 0.3]} text="STONES" start={stones} color={CREAM} px={56} /> : null}
    </Shot3D>
  );
};
export default Slab;
