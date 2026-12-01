// Plasma: "Then a far stronger laser blasts the pancake into plasma, a glowing cloud of charged tin."
// Close on the flat disc over the collector; "then": a thick beam line lights below it; "stronger": its 'main
// pulse' label; "laser": the bright pulse races up; "blasts" (medium): it hits, the disc bursts with a flash and
// a shake; "plasma": a violet-white ball swells where the disc was; "glowing": brighter, labelled; "charged":
// sparks of tin fly out.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, Beam, C, Chamber, Collector, Drop, k01, LaserPort, PLASMA, PlasmaBall, Pulse, q, Sparks } from "./Parts";

const Plasma: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const then = m.at("then", 2);
  const stronger = m.at("stronger", 10);
  const laser = m.at("pulse", 18);
  const blasts = m.at("blasts", 26);
  const plasma = m.at("plasma", 40);
  const glowing = m.at("glowing", 52);
  const charged = m.at("tin", 64);
  const end = Math.max(m.end, charged + 24);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, C[1] - 0.5, 0], dir: [-0.3, 0.55, 0.78], from: 3.0, to: 2.7, dur: Math.max(10, blasts), fov: 40 },
    { at: blasts, move: "pullback", look: C, dir: [-0.2, 0.2, 0.96], to: 4.4, dur: Math.max(10, glowing - blasts) },
    { at: glowing, move: "orbit", center: C, radius: 4.4, height: C[1] + 0.9, from: -0.2, to: 0.15, dur: Math.max(12, end - glowing) },
  ]);
  const hit = f >= blasts;
  const shake = hit && f < blasts + 10 ? 0.04 * Math.sin((f - blasts) * 3) * (1 - (f - blasts) / 10) : 0;
  const flash = hit && f < blasts + 8 ? 1 - (f - blasts) / 8 : 0;
  const swell = hit ? 0.35 * k01(f, blasts, 8) + 0.65 * k01(f, plasma, 14) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1.1} dof={0} blur={1} shadowBox={6} fog={{ color: "#05070f", near: 8, far: 28 }}>
        <Camera3D keys={keys} seed="v2921-plasma" />
        <group position={[shake, 0, 0]}>
          <Chamber lit={0.25 + 0.4 * swell} />
          <Collector lit={0.15 + 0.85 * swell} />
          <LaserPort lit={k01(f, then, 6)} />
          <Beam o={hit ? 0.45 * (1 - k01(f, blasts + 6, 10)) : 0.35 * k01(f, then, 8)} w={0.035} color="#ff3b3b" />
          <Pulse k={(f - laser) / Math.max(4, blasts - laser)} w={0.08} color="#ff5a3a" />
          {!hit && <Drop position={C} r={0.11} flat={1} />}
          {flash > 0 && (
            <mesh position={C} material={glow("#ffffff", q(flash))}>
              <sphereGeometry args={[0.35, 24, 16]} />
            </mesh>
          )}
          <PlasmaBall k={swell + 0.15 * k01(f, glowing, 10)} beat={Math.sin(f * 0.6)} />
          <Sparks k={(f - charged) / 24} n={48} seed="v2921-sparks" />
          <Sparks k={(f - blasts) / 16} n={20} seed="v2921-burst" />
        </group>
        <Label3D at={[0, C[1] - 0.8, 0]} offset={[-0.9, 0.1, 0.3]} text="main pulse" sub="far stronger" start={stronger} end={blasts + 4} px={56} color="#ff8a6d" align="center" />
        <Label3D at={C} offset={[0.9, 0.9, 0.3]} text="plasma" sub="charged tin" start={glowing} px={60} color={PLASMA} align="center" />
        <Label3D at={[0, C[1] + 2.4, 0]} offset={[0, 0.3, 0.3]} text="tin plasma" start={plasma} end={glowing} px={52} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Plasma;
