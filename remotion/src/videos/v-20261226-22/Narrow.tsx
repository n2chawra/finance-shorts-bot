// Narrow: "but swept back to {fact4} feet, it slices through the air near the speed of sound."
// High above the clouds, the jet at speed with the span tape still strung between its wingtips. "swept": the wings
// sweep back and the tape shortens with them; "feet": the shorter span's figure lands on the tape; "slices" (close on
// the front half): the jet punches forward, air streaming tight along its body; "sound": a pale shock cone forms round
// the nose.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, Dots3D, FigLabel3D, Focus, GlowLine, TECH, xray, type CamAnchor, type V3 } from "../../three/index";
import { SpanTape } from "../../three/Tomcat";
import { A, camKeys, IllTag, Jet, k01, lerp, SkyStage, tomcatPoint } from "./props";

type Params = { fig?: { span?: string } };

const AN: Record<string, CamAnchor> = {
  ...A,
  high: { look: [-2.6, 0.2, 0.4], dir: [-0.55, 1, 0.5], d: 48 },
  front: { look: [3.2, 0.5, 0.3], dir: [0.35, 0.9, 0.75], d: 44 },
};

const Narrow: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const swept = m.at("swept", 8);
  const feet = m.at("feet", 45);
  const slices = m.at("slices", 65);
  const air0 = m.at("air", 90);
  const sound = m.at("sound", 115);
  const sweep = lerp(20, 68, k01(f, swept, 30));
  const tL = tomcatPoint("tipL", sweep), tR = tomcatPoint("tipR", sweep);
  const mid: V3 = [(tL[0] + tR[0]) / 2, 0.6, 0];
  const air = k01(f, slices, 8);
  const lines = k01(f, air0, 8);
  const lunge = 0;
  const cone = k01(f, sound - 2, 10);
  const streams: [number, number][] = [[1.3, 0], [0.3, 3.2], [0.3, -3.2], [-0.9, 1.6], [-0.9, -1.6]];
  return (
    <SkyStage f={f} speed={1.4 + 2.2 * air} overlay={<><IllTag /><SourceLine p={p} y={250} /></>}>
      <Camera3D keys={camKeys(p, AN)} seed="v2622-narrow" />
      <Focus at={f < slices ? AN.high!.look : AN.front!.look} range={20} />
      <Jet f={f} at={[lunge, 0, 0]} sweep={sweep} burn={0.6 + 0.4 * air} gear={0} hit={[swept, slices, sound]} pitch={0.005 * Math.sin(f / 9)}>
        <SpanTape a={tL} b={tR} k={1} w={0.3} tick={1} f={f} hit={[feet]} lit={0.6 * (1 - k01(f, slices + 20, 20)) + 0.2} />
        {/* the air split by the nose and streaming tight along the body: dashed glowing lines that run back fast */}
        {streams.map(([y, z], i) => (
          <GlowLine key={i} points={[[13, y * 0.4, z * 0.2], [9.5, y * 0.8, z * 0.7], [4, y, z], [-4, y, z * 1.1], [-15, y, z * 1.2]]} color="#dff3ff" width={4}
            k={k01(f, slices - 2 + i * 2, 12)} dashed dash={1.6} gap={1.1} flow={f * 0.9} opacity={0.35 + 0.45 * lines} />
        ))}
        {/* the vapour cone near the speed of sound: a bell of condensed air flaring back from the canopy over the
            wings, dots of mist streaming off its rim */}
        {cone > 0.02 && (
          <group>
            <mesh position={[2.6, 0.3, 0]} rotation-z={-Math.PI / 2} scale={[0.4 + 0.6 * cone, 1, 0.4 + 0.6 * cone]} material={xray("#f2f8ff", 0.45 + 0.5 * cone)}>
              <coneGeometry args={[3.4, 4.6, 48, 1, true]} />
            </mesh>
            <Dots3D points={Array.from({ length: 70 }, (_, i) => {
              const a = (i / 70) * Math.PI * 2, u = ((i * 0.137 + f * 0.06) % 1);
              const r = (0.4 + 0.6 * cone) * 3.4 * (1 + 0.15 * u);
              return [0.3 - u * 3.2, 0.3 + r * Math.sin(a), r * Math.cos(a)] as V3;
            })} color="#f4faff" size={0.18} bright={1.3} />
          </group>
        )}
      </Jet>
      {fig.span && <FigLabel3D fig={fig.span} caption="feet across" at={[mid[0] + lunge, 2.4, mid[2]]} start={feet} count={14} end={slices + 20} px={96} color={TECH.amber} />}
    </SkyStage>
  );
};
export default Narrow;
