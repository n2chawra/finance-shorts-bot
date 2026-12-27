// Share: "भावनगर वाले दोस्त से पूछिए, अलंग की रेत पर जहाज़ सूखे क्यों खड़े मिलते हैं।"
// The coast road from Bhavnagar into Alang behind the yards, the run-in tide. "भावनगर": a red-and-cream state bus rolls
// along the road past the green Bhavnagar signboard, the camera low ahead of it, tracking. "अलंग": the camera rises
// and falls back: the yards' back gates and walls slide by, sheds and plate stacks behind them, the ships' upperworks
// over the roofs. "जहाज़": it turns to look down a plot through its gate: the big ships stand on the beach. "सूखे":
// it swings up and out over the beach to sea, where the next ship is racing in toward the empty plot, and lands on the
// hook's own first view of it (the loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import type { V3 } from "../../three/daylight/stage";
import { canvasTexture } from "../../three/textures";
import { bevelBoxGeometry } from "../../three/Bevel";
import { AB, AlangBeach } from "../../three/daylight/alangbeach";
import { AS, stemX } from "../../three/daylight/alangship";
import { AlangWorld, BK, Buoy, KoliBoat, shipCam, BowSpray, camPath, FunnelSmoke, heroPoint, heroPose, HeroShip, PropWash, RUN, RUN_LEVEL, RUN_TIDE, SHIP_AT, Soft } from "./beachset";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const FONT = "Poppins, 'Noto Sans Devanagari', Arial, sans-serif";
const ROAD_Y = AB.yYard + 0.03;
const LANE_Z = AB.zRoad - 2;
/** the yards' back fence line along the road */
const BACK_Z = AB.zBack - 3;

const signTex = () => canvasTexture("alang74-sign-bhavnagar", 1024, 512, (g) => {
  g.fillStyle = "#0f6b3a"; g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = "#f2f2ea"; g.lineWidth = 14; g.strokeRect(18, 18, 988, 476);
  g.fillStyle = "#f6f6ee"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `bold 170px ${FONT}`; g.fillText("भावनगर", 430, 190);
  g.font = `bold 92px ${FONT}`; g.fillText("Bhavnagar", 430, 360);
  // the arrow back toward the town
  g.beginPath(); g.moveTo(960, 256); g.lineTo(860, 170); g.lineTo(860, 220); g.lineTo(790, 220); g.lineTo(790, 292); g.lineTo(860, 292); g.lineTo(860, 342); g.closePath(); g.fill();
});
const destTex = () => canvasTexture("alang74-bus-dest", 512, 128, (g) => {
  g.fillStyle = "#151515"; g.fillRect(0, 0, 512, 128);
  g.fillStyle = "#ffb22a"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `bold 84px ${FONT}`; g.fillText("अलंग", 256, 68);
});

/** a state transport bus, metres, nose toward +x, wheels on y = 0; `roll` the distance driven (turns the wheels): a
 * rounded steel body (red lower panels, a cream window belt and roof), a raked windscreen in a black frame with
 * wipers, a lit destination board, twin headlamps and indicators in a grey grille, a bumper, mirrors on stalks, framed
 * side windows with a few open, dark wheel arches over the turning wheels, an orange and blue stripe, a luggage rack
 * with a rail and bundles, and the rear ladder; it rocks on its springs and jolts on `hit` */
