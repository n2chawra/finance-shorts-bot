// Day: "पर इंजन सिर्फ़ आधा काम करता है। बाकी आधा?"
// Inside the yard's site office on the beach, looking out through its window: the climbed ship stands still mid-beach
// in the shallows, the tide gauge post in front of it. "इंजन": through the window the ship stands frozen, its funnel
// smoke thinning to a wisp. "सिर्फ़": a long lens closes on the gauge: the water only at its foot, the dark upper half
// with its painted '?' flashing. "आधा": the lens tilts down the lamp column: the lamps go out and come on again one by
// one from the bottom, stop at the half way, the sixth sputters and stays dark. "काम": the lens widens back to the
// window: the sea outside glints and its edge starts creeping up the flat.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import type { V3 } from "../../three/daylight/stage";
import { AlangBeach, beachY, edgeZ, tideLevel } from "../../three/daylight/alangbeach";
import {
  aimBetween, AlangWorld, BK, camPath, FunnelSmoke, GAUGE, gaugeLampY, gaugeQueryAt, heroPoint, heroPose, HeroShip, RUN, RUN_TIDE, SHIP_AT, Soft, TideGauge, TideBoat,
} from "./beachset";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** the site office: a steel cabin on short stilts at the top of the hero plot, its window toward the sea (+z) */
const OFF = { x0: -55, x1: -41, z0: -139.5, z1: -130.5, floor: beachY(-48, -135) + 1.5, h: 2.9, win: { cx: -47.5, w: 3.6, y0: 0.95, y1: 2.6 } };

