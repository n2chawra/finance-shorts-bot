// Loop: "Wafer saw or chip tester next? Now you know where the light comes from."
// The dark studio, wide: "Wafer": a wafer saw's blade spins on the left; "tester": a chip tester's probe arm taps
// down on the right; "next": both fade as the camera glides back to the chip; "now": the chip lights; "light":
// the violet bar sweeps across it as in the first frame; "comes": a drop crosses the chamber behind it, the
// camera settling on the hook's opening framing (the loop).
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, glow, Label3D, mat, Stage3D, TECH } from "../../three/index";
import { BACK, Catcher, Chamber, ChipOnPedestal, Collector, k01, Nozzle, q, Stream, Sweep } from "./Parts";
import { CHIP_AT, OPEN_DIR, OPEN_LOOK } from "./Hook";

const Saw: React.FC<{ spin: number; o: number }> = ({ spin, o }) => (
  <group position={[-0.75, 1.2, 4.6]} scale={0.6}>
    <Block size={[1.4, 0.5, 1.0]} preset="brushed" color="#6f7784" position={[0, -0.6, 0]} />
    <group rotation-z={spin}>
      <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#c7ccd6")}>
        <cylinderGeometry args={[0.6, 0.6, 0.03, 48]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.02]} material={mat("glossy")}>
        <cylinderGeometry args={[0.14, 0.14, 0.04, 24]} />
      </mesh>
      {Array.from({ length: 24 }, (_, i) => (
        <mesh key={i} rotation-z={(i / 24) * Math.PI * 2} position={[Math.cos((i / 24) * Math.PI * 2) * 0.63, Math.sin((i / 24) * Math.PI * 2) * 0.63, 0]}
          material={glow(TECH.cyan, q(0.4 + 0.5 * o))}>
          <boxGeometry args={[0.08, 0.05, 0.035]} />
        </mesh>
      ))}
    </group>
  </group>
);

const Tester: React.FC<{ tap: number; o: number }> = ({ tap, o }) => (
  <group position={[1.75, 0, 4.6]} scale={0.6}>
    <Block size={[1.4, 0.3, 1.4]} preset="glossy" position={[0, 0.15, 0]} />
    <Block size={[0.15, 2.0, 0.15]} preset="brushed" position={[0.6, 1.2, 0]} />
    <group position={[0, 2.1 - 0.5 * tap, 0]}>
      <Block size={[1.2, 0.12, 0.12]} preset="brushed" position={[0.05, 0, 0]} />
      <mesh position={[-0.5, -0.25, 0]} material={glow(TECH.amber, q(0.3 + 0.6 * o))}>
        <coneGeometry args={[0.06, 0.4, 12]} />
      </mesh>
    </group>
  </group>
);

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wafer = m.at("wafer", 2);
  const tester = m.at("tester", 14);
  const next = m.at("next", 24);
  const now = m.at("now", 34);
  const light = m.at("light", 50);
  const comes = m.at("comes", 58);
  const end = Math.max(m.end, comes + 16);
  const fade = 1 - k01(f, next, 14);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.4, 1.3, 4.4], dir: [0.05, 0.3, 0.95], from: 9.8, to: 9.2, dur: Math.max(10, next), fov: 40 },
    { at: next, move: "push", look: OPEN_LOOK, dir: OPEN_DIR, to: 4.0, dur: Math.max(12, light - next) },
    { at: light, move: "push", look: OPEN_LOOK, dir: OPEN_DIR, to: 3.2, dur: Math.max(10, end - light) },
  ]);
  const tap = f >= tester ? Math.abs(Math.sin((f - tester) * 0.25)) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={8} fog={{ color: "#05070f", near: 12, far: 34 }}>
        <Camera3D keys={keys} seed="v2921-loop" />
        <Chamber lit={0.3} />
        <Nozzle lit={0.4} />
        <Catcher />
        <Collector lit={0.2} />
        <Stream phase={f * 0.06} from={1} />
        {fade > 0.02 && f >= wafer && <Saw spin={f * 0.4} o={fade * k01(f, wafer, 8)} />}
        {fade > 0.02 && f >= tester && <Tester tap={tap} o={fade * k01(f, tester, 8)} />}
        <ChipOnPedestal position={CHIP_AT} lit={0.4 + 0.6 * k01(f, now, 10)} />
        {f >= light - 20 && <Sweep at={[CHIP_AT[0], 0.92, CHIP_AT[2]]} k={((f - light + 20) % 40) / 40} />}
        {f < next + 4 && <Label3D at={[-0.75, 1.7, 4.6]} offset={[0, 0.4, 0.2]} text="wafer saw" start={wafer + 2} end={next + 4} px={56} color={TECH.cyan} align="center" />}
        {f < next + 4 && <Label3D at={[1.75, 1.5, 4.6]} offset={[0, 0.4, 0.2]} text="chip tester" start={tester + 2} end={next + 4} px={56} color={TECH.amber} align="center" />}
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
