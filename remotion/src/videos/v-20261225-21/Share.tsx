// Share: "Next time a train-mad friend shows you Big Boy, watch the front wheels, not the boiler."
// A crowded level crossing on the tour route in the late sun, the gates down, Big Boy coming round the curve. "Next":
// the crowd lines the crossing, the headlight comes round the bend. "friend": one fan lifts a phone and starts
// filming. "shows" (over the shoulder): the phone's screen frames the engine rounding the curve, REC lit. "watch" (close,
// low by the rails): the real front wheels slide out sideways under the boiler as they pass, lit amber. "boiler": the
// straight boiler sweeps past above them.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Crowd3D, Focus, glow, Label3D, mat, PersonRig, Stage3D, TECH, type CamAnchor, type V3 } from "../../three/index";
import { BigBoy, TRACK } from "../../three/BigBoy";
import { routePoint, routePose, RouteTrack, SteamPipe } from "../../three/BigBoyRoute";
import { camKeys, IllTag, k01, MountainLand, place, Punch, route } from "./props";

const R = route(40);
const SC = 4; // the crossing's arc length

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const friend = m.at("friend", 20);
  const shows = m.at("shows", 34);
  const watch = m.at("watch", 70);
  const boiler = m.at("boiler", 110);
  // slow enough that the front wheels are still at the crossing through "watch the front wheels"
  const s = SC - 9.6 + 0.1 * (f - watch);
  const pl = place(s, R);
  const cp = routePose(SC, R);
  const across = (lat: number, y = 0): V3 => routePoint(SC, lat, y, R);
  const fan = across(7.5, 0);
  const lift = k01(f, friend, 14);
  const fanYaw = cp.yaw + Math.PI; // faces the track (-lat)
  const hands: [V3, V3] = [[-0.12, 0.84 + 0.75 * lift, 0.08 + 0.3 * lift], [0.12, 0.84 + 0.75 * lift, 0.08 + 0.3 * lift]];
  const phone = { x: 0, y: 1.62, z: 0.44 };
  // the phone in the world: the fan's frame turned by fanYaw (local +z toward the track)
  const ph = (dx: number, dy: number, dz: number): V3 => [fan[0] + dx * Math.cos(fanYaw) + dz * Math.sin(fanYaw), dy, fan[2] - dx * Math.sin(fanYaw) + dz * Math.cos(fanYaw)];
  const front = routePoint(SC, 3.2, 1.2, R);
  const A: Record<string, CamAnchor> = {
    fan: { look: across(3, 2), dir: [Math.sin(cp.yaw) * 1 - 0.8 * Math.cos(cp.yaw), 0.3, Math.cos(cp.yaw) * 1 + 0.8 * Math.sin(cp.yaw)], d: 22 },
    phone: { look: ph(0, phone.y, phone.z + 4), dir: [ph(0.3, 0, -1)[0] - fan[0], 0.12, ph(0.3, 0, -1)[2] - fan[2]], d: 9 },
    frontEngine: { look: front, dir: [Math.sin(cp.yaw) * 1 + 0.35 * Math.cos(cp.yaw), 0.12, Math.cos(cp.yaw) * 1 - 0.35 * Math.sin(cp.yaw)], d: 18 },
    // pulled back and up beside the crossing (along the track it sat inside a pine): the straight boiler sweeping past over the swung front engine
    boiler: { look: routePoint(SC, 0, 2.6, R), dir: [Math.sin(cp.yaw) * 1 + 0.5 * Math.cos(cp.yaw), 0.45, Math.cos(cp.yaw) * 1 - 0.5 * Math.sin(cp.yaw)], d: 30 },
  };
  const gateM = mat("glossy", "#f4f4f0", { roughness: 0.4 });
  const redM = mat("glossy", "#d8282a", { roughness: 0.4 });
  const blink = Math.floor(f / 10) % 2 === 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: "#f2b06a", bottom: "#7a5a43", glow: "rgba(255,190,120,0.25)" }} floor={false} shadowBox={30} keyFrom={[-26, 20, 18]} light={0.85} bloom={0.6} dof={0.3} blur={0.6}
        fog={{ color: "#d9a675", near: 60, far: 220 }} grade="day" overlay={<IllTag curve />}>
        <directionalLight position={[-30, 14, 22]} intensity={2.6} color="#ffb06a" />
        <hemisphereLight args={["#ffd9a6", "#4a3a28", 0.7]} />
        <Camera3D keys={camKeys(p, A)} seed="v2521-share" />
        <Focus at={f < shows ? fan : f < watch ? ph(0, phone.y, phone.z) : front} range={f < watch ? 8 : 14} />
        <MountainLand r={R} mood="gold" from={-60} to={80} />
        <RouteTrack route={R} />
        {/* the road over the crossing and its two gates, down, lights blinking */}
        <mesh position={[cp.x, -0.12, cp.z]} rotation-y={cp.yaw} material={mat("clay", "#3a3a3c", { roughness: 0.95 })} receiveShadow><boxGeometry args={[7, 0.2, 60]} /></mesh>
        {[-1, 1].map((sd) => {
          const post = routePoint(SC + sd * 4.5, sd * 4.2, 0, R);
          return (
            <group key={sd} position={post} rotation-y={cp.yaw}>
              <mesh position={[0, 1.6, 0]} material={gateM} castShadow><cylinderGeometry args={[0.12, 0.14, 3.2, 12]} /></mesh>
              <mesh position={[0, 1.1, -sd * 3.4]} material={redM} castShadow><boxGeometry args={[0.16, 0.16, 6.8]} /></mesh>
              {[0, 1].map((j) => <mesh key={j} position={[0, 2.9, j ? 0.3 : -0.3]} material={(blink ? j : 1 - j) ? glow("#ff3a2a", 1) : mat("glossy", "#401010")}><sphereGeometry args={[0.14, 12, 8]} /></mesh>)}
            </group>
          );
        })}
        {/* the crowd along the road, both sides of the line */}
        {[-1, 1].map((sd) => (
          <group key={sd} position={routePoint(SC + sd * 7.5, 8, 0, R)} rotation-y={cp.yaw}>
            <Crowd3D count={26} area={[5, 9]} height={1.75} seed={`bbcrowd${sd}`} mood="lookUp" />
          </group>
        ))}
        {/* the fan with the phone */}
        <group position={fan} rotation-y={fanYaw}>
          <PersonRig shirt="#2f5f8a" hands={hands} />
          {lift > 0.3 && (
            <group position={[phone.x, phone.y, phone.z]} rotation-x={-0.1}>
              <mesh material={mat("glossy", "#111214", { roughness: 0.3 })}><boxGeometry args={[0.16, 0.3, 0.02]} /></mesh>
              <mesh position={[0, 0, -0.012]} material={glow("#8fc8ff", 0.25)}><planeGeometry args={[0.14, 0.27]} /></mesh>
            </group>
          )}
        </group>
        <Label3D at={ph(0, phone.y + 0.2, phone.z)} offset={[0.2, 0.5, 0]} text="● REC" start={shows} end={watch} px={50} color="#ff4a3d" />
        {/* Big Boy coming through */}
        <group position={pl.position} rotation={pl.rotation}>
          <Punch f={f} hit={[watch]} at={[8, 1, 0]} amount={0.02}>
          <BigBoy swing={pl.swing} lead={pl.lead} leadShift={pl.leadShift} trail={pl.trail} trailShift={pl.trailShift} tenderYaw={pl.tenderYaw} wheelTurn={pl.wheelTurn}
            f={f} smoke={1} steam={0.4} headlight={1} split={0.7 * k01(f, watch, 10)} highlight={f >= watch ? ["frontDrivers", "leadTruck"] : []} hot={0.3 * k01(f, watch, 8)} />
          <SteamPipe swing={pl.swing} f={f} />
          </Punch>
        </group>
        <Label3D at={routePoint(SC, 0, 1.0, R)} offset={[1.2, 0.9, 2.6]} text="WATCH THESE" start={watch + 4} end={boiler + 4} px={58} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Share;
