// Scour: "So what does fast water do to a bare pier? It swirls around it and digs out the soil under the slab."
// Under the flood at pier three's upstream nose, the bed cut open: silt streaks race past ("fast"); the bare slab edge
// flashes amber ("bare"); a whirl of silt forms at the nose and spins down to the bed ("swirls"); it lifts gravel
// from under the slab's edge and carries it off ("digs"); the hollow grows until the slab's front hangs over water
// ("slab").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Focus, glow, Label3D, rnd } from "../../three/index";
import { AMBER, BED, Bed, Flood, Pier, Shot3D, Silt, Stones } from "./World";

const Scour: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bare = m.at("bare", 40), swirls = m.at("swirls", 70), digs = m.at("digs", 90), slab = m.at("slab", 120);
  const scour = 0.12 + m.lerp([digs, slab + 10], [0, 0.88]);
  const swirl = m.lerp([swirls, swirls + 15], [0, 1]);
  const nose: [number, number, number] = [0, BED - 0.3, -1.7];
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, BED + 0.4, -0.6], dir: [1, 0.22, 0.25], from: 7, to: 6.2, dur: Math.max(10, swirls), fov: 46 },
    { at: swirls, move: "push", look: [0, BED - 0.3, -1.2], dir: [1, 0.12, 0.3], from: 5.4, to: 4.8, dur: Math.max(10, slab - swirls) },
    { at: slab, move: "pullback", look: [0, BED - 0.2, -0.4], dir: [1, 0.15, 0.2], from: 5.4, to: 6.4, dur: Math.max(10, m.end - slab) },
  ]);
  // gravel lifted out from under the slab and carried away downstream
  const grains = f >= digs ? Array.from({ length: 26 }, (_, i) => {
    const age = ((f - digs) * 0.02 + rnd("dig", i)) % 1;
    const x = (rnd("dig", i + 50) - 0.5) * 1.2;
    return <mesh key={i} position={[x, BED - 0.5 + age * 0.9, -1.4 + age * 4]} rotation={[age * 6, age * 4, 0]} material={glow("#c8a070", Math.round(9 * (1 - age)) / 10)}><dodecahedronGeometry args={[0.08, 0]} /></mesh>;
  }) : null;
  return (
    <Shot3D f={f} under>
      <Camera3D keys={keys} seed="sch-scour" drift={0.012} />
      <Focus at={nose} range={2.5} />
      <group position={[0, BED + 0.1, 0]}>
        <Bed scour={scour} open />
        <Stones left={0.35} wash={1} />
        <Pier hot={f >= bare ? 0.5 + 0.4 * Math.abs(Math.sin((f - bare) * 0.15)) : 0.2} />
      </group>
      <Flood f={f} under speed={0.09} />
      <Silt f={f} swirl={swirl} nose={nose} n={80} />
      {grains}
      {/* the whirl's path: a glowing spiral ring round the pier's nose */}
      {swirl > 0 ? Array.from({ length: 3 }, (_, i) => (
        <mesh key={i} position={[nose[0], nose[1] + 0.7 - i * 0.35, nose[2]]} rotation={[Math.PI / 2, 0, f * 0.15 + i]} material={glow("#f0d2a0", Math.round(3.5 * swirl) / 10)}>
          <torusGeometry args={[0.7 - i * 0.15, 0.02, 6, 40, Math.PI * 1.6]} />
        </mesh>
      )) : null}
      {f >= digs ? <Label3D at={[0, BED - 0.6, -0.4]} offset={[0.6, -0.7, 0.8]} text="HOLLOW" start={digs} color={AMBER} px={52} /> : null}
      {f >= bare ? <Label3D at={[0, BED - 0.05, -1.45]} offset={[-1.0, 0.5, 0.2]} text="BARE EDGE" start={bare} color={AMBER} px={52} /> : null}
    </Shot3D>
  );
};
export default Scour;