const Office: React.FC<{ t: number }> = ({ t }) => {
  const { x0, x1, z0, z1, floor, h, win } = OFF;
  const wall = <meshStandardMaterial color="#c9c7b4" roughness={0.9} />;
  const w0 = win.cx - win.w / 2, w1 = win.cx + win.w / 2;
  const fanA = t * 0.5;
  return (
    <group>
      {/* floor, ceiling, back and side walls */}
      <mesh position={[(x0 + x1) / 2, floor - 0.1, (z0 + z1) / 2]} receiveShadow><boxGeometry args={[x1 - x0, 0.2, z1 - z0]} /><meshStandardMaterial color="#6b5f52" roughness={0.85} /></mesh>
      <mesh position={[(x0 + x1) / 2, floor + h + 0.1, (z0 + z1) / 2]} castShadow><boxGeometry args={[x1 - x0, 0.2, z1 - z0]} /><meshStandardMaterial color="#9a9890" roughness={0.8} /></mesh>
      <mesh position={[(x0 + x1) / 2, floor + h / 2, z0]} castShadow><boxGeometry args={[x1 - x0, h, 0.1]} />{wall}</mesh>
      {[x0, x1].map((x) => <mesh key={x} position={[x, floor + h / 2, (z0 + z1) / 2]} castShadow><boxGeometry args={[0.1, h, z1 - z0]} />{wall}</mesh>)}
      {/* the front wall round the window opening */}
      <mesh position={[(x0 + w0) / 2, floor + h / 2, z1]} castShadow><boxGeometry args={[w0 - x0, h, 0.12]} />{wall}</mesh>
      <mesh position={[(w1 + x1) / 2, floor + h / 2, z1]} castShadow><boxGeometry args={[x1 - w1, h, 0.12]} />{wall}</mesh>
      <mesh position={[win.cx, floor + win.y0 / 2, z1]} castShadow><boxGeometry args={[win.w, win.y0, 0.12]} />{wall}</mesh>
      <mesh position={[win.cx, floor + (win.y1 + h) / 2, z1]} castShadow><boxGeometry args={[win.w, h - win.y1, 0.12]} />{wall}</mesh>
      {/* the window: a painted steel frame, a mullion, the slid-open pane, a rusty grille half up */}
      {[[win.cx, floor + win.y0, win.w + 0.2, 0.12], [win.cx, floor + win.y1, win.w + 0.2, 0.1]].map(([x, y, w, hh], i) => (
        <mesh key={i} position={[x!, y!, z1 + 0.02]} castShadow><boxGeometry args={[w!, hh!, 0.2]} /><meshStandardMaterial color="#2f5f7a" roughness={0.5} metalness={0.3} /></mesh>
      ))}
      {[w0, w1, win.cx + 0.55].map((x, i) => (
        <mesh key={i} position={[x, floor + (win.y0 + win.y1) / 2, z1 + 0.02]} castShadow><boxGeometry args={[0.08, win.y1 - win.y0, 0.16]} /><meshStandardMaterial color="#2f5f7a" roughness={0.5} metalness={0.3} /></mesh>
      ))}
      <mesh position={[w1 - 0.7, floor + (win.y0 + win.y1) / 2, z1 - 0.06]}><planeGeometry args={[1.25, win.y1 - win.y0 - 0.1]} /><meshStandardMaterial color="#cfd8d6" roughness={0.05} metalness={0.2} transparent opacity={0.22} /></mesh>
      {/* a desk under the window: a steel tea glass, a hard hat, a rolled plan, a ledger */}
      <mesh position={[win.cx, floor + 0.74, z1 - 0.45]} castShadow receiveShadow><boxGeometry args={[2.6, 0.06, 0.8]} /><meshStandardMaterial color="#7a5636" roughness={0.6} /></mesh>
      {[-1.2, 1.2].map((dx) => <mesh key={dx} position={[win.cx + dx, floor + 0.36, z1 - 0.45]}><boxGeometry args={[0.06, 0.72, 0.7]} /><meshStandardMaterial color="#4a4a48" metalness={0.4} roughness={0.5} /></mesh>)}
      <mesh position={[win.cx - 0.8, floor + 0.83, z1 - 0.35]} castShadow><cylinderGeometry args={[0.04, 0.032, 0.12, 14]} /><meshStandardMaterial color="#c8ccd0" metalness={0.9} roughness={0.2} /></mesh>
      <mesh position={[win.cx + 0.6, floor + 0.8, z1 - 0.5]} castShadow scale={[1, 0.75, 1.1]}><sphereGeometry args={[0.15, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#f1c21b" roughness={0.4} /></mesh>
      <mesh position={[win.cx - 0.1, floor + 0.8, z1 - 0.55]} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.05, 0.05, 0.9, 12]} /><meshStandardMaterial color="#e8e2cf" roughness={0.8} /></mesh>
      <mesh position={[win.cx + 1.05, floor + 0.79, z1 - 0.4]} rotation-y={0.2} castShadow><boxGeometry args={[0.32, 0.04, 0.24]} /><meshStandardMaterial color="#7a2a24" roughness={0.7} /></mesh>
      {/* a ceiling fan turning slowly */}
      <group position={[win.cx - 0.6, floor + h - 0.25, (z0 + z1) / 2 + 1]} rotation-y={fanA}>
        {[0, 1, 2].map((k) => <mesh key={k} rotation-y={(k * Math.PI * 2) / 3} position={[0, 0, 0]}><boxGeometry args={[1.2, 0.02, 0.14]} /><meshStandardMaterial color="#8a8a84" roughness={0.6} /></mesh>)}
      </group>
      {/* stilts under the cabin */}
      {[[x0 + 0.3, z0 + 0.3], [x1 - 0.3, z0 + 0.3], [x0 + 0.3, z1 - 0.3], [x1 - 0.3, z1 - 0.3]].map(([x, z], i) => (
        <mesh key={i} position={[x!, floor - 0.9, z!]}><boxGeometry args={[0.2, 1.8, 0.2]} /><meshStandardMaterial color="#4a4a48" roughness={0.6} /></mesh>
      ))}
    </group>
  );
};

