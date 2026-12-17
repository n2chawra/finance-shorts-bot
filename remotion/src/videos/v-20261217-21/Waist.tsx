// Waist: "Its waist turns on an electric motor, and nothing inside it says stop. Its spec sheet says: continuous."
// Same aisle, on Atlas from a little above, the whole robot from the knees up in frame. "Its": the waist shell turns
// see-through over the lit motor; "motor" (the camera eases closer, the torso still whole): the rotor spins faster and the
// torso turns with it, a cyan pointer on its chest sweeping round; "nothing": a cyan ring draws all the way round the
// joint with no end mark; "stop": an amber end mark (where a person's twist stops) flashes on the ring and the pointer
// sweeps straight past it; "sheet": the RANGE OF MOTION card; "continuous": the spec word, the ring pulsing as it turns on.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AtlasBot, Camera3D, Focus, Label3D, Stage3D, TECH, TwistArc } from "../../three/index";
import { Aisle, ATLAS_AT, BigWord, glide, Heading, IllTag, k01, PERSON_LIMIT, Punch } from "./props";

const Waist: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const its = m.at("its", 10);
  const motor = m.at("motor", 54);
  const nothing = m.at("nothing", 74);
  const stop = m.at("stop", 104);
  const cont = m.at("continuous", 161);
  const sheet = m.at("sheet", 139);
  // the torso keeps turning the whole beat (the hook left it facing front), picking up speed once the motor is named
  const aw = 0.022 * f + 2.2 * k01(f, motor, 50) + 2.6 * k01(f, stop - 20, 60);
  const spin = 0.3 * f + 14 * k01(f, motor, 70) + 10 * k01(f, stop - 20, 60);
  // the amber "human stop" mark: flashes on "stop", then dims as the pointer goes past it
  const mark = k01(f, stop, 6) * (1 - 0.65 * k01(f, stop + 22, 20));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.8}
        overlay={<><IllTag /><BigWord text="RANGE OF MOTION" k={k01(f, sheet, 12)} top={330} size={56} /><BigWord text="CONTINUOUS" k={k01(f, cont, 16)} top={440} /></>}>
        <Camera3D keys={glide([
          { at: 0, look: [0.45, 1.05, 0], dir: [0.3, 0.55, 1], d: 3.6 },
          { at: motor, look: [0.45, 1.1, 0], dir: [0.38, 0.62, 1], d: 2.7, dur: 44 },
        ])} seed="v1721-waist" />
        <Focus at={[0.45, 1.1, 0]} range={1.6} />
        <Aisle lights={0.7} />
        <Label3D at={[ATLAS_AT[0], 1.08, 0.12]} offset={[0, -0.36, 0.3]} text="ELECTRIC MOTOR" start={motor - 4} end={sheet} px={50} align="center" />
        <group position={ATLAS_AT}>
          <Punch f={f} hit={[motor, cont]} at={[0, 1.1, 0]} amount={0.035}>
            <AtlasBot waist={aw} xray={k01(f, its, 10)} spin={spin} ring={0.4 + 0.6 * Math.max(k01(f, nothing, 10), 0.5 + 0.5 * Math.sin(f / 4) * k01(f, cont, 8))} lamp={0.9}>
              <Heading len={0.3} />
            </AtlasBot>
          </Punch>
          <TwistArc angle={0.02} y={1.1} r={0.36} width={0.02} full={k01(f, nothing, 26)} />
          {mark > 0.02 && <Punch f={f} hit={stop} at={[0, 1.1, 0]} amount={0.15}><TwistArc angle={PERSON_LIMIT} y={1.1} r={0.41} width={0.004} stop={mark} color={TECH.amber} /></Punch>}
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Waist;
