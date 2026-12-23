// Spring: "Inside it, a spring held back under {fact2} pounds waits on one thin wire."
// The dark studio: the yellow brake cartridge big, the spinning blade's teeth just off its end. "Inside": its lid swings
// up, open. "spring" (close): the coiled spring strains, trembling. "held": an arrow along it shows it pushing the block.
// "pounds": the pressure lands on a plate by the spring. "waits": the gap between the block and the teeth lights up.
// "thin" (extreme, along the wire): the camera pushes along the fuse wire. "wire": it glows taut, holding it all back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Blade, BrakeCartridge, Camera3D, CART as CARTSIZE, FigLabel3D, Focus, glow, Label3D, TECH } from "../../three/index";
import { Arrow, CART, CS, camKeys, cpt, IllTag, k01, q, StudioStage } from "./props";

type Params = { fig?: { lb?: string } };

const Spring: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const inside = m.at("inside", 10);
  const spring = m.at("spring", 37);
  const held = m.at("held", 47);
  const pounds = m.at("pounds", 89);
  const waits = m.at("waits", 100);
  const thin = m.at("thin", 126);
  const wire = m.at("wire", 133);
  const tremble = f >= spring ? (Math.floor(f / 2) % 2) * 0.1 : 0;
  const gap = k01(f, waits, 8);
  const taut = k01(f, wire, 6);
  return (
    <StudioStage f={f} motes={cpt(0, 0)} overlay={<><IllTag /><SourceLine p={p} y={250} /></>}>
      <Camera3D keys={camKeys(p, CART)} seed="v2322-spring" drift={0.003} />
      <Focus at={f < spring ? CART.box!.look : f < waits ? CART.spring!.look : f < thin ? CART.block!.look : CART.wire!.look} range={0.4} />
      <group position={CS.at} scale={CS.s}>
        <BrakeCartridge open={k01(f, inside, 18)} spring={tremble} f={f} hit={[spring, wire]} />
        <Blade position={[0.177, 0, 0]} angle={f * 0.9} blur={0.8} />
        {/* the gap the block waits across, lit on "waits" */}
        {gap > 0.02 && <mesh position={[CARTSIZE.face + 0.0025, 0.0, 0.0]} material={glow(TECH.cyan, q(0.3 + 0.6 * gap))} userData={{ noClip: true }}><boxGeometry args={[0.004, 0.05 * gap, 0.02]} /></mesh>}
        {/* the fuse wire, lit taut on "wire" */}
        {taut > 0.02 && <mesh position={[-0.013, 0.0245, 0]} rotation-z={-0.147} material={glow("#fff3d6", q(0.4 + 0.6 * taut))} userData={{ noClip: true }}><boxGeometry args={[0.034, 0.0016, 0.0016]} /></mesh>}
      </group>
      <Arrow at={cpt(-0.034, 0.008, 0.012)} dir={[1, 0]} len={0.2} k={k01(f, held, 10)} color={TECH.amber} r={0.008} />
      {fig.lb && <FigLabel3D fig={fig.lb} caption="pounds of push" at={cpt(-0.02, 0.003, 0.02)} start={pounds} count={14} px={110} color={TECH.amber} />}
      <Label3D at={cpt(-0.022, 0.016, 0.008)} offset={[-0.25, -0.35, 0.1]} text="SPRING" start={spring + 2} end={pounds} px={56} color={TECH.amber} />
      <Label3D at={cpt(CARTSIZE.face + 0.003, 0, 0)} offset={[0.2, -0.35, 0.1]} text="ALUMINIUM BLOCK" start={waits + 2} end={thin} px={52} color={TECH.cyan} />
      <Label3D at={cpt(-0.013, 0.025, 0)} offset={[-0.1, 0.18, 0.05]} text="FUSE WIRE" start={wire + 2} px={56} color="#ffd27a" />
    </StudioStage>
  );
};
export default Spring;
