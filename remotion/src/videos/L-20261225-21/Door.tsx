// Door: a front door at night under a porch light. Its edge is cut away round the lock: the cylinder runs through the
// door's thickness (the key goes in at the outside face, +x), the cam at its back throws the steel deadbolt along the
// door (+z) into the strike plate in the frame. A route board hangs on the porch wall for the video's stops.
// Actions besides the lock's own (acts.tsx): keyhole, cutaway, close, doorwide, back, cam, camwiggle, camname,
// camswing, boltlit, boltpeek, glint, edgelit, bolt, frame, strikein, strike, strikering, pull, pullhard, hold,
// keylit, home, face, facering, slot, thick, ride, stay, ra..rg (route stops), red, align.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FigLabel3D, Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { Grain, Hit, hitFrames, NIGHT, q, qs, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { bump, jolt, lockState } from "./acts";
import { BACKX, Bolt, PinLock, R, RIGHT, stack } from "./lock";

const STOPS = ["ra", "rb", "rc", "rd", "re", "rf", "rg"];
const DOOR = { x0: BACKX - 0.35, x1: 0.35, z0: -13, z1: 3.2, y0: -9.5, y1: 13 };
const ROUTE: V3 = [0.25, 4.6, -21];

const Door: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, has } = b;
  const L = lockState(b);
  const lockP = (b.prm as { lock?: { bolt?: number } }).lock ?? {};
  const turnFrac = Math.min(1, Math.max(0, L.turn! / (Math.PI / 2)));
  const gate = lockP.bolt !== undefined ? 1 : has("bolt") ? k("bolt", 20) : has("catch") && !has("bolt") ? 1 : 1;
  const boltOut = Math.max(0, Math.min(turnFrac, gate) - 0.05 * bump(b, "boltpeek", 20) * -1);
  // the cut-away: the cover over the opening slides off (cutaway) and back (close)
  let cut = has("cutaway") ? k("cutaway", 24) : 1;
  if (has("close")) cut = 1 - k("close", 20) + (has("cutaway") && b.at("cutaway") > b.at("close") ? k("cutaway", 24) : 0);
  if ((b.prm.moments ?? []).every((m) => m.do !== "cutaway" && m.do !== "close") && !has("ins") && !b.prm.moments?.some((m) => m.do.startsWith("r"))) cut = 1;
  if (has("ra") && !has("cutaway")) cut = 1;
  const pullJ = jolt(b, "pull", 0.05, 22) + jolt(b, "pullhard", 0.08, 26);
  const porch = has("keyhole") ? 0.3 + 0.7 * k("keyhole", 20) : 1;
  const route = ((p.beat.params as { route?: string[] }).route ?? []);
  const camK = Math.max(bump(b, "cam", 30), bump(b, "camname", 30), bump(b, "camwiggle", 30));
  const camWig = jolt(b, "camwiggle", 0.25, 30);
  const arc = has("camswing") ? Math.min(1, Math.max(0, (f - b.at("camswing")) / 26)) : -1;
  const strikeK = Math.max(k("strike", 14), bump(b, "strikein", 24));
  const ringK = k("strikering", 12), faceK = Math.max(k("face", 14), k("facering", 14)), slotK = k("slot", 14), thick = k("thick", 16);
  const hl: Record<number, { c: string; o: number }> = {};
  if (L.redK > 0.02) for (let i = 0; i < 5; i++) if (!stack(i, L.ins!, RIGHT, RIGHT).ok) hl[i] = { c: "#ff4a3d", o: L.redK };
  const anchors: Record<string, Anchor> = {
    edge: { look: [-2.6, 0.2, 2.2], dir: [0.45, 0.15, 1], d: 12 },
    cyl: { look: [-2.6, 1.0, 0], dir: [0.1, 0.1, 1], d: 14 },
    cam: { look: [BACKX - 0.2, -0.4, 0.6], dir: [-0.5, 0.15, 1], d: 8 },
    bolt: { look: [BACKX + 0.2, -1.2, 2.4], dir: [-0.2, 0.2, 1], d: 12 },
    frame: { look: [-3.6, -1.2, 3.4], dir: [0.75, 0.25, 1], d: 11 },
    strike: { look: [BACKX + 0.3, -1.2, 3.4], dir: [0.6, 0.25, 1], d: 9 },
    door: { look: [0.4, 1.5, -4.5], dir: [1, 0.12, 0.55], d: 13 },
    face: { look: [0.4, 0, 0], dir: [1, 0.08, 0.2], d: 10 },
    route: { look: [ROUTE[0], ROUTE[1] - 0.8, ROUTE[2]], dir: [1, 0.06, 0.12], d: 13 },
  };
  const pos = (n: string): V3 => n === "cam" ? [BACKX - 0.3, 1.0, 1.0] : n === "strike" ? [BACKX + 0.4, 0.2, 3.9] : anchors[n]?.look ?? [0, 1, 0];
  const signP: V3 = [-2.4, 4.6, 3.6];
  const wood = mat("clay", "#7a3b22", { roughness: 0.7 });
  const H = DOOR.y1 - DOOR.y0;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="door" backdrop={NIGHT} bloom={1.2} fov={36}
      dust={{ c: [0, 2, 0], r0: 10, r1: 30, size: 0.08, color: "#ffd9a8" }}>
      <Focus at={anchors.cyl!.look} range={6} />
      <directionalLight position={[10, 12, 8]} intensity={0.9} />
      <pointLight position={[5, 11, 4]} intensity={q(porch) * 30} distance={40} color="#ffd59a" />
      <pointLight position={[-3, 3, 8]} intensity={1.4} distance={18} color="#cfe0ff" />
      <Hit f={f} hit={hitFrames(b)} amp={0.006}>
        <group position={[0, 0, 0]} rotation-y={pullJ}>
          {/* the door slab round the opening (x∈[x0,x1], y∈[-2.6,4.3], z∈[-1.6,3.2] is the cut-away) */}
          <mesh position={[(DOOR.x0 + DOOR.x1) / 2, (4.3 + DOOR.y1) / 2, (DOOR.z0 + DOOR.z1) / 2]}><BevelGeometry args={[DOOR.x1 - DOOR.x0, DOOR.y1 - 4.3, DOOR.z1 - DOOR.z0]} /><Grain k="doorA" c="#7a3b22" /></mesh>
          <mesh position={[(DOOR.x0 + DOOR.x1) / 2, (DOOR.y0 - 2.6) / 2, (DOOR.z0 + DOOR.z1) / 2]}><BevelGeometry args={[DOOR.x1 - DOOR.x0, -2.6 - DOOR.y0, DOOR.z1 - DOOR.z0]} /><Grain k="doorB" c="#7a3b22" /></mesh>
          <mesh position={[(DOOR.x0 + DOOR.x1) / 2, 0.85, (DOOR.z0 - 1.6) / 2]} material={wood}><BevelGeometry args={[DOOR.x1 - DOOR.x0, 6.9, -1.6 - DOOR.z0]} /></mesh>
          {/* panels on the outside face */}
          {[[6.5, -6], [6.5, -10], [-6, -6], [-6, -10]].map(([y, z], i) => <mesh key={i} position={[DOOR.x1 + 0.03, y!, z!]} material={mat("clay", "#6a311c")}><BevelGeometry args={[0.08, 5, 3]} /></mesh>)}
          {/* the cover over the cut-away, sliding off toward us */}
          {cut < 0.98 && <mesh position={[(DOOR.x0 + DOOR.x1) / 2, 0.85, 0.8 + 6 * cut]} material={mat("clay", "#7a3b22", { transparent: true, opacity: q(1 - cut) })}><BevelGeometry args={[DOOR.x1 - DOOR.x0, 6.9, 4.8]} /></mesh>}
          {/* the edge plate round the bolt */}
          <mesh position={[(DOOR.x0 + DOOR.x1) / 2, -1.2, DOOR.z1 + 0.02]} material={mat("white", "#c9a24a", { emissive: TECH.amber, emissiveIntensity: q(0.4 * bump(b, "edgelit", 30)) })}><BevelGeometry args={[2.2, 3.4, 0.06]} /></mesh>
          {/* the lock's brass face on the outside, its keyway slot */}
          <mesh position={[DOOR.x1 + 0.08, 0, 0]} rotation-z={Math.PI / 2} material={mat("white", "#d6a548", { emissive: TECH.amber, emissiveIntensity: q(0.35 * faceK) })}><cylinderGeometry args={[1.5, 1.5, 0.12, 40]} /></mesh>
          <mesh position={[DOOR.x1 + 0.15, -0.05, 0]} material={glow(slotK > 0.02 ? TECH.cyan : "#1b160c", slotK > 0.02 ? q(0.5 + 0.5 * slotK) : 1)}><boxGeometry args={[0.02, 1.1, 0.2]} /></mesh>
          {faceK > 0.02 && <mesh position={[DOOR.x1 + 0.2, 0, 0]} rotation-y={Math.PI / 2} scale={qs(1.6 - 0.6 * k("facering", 12))} material={glow(TECH.amber, q(0.8 * k("facering", 12)))}><torusGeometry args={[1.7, 0.05, 8, 48]} /></mesh>}
          {/* the cylinder and its cam, and the deadbolt */}
          <PinLock {...L} f={f} hl={hl} keyGlow={bump(b, "keylit", 30)} glassK={0.7} />
          {camK > 0.02 && <mesh position={[BACKX - 0.12, 0, 0]} rotation-z={Math.PI / 2} material={glow(TECH.amber, q(0.35 * camK))}><cylinderGeometry args={[0.7, 0.7, 0.2, 32]} /></mesh>}
          <group position={[BACKX - 0.12, 0, 0]} rotation-x={camWig}>{arc >= 0 && arc < 1 && <mesh rotation-y={Math.PI / 2} material={glow(TECH.amber, q(0.9 * (1 - arc)))}><torusGeometry args={[1.1, 0.04, 8, 40, Math.PI * 0.5 * Math.max(0.05, arc)]} /></mesh>}</group>
          <Bolt out={boltOut} lit={Math.max(k("boltlit", 14) * 0.8, bump(b, "glint", 20))} position={[BACKX + 0.3, -1.2, 0]} />
          {thick > 0.02 && (
            <group position={[0, 4.0, DOOR.z1 + 0.3]}>
              <mesh position={[(DOOR.x0 + DOOR.x1) / 2, 0, 0]} scale={[qs(thick), 1, 1]} material={glow(TECH.cyan, 0.9)}><boxGeometry args={[DOOR.x1 - DOOR.x0, 0.05, 0.05]} /></mesh>
              {[DOOR.x0, DOOR.x1].map((x, i) => <mesh key={i} position={[x, 0, 0]} material={glow(TECH.cyan, q(thick))}><boxGeometry args={[0.05, 0.5, 0.05]} /></mesh>)}
            </group>
          )}
        </group>
      </Hit>
      {/* the frame beside the door edge, its strike plate */}
      <group>
        {/* the frame: cut away round the lock (above and below), with a short block holding the strike at the back */}
        {[[4.3, DOOR.y1 + 0.6], [DOOR.y0 - 0.6, -2.6]].map(([y0, y1], i) => <mesh key={i} position={[(DOOR.x0 + DOOR.x1) / 2, (y0! + y1!) / 2, DOOR.z1 + 1.0]} material={mat("clay", "#e8e0d2", { emissive: TECH.amber, emissiveIntensity: q(0.15 * bump(b, "frame", 30)) })}><BevelGeometry args={[DOOR.x1 - DOOR.x0 + 0.8, y1! - y0!, 1.5]} /></mesh>)}
        <mesh position={[BACKX + 0.3, -1.2, DOOR.z1 + 0.24]} material={mat("white", "#c9a24a", { emissive: TECH.amber, emissiveIntensity: q(0.5 * strikeK) })}><BevelGeometry args={[1.3, 2.4, 0.06]} /></mesh>
        {ringK > 0.02 && <mesh position={[BACKX + 0.3, -1.2, DOOR.z1 + 0.35]} scale={qs(1.6 - 0.6 * ringK)} material={glow(TECH.amber, q(0.9 * ringK))}><torusGeometry args={[1.0, 0.04, 8, 40]} /></mesh>}
        {/* the porch wall and floor, the lamp */}
        <mesh position={[-4, 1.5, -30]}><BevelGeometry args={[8, 26, 30]} /><Grain k="porch" c="#55606e" /></mesh>
        <mesh position={[8, DOOR.y0 - 0.3, 0]}><BevelGeometry args={[22, 0.6, 60]} /><Grain k="porchfloor" c="#4a423a" /></mesh>
        <group position={[1.4, 10.5, 5]}>
          <mesh material={mat("glossy", "#202020")}><BevelGeometry args={[0.6, 1.4, 0.6]} /></mesh>
          <mesh position={[0, -0.2, 0]} material={glow("#ffe2a8", q(porch))}><sphereGeometry args={[0.32, 16, 12]} /></mesh>
        </group>
      </group>
      {/* the route board on the porch wall */}
      {route.length > 0 && (
        <group position={ROUTE} rotation-y={Math.PI / 2}>
          <mesh position={[0, -1.2, -0.1]} material={mat("clay", "#1d222b")}><BevelGeometry args={[11, 8.4, 0.2]} /></mesh>
          {route.map((name, i) => {
            const kk = has(STOPS[i]!) ? k(STOPS[i]!, 10) : 1;
            const drop = 1.2 * (1 - kk);
            const col = i === route.length - 1 ? TECH.amber : TECH.cyan;
            return (
              <group key={i} position={[i % 2 ? 2.7 : -2.7, 1.8 - Math.floor(i / 2) * 1.75 + (i === 6 ? 0 : 0) + drop, 0.1]} scale={qs(Math.max(0.01, kk))}>
                <mesh material={mat("white", "#2a313d")}><BevelGeometry args={[5, 1.3, 0.1]} /></mesh>
                <mesh position={[0, -0.62, 0.06]} material={glow(col, 0.9)}><boxGeometry args={[4.8, 0.05, 0.02]} /></mesh>
                {kk > 0.02 && <FigLabel3D fig={name} at={[0, 0, 0.08]} start={0} count={0} face="front" height={0.5} color={i === route.length - 1 ? TECH.amber : TECH.white} />}
              </group>
            );
          })}
        </group>
      )}
      <mesh position={[0, R, 0]} material={glow(TECH.white, 0.02)}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={3.6} h={0.95} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.44} />
    </Shot>
  );
};
export default Door;
