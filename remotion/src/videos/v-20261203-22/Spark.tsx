// Spark: "So a smaller fan of wires went up. A huge spark fed it, and out went a radio wave."
// The rebuilt Poldhu station (wide): "smaller": two masts rise beside the hut; "fan": a rope runs between their tops;
// "wires": a fan of wires draws down to the hut; "went": the camera drops into the hut; "huge": the brass balls glint;
// "spark" (close): a spark cracks between them; "fed": the pulse climbs the wire up into the fan; "out": the camera
// follows it out; "radio": rings spread from the fan; "wave" (wide): they roll out over the sea.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, glow, Label3D, mat, Ocean, SagWire, SparkGap, Stage3D, TECH, type V3 } from "../../three/index";
import { DUSK, k01, Planks } from "./props";

const MX = 3, MH = 6, MZ = -4; // the two masts: x = ±MX, height MH, standing at z = MZ

const Spark: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const smaller = m.at("smaller", 0);
  const fan = m.at("fan", 8);
  const wires = m.at("wires", 14);
  const went = m.at("went", 22);
  const huge = m.at("huge", 34);
  const spark = m.at("spark", 40);
  const fed = m.at("fed", 48);
  const out = m.at("out", 56);
  const radio = m.at("radio", 66);
  const wave = m.at("wave", 72);
  const end = Math.max(m.end, wave + 18);
  const rise = k01(f, smaller, Math.max(8, fan - smaller));
  const rope = k01(f, fan, 8);
  const nW = Math.round(30 * k01(f, wires, 12));
  const hub: V3 = [0, 3.1, MZ + 3.6];
  const fire = f >= spark ? 0.6 + 0.4 * Math.abs(Math.sin(f / 1.7)) : 0;
  const climb = f >= fed ? k01(f, fed, Math.max(8, out - fed), (t) => t) : -1;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 3.2, MZ + 1], dir: [0.35, 0.2, 0.92], from: 15, to: 13.5, dur: Math.max(10, went), fov: 42 },
    { at: went, move: "push", look: [0, 1.4, MZ + 4], dir: [0.4, 0.25, 0.88], to: 3.8, dur: Math.max(10, spark - went) },
    { at: spark, move: "push", look: [0, 1.5, MZ + 4], dir: [0.3, 0.15, 0.94], to: 2.3, dur: Math.max(10, fed - spark) },
    { at: out, move: "pullback", look: [0, 4, MZ], dir: [0.35, 0.35, 0.87], to: 19, dur: Math.max(10, end - out) },
  ]);
  const rings = f >= radio ? Array.from({ length: 4 }, (_, i) => ((f - radio) / 40 + i / 4) % 1) : [];
  const topL: V3 = [-MX, MH * rise, MZ], topR: V3 = [MX, MH * rise, MZ];
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DUSK} floor={false} bloom={1} dof={0} blur={1} shadowBox={10} fog={{ color: "#120c16", near: 14, far: 44 }}>
        <Camera3D keys={keys} seed="v120322-spark" />
        <Ocean frame={f} size={90} segments={90} color="#2a3550" waves={{ amp: 0.08, length: 4, speed: 0.03 }} y={-2.2} />
        <Block size={[12, 2.2, 12]} preset="clay" color="#3f5a34" position={[0, -1.1, -2]} />
        {/* the masts and the rope between their tops */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * MX, (MH * rise) / 2, MZ]} scale={[1, Math.max(0.02, rise), 1]} material={mat("clay", "#6b4526")}><cylinderGeometry args={[0.07, 0.11, MH, 10]} /></mesh>
        ))}
        {rope > 0 && <SagWire a={topL} b={[topL[0] + (topR[0] - topL[0]) * rope, MH * rise, MZ]} sag={0.3 * rope} r={0.02} />}
        {Array.from({ length: nW }, (_, i) => {
          const x = -MX * 0.85 + (2 * MX * 0.85 * i) / 29;
          return <SagWire key={i} a={[x, MH - 0.3, MZ]} b={hub} sag={0.1} r={0.008} lit={k01(f, radio, 8) * 0.6} />;
        })}
        {/* the station hut, cut open on the near side */}
        <group position={[0, 0, MZ + 4]}>
          <Block size={[3.2, 2.6, 0.1]} preset="clay" color="#4e3a2c" position={[0, 1.3, -1.2]} />
          <Planks w={3.2} h={2.6} position={[0, 1.3, -1.14]} />
          <Block size={[3.4, 0.12, 2.6]} preset="clay" color="#3a2a20" position={[0, 2.66, 0]} />
          <Block size={[1.8, 0.08, 0.9]} preset="clay" color="#6b4a2e" position={[0, 0.65, 0]} />
          <SparkGap fire={fire} t={f} gap={0.5} position={[0, 1.55, 0]} />
          <mesh position={[0, 1.55, 0]} material={glow(TECH.amber, 0.35 * k01(f, huge, 6) * (1 - k01(f, spark, 4)))}><sphereGeometry args={[0.45, 14, 10]} /></mesh>
          {f >= spark && f < spark + 8 && <pointLight position={[0, 1.6, 0.5]} intensity={30 * (1 - (f - spark) / 8)} distance={8} color="#cfe8ff" />}
          <SagWire a={[0.25, 1.55, 0]} b={[0, 3.1, -0.4]} sag={0.05} lit={k01(f, fed, 6)} pulse={climb >= 0 && climb < 0.5 ? climb * 2 : -1} />
        </group>
        {climb >= 0.5 && <mesh position={[hub[0], hub[1] + (MH - 0.3 - hub[1]) * (climb - 0.5) * 2, hub[2] - (hub[2] - MZ) * (climb - 0.5) * 2]} material={glow("#ffffff", 1)}><sphereGeometry args={[0.08, 10, 8]} /></mesh>}
        {rings.map((r, i) => (
          <mesh key={i} position={[0, MH - 1, MZ]} rotation-x={Math.PI / 2} material={glow(TECH.amber, 0.8 * (1 - r))}>
            <torusGeometry args={[2 + r * 16, 0.05, 6, 96]} />
          </mesh>
        ))}
        <Label3D at={[0, 1.55, MZ + 4]} offset={[0.5, 0.55, 0.2]} text="spark gap" start={spark + 2} end={out} px={58} color={TECH.cyan} align="center" />
        <Label3D at={[MX, MH * 0.7, MZ]} offset={[0.4, 0.6, 0.2]} text="smaller fan" start={wires} end={went} px={58} color={TECH.white} align="center" />
        <Label3D at={[0, MH, MZ]} offset={[1.4, 2.2, 0]} text="radio wave" start={wave} end={end + 10} px={60} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Spark;
