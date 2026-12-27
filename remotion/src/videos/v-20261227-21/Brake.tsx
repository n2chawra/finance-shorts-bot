// Brake: "That machine lets the cable run, but fights every foot of it."
// The engine room under the deck. "lets": the engine's crosshead starts sliding along its rails toward the cylinder,
// letting cable out. "cable" (medium on the engine): the reeving glows. "run": the sheaves spin and dots of cable run
// off them up toward the deck. "fights" (close on the pull meter by the rails): its needle climbs as an amber arc
// fills. "foot": the marks on the rail light one by one as the crosshead passes, ever closer together: it slows.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Dots3D, Focus, glow, paintedMetal } from "../../three/index";
import { camKeys, Engine, ENG, ENG_A, EngineRoom, engPoint, flowDots, IllTag, k01, METER_FACE, SET_MARK, SetDial } from "./props";

/** The crosshead's stroke through the brake (fast, then slowing): 0 out .. 1 in. */
export const brakeStroke = (f: number, lets: number) => 0.12 + 0.42 * (1 - Math.exp(-Math.max(0, f - lets + 4) / 34));
const crossX = (st: number) => ENG.crossMin + ENG.travel * (1 - st);

const Brake: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const lets = m.at("lets", 26);
  const cable = m.at("cable", 35);
  const run = m.at("run", 46);
  const fights = m.at("fights", 70);
  const foot = m.at("foot", 89);
  const st = brakeStroke(f, lets);
  const xc = crossX(st);
  const runK = k01(f, run, 8);
  const meter = 0.08 + 0.72 * k01(f, fights, 22);
  const lead: [number, number, number][] = [engPoint("fixedSheaves"), engPoint("fairlead"), [engPoint("leadOut")[0], 5.6, engPoint("leadOut")[2]]];
  // rail marks every half metre along the crosshead's travel, lit once the crosshead has passed them
  const marks = Array.from({ length: 11 }, (_, i) => ENG.crossMin + ENG.travel - i * 0.5);
  const footK = k01(f, foot, 6);
  return (
    <EngineRoom f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, { ...ENG_A, side: { look: [4.6, 1.0, 0.6], dir: [0.12, 0.32, 1], d: 12 } })} seed="v2721-brake" />
      <Focus at={f < fights ? ENG_A.engine!.look : METER_FACE} range={f < fights ? 8 : 2.5} />
      <Engine f={f} stroke={st} cableLit={0.25 + 0.75 * k01(f, cable, 8)} meter={meter} meterLit={k01(f, fights, 10)} hit={[lets, run]} />
      <SetDial needle={SET_MARK} lit={0.2} />
      {runK > 0.02 && <Dots3D points={flowDots(lead, f, 16, 0.06)} color="#bff3ff" size={0.09} bright={1.5} show={runK} />}
      {marks.map((x, i) => {
        const passed = xc <= x + 0.02;
        const hot = passed && f >= foot - 10 ? 0.5 + 0.5 * footK : passed ? 0.35 : 0;
        return (
          <mesh key={i} position={[x, 0.47, 1.72]} material={hot > 0 ? glow("#ffb340", Math.round(hot * 10) / 10) : paintedMetal("#d6b12a")}>
            <boxGeometry args={[0.05, 0.03, 0.34]} />
          </mesh>
        );
      })}
    </EngineRoom>
  );
};
export default Brake;
