// Egypt: an ancient Egyptian doorway in bright sun (Lemelson Center, MIT: the pin-tumbler idea used in Egypt about four
// thousand years ago). A wooden door in a mud-brick wall, a heavy wooden bolt across it that slides into a keeper in
// the wall, a wooden lock box above the bolt with pegs that drop into holes in the bolt, and a long wooden key whose
// own pegs, pushed into the bolt's hollow and lifted, raise the locking pegs so the bolt can slide back. Illustration.
// Actions: sun, dust, door, boltin, box, pegs, pegsettle, holes, keyshow, keyturn, grain, keypegs, keyin, under, lift,
// raise, clear, boltback, boltslide, open, ghostlock, pair, block, big, heavy, shrink, metal, sunset, wrongwood,
// wronglift, wrongout.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { Grain, Hit, hitFrames, k01, q, qs, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { bump, jolt, seq } from "./acts";
import { PinLock, RIGHT } from "./lock";

const PEGS = [-0.6, 0.25, 1.1, 1.95];
const WRONGPEGS = [-0.6, 0.65, 1.95];
const SAND = { top: "#e9b56a", bottom: "#8a4f22", glow: "rgba(255,210,140,0.25)" };

const Egypt: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const id = p.beat.id;
  // the door: open (swung) until it swings shut; then the bolt slides in, pegs drop
  const doorShut = has("door") ? k("door", 26) : 1;
  const openK = has("open") ? k("open", 30) * (1 - (has("block") ? k("block", 20) : 0)) : 0;
  const boltIn = has("boltin") ? k("boltin", 22) : 1;
  let boltX = 2.4 * (1 - boltIn);
  boltX += 2.4 * Math.max(has("boltslide") ? k("boltslide", 24) : 0, has("boltback") ? 0.3 * k("boltback", 16) : 0) * (has("block") ? 1 - k("block", 20) : 1);
  // the key: hidden until shown; its push (into the hollow) and its lift
  const keyIn = seq(b, { keyin: [1, 26], keyshow: [0, 1], wrongout: [0, 20] }, id === "e_slide" || id === "e_big" ? 1 : 0);
  const keyLift = seq(b, { lift: [1, 18], keyshow: [0, 1], block: [0, 12], keyin: [0, 1] }, id === "e_slide" ? 1 : 0);
  const showKey = has("keyshow") ? k("keyshow", 18) : id === "e_slide" || id === "e_match" ? 1 : 0;
  const wrongIn = has("wrongwood") ? k("wrongwood", 22) * (1 - (has("wrongout") ? k("wrongout", 18) : 0)) : 0;
  const wrongLift = has("wronglift") ? bump(b, "wronglift", 34) : 0;
  // pegs: dropped (0) or raised (1); the right key's lift raises all, the wrong key only the ones it meets
  const dropK = has("pegs") ? k("pegs", 14) : 1;
  let raise = Math.max(keyLift * keyIn, has("raise") ? k("raise", 14) : 0, has("clear") ? 1 : 0);
  if (has("block") && f >= at("block")) raise = Math.min(raise, 1 - k("block", 14));
  if (id === "e_open") raise = 0;
  const box = has("box") ? k("box", 20) : 1;
  const see = Math.max(k("holes", 16), 0.6);
  const heavy = jolt(b, "heavy", 0.12, 30);
  const big = k("big", 20);
  const shrink = k("shrink", 40), metal = k("metal", 20);
  const sun = has("sun") ? 0.4 + 0.6 * k("sun", 30) : 1;
  const sunset = k("sunset", 60);
  const ghost = Math.max(k("ghostlock", 20), 0);
  const pairK = k("pair", 20);
  const settle = jolt(b, "pegsettle", 0.06, 18);
  const anchors: Record<string, Anchor> = {
    door: { look: [0, 1.5, 0], dir: [0.25, 0.1, 1], d: 13 },
    bolt: { look: [0.2, 0.2, 0.8], dir: [0.2, 0.15, 1], d: 11 },
    box: { look: [0.6, 0.9, 0.8], dir: [0.1, 0.1, 1], d: 10 },
    key: { look: [4.5, 0.2, 1.2], dir: [0.15, 0.3, 1], d: 10 },
  };
  const pos = (n: string): V3 => n === "door" ? [-3.2, 5.2, 0.6] : anchors[n]?.look ?? [0, 1, 0];
  const signP: V3 = [5.6, 5.2, -0.4];
  const wood = mat("clay", "#8a5a32");
  const darkWood = mat("clay", "#6b4224");
  const keyScale = 1 - 0.6 * shrink + 0.25 * big;
  const pegLen = 1.3;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="egypt" backdrop={SAND} bloom={1.0} fov={36}
      dust={{ c: [0, 3, 2], r0: 5, r1: 18, size: 0.07, color: "#fff0d0" }}>
      <Focus at={anchors.bolt!.look} range={6} />
      <directionalLight position={[8, 14, 10]} intensity={q(sun) * (1.8 - 0.7 * sunset)} color={sunset > 0.3 ? "#ffb070" : "#fff2d8"} />
      <pointLight position={[3, 4, 6]} intensity={1.0} distance={18} color="#ffe0b0" />
      <mesh position={[0, -7.6, 6]}><BevelGeometry args={[40, 0.6, 26]} /><Grain k="sand" c="#c99a62" /></mesh>
      {/* the mud-brick wall with its doorway */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * 9.5, 2, -0.6]}><BevelGeometry args={[8, 16, 1.2]} /><Grain k={`brick${s}`} c="#b07a48" /></mesh>)}
      <mesh position={[0, 9, -0.6]} material={mat("clay", "#b07a48")}><BevelGeometry args={[11, 2, 1.2]} /></mesh>
      {Array.from({ length: 40 }, (_, i) => <mesh key={i} position={[(i % 2 ? 1 : -1) * (6.2 + (i % 5) * 1.3), -5 + Math.floor(i / 2) * 0.7, 0.02]} material={mat("clay", "#9c6a3c")}><boxGeometry args={[1.1, 0.04, 0.02]} /></mesh>)}
      {/* the keeper on the wall at the left, where the bolt sits */}
      <mesh position={[-5.6, 0.2, 0.9]} material={darkWood}><BevelGeometry args={[1.6, 1.6, 1.0]} /></mesh>
      <Hit f={f} hit={hitFrames(b)} amp={0.006}>
        <group>
          {/* the door: planks, hinged at its right edge, swinging open */}
          <group position={[5, 0, 0]} rotation-y={-1.3 * Math.max(1 - doorShut, openK)}>
            <group position={[-5, 0, 0]}>
              {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-4.1 + i * 1.65, 1.5, 0]} material={i % 2 ? wood : darkWood}><BevelGeometry args={[1.6, 15, 0.4]} /></mesh>)}
              {/* the staple and the bolt across the door */}
              <group position={[-1.6 + boltX, 0.2, 0.75]}>
                <mesh material={darkWood}><BevelGeometry args={[8, 0.7, 0.7]} /></mesh>
                {PEGS.map((x, i) => <mesh key={i} position={[x + 1.6, 0.36, 0]} rotation-x={-Math.PI / 2} material={mat("glossy", "#2a1a0c")}><circleGeometry args={[0.17, 14]} /></mesh>)}
              </group>
              {/* the lock box above the bolt, its front cut to show the pegs */}
              <group scale={[1, qs(box), 1]} position={[0, 0.55, 0.75]}>
                <mesh position={[0.65, 1.0, -0.12]} material={wood}><BevelGeometry args={[3.6, 2.0, 0.4]} /></mesh>
                <mesh position={[0.65, 1.0, 0.36]} material={mat("glass", "#ffe7c0", { opacity: q(1 - see * 0.85) })}><planeGeometry args={[3.6, 2.0]} /></mesh>
                {PEGS.map((x, i) => {
                  const fallen = -0.2 - 0.3 * (1 - dropK);
                  const wrongUp = wrongLift * (WRONGPEGS.includes(x) ? 0.55 : 0);
                  const y = fallen + 0.55 * raise + wrongUp + settle;
                  return <mesh key={i} position={[x, y + pegLen / 2, 0.12]} material={mat("clay", "#d9b27a", { emissive: TECH.amber, emissiveIntensity: q(0.25 * bump(b, "pegs", 30)) })}><cylinderGeometry args={[0.15, 0.15, pegLen, 16]} /></mesh>;
                })}
              </group>
            </group>
          </group>
          {/* the wooden key with its pegs, pushed into the bolt's hollow and lifted */}
          {showKey > 0.02 && (
            <group position={[5.5 * (1 - keyIn) + 1.5 * (1 - showKey), 0.0 + 0.5 * keyLift * keyIn + heavy + 1.6 * (1 - keyIn) * (has("keyturn") ? 1 - k("keyturn", 20) : 0), 0.75 + 1.2 * (1 - keyIn)]} rotation-x={has("keyturn") ? (1 - k("keyturn", 24)) * 1.4 : 0} scale={qs(keyScale)}>
              <mesh position={[2.4, 0, 0]} material={mat("clay", metal > 0.02 ? "#c3c8d0" : "#a06a38", metal > 0.02 ? { metalness: q(0.6 * metal), roughness: 0.35 } : { emissive: TECH.amber, emissiveIntensity: q(0.2 * bump(b, "grain", 30)) })}><BevelGeometry args={[6.4, 0.32, 0.32]} /></mesh>
              {PEGS.map((x, i) => <mesh key={i} position={[x, 0.3, 0]} material={mat("clay", "#7a4a22", { emissive: TECH.amber, emissiveIntensity: q(0.5 * k("keypegs", 14)) })}><cylinderGeometry args={[0.12, 0.12, 0.3, 12]} /></mesh>)}
              <mesh position={[5.8, 0, 0]} material={mat("clay", "#a06a38")}><BevelGeometry args={[0.8, 1.2, 0.36]} /></mesh>
            </group>
          )}
          {/* the wrong wooden key, its pegs in other places */}
          {wrongIn > 0.02 && (
            <group position={[5.5 * (1 - wrongIn), 0.5 * wrongLift, 0.75]}>
              <mesh position={[2.4, 0, 0]} material={mat("clay", "#8d5c30")}><BevelGeometry args={[6.4, 0.3, 0.3]} /></mesh>
              {WRONGPEGS.map((x, i) => <mesh key={i} position={[x, 0.28, 0]} material={mat("clay", "#5a3418")}><cylinderGeometry args={[0.12, 0.12, 0.28, 12]} /></mesh>)}
            </group>
          )}
          {/* a hand-sized ghost key for the size */}
          {big > 0.02 && <mesh position={[4.2, -1.6, 1.4]} material={glow(TECH.cyan, q(0.5 * big))}><BevelGeometry args={[1.4, 0.18, 0.06]} /></mesh>}
        </group>
      </Hit>
      {/* the ghost of the modern lock beside the door */}
      {(ghost > 0.02 || pairK > 0.02) && (
        <group position={[8.4, 3.6 + 0.5 * (1 - ghost), 2]} scale={0.42}>
          <PinLock f={f} ins={1} cuts={RIGHT} glassK={1} line={0.6} keypins={0.4} drivers={0.4} cam={false} />
        </group>
      )}
      {/* dust in the sun */}
      {has("dust") && Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[-4 + (i * 0.7) % 9, 1 + ((f * 0.01 + i * 0.37) % 6), 2.5]} material={glow("#fff2d0", q(0.35 * k01(f, at("dust"), 30)))}><sphereGeometry args={[0.04, 6, 4]} /></mesh>)}
      <SignBoard b={b} at={signP} w={3.8} h={0.95} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.44} figH={() => 0.36} />
    </Shot>
  );
};
export default Egypt;