const Bus: React.FC<{ at: V3; roll: number; t: number; hit?: number }> = ({ at, roll, t, hit = -100 }) => {
  const jolt = t < hit || t > hit + 16 ? 0 : Math.sin(((t - hit) / 16) * Math.PI * 2) * Math.exp(-(t - hit) / 10);
  const beam = t < hit || t > hit + 14 ? 0 : 1 - (t - hit) / 14;
  const L = 11.6, W = 2.55, lift = 0.5;
  const body = React.useMemo(() => bevelBoxGeometry([L, 1.25, W], 0.12, 3), []);
  const belt = React.useMemo(() => bevelBoxGeometry([L - 0.05, 1.15, W - 0.04], 0.08, 2), []);
  const roof = React.useMemo(() => bevelBoxGeometry([L - 0.1, 0.42, W], 0.2, 4), []);
  const red = <meshStandardMaterial color="#b3322b" roughness={0.42} metalness={0.25} />;
  const cream = <meshStandardMaterial color="#ece3c8" roughness={0.5} metalness={0.15} />;
  const glass = <meshStandardMaterial color="#18232a" roughness={0.06} metalness={0.7} />;
  const black = <meshStandardMaterial color="#141414" roughness={0.6} />;
  const bounce = 0.03 * Math.sin(t * 0.9) + 0.02 * Math.sin(t * 2.3) + 0.09 * jolt;
  const sway = 0.006 * Math.sin(t * 0.7) + 0.012 * jolt;
  const xs = Array.from({ length: 9 }, (_, i) => -L / 2 + 0.9 + i * 1.12);
  return (
    <group position={[at[0], at[1] + bounce, at[2]]} rotation-x={sway} rotation-z={0.01 * jolt}>
      <mesh geometry={body} position={[0, lift + 0.62, 0]} castShadow receiveShadow>{red}</mesh>
      <mesh geometry={belt} position={[0, lift + 1.82, 0]} castShadow>{cream}</mesh>
      <mesh geometry={roof} position={[0, lift + 2.55, 0]} castShadow>{cream}</mesh>
      {/* the livery stripe */}
      {[[0.06, "#f08a1c"], [-0.1, "#1f4f9a"]].map(([dy, c], i) => [-1, 1].map((sd) => (
        <mesh key={`${i}${sd}`} position={[0, lift + 1.18 + (dy as number), sd * (W / 2 + 0.005)]}><boxGeometry args={[L - 0.4, 0.09, 0.01]} /><meshStandardMaterial color={c as string} roughness={0.5} /></mesh>
      )))}
      {/* side windows in black frames, every third slid open */}
      {xs.map((x, i) => [-1, 1].map((sd) => (
        <group key={`${i}${sd}`} position={[x, lift + 1.88, sd * (W / 2 + 0.01)]}>
          <mesh><boxGeometry args={[0.98, 0.82, 0.02]} />{black}</mesh>
          <mesh position={[i % 3 === 1 ? 0.22 : 0, 0, sd * 0.012]}><boxGeometry args={[i % 3 === 1 ? 0.5 : 0.9, 0.72, 0.02]} />{glass}</mesh>
        </group>
      )))}
      {/* the nose: raked windscreen in a black frame with wipers, destination board, grille, lamps, bumper */}
      <mesh position={[L / 2 + 0.05, lift + 1.95, 0]} rotation-z={-0.12} rotation-y={Math.PI / 2}><planeGeometry args={[W - 0.2, 1.25]} />{glass}</mesh>
      {[-0.55, 0.55].map((z, i) => (
        <mesh key={z} position={[L / 2 + 0.14, lift + 1.5, z]} rotation-x={0.5 * Math.sin(t * 0.4 + i)}><boxGeometry args={[0.03, 0.05, 0.9]} />{black}</mesh>
      ))}
      <mesh position={[L / 2 + 0.02, lift + 2.62, 0]} rotation-y={Math.PI / 2}><planeGeometry args={[1.6, 0.36]} /><meshStandardMaterial map={destTex()} emissive="#ffb22a" emissiveMap={destTex()} emissiveIntensity={0.8} /></mesh>
      <mesh position={[L / 2 + 0.04, lift + 0.62, 0]}><boxGeometry args={[0.04, 0.5, W - 0.5]} /><meshStandardMaterial color="#6b6f72" metalness={0.6} roughness={0.4} /></mesh>
      {[-1, 1].map((sd) => (
        <group key={sd}>
          {[0, 0.28].map((dz) => (
            <mesh key={dz} position={[L / 2 + 0.07, lift + 0.62, sd * (0.82 + dz)]} rotation-y={Math.PI / 2}><circleGeometry args={[0.12, 16]} /><meshStandardMaterial color="#fff6dc" emissive="#fff1c0" emissiveIntensity={1.2 + 5 * beam} /></mesh>
          ))}
          <mesh position={[L / 2 + 0.07, lift + 0.95, sd * 1.0]}><boxGeometry args={[0.03, 0.1, 0.22]} /><meshStandardMaterial color="#ff9a1a" emissive="#ff8a00" emissiveIntensity={0.6} /></mesh>
          {/* the mirror on its stalk */}
          <mesh position={[L / 2 + 0.25, lift + 2.2, sd * (W / 2 + 0.25)]} rotation-x={sd * 0.6}><cylinderGeometry args={[0.025, 0.025, 0.6, 6]} />{black}</mesh>
          <mesh position={[L / 2 + 0.32, lift + 1.85, sd * (W / 2 + 0.42)]} castShadow><boxGeometry args={[0.08, 0.42, 0.24]} />{black}</mesh>
        </group>
      ))}
      <mesh position={[L / 2 + 0.12, lift + 0.15, 0]} castShadow><boxGeometry args={[0.24, 0.3, W + 0.04]} /><meshStandardMaterial color="#2a2a2a" roughness={0.6} /></mesh>
      {/* the door on the near (-z) side and the rear ladder */}
      <mesh position={[L / 2 - 1.5, lift + 1.25, -W / 2 - 0.015]}><boxGeometry args={[0.95, 2.2, 0.02]} /><meshStandardMaterial color="#20282d" roughness={0.3} metalness={0.4} /></mesh>
      {[-0.35, 0.35].map((z) => <mesh key={z} position={[-L / 2 - 0.06, lift + 1.9, z]}><boxGeometry args={[0.05, 2.2, 0.05]} />{black}</mesh>)}
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-L / 2 - 0.06, lift + 0.95 + i * 0.36, 0]}><boxGeometry args={[0.05, 0.04, 0.7]} />{black}</mesh>)}
      {/* the luggage rack with its rail and bundles */}
      <mesh position={[-1.8, lift + 2.82, 0]}><boxGeometry args={[5, 0.05, W - 0.4]} /><meshStandardMaterial color="#5a5a58" metalness={0.6} roughness={0.4} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[-1.8, lift + 3.0, sd * (W / 2 - 0.22)]}><boxGeometry args={[5, 0.05, 0.05]} /><meshStandardMaterial color="#8d9296" metalness={0.7} roughness={0.3} /></mesh>)}
      {[[-3.4, "#7a6a4a", 0.6], [-2.4, "#3f5f8a", 0.45], [-1.4, "#8a3b2a", 0.55], [-0.5, "#d9c9a2", 0.4]].map(([x, c, h], i) => (
        <mesh key={i} position={[x as number, lift + 2.85 + (h as number) / 2, (i - 1.5) * 0.35]} castShadow><boxGeometry args={[0.85, h as number, 0.75]} /><meshStandardMaterial color={c as string} roughness={0.9} /></mesh>
      ))}
      {/* wheel arches and wheels, turning as it drives */}
      {[L / 2 - 2.2, -L / 2 + 2.6].flatMap((x) => [-1, 1].map((s) => (
        <group key={`${x}${s}`}>
          <mesh position={[x, 0.55, s * (W / 2 + 0.002)]}><circleGeometry args={[0.68, 20, 0, Math.PI]} />{black}</mesh>
          <group position={[x, 0.52, s * (W / 2 - 0.15)]} rotation-x={Math.PI / 2}>
            <group rotation-y={-roll / 0.52}>
              <mesh castShadow><cylinderGeometry args={[0.52, 0.52, 0.32, 20]} /><meshStandardMaterial color="#1b1b1b" roughness={0.9} /></mesh>
              <mesh position={[0, s * -0.17, 0]}><cylinderGeometry args={[0.3, 0.3, 0.04, 10]} /><meshStandardMaterial color="#9ba0a4" metalness={0.8} roughness={0.3} /></mesh>
              {[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[Math.cos(k * 1.2566) * 0.2, s * -0.2, Math.sin(k * 1.2566) * 0.2]}><cylinderGeometry args={[0.03, 0.03, 0.03, 6]} /><meshStandardMaterial color="#444" /></mesh>)}
            </group>
          </group>
        </group>
      )))}
    </group>
  );
};

