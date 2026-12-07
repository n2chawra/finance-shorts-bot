// Xray: the keyboard floating on a dark stage, its case see-through over the wires inside. Actions (params.moments `do`):
// xray, fan (a straight wire from every key fans toward the chip), bundle (they bunch into a thick bundle), cut (it
// fades), chip, ghost (a key nobody pressed lights red), ghosts (red ghost letters drift up), fade, diode (a tiny diode
// slides in under it), rice (a grain of rice beside it), clean (the red goes out), contacts (sparks under a key),
// magnet (a magnet glows in a key's stem), field (field lines bloom), sw (the J switch lights), grid (the wires light),
// path (a pulse runs J → row → chip → cable), code (a card of lit dots rides out of the cable), noletter (a J beside it
// crossed out), up (the J springs back up), stopwatch (a ring sweeps round the key), ask. Figures only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, type V3 } from "../../three/index";
import { Ask, Beam, BACK, Cross, lerpV, PulseRing, q, Shot, useBeat, Words, type Anchor } from "./kit";
import { AMBER, CHIP, CodeCard, CYAN, Diode, Glyph, J, Keyboard, keyX, keyZ, pressPath, RED, Rice, STEM_BLUE, firstHit, Hit, Wall } from "./kb";

const GH = { r: 1, c: 4 };
const MAG = { r: 1, c: 11 };

