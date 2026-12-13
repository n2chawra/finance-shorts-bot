// Touch: "Its wheels touch down at just {fact2} miles an hour, and cutters snap the ropes."
// At ground level beside the rover's wheels (medium on "wheels"), the ropes running up out of frame. "wheels": the six
// wheels come down into frame; "touch": they press into the dirt with a puff of dust; "down": the body settles on its
// legs; "just": the speed tag on the rover's side counts to its figure; "hour" (close on the front wheels); "cutters":
// small flashes where each rope ties to the deck; "snap": the ropes go slack; "ropes": they fall onto the deck.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, DustBlast, FigLabel3D, Focus, glow, MARS_SKY, MarsGround, ROVER_ROPE_AT, Stage3D, TECH } from "../../three/index";
import { camKeys, Crane, k01, pulse, RecTag, ROPE } from "./props";

type Params = { fig?: { speed?: string } };

const Touch: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const wheels = m.at("wheels", 2);
  const touch = m.at("touch", 12);
  const down = m.at("down", 20);
  const just = m.at("just", 28);
  const miles = m.at("miles", 50);
  const cutters = m.at("cutters", 70);
  const snap = m.at("snap", 80);
  const ropes = m.at("ropes", 88);
  const roverY = 1.0 * (1 - k01(f, wheels - 6, Math.max(10, touch - wheels + 6), (t) => 1 - (1 - t) * (1 - t)));
  const settle = k01(f, down, 8) - 0.4 * k01(f, down + 8, 10) + 0.25 * Math.sin(Math.max(0, f - miles) / 3) * (f >= miles ? 1 - k01(f, miles, 20) : 0);
  const slack = k01(f, snap, 6);
  const cut = k01(f, ropes, 14);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={MARS_SKY} floor={false} bloom={0.6} dof={0.3} blur={1} light={1} threshold={0.9} fog={{ color: "#c99272", near: 30, far: 160 }} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1321-touch" />
        <Focus at={[0.8, 0.5, 0.8]} range={4} />
        <directionalLight position={[8, 12, 5]} intensity={1.6} color="#ffe6c8" castShadow />
        <MarsGround seed="jezero" />
        <DustBlast k={0.5 * pulse(f, touch + 8, 24)} t={f} reach={2.5} n={40} seed="td" />
        <DustBlast k={0.3} t={f} reach={7} seed="tb" />
        <Crane f={f} hit={snap} roverHit={[touch, down, miles, snap]} rope={ROPE} roverAt={[0, roverY, 0]} settle={settle} slack={slack} cut={cut} fire={1} />
        {ROVER_ROPE_AT.map((t, i) => {
          const k = pulse(f, cutters + 2 + i * 2, 6);
          return k > 0.02 ? <mesh key={i} position={[t[0], t[1] + roverY + 0.05, t[2]]} scale={0.06 + 0.14 * k} material={glow("#ffd27a", k)}><sphereGeometry args={[1, 12, 8]} /></mesh> : null;
        })}
        {fig.speed && <FigLabel3D fig={fig.speed} caption="miles an hour" at={[1.8, 1.5, 1.6]} start={just} count={14} px={100} color={TECH.cyan} end={cutters + 4} />}
      </Stage3D>
    </Freeze>
  );
};
export default Touch;
