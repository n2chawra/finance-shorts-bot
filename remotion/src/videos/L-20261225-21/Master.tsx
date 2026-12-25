// Master: a corridor of office doors at night, each with its own lock and number plate (plain plates, no digits), a
// caretaker's key ring on a hook, and the first door's lock cut open beside it, master-pinned (Schlage / Allegion: a
// master pin sits between the bottom and top pins and makes a second shear line, so the room key and the master key
// both turn it). The room key's cut puts the lower break on the line; the master key's cut, two steps deeper, the upper.
// Actions besides the lock's own (acts.tsx): lights, doors, plates, roomkey, masterkey, openone, ringlift, jingle,
// masterwalk, openall, cutopen, lift, wafer, waferlit, waferdrop, settle, stacklit, roomlift, cutlit, lockrow, wafers,
// roomkeys, linesall, floors, plan, gm, allfloors, floorkey, onefloor, plantree, plantick.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { Grain, Hit, hitFrames, k01, q, qs, Shot, SignBoard, useBeat, Words, NIGHT, type Anchor } from "./kit";
import { bump, jolt, KeyRing, lockState } from "./acts";
import { chamberX, MW, PinLock, R, RIGHT, TOWER } from "./lock";

const MI = 2; // the master-pinned chamber
const MASTER = RIGHT.map((d, i) => (i === MI ? d + 2 : d)); // the master key: that cut two steps deeper (MW = 2 steps)
const NDOORS = 6;
const DOORZ = (i: number) => -4 - i * 7; // doors down the left wall, along -z
const LOCKAT: V3 = [2.2, 2.6, 2.4];

