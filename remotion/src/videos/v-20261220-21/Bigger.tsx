// Bigger: "Then Apple made that moving chip {fact1} larger than before, for what it calls an {fact4} improvement in low
// light, and it still keeps up." The sensor lifted out on a dark plinth, facing us (close). "Apple": it rises out of
// its stage; "moving": it slides once side to side; "chip": its pixels glow; "larger" (medium): it grows out of a ghost
// outline of the old, smaller sensor, the percent counting up on its edge plate; "before": the ghost is tagged BEFORE;
// "calls": night light rains onto it; "improvement": the low-light figure writes on; "light": its pixels fill brighter;
// "keeps": the plinth tips and the sensor slides against it, the light spot on it staying put.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BevelGeometry, Camera3D, FigLabel3D, Focus, glow, Label3D, LightSpot, mat, SensorChip, Stage3D, TECH, type V3 } from "../../three/index";
import { glide, IllTag, k01 } from "./props";

type Params = { fig?: { bigger?: string; lowlight?: string } };
const C: V3 = [0, 2.0, 0];
const W0 = 1.05;
const GROW = 1.21; // linear scale of an area about half as large again; the figure itself comes from params.fig

const Bigger: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const apple = m.at("apple", 0);
  const moving = m.at("moving", 14);
  const chip = m.at("sensor", 26);
  const larger = m.at("larger", 44);
  const before = m.at("before", 56);
  const calls = m.at("calls", 80);
  const drink = m.at("drink", 90);
  const light = m.at("light", 110);
  const keeps = m.at("keeps", 100000);
  const rise = 0.55 + 0.45 * k01(f, Math.min(apple, 4), 16, Easing.out(Easing.back(1.2)));
  const slide = 0.25 * Math.sin(Math.PI * 2 * k01(f, moving, 22));
  const grow = 1 + (GROW - 1) * k01(f, larger, 20, Easing.out(Easing.back(1.4)));
  const tipK = k01(f, keeps, 14);
  const tipA = 0.1 * Math.sin(Math.max(0, f - keeps) * 0.3) * tipK;
  const counter = -tipA * 2.2;
  const rain = k01(f, calls, 10) * (0.6 + 0.4 * k01(f, drink, 8));
  const w = W0 * grow;
  const g0 = W0 * 0.68;           // the old sensor's pixel area (what glows), drawn as the ghost
  const h0 = g0 * 0.82;
  const ghost = k01(f, chip, 10);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1} light={0.85} overlay={f < larger - 4 ? <IllTag /> : null}>
        <Camera3D keys={glide([
          { at: 0, look: [0, 1.85, 0], dir: [0.12, 0.15, 1], d: 4.2 },
          { at: larger - 4, look: [0, 1.72, 0], dir: [0.18, 0.2, 1], d: 5.0, dur: 30 },
        ])} seed="v2021-bigger" />
        <Focus at={C} range={2} />
        <group position={[0, -1.6 * (1 - rise), 0]} rotation-z={tipA}>
          <mesh position={[0, 0.72, -0.2]} material={mat("brushed", "#4b515c")}><BevelGeometry args={[2.2, 1.44, 0.6]} radius={0.05} /></mesh>
          <mesh position={[0, C[1], -0.06]} material={mat("pcbDark")}><BevelGeometry args={[W0 * GROW + 0.3, W0 * GROW * 0.82 + 0.3, 0.06]} radius={0.02} /></mesh>
          <group position={[C[0] + slide + counter, C[1], C[2]]}>
            <SensorChip w={w} lit={0.35 + 0.25 * k01(f, chip, 8) + 0.35 * k01(f, light, 12)} f={f} hit={[chip, larger, light]} bayer={0.85} />
            <LightSpot position={[0.1, 0.1, 0.05]} bright={k01(f, keeps - 4, 8)} r={0.08} />
          </group>
          {/* the old sensor's outline, ghosted on top */}
          {ghost > 0.02 && (
            <group position={[C[0], C[1], C[2] + 0.06]}>
              {([[0, h0 / 2, g0, 0.03], [0, -h0 / 2, g0, 0.03], [g0 / 2, 0, 0.03, h0], [-g0 / 2, 0, 0.03, h0]] as [number, number, number, number][]).map(([x, y, sx, sy], i) => (
                <mesh key={i} position={[x, y, 0]} material={glow("#ff5d8f", Math.round(0.9 * ghost * 10) / 10)}><boxGeometry args={[sx, sy, 0.01]} /></mesh>
              ))}
            </group>
          )}
        </group>
        {rain > 0.01 && Array.from({ length: 14 }, (_, i) => {
          const x = -1.1 + (i % 7) * 0.37 + (i > 6 ? 0.18 : 0);
          const u = (((f - calls) * 0.045 + i * 0.173) % 1);
          const y = 2.75 - 1.0 * u;
          // photons falling onto the chip: a small bright dot with a short tail, flashing as it lands
          return <group key={i} position={[x * 0.55, y, 0.35]}>
            <mesh material={glow("#fff2c4", u > 0.92 ? 1 : 0.8)}><sphereGeometry args={[u > 0.92 ? 0.05 : 0.03, 10, 8]} /></mesh>
            <mesh position={[0, 0.09, 0]} material={glow("#ffe3a3", 0.4)}><boxGeometry args={[0.012, 0.16, 0.012]} /></mesh>
          </group>;
        })}
        <Label3D at={[-g0 / 2, C[1] - h0 / 2, 0.1]} offset={[-0.2, -0.45, 0.3]} text="BEFORE" start={before} px={48} color={TECH.white} />
        {fig.bigger && <FigLabel3D fig={fig.bigger} caption="larger" at={[-0.5, 3.05, 0.4]} start={larger} count={18} px={100} color={TECH.amber} />}
        {fig.lowlight && <FigLabel3D fig={fig.lowlight} caption="low light, Apple says" at={[0.6, 3.05, 0.4]} start={drink} count={18} px={100} color={TECH.cyan} />}
      </Stage3D>
    </Freeze>
  );
};
export default Bigger;
