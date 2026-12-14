// Payoff: "And all that metal held just {fact4} million characters. That's why it filled a cabinet."
// The whole cabinet in the room (medium on "cab"). "metal": the stack spins up; "held": the arm reaches in; "just": the
// characters tag lands; "characters": the arm pulls out; "filled" (wide on the room): back to the whole cabinet beside
// the desk; "cabinet": the height bracket lights floor to top.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, Stage3D, TECH } from "../../three/index";
import { CabOutline, calmKeys, Drive, HY, k01, RecTag, ROOM } from "./props";

type Params = { fig?: { chars?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const metal = m.at("metal", 4);
  const held = m.at("held", 12);
  const just = m.at("just", 20);
  const characters = m.at("characters", 44);
  const why = m.at("why", 54);
  const filled = m.at("filled", 60);
  const cabinet = m.at("cabinet", 74);
  let spin = 0;
  for (let x = 0; x < f; x++) spin += 0.3 + 0.4 * k01(x, metal, 10);
  const reach = k01(f, held, 12) * (1 - k01(f, characters, 12));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ROOM} floor={false} bloom={0.7} dof={0.4} blur={1} light={1} threshold={0.92} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={calmKeys(p, m.at, undefined, 44)} seed="v1322-pay" drift={0.01} />
        <Focus at={[0.2, 0.3, 0]} range={3} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} color="#fff1dc" castShadow />
        <pointLight position={[1.2, 1.6, 1.5]} intensity={6} color="#cfe3ff" />
        <Drive f={f} spin={spin} see={1} armY={HY - (HY - 0.05) * k01(f, why, 18)} reach={reach} armLit={reach} cabHit={[metal, cabinet]} hit={[held, characters, why]} />
        {fig.chars && <FigLabel3D fig={`${fig.chars} million`} caption="characters" at={[-0.55, 0.62, 0.5]} start={just} count={14} px={96} color={TECH.amber} />}
        <CabOutline k={k01(f, cabinet - 4, 18, Easing.out(Easing.cubic))} />
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
