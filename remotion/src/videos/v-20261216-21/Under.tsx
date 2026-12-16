// Under (payoff): "But it never stops. It flips over and rides back down underneath you, upside down. Each step you
// stand on is balanced by one travelling back below, so the motor lifts the people, not the steps."
// The top turnaround seen side-on, near truss see-through (medium on the sprocket): "stops": the sprocket keeps
// turning and the steps keep coming over it; "flips": the lit cyan step swings round the sprocket and turns upside
// down, wheels on top. "underneath": the camera glides down the climb to the return run under the riders' feet, where
// the lit step rides back down upside down (UPSIDE DOWN writes on). "balanced": the camera rises back behind the
// bottom landing to see the whole loop: every climbing tread turns cyan, every returning tread amber, the two halves
// the same length (GOING UP / COMING BACK). "people": the riders on the climb light green and lift arrows rise over
// them: the only load the motor feels.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ESC, Focus, glow, Label3D, Pointer3D, Rider, escTread, type CamAnchor } from "../../three/index";
import { anc, blinkAt, EscScene, G, glideKeys, H, IllTag, k01, poseOf, stepAt } from "./props";

const SPEED = 0.03;
const COATS = ["#c8584a", "#d6a23e", "#6a8f4e", "#8a5ac8", "#3e7bd6", "#c86a9a"];

/** A glowing bar along a run of the loop with an arrowhead at its end, drawn on from `from` toward `to` (x, y; just in
 * front of the near side). */
const RunArrow: React.FC<{ from: [number, number]; to: [number, number]; k: number; color: string }> = ({ from, to, k, color }) => {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const len = Math.hypot(dx, dy) * k, ang = Math.atan2(dy, dx);
  const mat = glow(color, 0.9);
  return (
    <group position={[from[0], from[1], 0.95]} rotation-z={ang}>
      <mesh position={[len / 2, 0, 0]} material={mat}><boxGeometry args={[Math.max(0.001, len), 0.12, 0.06]} /></mesh>
      <mesh position={[len + 0.2, 0, 0]} rotation-z={-Math.PI / 2} material={mat}><coneGeometry args={[0.32, 0.6, 3]} /></mesh>
    </group>
  );
};

const Under: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const stops = m.at("stops", 25);
  const flips = m.at("flips", 54);
  const underneath = m.at("underneath", 101);
  const upside = m.at("upside", 127);
  const balanced = m.at("balanced", 200);
  const below = m.at("below", 245);
  const people = m.at("people", 295);
  const run = 20 + f * SPEED;
  // the followed step is half way round the sprocket just after "flips"
  const lit = stepAt(G.sAtTop(G.xb - 0.02) + Math.PI * ESC.r * 0.5, 20 + (flips + 8) * SPEED);
  const litK = 0.95 * k01(f, stops - 8, 8) * (1 - k01(f, balanced - 4, 10));
  const lp = poseOf(lit, run);
  const tint = k01(f, balanced + 4, 14);
  const runK = k01(f, balanced + 6, 24);
  const backK = k01(f, below - 6, 24);
  const lift = k01(f, people, 12);
  // riders on every fourth step of the climb (and the steps near the top bend while the camera is there)
  const riders = G.steps(run).filter((s) => s.phi < 0.01 && s.x > 0.6 && s.x < G.x1 + 0.6 && s.i % 4 === 0);
  const A: Record<string, CamAnchor> = {
    sprocket: anc([G.xb - 0.05, H + 0.1, 6.3], [G.xb - 0.3, H - 0.45, 0.4]),
    return: anc([G.x1 + 0.5, G.yTop(G.x1) + 1.15, 7.4], [G.x1 + 0.3, G.yTop(G.x1) + 0.6, 0.3]),
    loop: anc([-14, 0, 4], [6.9, 4, 0], "wide"),
  };
  return (
    <Freeze frame={f}>
      <EscScene f={f} hit={[stops, flips, balanced, people]} esc={{ run, ghost: 1, rails: false, lit: [[lit, litK]], litSides: true, tint }} shaft={false} lights={0.8} overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 44)} seed="v1621-under" drift={0.015} />
        <Focus at={f < underneath ? [G.xb - 0.3, H - 0.5, 0.4] : f < balanced ? [lp.x, lp.y, 0.3] : [6.9, 4, 0]} range={f < balanced ? 4 : 20} />
        {riders.map((s, i) => {
          const t = escTread(s, -0.2);
          return (
            <group key={s.i} position={t}>
              <Rider color={lift > 0.5 ? "#59ff8a" : COATS[i % COATS.length]!} detail hand={0.9} blink={blinkAt(f, [60 + i * 37, 210 + i * 23])} />
            </group>
          );
        })}
        {riders.map((s, i) => {
          const t = escTread(s, -0.2);
          return i % 2 === 0 ? <Pointer3D key={`a${s.i}`} at={[t[0], t[1] + 2.7, t[2]]} from={[0, -1, 0]} size={0.6} start={people + 2 + i} color="#59ff8a" /> : null;
        })}
        <Label3D at={[lp.x - 0.2, lp.y - 0.1, 0.55]} offset={[-0.35, -0.55, 0.4]} text="UPSIDE DOWN" start={upside} end={balanced - 6} px={58} color={ESC.colors.front} align="right" />
        {/* the two halves of the loop drawn on: up the climb in cyan, back down underneath in amber */}
        {runK > 0.01 && <RunArrow from={[0.6, 0.55]} to={[G.x1 - 0.6, H + 0.55]} k={runK} color={ESC.colors.front} />}
        {backK > 0.01 && <RunArrow from={[G.x1 - 0.6, H - 1.35]} to={[0.6, -1.35]} k={backK} color={ESC.colors.back} />}
        <Label3D at={[G.x1 * 0.32, G.yTop(G.x1 * 0.32) + 0.2, 0.6]} offset={[-0.8, 1.2, 0.5]} text="GOING UP" start={balanced + 10} px={58} color={ESC.colors.front} align="right" />
        <Label3D at={[G.x1 * 0.42, G.yTop(G.x1 * 0.42) - 1.0, 0.6]} offset={[0.8, -1.0, 0.5]} text="COMING BACK" start={below} px={58} color={ESC.colors.back} />
        <Label3D at={[G.x1 * 0.6, G.yTop(G.x1 * 0.6) + 2.2, 0]} offset={[0.6, 0.8, 0.3]} text="THE LOAD" sub="just the people" start={people + 6} px={58} color="#59ff8a" />
      </EscScene>
    </Freeze>
  );
};
export default Under;