const Master: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const id = p.beat.id;
  // which key is in the cut-open lock: the room key until the master key goes in
  const useMaster = has("masterkey") && f >= at("masterkey");
  const L = lockState(b, { cuts: useMaster ? MASTER : RIGHT, master: { i: MI }, ins: id === "m_two" ? 1 : 0 });
  // the room key comes out just before the master key goes in
  if (has("masterkey")) { const mk = at("masterkey"); L.ins = f >= mk ? k("masterkey", 30) : Math.min(L.ins!, 1 - k01(f, mk - 16, 14)); }
  // the master pin: shown from the start except in the beat that drops it in
  const waferIn = has("waferdrop") ? k("waferdrop", 18) : has("wafer") ? 0 : 1;
  const waferShow = has("wafer") ? k("wafer", 14) : 1;
  const topLift = has("lift") ? k("lift", 16) * (1 - (has("settle") ? k("settle", 16) : 0)) : 0;
  const cutOpen = has("cutopen") ? k("cutopen", 22) : 1;
  const lights = has("lights") ? 0.35 + 0.65 * k("lights", 18) : 1;
  const plates = bump(b, "plates", 30);
  const ringLift = k("ringlift", 18), jingle = has("jingle") && f >= at("jingle") ? 1 : 0;
  // doors opening: one, then all down the corridor (masterwalk sends a key along them)
  const walk = has("masterwalk") ? Math.min(1, Math.max(0, (f - at("masterwalk")) / 70)) : 0;
  const openAll = has("openall") ? k("openall", 30) : 0;
  const openOne = has("openone") ? k("openone", 20) : 0;
  const floors = k("floors", 30), plan = k("plan", 24), gm = k("gm", 14), allFloors = k("allfloors", 24), floorKey = k("floorkey", 14), oneFloor = k("onefloor", 24);
  const tree = has("plantree") ? Math.min(1, Math.max(0, (f - at("plantree")) / 40)) : plan > 0.5 && has("plantick") ? 1 : 0;
  const tick = k("plantick", 14);
  const lockRow = k("lockrow", 20), wafers = k("wafers", 20), linesAll = k("linesall", 20), roomKeys = k("roomkeys", 24);
  const breakPulse = bump(b, "breakpulse", 40);
  const stackLit = bump(b, "stacklit", 30);
  const anchors: Record<string, Anchor> = {
    hall: { look: [0, 3, -12], dir: [0.12, 0.12, 1], d: 20 },
    first: { look: [-3.4, 2.8, -4], dir: [1, 0.15, 0.3], d: 7.5 },
    lock: { look: [LOCKAT[0] - 2.6, LOCKAT[1] + 1.0, LOCKAT[2]], dir: [0.25, 0.12, 1], d: 10 },
    stack: { look: [LOCKAT[0] + chamberX(MI), LOCKAT[1] + R + 0.1, LOCKAT[2]], dir: [0.12, 0.04, 1], d: 8 },
    plan: { look: [4.6, 4.6, -8], dir: [-1, 0.1, 0.5], d: 11 },
  };
  const pos = (n: string): V3 => n === "stack" ? [LOCKAT[0] + chamberX(MI) + 0.5, LOCKAT[1] + R + 0.3, LOCKAT[2] + 0.3] : anchors[n]?.look ?? [0, 2, 0];
  const signP: V3 = [0.6, 7.4, -3];
  const doorOpen = (i: number) => {
    let o = 0;
    if (i === 0) o = Math.max(openOne, has("roomkey") && id === "m_open" && has("openone") ? 0 : 0);
    if (id === "m_all" && has("roomkeys")) o = Math.max(o, bump(b, "roomkeys", 50) * 0.8);
    o = Math.max(o, walk * NDOORS > i + 0.6 ? Math.min(1, walk * NDOORS - i - 0.6) : 0, openAll);
    if (id === "m_levels") o = Math.max(i === 0 ? openOne : 0, allFloors * (1 - (has("onefloor") ? k("onefloor", 14) : 0)), oneFloor);
    return o;
  };
  return (
    <Shot p={p} b={b} anchors={anchors} seed="master" backdrop={NIGHT} bloom={1.15} fov={36}
      dust={{ c: [0, 3, -10], r0: 8, r1: 30, size: 0.07, color: "#d8e6ff" }}>
      <Focus at={anchors.lock!.look} range={6} />
      <directionalLight position={[6, 12, 10]} intensity={0.8} />
      {/* the corridor: floor, the left wall with its doors, the right wall, ceiling lights */}
      <mesh position={[0, -0.25, -18]}><BevelGeometry args={[10, 0.5, 46]} /><Grain k="hallfloor" c="#3e434c" rep={4} /></mesh>
      <mesh position={[-4.3, 4.5, -18]}><BevelGeometry args={[0.4, 9.5, 46]} /><Grain k="hallL" c="#a59d8f" rep={3} /></mesh>
      <mesh position={[5.3, 4.5, -18]}><BevelGeometry args={[0.4, 9.5, 46]} /><Grain k="hallR" c="#958d80" rep={3} /></mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} position={[0.5, 9.0, -2 - i * 7]}>
          <mesh material={glow("#fff4dc", q(0.4 + 0.6 * Math.min(1, lights * 6 - i)))}><boxGeometry args={[2.4, 0.08, 0.8]} /></mesh>
          <pointLight position={[0, -0.5, 0]} intensity={q(Math.min(1, lights * 6 - i)) * 6} distance={10} color="#fff0d0" />
        </group>
      ))}
      {Array.from({ length: NDOORS }, (_, i) => {
        const o = doorOpen(i);
        return (
          <group key={i} position={[-4.05, 0, DOORZ(i)]}>
            <mesh position={[0.1, 3.4, 0]} material={mat("clay", "#2a2420")}><BevelGeometry args={[0.2, 6.8, 3.6]} /></mesh>
            <group position={[0.15, 0, 1.6]} rotation-y={1.3 * o}>
              <mesh position={[0.1, 3.3, -1.6]} material={mat("clay", ["#6b3a24", "#2f4f6a", "#4a5a2a", "#6a2a3a", "#5a4a32", "#2a4a4a"][i]!)}><BevelGeometry args={[0.16, 6.4, 3.1]} /></mesh>
              <mesh position={[0.25, 3.2, -0.5]} rotation-z={Math.PI / 2} material={mat("white", "#d6a548", { emissive: TECH.amber, emissiveIntensity: q(0.5 * (linesAll + (walk * NDOORS > i ? 0.6 : 0))) })}><cylinderGeometry args={[0.2, 0.2, 0.08, 20]} /></mesh>
              <mesh position={[0.25, 5.4, -1.6]} rotation-y={Math.PI / 2} rotation-z={0.2 * plates * Math.sin(f * 0.3 + i)} material={mat("white", "#c9ced8", { emissive: TECH.cyan, emissiveIntensity: q(0.3 * plates) })}><BevelGeometry args={[1.2, 0.5, 0.05]} /></mesh>
              {lockRow > 0.02 && i > 0 && <group position={[0.6, 3.2, -0.5]} rotation-y={Math.PI / 2} scale={0.16 * qs(lockRow)}><PinLock f={f} ins={roomKeys > 0.5 || walk * NDOORS > i ? 1 : 0} cuts={walk * NDOORS > i ? MASTER : RIGHT} master={wafers > 0.5 ? { i: MI } : undefined} line={linesAll} cam={false} /></group>}
            </group>
          </group>
        );
      })}
      {/* the master key travelling along the doors */}
      {walk > 0.02 && walk < 0.99 && <mesh position={[-3.4, 3.2, DOORZ(0) - walk * 7 * (NDOORS - 1) - 0.5]} material={glow(TECH.amber, 0.95)}><sphereGeometry args={[0.18, 12, 8]} /></mesh>}
      {/* the floors stacked above (m_levels) */}
      {floors > 0.02 && [1, 2, 3].map((fl) => (
        <group key={fl} position={[0, 9.5 * fl * q(floors), 0]}>
          {Array.from({ length: NDOORS }, (_, i) => <mesh key={i} position={[-3.95, 3.3, DOORZ(i) + 1.6 * (allFloors * (1 - (has("onefloor") ? k("onefloor", 14) : 0)) + (fl === 1 ? oneFloor : 0))]} material={glow(TECH.cyan, 0.3)}><boxGeometry args={[0.1, 6.2, 3.0]} /></mesh>)}
        </group>
      ))}
      {/* the caretaker's key ring on its hook */}
      <KeyRing f={f} jingle={jingle} lit={has("masterwalk") || id === "m_open" ? 1 : 0} position={[5.0, 4.4 + 1.2 * ringLift, -1.5]} rotation-y={-Math.PI / 2} />
      {/* the key plan chart on the right wall */}
      {plan > 0.02 && (
        <group position={[5.05, 4.6, -8]} rotation-y={-Math.PI / 2}>
          <mesh position={[0, 2.2 - 2.2 * plan, 0]} scale={[1, qs(plan), 1]} material={mat("clay", "#eae4d6")}><planeGeometry args={[7, 4.4]} /></mesh>
          {plan > 0.6 && (
            <group position={[0, 0, 0.02]}>
              <mesh position={[0, 1.5, 0]} material={glow(TECH.amber, q(0.4 + 0.6 * gm))}><circleGeometry args={[0.3, 20]} /></mesh>
              {[-2, 0, 2].map((x, i) => <mesh key={i} position={[x, 0.2, 0]} material={glow(TECH.cyan, q(0.3 + 0.6 * floorKey))}><circleGeometry args={[0.24, 20]} /></mesh>)}
              {[-2, 0, 2].map((x, i) => <mesh key={`l${i}`} position={[x / 2, 0.85, 0]} rotation-z={Math.atan2(1.3, -x) - Math.PI / 2} material={glow("#3a4a5a", 0.9)}><boxGeometry args={[0.04, Math.hypot(x, 1.3) * Math.min(1, tree * 2), 0.01]} /></mesh>)}
              {Array.from({ length: 9 }, (_, i) => <mesh key={`r${i}`} position={[-2.6 + i * 0.65, -1.3, 0]} scale={qs(Math.min(1, Math.max(0, tree * 2 - 1)) + 0.01)} material={glow(tick > 0.5 ? TECH.lime : "#5a6a7a", 0.9)}><boxGeometry args={[0.4, 0.55, 0.01]} /></mesh>)}
            </group>
          )}
        </group>
      )}
      {/* the first door's lock, cut open and master-pinned, on a stand beside it */}
      <Hit f={f} hit={hitFrames(b)} amp={0.006}>
        <group position={LOCKAT} scale={0.75 * (0.6 + 0.4 * cutOpen)}>
          <PinLock {...L} f={f} master={waferShow > 0.02 && waferIn > 0.5 ? { i: MI } : undefined} keyTint={useMaster ? "#ffcf6a" : undefined}
            pull={{ [MI]: [0, 0, 0] }} split={0.1 * topLift} plugK={Math.max(L.plugK ?? 0, 0.6 * stackLit)} ticks={Math.max(L.ticks ?? 0, breakPulse)} keyGlow={bump(b, "cutlit", 30)} />
          {waferShow > 0.02 && waferIn <= 0.5 && (
            <mesh position={[chamberX(MI), TOWER + 0.6 - (TOWER + 0.6 - R - 0.3) * Math.min(1, waferIn * 2), 0.6 * (1 - waferIn)]} material={glow("#7ad1ff", q(0.4 + 0.5 * k("waferlit", 12)))}><cylinderGeometry args={[0.15, 0.15, MW, 20]} /></mesh>
          )}
          <mesh position={[-2.7, -1.6, 0]} material={mat("white", "#3a3f48")}><BevelGeometry args={[6.6, 0.4, 2]} /></mesh>
        </group>
      </Hit>
      <mesh position={[0, jolt(b, "jingle", 0.01), 0]} material={glow(TECH.white, 0.02)}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={4.4} h={0.95} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.44} />
    </Shot>
  );
};
export default Master;
