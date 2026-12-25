// Clear: a locksmith's bench at night, the front-door lock cut in half inside a clear acrylic case on a stand (the
// demand video's own picture: the lock cut along its pins, the key sliding in). A brass desk lamp, a tray of loose
// springs and tumblers, the deadbolt's tail behind the cam. The lock moves from the beat's moments (acts.tsx);
// Actions (params.moments `do`) besides the lock's own: jam, rowsweep, keyrise, wrongkey, bolt, miss, gap, red, slice,
// open, parts, plugout, plugin, plugspin, clamp, mount, empty, holes, drill, refill, pullone, stackback, ask, lamp,
// ring, doors, tenant, peekback.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { Grain, Hit, hitFrames, q, qs, Shot, SignBoard, useBeat, Words, WARM, type Anchor } from "./kit";
import { Ask, bump, DeskLamp, GhostBar, KeyRing, lockState, RedRing, RowSweep } from "./acts";
import { BACKX, Bolt, chamberX, PinLock, R, RIGHT, WRONG, stack, TOWER, BRASS } from "./lock";

const Clear: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const wrong = has("wrongkey");
  const L = lockState(b, wrong ? { ins: 1 } : {});
  // the key hidden until it swings up, a red-handled one for the tease
  const showKey = !has("keyrise") || f >= at("keyrise") || L.ins! > 0.05;
  const rise = has("keyrise") ? 1 - k("keyrise", 18) : 0;
  const wrongK = wrong ? k("wrongkey", 18) : 0;
  const cuts = wrongK > 0.02 ? WRONG : showKey ? RIGHT : null;
  const keyOff: [number, number] = [wrongK > 0.02 ? 1.4 * (1 - wrongK) : -1.2 * rise, rise * 1.5 + (wrongK > 0.02 ? 1.2 * (1 - wrongK) : 0)];
  const insW = wrongK > 0.02 ? 0 : L.ins!;
  // stacks pulled out of the row (empty / refill), one stack pulled forward
  const out = has("empty") ? k("empty", 18) * (1 - k("refill", 18)) : 0;
  const one = has("pullone") ? k("pullone", 18) * (1 - k("stackback", 18)) : 0;
  const pull: Record<number, V3> = {};
  for (let i = 0; i < 5; i++) pull[i] = [0, 3.2 * out, 2.4 * out + (i === 2 ? 1.6 * one : 0)];
  const lower: Record<number, number> = has("miss") ? { 1: 0.12 * k("miss", 14) } : {};
  const st = stack(1, insW, RIGHT, cuts, undefined);
  const gapK = k("gap", 12);
  // red blockers: every stack not on the line
  const hl: Record<number, { c: string; o: number }> = {};
  const redK = Math.max(L.redK, has("miss") ? k("gap", 12) : 0);
  if (redK > 0.02) for (let i = 0; i < 5; i++) if (!stack(i, insW, RIGHT, cuts).ok || (lower[i] ?? 0) > 0.05) hl[i] = { c: "#ff4a3d", o: redK };
  const slice = has("slice") ? k("slice", 24) : 1;
  const swingY = has("open") ? 0.6 * (1 - k("open", 24)) : 0.15 * Math.sin(f * 0.004);
  const ghostPlug = has("plugout") ? k("plugout", 20) * (1 - k("plugin", 20)) : has("parts") ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at("parts")) / 40))) * 0.6 : 0;
  const spin = has("plugspin") && f >= at("plugspin") ? Math.min(1, (f - at("plugspin")) / 40) * Math.PI * 2 : 0;
  const clamp = k("clamp", 12);
  const boltOut = has("bolt") ? k("bolt", 20) : L.turn! > 0.3 ? Math.min(1, L.turn! / (Math.PI / 2)) : 0;
  const drill = has("drill") ? Math.min(1, Math.max(0, (f - at("drill")) / 24)) : 0;
  const sweep = has("rowsweep") ? Math.min(1, Math.max(0, (f - at("rowsweep")) / 30)) : -1;
  const lamp = has("lamp") ? 0.5 * (1 - k("lamp", 24)) : 0;
  const ring = k("ring", 18), doors = k("doors", 24), tenant = k("tenant", 16);
  const ask = k("ask", 12);
  const anchors: Record<string, Anchor> = {
    lock: { look: [-1.8, 1.1, 0], dir: [0.3, 0.16, 1], d: 10 },
    pins: { look: [-2.9, 1.3, 0], dir: [0.12, 0.08, 1], d: 15 },
    mid: { look: [chamberX(2), 1.0, 0], dir: [0.1, 0.04, 1], d: 9 },
    key: { look: [2.6, 0.3, 0.8], dir: [0.35, 0.18, 1], d: 12 },
    plug: { look: [-2.6, 0, 0], dir: [0.3, 0.2, 1], d: 13 },
    housing: { look: [-2.6, 1.6, 0], dir: [-0.2, 0.2, 1], d: 15 },
    back: { look: [-5.9, 0.2, 0], dir: [-0.7, 0.2, 1], d: 12 },
  };
  const pos = (n: string): V3 => n === "lock" ? [-0.8, TOWER + 0.4, 0.4] : n === "housing" ? [-5.2, TOWER - 0.6, 0.3] : n === "plug" ? [0.4, -R - 0.4, 0.5] : anchors[n]?.look ?? [0, 1, 0];
  const signP: V3 = [-2.4, 3.9, -1.4];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="clear" backdrop={WARM} bloom={1.15} fov={36}
      dust={{ c: [-2, 2, 0], r0: 6, r1: 20, size: 0.07, color: "#ffd9a8" }}>
      <Focus at={anchors.pins!.look} range={5} />
      <directionalLight position={[-6, 10, 9]} intensity={1.1} />
      <pointLight position={[3, 5, 6]} intensity={1.3} distance={22} color="#ffe6c8" />
      {/* the bench: a dark oak top and the back wall's pegboard */}
      <mesh position={[-1, -2.05, 0]}><BevelGeometry args={[20, 0.4, 7]} /><Grain k="bench" c="#5a3a24" /></mesh>
      <mesh position={[-1, 3, -3.6]}><BevelGeometry args={[20, 10, 0.2]} /><Grain k="peg" c="#3a302a" /></mesh>
      {Array.from({ length: 60 }, (_, i) => <mesh key={i} position={[-10 + (i % 15) * 1.3, 0.5 + Math.floor(i / 15) * 1.3, -3.48]} material={mat("glossy", "#120e0b")}><circleGeometry args={[0.07, 10]} /></mesh>)}
      {/* the stand under the lock */}
      <mesh position={[-2.7, -1.6, 0]} material={mat("white", "#3a3f48")}><BevelGeometry args={[7, 0.5, 2.4]} /></mesh>
      {clamp > 0.02 && [-5, -0.6].map((x, i) => <mesh key={i} position={[x, -1.33, 0.9]} rotation-y={clamp * 6} material={mat("white", "#d0d5dd")}><cylinderGeometry args={[0.16, 0.16, 0.12, 6]} /></mesh>)}
      {has("mount") && <mesh position={[-2.7, -1.0, -1.45]} material={mat("white", "#59616d", { emissive: TECH.cyan, emissiveIntensity: q(0.3 * bump(b, "mount", 30)) })}><BevelGeometry args={[6.6, 0.7 + 0.3 * k("mount", 16), 0.12]} /></mesh>}
      <Hit f={f} hit={hitFrames(b)} amp={0.008}>
        <group rotation-y={swingY} scale={0.5 + 0.5 * slice}>
          <group position={[0, 0, 0]} rotation-x={spin}>
            <PinLock {...L} f={f} ins={insW} cuts={cuts} pull={pull} lower={lower} hl={hl} keyOff={keyOff} keyTint={wrongK > 0.02 ? "#e0584a" : undefined} glassK={0.4 + 0.6 * slice} />
          </group>
          {ghostPlug > 0.02 && (
            <mesh position={[(BACKX + 0.15) / 2 + 2.4 * ghostPlug, 0, 0.9 * ghostPlug]} rotation-z={Math.PI / 2} material={mat("white", BRASS, { transparent: true, opacity: 0.55, emissive: BRASS, emissiveIntensity: 0.2 })}>
              <cylinderGeometry args={[R, R, 0.15 - BACKX, 32]} />
            </mesh>
          )}
          {/* the deadbolt's tail behind the cam */}
          <Bolt out={boltOut} lit={bump(b, "bolt", 30)} position={[BACKX - 0.5, -1.0, -1.2]} />
          {drill > 0.02 && drill < 1 && Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[chamberX(i), TOWER - (TOWER + 0.4) * drill, 0.25]} material={glow(TECH.cyan, 0.9)}><sphereGeometry args={[0.09, 10, 8]} /></mesh>)}
          {sweep >= 0 && <RowSweep k={sweep} />}
          <GhostBar k={0} />
          {gapK > 0.02 && <mesh position={[chamberX(1), (st.breaks[0]! - 0.12 + R) / 2, 0.22]} material={glow("#ff4a3d", q(0.9 * gapK))}><boxGeometry args={[0.34, 0.12, 0.03]} /></mesh>}
          {gapK > 0.02 && <RedRing k={gapK} at={[chamberX(1), R, 0.3]} r={0.35} />}
        </group>
      </Hit>
      {/* the lamp, and the tray of loose springs and tumblers */}
      <DeskLamp position={[-9, -1.85, -1.5]} swing={lamp} on={0.8 + 0.2 * Math.sin(f * 0.05) * 0.1} />
      <group position={[5.2, -1.75, 1.2]}>
        <mesh material={mat("white", "#6b7280")}><BevelGeometry args={[2.6, 0.2, 1.6]} /></mesh>
        {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-1 + (i % 5) * 0.48, 0.18, -0.4 + Math.floor(i / 5) * 0.7]} rotation-z={Math.PI / 2 + i} material={mat("white", i % 3 ? "#e2b85a" : "#c9ced8")}><cylinderGeometry args={[0.1, 0.1, 0.4 + 0.05 * (i % 4), 12]} /></mesh>)}
      </group>
      {/* the caretaker's key ring and the doors of a building (the master-key tease) */}
      {ring > 0.02 && <KeyRing f={f} jingle={1} lit={tenant} position={[3.6, 2.2 + 0.8 * (1 - ring), 1.2]} scale={qs(ring) * 1.2} />}
      {doors > 0.02 && Array.from({ length: 6 }, (_, i) => (
        <group key={i} position={[-8 + i * 2.2, 4.6, -3.2]} scale={qs(Math.min(1, doors * 6 - i))}>
          <mesh material={glow(TECH.cyan, 0.5)}><ringGeometry args={[0.6, 0.66, 4, 1, Math.PI / 4]} /></mesh>
          <mesh position={[0.25, -0.1, 0.01]} material={glow(TECH.amber, 0.9)}><circleGeometry args={[0.06, 10]} /></mesh>
        </group>
      ))}
      <Ask k={ask} at={has("wrongkey") || has("doors") ? [-2.6, TOWER + 0.9, 0.6] : [2.2, 2.2, 0.8]} />
      <mesh position={[0, -0.4, 0]} material={glow(TECH.white, 0.02)}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={3.6} h={0.95} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.44} />
    </Shot>
  );
};
export default Clear;
