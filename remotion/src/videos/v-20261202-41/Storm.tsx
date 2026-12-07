// Storm (3D): El Faro in Hurricane Joaquin's seas. Modes (params.mode):
//   hook   low beside the bow, the storm wall ahead with lightning; EL FARO types on; push in on the bridge and
//          its weather screen ("maps"); pull back wide with the course line glowing toward the storm ("why");
//   course the ship big in frame ploughing on, COURSE HELD; the weather screen's storm sits behind the real one,
//          OUT OF DATE; a wave sweeps the deck and an amber mark pulses on the hull over the hidden hatch;
//   dead   close on the funnel as its smoke thins, ENGINE STOPPED; pull back high as the leaning ship turns
//          broadside and a wave slams its side;
//   sink   silence on the heeled ship, the sub-boom as a wave buries the deck and it slides under, then wide
//          from high over foam;
//   loop   the question tags over the ship sailing on, ending on the hook's first framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, cue, Focus, type CamKey, type V3 } from "../../three/index";
import { AMBER, Chip, CourseLine, flash, INK, L, moments, orbit, RED, Screen, Sea, ShipAt, Stamp, StormStage, TOP } from "./world";

type Params = { mode?: string };
type Pose = { pos: V3; look: V3; fov: number };
const BOW: Pose = { pos: [-1.2, 1.9, -5.6], look: [3, 0.7, 0], fov: 50 };
const BRIDGE: Pose = { pos: [3.6, 1.6, -2.7], look: [2.4, 1.0, 0], fov: 46 };
const HIGH: Pose = { pos: [-7.5, 6.5, -11], look: [7, 0.5, 0], fov: 50 };
const SIDE: Pose = { pos: [-1.5, 1.6, -6.5], look: [1.2, 0.7, 0], fov: 50 };
const HATCH: Pose = { pos: [-0.8, 1.0, -3.6], look: [-0.4, 0.4, 0], fov: 48 };
const FUNNEL: Pose = { pos: [-5.6, 1.9, -2.6], look: [-3.6, 1.1, 0], fov: 46 };
const ABOVE: Pose = { pos: [-6, 9, -12], look: [0, 0, 0], fov: 50 };
const AFT: Pose = { pos: [-5.2, 2.5, -3.6], look: [4.5, 0.8, 0], fov: 50 };
const AFT_IN: Pose = { pos: [-2.6, 2.1, -2.6], look: [5, 0.8, 0], fov: 48 };
const BEAM_ON: Pose = { pos: [0.5, 2.0, -7.2], look: [0, 0.4, 0], fov: 50 };

