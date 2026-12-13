// Thrusters: "Why not land the rocket itself? Its {fact4} thrusters are the reason, roaring at the dust below."
// The same crane from the hook (medium on "hero"). "land": the stage itself sinks low, reeling the rover up, its plumes
// blasting the dust round the rover; "itself": it climbs back to its hover; "thrusters" (close on the ring): the thrusters' rims light and the count tag lands on the
// stage; "reason": the nozzles flare one after another round the ring; "roaring": the flames lengthen; "dust" (medium,
// from the side): dust boils up off the ground under the plumes.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, DustBlast, FigLabel3D, Focus, MARS_SKY, MarsGround, Stage3D, TECH } from "../../three/index";
import { camKeys, Crane, k01, pulse, RecTag, ROPE, STAGE_Y } from "./props";

type Params = { fig?: { thrusters?: string } };

const Thrusters: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const land = m.at("land", 10);
  const rocket = m.at("rocket", 22);
  const itself = m.at("itself", 30);
  const thrusters = m.at("thrusters", 40);
  const reason = m.at("reason", 55);
  const roaring = m.at("roaring", 70);
  const dust = m.at("dust", 85);
  // "land": the real stage itself sinks toward the ground, reeling the rover up under it, and its plumes hit the dust
  // right round the rover; "itself": it climbs back to its hover and lets the rover back down.
  const sinkK = k01(f, land, 18) * (1 - k01(f, itself, 16));
  const sink = 3.4 * sinkK;
  const fireAt = (i: number) => 0.9 + 0.6 * pulse(f, reason + i * 3, 6);
  const plume = 1.8 + 1.4 * k01(f, roaring, 10);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={MARS_SKY} floor={false} bloom={0.55} dof={0.3} blur={1} light={1} threshold={0.95} fog={{ color: "#c99272", near: 30, far: 160 }} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1321-thr" />
        <Focus at={f >= thrusters && f < dust ? [0, STAGE_Y - 0.3, 0] : [0, 3.6, 0]} range={6} />
        <directionalLight position={[8, 12, 5]} intensity={1.6} color="#ffe6c8" castShadow />
        <MarsGround seed="jezero" blown={Math.max(k01(f, dust, 20), sinkK)} />
        <DustBlast k={Math.min(1, 0.45 + 0.55 * k01(f, dust, 10) + 0.55 * sinkK)} t={f} reach={6 + 4 * Math.max(k01(f, dust, 14), sinkK)} seed="th" />
        <Crane f={f} hit={[itself, thrusters, roaring]} roverHit={dust} sway={0.3 * (1 - sinkK)} stageAt={[0, STAGE_Y - sink, 0]} rope={ROPE - sink} fireAt={fireAt} plume={plume} ringLit={k01(f, thrusters, 6) * (1 - k01(f, dust, 12))} />
        {fig.thrusters && <FigLabel3D fig={fig.thrusters} caption="thrusters" at={[-0.6, STAGE_Y - 2.2, 2.2]} start={thrusters} count={12} px={104} color={TECH.amber} end={dust + 20} />}
      </Stage3D>
    </Freeze>
  );
};
export default Thrusters;