/** a yard's back gate on the road: plastered pillars, an arched steel beam, open leaves, a guard's hut */
const BackGate: React.FC<{ x: number }> = ({ x }) => (
  <group position={[x, AB.yYard, BACK_Z]}>
    {[-1, 1].map((s) => (
      <group key={s}>
        <mesh position={[s * 7, 2, 0]} castShadow receiveShadow><boxGeometry args={[1.2, 4, 1.2]} /><meshStandardMaterial color="#d6cdb8" roughness={0.9} /></mesh>
        <mesh position={[s * 7, 4.12, 0]} castShadow><boxGeometry args={[1.5, 0.25, 1.5]} /><meshStandardMaterial color="#8a4a33" roughness={0.8} /></mesh>
        <group position={[s * 6.4, 0, 0]} rotation-y={s * 1.2}>
          <mesh position={[-s * 3, 1.1, 0]} castShadow><boxGeometry args={[6, 2.2, 0.08]} /><meshStandardMaterial color="#4f6a7a" roughness={0.6} metalness={0.5} /></mesh>
        </group>
      </group>
    ))}
    <mesh position={[0, 5.4, 0]} castShadow><boxGeometry args={[15, 0.5, 0.35]} /><meshStandardMaterial color="#2f5f7a" roughness={0.5} metalness={0.4} /></mesh>
    <mesh position={[9.8, 1.3, 3]} castShadow receiveShadow><boxGeometry args={[2.6, 2.6, 2.6]} /><meshStandardMaterial color="#e2d9c2" roughness={0.9} /></mesh>
    <mesh position={[9.8, 2.75, 3]} castShadow><boxGeometry args={[3.2, 0.12, 3.2]} /><meshStandardMaterial color="#8d9094" roughness={0.6} metalness={0.4} /></mesh>
  </group>
);

