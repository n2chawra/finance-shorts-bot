// Drop: "At about {fact3} miles up, the rocket pack drops out of the shell with the rover tucked beneath it and fires."
// Under the open backshell (medium on "shellLow"), the parachute above. "about": the altimeter tag shows the height;
// "rocket": the rocket pack's rim lights inside the shell; "drops" (medium, following): it falls clear out of the
// shell; "shell": the shell and parachute drift away above; "rover": the rover under it lights; "tucked": its wheels
// fold out of the tucked pose; "fires" (close on the thrusters): all eight thrusters ignite at once.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Aeroshell, Camera3D, FigLabel3D, Focus, MARS_SKY, MarsGround, Parachute, Stage3D, TECH } from "../../three/index";
import { ANCH, camKeys, Crane, k01, RecTag } from "./props";

/** the fall ends with the stage near y -5.6: the "fires" close frames it there, whole */
const DROP_ANCH = { ...ANCH, ring: { look: [0, -6.4, 0] as [number, number, number], dir: [1, -0.1, 0.85] as [number, number, number], d: 26 } };

type Params = { fig?: { altitude?: string } };

const Drop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const about = m.at("about", 4);
  const miles = m.at("miles", 20);
  const rocket = m.at("rocket", 30);
  const drops = m.at("drops", 40);
  const shell = m.at("shell", 52);
  const rover = m.at("rover", 62);
  const tucked = m.at("tucked", 70);
  const fires = m.at("fires", 90);
  const fall = k01(f, drops, 40, (t) => t * t);
  const away = k01(f, shell, 40);
  const stageY = 0.4 - 6 * fall;
  const shellY = 6 * away;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={MARS_SKY} floor={false} bloom={0.55} dof={0.3} blur={1} light={1} threshold={0.95} fog={{ color: "#c99272", near: 40, far: 180 }} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={camKeys(p, m.at, DROP_ANCH)} seed="v1321-drop" />
        <Focus at={[0, stageY - 1, 0]} range={8} />
        <directionalLight position={[8, 12, 5]} intensity={1.6} color="#ffe6c8" />
        <group position={[0, -15 + 3 * fall, 0]}><MarsGround seed="descent" rocks={0} size={600} /></group>
        <group position={[0.8 * away, shellY, 0]} rotation-z={0.15 * away + 0.05 * Math.sin(Math.max(0, f - miles) / 4) * (1 - k01(f, miles + 10, 14)) * (f >= miles ? 1 : 0)}>
          <Aeroshell shieldOff={1} open={1} f={f} hit={miles} />
          <group position={[0, 11.7, 0]}><Parachute open={1} f={f} to={[0, -9, 0]} r={5.5} /></group>
        </group>
        <Crane f={f} hit={[rocket, fires]} roverHit={[rover, tucked]} stageAt={[0, stageY, 0]} rope={0.05} roverAt={[0, stageY - 2.35 + 0.18 * (1 - k01(f, tucked, 14)), 0]} fold={1 - k01(f, tucked, 14)}
          fire={k01(f, fires, 5)} plume={2.2} stageLit={k01(f, rocket, 6) * (1 - k01(f, fires, 10))} roverLit={k01(f, rover, 6) * (1 - k01(f, fires, 10))} />
        {fig.altitude && <FigLabel3D fig={fig.altitude} caption="miles up" at={[2.4, -1.6, 1.4]} start={about} count={14} px={100} color={TECH.white} end={drops + 4} />}
      </Stage3D>
    </Freeze>
  );
};
export default Drop;
