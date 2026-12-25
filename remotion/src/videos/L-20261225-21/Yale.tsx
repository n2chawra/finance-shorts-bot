// Yale: a lock maker's workshop in New England in the 1860s (Lemelson Center, MIT; Google Patents US 31,278 and
// US 48,475): a wooden workbench by a window, an oil lamp, a patent drawing pinned to a board, framed portraits on the
// wall (drawn as plain engraving-style silhouettes, not likenesses), a bank vault door with a dial (his bank lock), the
// round grooved key and its brass cylinder with pin pairs on springs, then the thin flat steel key in a narrow slot,
// a key ring, a small model front door, the company sign and the brick factory seen through the panes.
// Actions: lamp, portrait, portraitb, nameplate, tools, file, vault, dial, bolts, patent, cyl, springs, pairs, roundkey,
// roundspin, grooves, roundin, roundout, flatrise, flatturn, thin, flatlit, flatin, slot, turnflat, ring, onring,
// jingle, shrinkcyl, door, doorlock, sign, signlit, factory, smoke, stamp, doors, globe.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FigLabel3D, Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { Grain, Hit, hitFrames, q, qs, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { bump, KeyRing, seq } from "./acts";
import { Key, PinLock, RIGHT } from "./lock";

const DUSKROOM = { top: "#2a1e14", bottom: "#0a0705", glow: "rgba(255,180,100,0.16)" };

const Portrait: React.FC<{ at: V3; k: number; lit?: number }> = ({ at, k, lit = 0 }) => (k <= 0.02 ? null : (
  <group position={[at[0], at[1] + 1.2 * (1 - k), at[2]]} rotation-x={(1 - k) * 0.6}>
    <mesh material={mat("white", "#9c7a32")}><BevelGeometry args={[2.4, 3.0, 0.15]} /></mesh>
    <mesh position={[0, 0, 0.09]} material={mat("clay", "#e9dfc8", { emissive: TECH.amber, emissiveIntensity: q(0.15 * lit) })}><planeGeometry args={[2.0, 2.6]} /></mesh>
    {/* a plain engraving-style bust silhouette */}
    <mesh position={[0, 0.25, 0.1]} material={mat("clay", "#3a3026")}><circleGeometry args={[0.5, 24]} /></mesh>
    <mesh position={[0, -0.75, 0.1]} material={mat("clay", "#3a3026")}><circleGeometry args={[0.85, 24, 0, Math.PI]} /></mesh>
  </group>
));

