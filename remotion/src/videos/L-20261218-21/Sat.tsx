// Sat: one GPS satellite high above the Earth (after the GPS Block IIF/III outline on GPS.gov's space-segment page: a
// box body, two solar wings, the antenna panel facing the Earth, atomic clocks inside), the Earth's curve far below with
// a ground control station on it. Actions (params.moments `do`): arrive, wings, sun, cut, clock, tick, heart, ground,
// antenna, aim, send, again, time, where, seal, reach, dish, track, upload, orbitpath, packet, follow, blank.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, TECH, type V3 } from "../../three/index";
import { BACK, Dots, Hit, hitFrames, lerpV, q, Ripples, Shot, SignBoard, Stars, useBeat, Words, type Anchor } from "./kit";
import { Earth, GpsSat, Packet } from "./gps";

const ER = 60;
const EC: V3 = [0, -80, 0];
const DISH: V3 = [8, -20.7, -6];
const DTOP: V3 = [8, -16.5, -6];
const HELD: V3 = [2.6, -3.5, 1.4];

const Sat: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const since = (n: string) => (on(n) ? f - at(n) : -1);
  const arrive = has("arrive") ? k("arrive", 30) : 1;
  const follow = has("follow") && on("follow") ? Math.min(60, f - at("follow")) * 0.06 : 0;
  const satP: V3 = [8 * (1 - arrive) + follow, 0.3 * Math.sin(f * 0.03), 0];
  const wings = has("wings") ? 0.25 + 0.75 * k("wings", 24) : 1;
  const sun = has("sun") && on("sun") ? (f - at("sun")) / 30 : 0;
  const cut = Math.max(k("cut", 18), has("clock") || has("tick") ? 0 : 0);
  const clock = Math.max(k("clock", 12), has("tick") ? 0.6 : 0, has("heart") ? 0.8 : 0);
  const antenna = Math.max(k("antenna", 12), has("send") ? 0.6 : 0, has("again") ? 0.8 : 0);
  const aim = has("aim") ? 0.3 * (1 - k("aim", 16)) : 0;
  const heart = has("heart") && on("heart") ? since("heart") : -1;
  const ground = k("ground", 14);
  const ANT: V3 = [satP[0], satP[1] - 3.3, satP[2]];
  // the held packet: its strips write on, it locks and drops away
  const blank = has("blank");
  const timeK = has("time") ? k("time", 16) : blank ? 1 : 0;
  const whereK = has("where") ? k("where", 16) : has("packet") ? k("packet", 20) : 0;
  const seal = k("seal", 10);
  const heldOn = has("time") || has("where") || blank;
  const heldDrop = has("seal") && on("seal") ? Math.max(0, (f - at("seal") - 8) / 26) : 0;
  const heldP: V3 = [HELD[0] + satP[0], HELD[1] - 14 * heldDrop * heldDrop, HELD[2]];
  // the packet train down to the Earth
  const train: V3[] = [];
  if (has("again") && on("again")) for (let i = 0; i < 6; i++) { const u = (((f - at("again")) / 40 + i / 6) % 1); train.push(lerpV(ANT, [ANT[0] * 0.5, -20, 2], u)); }
  const sendK = has("send") && on("send") ? since("send") : -1;
  const dishTurn = k("dish", 20);
  const track = k("track", 16);
  const upl = has("upload") && on("upload") ? Math.min(1, (f - at("upload")) / 30) : -1;
  const arc = k("orbitpath", 24);
  const fold = has("packet") ? k("packet", 20) : 0;
  const arcPts: V3[] = arc > 0.02 ? Array.from({ length: 26 }, (_, i) => {
    const u = (i / 25) * arc;
    const pt: V3 = [satP[0] + 2 + u * 26, satP[1] - u * u * 9, satP[2] - u * 6];
    return lerpV(pt, [heldP[0] + (i / 25 - 0.5) * 1.1, heldP[1] - 0.32, heldP[2] + 0.1], fold);
  }) : [];
  const anchors: Record<string, Anchor> = {
    sat: { look: [0, -0.5, 0], dir: [0.55, 0.25, 1], d: 10 },
    clock: { look: [0, 0.2, 1], dir: [0.25, 0.12, 1], d: 4.2 },
    antenna: { look: [0.6, -2.6, 0.4], dir: [0.45, -0.3, 1], d: 7 },
    packet: { look: [HELD[0], HELD[1], HELD[2]], dir: [0.15, 0.05, 1], d: 4.6 },
    below: { look: [4, -9.5, -3], dir: [1, 0.12, 0.45], d: 30 },
    path: { look: [8, -3, -2], dir: [0.35, 0.7, 0.8], d: 22 },
  };
  const pos = (n: string): V3 => n === "packet" ? [heldP[0] - 0.9, heldP[1] + 0.55, heldP[2]] : n === "packet2" ? [heldP[0] - 0.9, heldP[1] - 0.75, heldP[2]] : anchors[n]?.look ?? [0, 0, 0];
  const signP: V3 = [-3.6, 2.4, 1.4];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="sat" backdrop={BACK} floor={false} bloom={1.2} fov={40}
      dust={{ c: [0, 0, 0], r0: 10, r1: 50, size: 0.3 }}>
      <Stars f={f} n={160} r={110} bright={0.55} seed="satsky" />
      <directionalLight position={[-14, 10, 12]} intensity={1.8} />
      <pointLight position={[3, 2, 6]} intensity={2} distance={20} color="#cfe0ff" />
      <Earth R={ER} position={EC} spin={f * 0.0002} lights={0.4} clouds={0.7} />
      {/* ground stations light up on the Earth */}
      {ground > 0.02 && [[-6, -21.2, 4], [-14, -22.4, 2], [20, -23.6, -14], [16, -22.6, 2]].map((g, i) => (
        <group key={i} position={g as V3}>
          <group scale={2.4}>
            <mesh position={[0, 0.6, 0]} material={mat("white", "#e7ebf2")}><cylinderGeometry args={[0.15, 0.25, 1.2, 10]} /></mesh>
            <mesh position={[0, 1.4, 0]} rotation-x={-0.6} material={mat("white", "#e7ebf2", { side: 2 })}><sphereGeometry args={[1.1, 24, 12, 0, Math.PI * 2, 0, 1.1]} /></mesh>
          </group>
          <mesh position={[0, 0.3, 0]} material={glow(TECH.amber, q(0.9 * ground))}><sphereGeometry args={[1.0, 12, 8]} /></mesh>
          <Ripples f={f} start={at("ground") + i * 6} n={2} reach={5} period={34} color={TECH.amber} />
        </group>
      ))}
      {/* the control station's dish */}
      {(has("dish") || has("upload") || has("track")) && (
        <group position={DISH} scale={3}>
          <mesh position={[0, 0.6, 0]} material={mat("white", "#e7ebf2")}><cylinderGeometry args={[0.15, 0.25, 1.2, 10]} /></mesh>
          <group position={[0, 1.4, 0]} rotation={[-0.4 - 0.5 * dishTurn, -0.6 * dishTurn, 0]}>
            <mesh rotation-x={Math.PI / 2} material={mat("white", "#e7ebf2", { side: 2 })}><sphereGeometry args={[1.1, 24, 12, 0, Math.PI * 2, 0, 1.1]} /></mesh>
          </group>
        </group>
      )}
      {track > 0.02 && <Dots pts={Array.from({ length: 30 }, (_, i) => lerpV(DTOP, satP, (i + 0.5) / 30))} color={TECH.amber} size={0.4} o={q(0.7 * track)} />}
      {upl >= 0 && upl < 1 && <mesh position={lerpV(DTOP, satP, upl)} material={glow(TECH.amber, 1)}><sphereGeometry args={[0.8, 12, 8]} /></mesh>}
      {has("upload") && on("upload") && f - at("upload") > 30 && <Ripples f={f} start={at("upload") + 30} n={2} reach={2.4} period={30} color={TECH.amber} upright position={satP} />}
      {/* the satellite */}
      <group position={satP} rotation-z={aim}>
        <Hit f={f} hit={hitFrames(b)}><GpsSat scale={2} wings={wings} sun={sun} cut={cut} clock={clock} beat={f} antenna={antenna} rotation-y={0.25} /></Hit>
        <pointLight position={[0, 3, 4]} intensity={4} distance={14} color="#ffe6b0" />
        {heart >= 0 && <mesh material={glow("#5fd0ff", q(0.18 * (0.6 + 0.4 * Math.sin(heart * 0.25))))}><sphereGeometry args={[1.9, 20, 14]} /></mesh>}
      </group>
      {has("tick") && on("tick") && <Ripples f={f} start={at("tick")} n={3} reach={1.6} period={20} color="#5fd0ff" upright position={[satP[0], satP[1] + 0.2, satP[2] + 1.2]} />}
      {heart >= 0 && <Ripples f={f} start={at("heart")} n={3} reach={4} period={30} color="#5fd0ff" upright position={[satP[0], satP[1], satP[2] + 0.3]} />}
      {/* signal pouring down from the antennas */}
      {sendK >= 0 && Array.from({ length: 5 }, (_, i) => {
        const u = ((sendK / 50 + i / 5) % 1);
        return <mesh key={i} position={[ANT[0], ANT[1] - u * 16, ANT[2]]} rotation-x={-Math.PI / 2} material={glow(TECH.cyan, q(0.8 * (1 - u)))}><torusGeometry args={[0.6 + u * 5, 0.05, 6, 40]} /></mesh>;
      })}
      {has("reach") && on("reach") && <Ripples f={f} start={at("reach")} n={3} reach={8} period={36} color={TECH.cyan} position={[ANT[0] * 0.5, -20.2, 2]} />}
      {train.map((t, i) => <Packet key={i} position={t} scale={0.6} rotation-y={0.3} />)}
      {/* the held packet with its two strips */}
      {heldOn && heldDrop < 1 && (
        <group position={heldP} scale={q(1 + 0.08 * Math.sin(Math.PI * Math.min(1, seal)))}>
          <Packet time={timeK} where={whereK} o={0.6 + 0.4 * seal} />
          {seal > 0.02 && <mesh position={[0, 0, -0.08]} material={glow(TECH.lime, q(0.7 * seal))}><boxGeometry args={[1.34, 0.84, 0.02]} /></mesh>}
        </group>
      )}
      {/* its own path ahead of it, folding into the message */}
      <Dots pts={arcPts} color={TECH.amber} size={0.3} o={0.9} />
      <SignBoard b={b} at={signP} w={3.6} h={0.9} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.42} />
    </Shot>
  );
};
export default Sat;
