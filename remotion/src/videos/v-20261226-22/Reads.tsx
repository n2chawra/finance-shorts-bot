// Reads: "It reads the jet's height and its Mach number, its speed measured against sound's,"
// Dusk over the clouds, close on the nose and its air data probe. "reads": air streams into the probe; "height": an
// altimeter dial beside the computer swings up; "Mach" (medium on the computer): a Mach dial beside it swings;
// "speed": its needle climbs to the red mark for the speed of sound as the air into the probe thickens; "sound's":
// both dials feed glowing lines into the computer box, its face lit.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GDial, GlowLine, Label3D, TECH, type CamAnchor, type V3 } from "../../three/index";
import { A, Airflow, camKeys, IllTag, Jet, k01, SkyStage, TOMCAT } from "./props";

const C = TOMCAT.cadc;
const R: V3 = [0.73, 0, -0.69];
const add = (a: V3, b: V3, k: number, up: number): V3 => [a[0] + b[0] * k, a[1] + up, a[2] + b[2] * k];
const ALT = add(C, R, -0.55, 0.62), MACH = add(C, R, 0.45, 0.62);
const FACE = Math.atan2(0.8, 0.85);

/** frame 0: the nose, its probe and the cockpit with the computer behind it in one shot (the air's path is readable) */
const AN: Record<string, CamAnchor> = { ...A, nose: { look: [6.9, 0.55, 0.1], dir: [0.55, 0.45, 1], d: 40 } };
/** the probe's tip to the computer: the reading travelling back along the nose */
const PATH: V3[] = [[10.3, 0.03, 0], [9.0, 0.2, 0.05], [6.6, 0.55, 0.08], [4.6, 0.8, 0.05], [C[0] + 0.15, C[1] + 0.05, C[2]]];

const Reads: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const reads = m.at("reads", 14);
  const height = m.at("height", 36);
  const mach = m.at("mach", 52);
  const speed = m.at("speed", 80);
  const sounds = m.at("sounds", 117);
  const alt = 0.1 + 0.6 * k01(f, height, 16) + 0.03 * Math.sin(f / 7);
  const mn = 0.05 + 0.35 * k01(f, mach, 14) + 0.35 * k01(f, speed, 20) + 0.02 * Math.sin(f / 5);
  const feed = k01(f, sounds, 12);
  const dials = k01(f, height - 6, 8);
  return (
    <SkyStage f={f} dusk speed={1.6} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, AN)} seed="v2622-reads" />
      <Focus at={f < mach ? AN.nose!.look : A.cadc!.look} range={f < mach ? 12 : 3} />
      <Jet f={f} sweep={48} ghost={0.9} cadc={0.35 + 0.65 * feed} burn={0.4} gear={0} hit={[reads, sounds]} pitch={0.004 * Math.sin(f / 13)}>
        <Airflow f={f} from={[14.5, 0.03, 0]} to={[10.3, 0.03, 0]} spread={0.35} n={40 + 30 * Math.round(k01(f, speed, 10))} k={k01(f, reads - 8, 8)} speed={1 / 12} seed="probe" size={0.09} />
        <GlowLine points={PATH} color={TECH.cyan} width={6} k={k01(f, reads + 4, 16)} dashed flow={f * 0.06} />
        <group scale={dials}>
          <GDial position={ALT} rotation-y={FACE} r={0.2} k={alt} f={f} hit={[height]} color={TECH.cyan} />
          <GDial position={MACH} rotation-y={FACE} r={0.2} k={mn} f={f} hit={[mach, speed]} color={TECH.amber} />
        </group>
        <GlowLine points={[ALT, [C[0], C[1] + 0.3, C[2]], [C[0], C[1] + 0.1, C[2]]]} color={TOMCAT.colors.cadc} width={5} k={feed} dashed flow={f * 0.04} />
        <GlowLine points={[MACH, [C[0], C[1] + 0.3, C[2]], [C[0], C[1] + 0.1, C[2]]]} color={TOMCAT.colors.cadc} width={5} k={feed} dashed flow={f * 0.04} />
      </Jet>
      <Label3D at={[10.6, 0.03, 0]} offset={[0.2, 1.6, 0.6]} text="AIR IN" sub="the nose probe" start={reads + 2} end={mach} px={52} color={TECH.cyan} dot={0.03} />
      <Label3D at={ALT} offset={[-0.25, 0.4, 0.2]} text="HEIGHT" start={height + 2} px={46} color={TECH.cyan} dot={0.02} />
      <Label3D at={MACH} offset={[0.25, 0.4, -0.2]} text="MACH" sub={f >= speed ? "speed of sound" : undefined} start={mach + 2} px={46} color={TECH.amber} dot={0.02} />
    </SkyStage>
  );
};
export default Reads;