/** the yards' back wall along the road between the gates */
const BackWall: React.FC<{ gates: number[] }> = ({ gates }) => {
  const xs = [-460, ...gates.flatMap((g) => [g - 7.6, g + 7.6]), 460];
  const runs: [number, number][] = [];
  for (let i = 0; i < xs.length; i += 2) runs.push([xs[i]!, xs[i + 1]!]);
  return (
    <group>
      {runs.map(([a, b]) => (
        <mesh key={a} position={[(a + b) / 2, AB.yYard + 1.2, BACK_Z]} castShadow receiveShadow><boxGeometry args={[b - a, 2.4, 0.3]} /><meshStandardMaterial color="#cfc6b0" roughness={0.95} /></mesh>
      ))}
    </group>
  );
};

const GATES = AB.plots.map((p) => p - 22);
/** the signboard on the far (sea) side of the road, the bus passing in front of it */
const SIGN_X = -198;

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const bhav = m.at("भावनगर", 2);
  const alang = Math.max(m.at("अलंग", 46), bhav + 14);
  const jahaz = Math.max(m.at("जहाज़", 76), alang + 12);
  const sukhe = Math.max(m.at("सूखे", 96), jahaz + 10);

  // the bus: about 55 km/h along the road toward Alang (+x)
  const bx = -214 + 0.5 * f;
  // the next ship racing in at sea toward the empty hero plot, arriving at the hook's first run as the beat ends
  const run = RUN.hook0 + 1.9 * (end - f);
  const pose = heroPose(run, RUN_LEVEL, 0, f + 400);
  const rel = (l: V3) => heroPoint(l, pose);
  const bowW = rel([stemX(AS.wl) - 1, AS.wl, 0]);
  const stern = rel([AS.stern - 5, 0, 0]);

  const cam = camPath(f, [
    // "भावनगर": low ahead of the bus on the land side, the signboard passing
    // "भावनगर": on the land side of the road, the green Bhavnagar board big in frame; the state bus to Alang sweeps past
    // between us and the board, the camera turning a little to follow it
    BK(0, [SIGN_X + 12, ROAD_Y + 2.6, LANE_Z - 7], [SIGN_X - 0.5, ROAD_Y + 3.5, LANE_Z + 7], 40),
    BK(bhav + 2, [SIGN_X + 13, ROAD_Y + 2.7, LANE_Z - 8], [SIGN_X + 3, ROAD_Y + 3.0, LANE_Z + 5], 40, Math.max(16, alang - bhav - 4)),
    // "अलंग": up and back: the back gates sliding by, the yards behind
    BK(alang, [bx - 22, ROAD_Y + 22, LANE_Z - 40], [bx + 48, ROAD_Y + 8, BACK_Z + 70], 46, 24),
    // "जहाज़": down a plot, through its gate, to the ships on the beach
    BK(jahaz, [bx + 6, ROAD_Y + 40, LANE_Z - 10], [bx + 24, 10, -150], 40, 20),
    // "सूखे": up and out to sea, onto the hook's first view of the next ship coming in
    BK(sukhe, [-6, RUN_LEVEL + 5, 40], rel([40, 17, 0]), 9, Math.max(22, end - sukhe - 2)),
  ], 22, 0, end);
  const dust = Array.from({ length: 8 }, (_, i) => {
    const u = ((f * 0.04 + i / 8) % 1);
    return <Soft key={i} at={[bx - 6 - 10 * u, ROAD_Y + 0.4 + 1.4 * u, LANE_Z + (i % 2 ? 0.8 : -0.8)]} s={1 + 4 * u} color="#cdbf9f" o={0.35 * Math.sin(Math.PI * u)} />;
  });
  const out = smooth(sukhe, sukhe + 24, f);
  return (
    <AlangWorld f={f} pose={cam} shadowBox={cam.pos[1] > 2 ? 40 : 14}>
      <AlangBeach t={f + 600} tide={RUN_TIDE} cutting={1} pull={0.4} />
      {/* the road's verge and the signboard */}
      <mesh rotation-x={-Math.PI / 2} position={[0, AB.yYard + 0.01, AB.zRoad - 12]} receiveShadow><planeGeometry args={[1200, 14]} /><meshStandardMaterial color="#9d8f74" roughness={1} /></mesh>
      <group position={[SIGN_X, AB.yYard, LANE_Z + 7]} rotation-y={2.29}>
        {[-1.9, 1.9].map((x) => <mesh key={x} position={[x, 2.2, 0]} castShadow><cylinderGeometry args={[0.08, 0.08, 4.4, 10]} /><meshStandardMaterial color="#8d9296" metalness={0.7} roughness={0.4} /></mesh>)}
        <mesh position={[0, 3.6, 0.06]} castShadow><boxGeometry args={[4.6, 2.3, 0.06]} /><meshStandardMaterial color="#d0d0cc" metalness={0.6} roughness={0.4} /></mesh>
        <mesh position={[0, 3.6, 0.1]}><planeGeometry args={[4.5, 2.2]} /><meshStandardMaterial map={signTex()} roughness={0.5} /></mesh>
      </group>
      <BackWall gates={GATES} />
      {GATES.map((x) => <BackGate key={x} x={x} />)}
      <Bus at={[bx, ROAD_Y, LANE_Z]} roll={bx} t={f} hit={bhav + 4} />
      {dust}
      {/* the next ship, coming in at sea */}
      <HeroShip pose={pose} wake={1} prop={f * 0.55} rust={0.5} />
      <BowSpray at={[bowW[0], RUN_LEVEL, bowW[2]]} t={f} k={0.6 + 0.4 * out} w={5} />
      <PropWash at={[stern[0], RUN_LEVEL, stern[2]]} t={f} k={0.9} />
      <FunnelSmoke at={rel(SHIP_AT.funnelTop)} t={f} k={0.12} />
      {/* the boats and buoys off the hero plot, in the long lens's foreground (as in the hook) */}
      <KoliBoat at={[-14, RUN_LEVEL, 150]} yaw={0.45} t={f} seed="k1" />
      <KoliBoat at={[7, RUN_LEVEL, 212]} yaw={-0.7} t={f} seed="k2" hull="#2f8a6a" />
      <KoliBoat at={[-3, RUN_LEVEL, 170]} yaw={0.25} t={f} seed="k3" hull="#c25a2a" />
      <Buoy at={[-2.5, RUN_LEVEL, 104]} t={f} seed="b1" />
      <Buoy at={[8, RUN_LEVEL, 132]} t={f} seed="b2" />
      <Buoy at={[0, RUN_LEVEL, 135]} t={f} seed="b3" />
    </AlangWorld>
  );
};
export default Share;