const Xray: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const see = has("xray") ? 0.55 + 0.45 * k("xray", 24) : 1;
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 0.2, -0.6], dir: [0, 0.75, 0.85], d: 5.4 },
    keys: { look: [0.2, 0.2, 0], dir: [0.2, 0.85, 0.7], d: 4.0 },
    key: { look: [keyX(GH.c) + 0.4, 0.4, keyZ(GH.r)], dir: [0.3, 0.7, 0.9], d: 2.8 },
    cable: { look: [2.2, 0.2, -2.6], dir: [0.6, 0.6, 0.6], d: 4.0 },
  };
  const pos = (on: string): V3 => on === "cable" ? [2.62, 0.4, -3.2] : on === "key" ? [keyX(GH.c), 0.7, keyZ(GH.r)] : [keyX(J.c), 0.6, keyZ(J.r)];
  const jDown = has("sw") ? k("sw", 8) * (1 - k("up", 8)) : has("up") ? 1 - k("up", 8) : 0;
  const ghost = k("ghost", 10) * (1 - k("clean", 14));
  const fan = k("fan", 26) * (1 - k("cut", 18));
  const bundle = k("bundle", 18) * (1 - k("cut", 18));
  const path = has("path") && f >= at("path") ? k("path", 46) : -1;
  const code = k("code", 18);
  const fanKeys: [number, number][] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 15; c += 2) fanKeys.push([r, c]);
  const spin = -0.12 + 0.0006 * f;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="xray" backdrop={BACK} floor="reflect" bloom={1.25} light={0.75}
      dust={{ c: [0, 1, -1], r0: 3, r1: 10, size: 0.06, color: "#8fc2ff" }}>
      <Wall z={-6} y0={-2} tint="#2a5a8a" o={0.6} />
      <Hit f={f} hit={firstHit(b)} amp={0.03}>
      <group rotation-y={spin}>
        <Keyboard see={see} grid={has("grid") ? 0.35 + 0.65 * k("grid", 18) : 0.4} chip={Math.max(k("chip", 14), path > 0.55 ? 1 : 0, 0.2)}
          pressed={(r, c) => (r === J.r && c === J.c ? jDown : r === GH.r && c === GH.c ? 0 : 0)}
          rowLit={path >= 0 && path < 0.5 ? J.r : -1} colLit={-1}
          lit={[{ r: J.r, c: J.c, color: CYAN, k: q(jDown, 10) }, { r: GH.r, c: GH.c, color: RED, k: q(ghost, 10) }]} />
        {/* the straight wires most people imagine, fanning to the chip, then bunching into a bundle */}
        {fan > 0.02 && fanKeys.map(([r, c], i) => (
          <Beam key={i} a={[keyX(c), 0.42, keyZ(r)]} b={lerpV([keyX(c), 0.42, keyZ(r)], [CHIP[0], 0.42, CHIP[2]], q(fan, 20))} r={0.012} color={AMBER} o={q(0.8 * fan, 10)} />
        ))}
        {bundle > 0.02 && <Beam a={[0, 0.5, 0]} b={[CHIP[0], 0.5, CHIP[2]]} r={0.04 + 0.1 * bundle} color={AMBER} o={q(0.7 * bundle, 10)} />}
        {/* ghost letters drifting up out of the keys */}
        {has("ghosts") && f >= at("ghosts") && ["K", "F", "Q"].map((ch, i) => {
          const u = Math.max(0, (f - at("ghosts") - i * 5) / 40);
          return <Glyph key={ch} ch={ch} color={RED} s={0.5} o={(1 - k("fade", 16)) * Math.min(1, u * 3)} position={[keyX(3 + i * 4), 0.6 + 1.4 * Math.min(1, u), keyZ(i % 3) + 0.2]} />;
        })}
        {/* the diode under the ghost key, a grain of rice for size */}
        {has("diode") && f >= at("diode") && <Diode position={[keyX(GH.c) + 0.5 - 0.5 * k("diode", 14), 0.62, keyZ(GH.r) + 0.25]} s={0.9} lit={k("clean", 10)} />}
        {has("rice") && f >= at("rice") && <Rice position={[keyX(GH.c) + 0.4, 0.62, keyZ(GH.r) + 0.7]} scale={k("rice", 10)} />}
        {/* sparks between metal contacts under a key */}
        {has("contacts") && f >= at("contacts") && [0, 1, 2].map((i) => (
          <mesh key={i} position={[keyX(J.c) + 0.06 * Math.sin(f * 0.9 + i * 2), 0.3, keyZ(J.r) + 0.06 * Math.cos(f * 0.7 + i)]} material={glow("#fff2b0", q(0.4 + 0.6 * Math.abs(Math.sin(f * 0.8 + i)), 10))}><sphereGeometry args={[0.035, 8, 6]} /></mesh>
        ))}
        {/* a magnet in a key's stem, its field */}
        {has("magnet") && f >= at("magnet") && (
          <group position={[keyX(MAG.c), 0.55, keyZ(MAG.r)]} scale={k("magnet", 10)}>
            <mesh position={[0, 0.07, 0]} material={glow("#ff5060", 1)}><cylinderGeometry args={[0.1, 0.1, 0.14, 18]} /></mesh>
            <mesh position={[0, -0.07, 0]} material={glow("#4a7bff", 1)}><cylinderGeometry args={[0.1, 0.1, 0.14, 18]} /></mesh>
            {has("field") && f >= at("field") && [0, 1, 2].map((i) => (
              <mesh key={i} rotation-y={(i * Math.PI) / 3} material={glow(STEM_BLUE, q(0.6 * k("field", 18), 10))}><torusGeometry args={[0.28 + 0.12 * i, 0.008, 6, 40]} /></mesh>
            ))}
          </group>
        )}
        {/* one press travelling the route */}
        {path >= 0 && path < 1 && (
          <mesh position={pressPath(path)} material={glow(path > 0.5 && has("clean") && f >= at("clean") ? "#ffffff" : "#ffe08a", 1)}><sphereGeometry args={[0.09, 14, 10]} /></mesh>
        )}
        {has("clean") && f >= at("clean") && <PulseRing f={f} start={at("clean")} at={[CHIP[0], 0.25, CHIP[2]]} r={0.5} color={CYAN} />}
        {/* the code card out of the cable, and the letter it is not */}
        {code > 0.02 && <CodeCard position={[2.62, 0.55 + 0.3 * code, -4.6]} rotation-y={-0.4} k={code} />}
        {has("noletter") && f >= at("noletter") && (
          <group position={[1.4, 0.75, -4.4]}>
            <Glyph ch="J" s={0.7} color="#e8edf7" o={k("noletter", 8)} />
            <Cross position={[0, 0, 0.05]} s={0.6} k={k("noletter", 10)} />
          </group>
        )}
        {has("stopwatch") && f >= at("stopwatch") && <PulseRing f={f} start={at("stopwatch")} at={[keyX(J.c), 0.36, keyZ(J.r)]} r={0.6} color={AMBER} />}
        {has("ghost") && ghost > 0.05 && <pointLight position={[keyX(GH.c), 0.8, keyZ(GH.r)]} intensity={3 * ghost} distance={2} color={RED} />}
      </group>
      </Hit>
      <Ask b={b} at={[0, 1.6, -0.6]} px={140} />
      <Words b={b} pos={pos} px={46} />
    </Shot>
  );
};
export default Xray;