const Day: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const engine = m.at("इंजन", 3);
  const sirf = Math.max(m.at("सिर्फ़", 12), engine + 6);
  const aadha = Math.max(m.at("आधा", 22), sirf + 8);
  const kaam = Math.max(m.at("काम", 30), aadha + 8);
  const baaki = Math.max(m.at("बाकी", 50), kaam + 10);

  const pose = heroPose(RUN.day, tideLevel(RUN_TIDE));
  // "काम": the sea outside starts to rise
  const tide = RUN_TIDE + 0.06 * smooth(kaam, end + 30, f);
  const level = tideLevel(tide);
  const stem = heroPoint([80, 12, 0], pose);
  const gMid: V3 = [GAUGE[0], GAUGE[1] + 6.5, GAUGE[2]];
  const eye: V3 = [-50.4, OFF.floor + 1.68, -137.6];
  const view = aimBetween(eye, gMid, stem, 0.45);
  const q = gaugeQueryAt();
  const cam0 = camPath(f, [
    BK(0, eye, view, 46),
    // "सिर्फ़": a long lens on the gauge's '?' half (the water only at its foot)
    BK(sirf, [eye[0] + 0.5, eye[1] + 0.05, eye[2] + 2.4], [q[0], q[1] - 1.2, q[2]], 10.5, 16),
    // "आधा": down the lamp column to the lit half
    BK(aadha, [eye[0] + 0.5, eye[1] + 0.05, eye[2] + 2.6], [GAUGE[0], gaugeLampY(4.2), GAUGE[2]], 13, 10),
    // "काम": a cut to high astern of the stopped ship, looking up the beach: the bow halfway up, and ahead of it the
    // empty upper half of the climb to its plot under the wall
    BK(kaam, [-62, 112, 86], [0, 0, -82], 40, 1),
    BK(kaam + 1, [-58, 104, 74], [0, 0, -86], 40, Math.max(20, end - kaam - 1)),
  ], 16, 0, end);
  const cam = cam0;

  // "आधा": the lamps go out and come on again one by one from the bottom, stop at the half, the sixth sputters
  let lit = 0.5;
  if (f >= aadha) {
    const k = f - aadha;
    lit = k < 3 ? 0 : Math.min(0.5, ((k - 3) / 12) * 0.5);
    if (k > 15 && k < 30 && Math.sin(k * 1.9) > 0.3) lit = 0.56;
  }
  // "बाकी": the sixth lamp (just under the '?') flickers, never catching
  if (f >= baaki && Math.sin((f - baaki) * 2.3) > 0.1 && (f - baaki) % 9 < 6) lit = 0.56;
  const qLit = smooth(baaki - 1, baaki + 5, f);
  // "काम": glints on the water between the gauge and the ship, the edge creeping up
  const glints = Array.from({ length: 22 }, (_, i) => {
    const x = -42 + 40 * ((i * 0.618) % 1), z = -40 + 110 * ((i * 0.377 + 0.2) % 1);
    const e = edgeZ(x, level);
    if (z < e + 1) return null;
    const tw = Math.max(0, Math.sin(f * 0.45 + i * 2.3)) ** 6;
    const k = 0.25 + 0.75 * smooth(kaam - 2, kaam + 8, f);
    return <Soft key={i} at={[x, level + 0.15, z]} s={[2.4 * tw + 0.2, 0.8 * tw + 0.1]} color="#fffbe8" o={k * tw} />;
  });
  return (
    <AlangWorld f={f} pose={cam} shadowBox={30} exposure={1.28}>
      <AlangBeach t={f + 260} tide={tide} cutting={0.5} pull={0} />
      <HeroShip pose={pose} prop={0} rust={0.55} />
      <TideGauge t={f} lit={lit} query={1} hit={f < baaki ? sirf : baaki} glow={qLit} />
      {/* "इंजन": the funnel's smoke thinning to a wisp */}
      <FunnelSmoke at={heroPoint(SHIP_AT.funnelTop, pose)} t={f + 90} k={0.55 - 0.47 * smooth(engine, engine + 30, f)} />
      {glints}
      {/* "बाकी आधा?": the upper half of the climb, from the stopped bow up the beach to its plot under the wall, lights up
          as a dashed yellow track, bead by bead from the bow, ending in a '?' on the plot: the half the engines can't do */}
      {Array.from({ length: 9 }, (_, i) => {
        const z = pose.stem[2] - 8 - (i / 8) * (pose.stem[2] - 8 + 120);
        const y = Math.max(beachY(0, z), tideLevel(tide)) + 0.35;
        const on = smooth(baaki - 4 + i * 2, baaki + i * 2 + 2, f);
        const pulse = 0.85 + 0.15 * Math.sin(f * 0.3 - i * 0.8);
        return (
          <group key={`p${i}`}>
            <mesh rotation-x={-Math.PI / 2} position={[0, y, z]} scale={[on, on, 1]}>
              <planeGeometry args={[3.6, 6.5]} />
              <meshBasicMaterial color="#ffd21a" transparent opacity={0.95 * on * pulse} depthWrite={false} toneMapped={false} />
            </mesh>
            <Soft at={[0, y + 0.6, z]} s={[9 * on, 4 * on]} color="#ffcf3a" o={0.5 * on} />
          </group>
        );
      })}
      <TideGauge t={f} lit={0.5} query={1} glow={smooth(baaki + 14, baaki + 20, f)} at={[0, beachY(0, -126), -126]} />
      <TideBoat x={46} z={-38} level={level} t={f + 260} yaw={1.45} seed="tb1" />
      <TideBoat x={54} z={8} level={level} t={f + 260} yaw={1.7} seed="tb2" hull="#2f8a6a" />
      <TideBoat x={-46} z={-14} level={level} t={f + 260} yaw={1.3} seed="tb3" hull="#b8442e" />
      <Office t={f} />
    </AlangWorld>
  );
};
export default Day;
