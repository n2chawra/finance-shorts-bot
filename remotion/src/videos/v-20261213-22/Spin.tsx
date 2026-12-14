// Spin: "They spun {fact3} times a minute, each one {fact2} inches across, coated in rusty brown iron oxide."
// From above the stack at an angle (medium on "topView"): the whole top disk, its face and the stack under it.
// "spun": a speed blur sweeps round the top disk as the stack whirls; "times": the rpm tag lands by the motor; "minute":
// the blur keeps running round; "each": the top disk's rim lights; "inches": a dimension line draws across it edge to
// edge; "across": its width figure lands; "coated" (close on the same view, one push): "rusty": a band of light sweeps
// across the brown coating; "oxide": the coating's fine rings glint as it turns.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Bracket3D, Camera3D, FigLabel3D, Focus, glow, RAMAC, Stage3D, TECH } from "../../three/index";
import { calmKeys, Drive, k01, pulse, RecTag, ROOM, TY } from "./props";

type Params = { fig?: { disks?: string; rpm?: string; width?: string } };

const Spin: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const them = m.at("them", 6);
  const spun = m.at("spun", 12);
  const times = m.at("times", 30);
  const each = m.at("each", 50);
  const inches = m.at("inches", 70);
  const coated = m.at("coated", 90);
  const rusty = m.at("rusty", 100);
  const oxide = m.at("oxide", 118);
  // the stack winds up on "spun" (no instant jump in speed)
  let spin = 0;
  for (let x = 0; x < f; x++) spin += 0.15 + 0.35 * k01(x, spun, 14);
  const blurK = k01(f, spun, 12) * (1 - 0.6 * k01(f, coated, 16));
  const sweep = k01(f, rusty, 30);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ROOM} floor={false} bloom={0.6} dof={0.35} blur={1} light={1} threshold={0.94} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={calmKeys(p, m.at, undefined, 40)} seed="v1322-spin" drift={0.012} />
        <Focus at={[0.04, TY, 0.04]} range={1.2} />
        <directionalLight position={[3, 5, 4]} intensity={1.5 + 0.5 * pulse(f, oxide + 6, 14)} color="#fff1dc" castShadow />
        <pointLight position={[0.8, 1.2, 1.0]} intensity={4} color="#cfe3ff" />
        <Drive f={f} spin={spin} cabinet={false} armY={0.05} cabHit={spun} hit={each} />
        {/* the speed blur: a fading arc of light trailing round the spinning top disk */}
        {blurK > 0.02 && (
          <group position={[0, TY + RAMAC.thick / 2 + 0.002, 0]} rotation-y={spin}>
            {[0, 1, 2, 3, 4].map((i) => (
              <mesh key={i} rotation-x={-Math.PI / 2} rotation-z={i * 0.18} material={glow("#ffe9d0", 0.16 * blurK * (1 - i / 5))}>
                <ringGeometry args={[0.07, RAMAC.r - 0.01, 48, 1, 0, 0.9]} />
              </mesh>
            ))}
          </group>
        )}
        {/* the rim of the top disk lights on "each" */}
        {f >= each - 2 && <mesh position={[0, TY, 0]} material={glow(TECH.amber, 0.5 * pulse(f, each + 8, 16) + 0.15 * k01(f, each, 8))}><cylinderGeometry args={[RAMAC.r + 0.006, RAMAC.r + 0.006, RAMAC.thick * 1.6, 64, 1, true]} /></mesh>}
        {/* the light band across the coating on "rusty" */}
        {sweep > 0.01 && sweep < 0.99 && (
          <mesh position={[-RAMAC.r + 2 * RAMAC.r * sweep, TY + RAMAC.thick / 2 + 0.003, 0]} rotation-x={-Math.PI / 2} material={glow("#ffd0a0", 0.35 * Math.sin(Math.PI * sweep))}>
            <planeGeometry args={[0.06, 2 * Math.sqrt(Math.max(0.0001, RAMAC.r * RAMAC.r - (-RAMAC.r + 2 * RAMAC.r * sweep) ** 2))]} />
          </mesh>
        )}
        {f >= inches - 2 && <Bracket3D from={[-RAMAC.r, TY + 0.03, 0.06]} to={[RAMAC.r, TY + 0.03, 0.06]} side={[0, 1, 0]} start={inches} color={TECH.amber} />}
        {fig.disks && <FigLabel3D fig={fig.disks} caption="disks" at={[0.3, TY + 0.03, 0.3]} start={Math.max(0, them - 10)} count={10} px={96} color={TECH.amber} end={times - 10} />}
        {fig.rpm && <FigLabel3D fig={fig.rpm} caption="turns a minute" at={[-0.3, TY + 0.02, 0.35]} start={times - 8} count={14} px={96} color={TECH.cyan} end={inches} />}
        {fig.width && <FigLabel3D fig={fig.width} caption="inches across" at={[0, TY + 0.03, 0.34]} start={inches + 6} count={10} px={96} color={TECH.amber} end={coated + 10} />}
      </Stage3D>
    </Freeze>
  );
};
export default Spin;