const Storm: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const end = Math.max(m.end, 30);
  const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });

  // the bolts land on the words that name the storm
  const bolts = mode === "hook" ? [e("Hurricane")] : mode === "why" ? [e("ship")] : mode === "course" ? [e("date")] : mode === "loop" ? [e("storm")] : mode === "sink" ? [e("wide")] : [e("waves")];
  const bolt = flash(t, bolts);

  // the ship: heading, list, sinking, smoke and wake
  let list = 0, sink = 0, yaw = 0, smoke = 1, wake = 1, marker = 0;
  if (mode === "course") marker = cue(t, e("way"), 10);
  if (mode === "loop") marker = cue(t, e("hatch"), 8) * (1 - cue(t, e("maps"), 12));
  if (mode === "dead") {
    smoke = 1 - cue(t, e("engine"), 30);
    wake = 1 - cue(t, e("stopped"), 24);
    list = 0.16;
    yaw = -0.9 * cue(t, e("drifted"), 50);
  }
  if (mode === "sink") {
    smoke = 0; wake = 0; yaw = -0.9;
    list = 0.16 + 0.5 * cue(t, 0, e("give") + 20);
    sink = 1.6 * cue(t, e("give"), 40);
  }

  const keys: CamKey[] =
    mode === "hook" ? [k(BOW, 0), k(BOW, e("coming") - 6), k(BRIDGE, e("coming") + 12), k(BRIDGE, end + 10)] :
    mode === "why" ? [k(AFT, 0), k(AFT, e("straight") - 4), k(AFT_IN, e("straight") + 18), k(AFT_IN, end + 10)] :
    mode === "course" ? [k(SIDE, 0), k(SIDE, e("weather") - 6), k(BRIDGE, e("weather") + 12), k(BRIDGE, e("sea") - 4), k(HATCH, e("sea") + 16), k(HATCH, end + 10)] :
    mode === "dead" ? [k(FUNNEL, 0), k(FUNNEL, e("drifted") - 4), k(BEAM_ON, e("drifted") + 20), k(BEAM_ON, end + 10)] :
    mode === "sink" ? [k(BEAM_ON, 0), k(BEAM_ON, e("wide") - 2), k(ABOVE, e("wide") + 16), k(ABOVE, end + 10)] :
    [k(HIGH, 0), k(SIDE, e("storm")), k(BOW, end)];

  // a wave slams the side (dead, sink): spray over the low side
  const slam = mode === "dead" ? cue(t, e("waves"), 8) * (1 - cue(t, e("waves") + 14, 20)) : mode === "sink" ? cue(t, e("give"), 6) : mode === "course" ? cue(t, e("sea"), 8) * (1 - cue(t, e("sea") + 20, 20)) : 0;
  const shake = mode === "sink" && t > e("give") && t < e("give") + 12 ? 0.08 * Math.sin(t * 3) : 0;

  return (
    <StormStage t={t} bolt={bolt}
      overlay={
        <>
          {mode === "hook" && <Chip t={t} at={-60} text="OCT 2015 · BAHAMAS" top={200} size={48} color="#ffd84a" border="rgba(255,216,74,0.6)" />}
          {mode === "hook" && <Chip t={t} at={-60} text="EL FARO · CARGO SHIP" top={290} size={52} />}
          {mode === "hook" && t >= e("Hurricane") && t < e("coming") && <Chip t={t} at={e("Hurricane")} text="HURRICANE JOAQUIN" top={400} left={300} size={48} color={INK} border={RED} />}
          {mode === "hook" && t >= e("coming") && <Screen t={t} k={cue(t, e("coming"), 10)} y={480} />}
          {mode === "why" && t < e("sailing") && <Screen t={t} k={1 - cue(t, e("ship"), 14)} y={480} />}
          {mode === "why" && <Chip t={t} at={e("sailing")} text="STILL HEADING IN" top={400} size={52} color={AMBER} />}
          {mode === "course" && <Chip t={t} at={e("captain")} text="COURSE HELD" top={260} size={56} color={AMBER} />}
          {mode === "course" && t >= e("weather") && t < e("sea") && <Screen t={t} k={cue(t, e("weather"), 10)} lag={cue(t, e("weather") + 8, 16)} y={420} />}
          {mode === "course" && t >= e("weather") && t < e("sea") && <Stamp t={t} at={e("weather") + 10} text="OUT OF DATE" x={250} y={1040} size={84} color={AMBER} />}
          {mode === "course" && t >= e("way") && <Chip t={t} at={e("way")} text="A HATCH BELOW · OPEN" top={400} size={48} color={AMBER} />}
          {mode === "dead" && <Chip t={t} at={e("stopped")} text="ENGINE STOPPED" top={300} size={58} color={RED} border={RED} />}
          {mode === "dead" && <Chip t={t} at={e("side-on")} text="SIDE-ON TO THE WAVES" top={400} size={48} />}
          {mode === "loop" && <Chip t={t} at={e("course")} text="THE COURSE?" top={300} size={62} border={AMBER} />}
          {mode === "loop" && <Chip t={t} at={e("hatch")} text="OR THE OPEN HATCH?" top={410} size={62} border={RED} />}
        </>
      }>
      <Camera3D keys={orbit(keys, 0.0025, mode === "course" || mode === "dead" ? -1 : 1)} frame={t} drift={0.05} />
      <Focus at={mode === "hook" || mode === "why" || mode === "loop" ? [L / 2, 0.8, 0] : [0, 0.6, 0]} range={10} />
      <Sea t={t} bolt={bolt} />
      <group position={[0, shake, 0]}>
        <ShipAt t={t} yaw={yaw} list={list} sink={sink} marker={marker} smoke={smoke} wake={wake} />
      </group>
      {(mode === "why" || mode === "loop") && <CourseLine k={mode === "why" ? cue(t, e("sailing"), 24) : 1} t={t} />}
      {mode === "course" && <CourseLine k={cue(t, e("direct"), 20)} t={t} />}
      {/* green water over the deck and spray off the side when a wave hits */}
      {slam > 0 && mode !== "sink" ? Array.from({ length: 18 }, (_, i) => (
        <mesh key={i} position={[-L * 0.4 + i * L * 0.045, TOP + 0.15 + slam * (0.5 + 0.6 * Math.sin(i * 1.7)), -0.9 + slam * 0.6 * Math.cos(i)]}>
          <sphereGeometry args={[0.08 + 0.05 * (i % 3), 8, 6]} />
          <meshStandardMaterial color="#e8f0f4" transparent opacity={0.45 * slam} roughness={0.6} />
        </mesh>
      )) : null}
      {/* foam spreading over the place the ship goes under */}
      {mode === "sink" && t > e("give") ? Array.from({ length: 22 }, (_, i) => {
        const a = i * 2.4, r = (0.4 + (i % 5) * 0.7) * (0.4 + 0.6 * cue(t, e("give"), 40));
        return (
          <mesh key={`f${i}`} position={[Math.cos(a) * r * 2.2, 0.22, Math.sin(a) * r * 0.8]} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.35 + 0.15 * (i % 3), 14]} />
            <meshBasicMaterial color="#e6eef2" transparent opacity={0.55 * cue(t, e("give"), 12)} />
          </mesh>
        );
      }) : null}
      {/* the bridge's own glow at the bow */}
      <pointLight position={[L * 0.3, TOP + 0.6, -0.8]} intensity={mode === "sink" ? 0 : 2.2} distance={4} color="#ffd59a" />
    </StormStage>
  );
};

export default Storm;