const Yale: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const id = p.beat.id;
  const lamp = has("lamp") ? 0.5 + 0.5 * k("lamp", 16) : 1;
  const portrait = has("portrait") ? k("portrait", 20) : id === "y_company" ? 1 : 0;
  const portraitB = k("portraitb", 20);
  const tools = k("tools", 20), file = has("file") && f >= at("file") ? Math.sin((f - at("file")) * 0.4) : 0;
  const vault = k("vault", 26), dial = has("dial") && f >= at("dial") ? (f - at("dial")) * 0.08 : 0, bolts = k("bolts", 18);
  const patent = has("patent") ? k("patent", 24) : 0;
  const cyl = Math.max(k("cyl", 20), id === "y_patent" ? 0 : 0);
  const pairs = has("pairs") && f >= at("pairs") ? 1 : 0;
  const springsK = bump(b, "springs", 30);
  const round = has("roundkey") ? k("roundkey", 20) : id === "y_flat" ? 1 : 0;
  const roundIn = has("roundin") ? k("roundin", 24) : id === "y_flat" ? 1 : 0;
  const roundOut = k("roundout", 22);
  const roundSpin = has("roundspin") && f >= at("roundspin") ? (f - at("roundspin")) * 0.05 : 0;
  const grooves = bump(b, "grooves", 40);
  const flat = has("flatrise") ? k("flatrise", 20) : id === "y_small" ? 1 : 0;
  const flatTurn = has("flatturn") ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at("flatturn")) / 30))) * 1.5 : 0;
  const thin = bump(b, "thin", 30);
  const flatIns = seq(b, { flatin: [1, 30] }, 0);
  const plugTurn = seq(b, { turnflat: [Math.PI / 2, 24], doorlock: [Math.PI / 2, 24] }, 0);
  const ring = k("ring", 18), onRing = k("onring", 20), jingle = has("jingle") && f >= at("jingle") ? 1 : 0;
  const shrinkCyl = k("shrinkcyl", 24), doorK = k("door", 24);
  const sign = k("sign", 18), signLit = k("signlit", 14), factory = k("factory", 30), smoke = has("smoke") || has("factory") ? 1 : 0;
  const stamp = bump(b, "stamp", 20), doors = k("doors", 30), globe = has("globe") && f >= at("globe") ? (f - at("globe")) * 0.06 : 0;
  const slot = k("slot", 14);
  const name = k("nameplate", 14);
  const showFlatLock = id === "y_flat" || id === "y_small";
  const anchors: Record<string, Anchor> = {
    bench: { look: [0, 2.2, 0], dir: [0.2, 0.2, 1], d: 20 },
    vault: { look: [-6, 3, -2.5], dir: [0.3, 0.1, 1], d: 13 },
    patent: { look: [4.5, 4.5, -3.2], dir: [-0.1, 0.05, 1], d: 9 },
    round: { look: [1.2, 1.6, 0.5], dir: [0.15, 0.25, 1], d: 11 },
    flat: { look: [1.2, 1.6, 0.5], dir: [0.1, 0.25, 1], d: 10 },
    ring: { look: [-2.8, 2.4, 1], dir: [0.1, 0.1, 1], d: 10 },
    door: { look: [-3.2, 2.2, 0], dir: [0.4, 0.15, 1], d: 9 },
    window: { look: [0, 5.5, -3.4], dir: [0.05, 0.05, 1], d: 16 },
    sign: { look: [0, 7.4, -3.2], dir: [0, 0.05, 1], d: 11 },
  };
  const pos = (n: string): V3 => n === "portrait" ? [-8.2, 4.2, -3.0] : n === "vault" ? [-6, 6.4, -2.2] : n === "patent" ? [4.5, 6.6, -3.0] : n === "flat" ? [3.6, 3.2, 0.6] : n === "sign" ? [0, 8.8, -3.0] : anchors[n]?.look ?? [0, 2, 0];
  const signP: V3 = [7.4, 7.6, -3.0];
  const brass = mat("white", "#d6a548", { metalness: 0.3, roughness: 0.42 });
  return (
    <Shot p={p} b={b} anchors={anchors} seed="yale" backdrop={DUSKROOM} bloom={1.15} fov={36}
      dust={{ c: [0, 3, 0], r0: 6, r1: 20, size: 0.06, color: "#ffdca8" }}>
      <Focus at={anchors.round!.look} range={6} />
      <directionalLight position={[-3, 12, 10]} intensity={0.8} />
      <mesh position={[0, -0.3, 2]}><BevelGeometry args={[30, 0.4, 14]} /><Grain k="shopfloor" c="#3e2a1c" /></mesh>
      {/* the back wall: planks, the window, the shelf */}
      <mesh position={[0, 5, -3.6]}><BevelGeometry args={[26, 14, 0.3]} /><Grain k="shopwall" c="#4f3828" /></mesh>
      <group position={[0, 5.6, -3.4]}>
        <mesh material={mat("clay", "#2a1a10")}><BevelGeometry args={[6.4, 4.4, 0.2]} /></mesh>
        <mesh position={[0, 0, 0.12]} material={mat("glass", "#33507a", { opacity: 0.8, emissive: "#203a66", emissiveIntensity: 0.5 })}><planeGeometry args={[6, 4]} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[0, 0, 0.16]} rotation-z={s > 0 ? 0 : Math.PI / 2} material={mat("clay", "#2a1a10")}><boxGeometry args={[s > 0 ? 0.12 : 4.2, s > 0 ? 4.2 : 0.12, 0.06]} /></mesh>)}
        {/* the brick factory outside, rising on its word */}
        {factory > 0.02 && (
          <group position={[0, -2 + 1.6 * factory, -0.4]} scale={qs(factory)}>
            <mesh position={[0, 0.3, 0]} material={mat("clay", "#8a3b26")}><BevelGeometry args={[4.4, 1.4, 0.2]} /></mesh>
            {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-1.8 + i * 0.5, 0.4, 0.12]} material={glow("#ffd07a", 0.8)}><planeGeometry args={[0.22, 0.32]} /></mesh>)}
            {[-1.2, 0.6].map((x, i) => <mesh key={i} position={[x, 1.6, 0]} material={mat("clay", "#7a3220")}><BevelGeometry args={[0.4, 1.4, 0.3]} /></mesh>)}
            {smoke > 0 && Array.from({ length: 10 }, (_, i) => { const u = ((f * 0.008 + i / 10) % 1); return <mesh key={`s${i}`} position={[(i % 2 ? 0.6 : -1.2) + u * 0.8, 2.4 + u * 1.6, 0]} material={glow("#9aa3b0", q(0.4 * (1 - u)))}><sphereGeometry args={[0.15 + 0.3 * u, 10, 8]} /></mesh>; })}
          </group>
        )}
      </group>
      {/* the company sign over the window */}
      {sign > 0.02 && (
        <group position={[0, 7.4 + 1.5 * (1 - sign), -3.2]}>
          <mesh material={mat("clay", "#1f3324")}><BevelGeometry args={[8.6, 1.2, 0.12]} /></mesh>
          <FigLabel3D fig="YALE LOCK MANUFACTURING CO." at={[0, 0, 0.08]} start={0} count={0} face="front" height={0.42} color={signLit > 0.5 ? "#ffd27a" : "#e9dcc0"} plate={false} />
        </group>
      )}
      {/* portraits and name plate */}
      <Portrait at={[-8.2, 5.6, -3.3]} k={portrait} lit={name} />
      <Portrait at={[-5.4, 5.6, -3.3]} k={portraitB} />
      {portrait > 0.02 && <mesh position={[-8.2, 3.7, -3.3]} material={mat("white", "#c9a24a", { emissive: TECH.amber, emissiveIntensity: q(0.5 * name) })}><BevelGeometry args={[1.8, 0.4, 0.08]} /></mesh>}
      {/* the patent drawing pinned to its board */}
      <group position={[4.5, 4.6, -3.3]}>
        <mesh material={mat("clay", "#5a4030")}><BevelGeometry args={[4.2, 3.4, 0.1]} /></mesh>
        <mesh position={[0, 1.5 - 1.5 * patent, 0.07]} scale={[1, Math.max(0.01, patent), 1]} material={mat("clay", "#efe4c8")}><planeGeometry args={[3.8, 3.0]} /></mesh>
        {patent > 0.5 && Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-1.2 + (i % 3) * 1.2, 0.5 - Math.floor(i / 3) * 1.0, 0.09]} material={mat("glossy", "#3a3026")}><ringGeometry args={[0.3, 0.33, 24]} /></mesh>)}
        {patent > 0.5 && <mesh position={[0, -1.1, 0.09]} material={mat("glossy", "#3a3026")}><boxGeometry args={[3.2, 0.03, 0.01]} /></mesh>}
      </group>
      {/* the bench, the oil lamp, the tools */}
      <mesh position={[0, 0.4, 0]}><BevelGeometry args={[18, 0.5, 5]} /><Grain k="shopbench" c="#6e4a2c" /></mesh>
      <group position={[7.2, 0.65, -1]}>
        <mesh position={[0, 0.25, 0]} material={brass}><cylinderGeometry args={[0.5, 0.6, 0.5, 24]} /></mesh>
        <mesh position={[0, 1.1, 0]} material={mat("glass", "#ffe8c0", { opacity: 0.4 })}><sphereGeometry args={[0.55, 20, 14]} /></mesh>
        <mesh position={[0, 1.0, 0]} material={glow("#ffc66a", q(lamp))}><sphereGeometry args={[0.16, 12, 8]} /></mesh>
        <pointLight position={[0, 1.2, 0.5]} intensity={q(lamp) * 12} distance={22} color="#ffcc80" />
      </group>
      {tools > 0.02 && [0, 1, 2].map((i) => <mesh key={i} position={[-1 + i * 0.9 + 2 * (1 - tools), 0.72, 1.6]} rotation-y={i * 0.4} material={mat("white", i === 1 ? "#8b6a3a" : "#9aa1ad")}><BevelGeometry args={[1.6, 0.12, 0.22]} /></mesh>)}
      {has("file") && <mesh position={[1.4 + 0.3 * file, 0.85, 1.2]} rotation-y={0.3} material={mat("white", "#7d8592")}><BevelGeometry args={[1.8, 0.1, 0.25]} /></mesh>}
      <Hit f={f} hit={hitFrames(b)} amp={0.008}>
        <group>
          {/* the bank vault door with its dial */}
          {vault > 0.02 && (
            <group position={[-6 - 4 * (1 - vault), 3.2, -2.6]}>
              <mesh rotation-x={Math.PI / 2} material={mat("white", "#7d8592", { metalness: 0.4, roughness: 0.4 })}><cylinderGeometry args={[2.6, 2.6, 0.6, 48]} /></mesh>
              <mesh position={[0, 0, 0.36]} rotation-z={dial} rotation-x={Math.PI / 2} material={mat("white", "#c9ced8")}><cylinderGeometry args={[0.7, 0.7, 0.2, 32]} /></mesh>
              <mesh position={[0, 0.5, 0.48]} rotation-z={dial} material={glow(TECH.amber, 0.9)}><boxGeometry args={[0.06, 0.3, 0.02]} /></mesh>
              {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[2.6 + 0.6 * bolts, -1.5 + i * 0.6, 0]} rotation-z={Math.PI / 2} material={mat("white", "#c9ced8")}><cylinderGeometry args={[0.16, 0.16, 1, 14]} /></mesh>)}
            </group>
          )}
          {/* the brass cylinder with pin pairs on springs (the round-key lock) */}
          {(cyl > 0.02 || id === "y_flat") && !showFlatLock && (
            <group position={[-0.8, 1.6 + 1.2 * (1 - cyl), 0.2]}>
              <mesh rotation-z={Math.PI / 2} material={brass}><cylinderGeometry args={[0.9, 0.9, 3.2, 32, 1, false, Math.PI / 2, Math.PI]} /></mesh>
              {Array.from({ length: 4 }, (_, i) => {
                const y = pairs ? 0.15 * Math.sin(f * 0.15 + i) : 0;
                return (
                  <group key={i} position={[-1.1 + i * 0.7, 0, 0.02]}>
                    <mesh position={[0, 0.25 + y, 0]} material={mat("white", "#e2b85a")}><cylinderGeometry args={[0.1, 0.1, 0.4, 12]} /></mesh>
                    <mesh position={[0, 0.7 + y, 0]} material={mat("white", "#c9ced8")}><cylinderGeometry args={[0.1, 0.1, 0.4, 12]} /></mesh>
                    <mesh position={[0, 1.15, 0]} material={springsK > 0.02 ? glow(TECH.lime, q(0.5 + 0.5 * springsK)) : mat("white", "#b6bcc6")}><cylinderGeometry args={[0.08, 0.08, 0.4 - 0.1 * y, 8, 1, true]} /></mesh>
                  </group>
                );
              })}
            </group>
          )}
          {/* the round grooved key */}
          {round > 0.02 && (
            <group position={[2.6 - 1.6 * roundIn + 2.6 * roundOut, 1.6 + 1.0 * (1 - round) - 0.9 * roundOut, 0.2 + 1.2 * roundOut]} rotation-x={roundSpin}>
              <group scale={0.55}><Key cuts={RIGHT} round glowK={0.4 * grooves} /></group>
            </group>
          )}
          {/* the thin flat steel key and its new cylinder */}
          {flat > 0.02 && (
            <group position={[3.2 - 3.4 * shrinkCyl, 1.3 + 1.6 * flat * (1 - flatIns) + 0.9 * onRing, 0.4]} rotation-y={flatTurn}>
              <group scale={0.5} position={[1.6 * (1 - flatIns), 0, 0]}><Key cuts={RIGHT} glowK={Math.max(0.5 * k("flatlit", 14) * (1 - k("flatin", 20)), 0.3 * thin)} /></group>
            </group>
          )}
          {showFlatLock && (
            <group position={[0.6 - 3.4 * shrinkCyl, 1.3, 0.4]} scale={0.5}>
              <PinLock f={f} ins={Math.max(flatIns, id === "y_small" ? 1 : 0)} cuts={RIGHT} turn={plugTurn} glassK={0.8} cam={false} housingK={slot} line={0.3 * slot} />
            </group>
          )}
          {(ring > 0.02 || onRing > 0.02) && <KeyRing f={f} jingle={jingle} n={3} position={[-2.8, 2.6 + 0.6 * (1 - ring), 1]} scale={qs(Math.max(ring, onRing))} />}
          {/* the small model front door */}
          {doorK > 0.02 && (
            <group position={[-3.2, 0.65, -0.8]}>
              <mesh position={[0, 1.8, -0.2]} material={mat("clay", "#e9dcc4")}><BevelGeometry args={[2.6, 3.8, 0.3]} /></mesh>
              <group position={[-1.0, 0, 0]} rotation-y={-1.2 * (1 - doorK)}><mesh position={[1.0, 1.75, 0]} material={mat("clay", "#7a3b22")}><BevelGeometry args={[2.0, 3.4, 0.2]} /></mesh><mesh position={[1.7, 1.7, 0.13]} material={brass}><cylinderGeometry args={[0.12, 0.12, 0.08, 16]} /></mesh></group>
            </group>
          )}
          {/* the maker's mark pressed into a brass lock face, and the small doors */}
          {stamp > 0.02 && <mesh position={[1.6, 0.8 + 0.4 * (1 - stamp), 1.6]} material={glow(TECH.amber, q(stamp))}><cylinderGeometry args={[0.5, 0.5, 0.08, 24]} /></mesh>}
          {doors > 0.02 && Array.from({ length: 5 }, (_, i) => (
            <group key={i} position={[-4 + i * 1.4, 0.65, 1.4]} scale={qs(Math.min(1, doors * 5 - i))}>
              <mesh position={[0, 0.8, 0]} material={mat("clay", ["#7a3b22", "#2e5a3a", "#2a3e6a", "#6a2a3a", "#5a4a2a"][i]!)}><BevelGeometry args={[0.9, 1.6, 0.12]} /></mesh>
              <mesh position={[0.3, 0.8, 0.08]} material={brass}><cylinderGeometry args={[0.07, 0.07, 0.04, 12]} /></mesh>
            </group>
          ))}
          {has("globe") && (
            <group position={[6.6, 3.2, -2.6]} rotation-y={globe}>
              <mesh material={mat("clay", "#3a6a8a")}><sphereGeometry args={[0.9, 28, 20]} /></mesh>
              {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[0.85 * Math.cos(i * 1.3), 0.3 * Math.sin(i * 2), 0.85 * Math.sin(i * 1.3)]} material={mat("clay", "#7a8a4a")}><sphereGeometry args={[0.25, 10, 8]} /></mesh>)}
            </group>
          )}
        </group>
      </Hit>
      <SignBoard b={b} at={signP} w={3.6} h={0.95} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.44} figH={() => 0.36} />
    </Shot>
  );
};
export default Yale;
