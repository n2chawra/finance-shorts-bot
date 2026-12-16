// Climb: "Follow one step up from the bottom. It climbs {fact2} feet, and its tread never tips you backwards."
// A follow shot at eye height from behind, down the bottom landing: a rider on one step, the whole climb stacked up
// ahead of them to the top landing at the end of the lamp-lit tube. "Follow": the rider's step lights cyan; "step": it
// rolls round the bottom bend and starts up the slope, the camera following at the same distance (the lamp rings
// slide past). "climbs": the height plate high on the tube wall writes on, its figure counting up; "feet": it glows.
// "tips": a red what-if copy of the step, bolted to the slope, tips back beside the real one and its rider leans
// backwards; "backwards": it shrinks away and the real tread rides on level.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { BevelGeometry, Camera3D, FigLabel3D, Focus, Rider, escTread, glow, TECH, type CamKey, type V3 } from "../../three/index";
import { blinkAt, EscScene, G, IllTag, k01, poseOf, stepAt } from "./props";

type Params = { fig?: { rise?: string } };
const SPEED = 0.03;
const lin = (t: number) => t;

const Climb: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const follow = m.at("follow", 10);
  const climbs = m.at("climbs", 79);
  const feet = m.at("feet", 114);
  const tips = m.at("tips", 158);
  const back = m.at("backwards", 175);
  const runAt = (fr: number) => 1.2 + fr * SPEED;
  const lit = stepAt(G.sAtTop(0.2), runAt(follow + 8));
  const treadAt = (fr: number) => escTread(poseOf(lit, runAt(fr)), -0.22);
  const tread = treadAt(f);
  // the what-if step rides one step ahead of the rider, on the other side of the tread
  const ga = escTread(poseOf((lit + 4) % G.n, runAt(f)), 0);
  const ghostAt: V3 = [ga[0], ga[1], ga[2]];
  // the follow camera: eye height, 8 units behind the rider along the floor and up the climb, looking at the rider, so
  // the rider stays the same size in the lower middle and the top landing sits above them; linear between close keys
  const keys: CamKey[] = [];
  // on "tips" the picture cuts to the riders' side, so the what-if step's backward tilt reads
  const swing = (fr: number) => (fr >= tips - 2 ? 1 : 0);
  for (let k = 0; k <= m.end + 2; k += 2) {
    const t = treadAt(k);
    const cx = t[0] - 8;
    const w = swing(k);
    const behind: V3 = [cx, G.yTop(cx) + 1.6, 0.25];
    const look: V3 = [t[0], G.yTop(t[0] + 0.17) + 1.5, 0.1];
    const side: V3 = [t[0] - 3.6, t[1] + 1.5, 3.9];
    const sideLook: V3 = [t[0] + 0.3, t[1] + 1.0, 0];
    if (k >= tips - 2 && k - 2 < tips - 2) keys.push({ f: tips - 2, pos: side, look: sideLook, fov: 38, cut: true });
    keys.push({ f: k, pos: behind.map((v, i) => v + (side[i]! - v) * w) as V3, look: look.map((v, i) => v + (sideLook[i]! - v) * w) as V3, fov: 38, ease: lin });
  }
  // the what-if step bolted to the slope: in on "tips", tipped back, gone after "backwards"
  const gIn = k01(f, tips - 6, 10, (t) => 1 - (1 - t) ** 3);
  const gOut = k01(f, back + 2, 10);
  const gk = gIn * (1 - gOut);
  const tilt = 0.52 * k01(f, tips - 2, 14);
  const lean = 0.28 * k01(f, tips + 6, 12);
  const plate: V3 = [G.x1 - 3, G.yTop(G.x1 - 3) + 0.9, -1.0];
  return (
    <Freeze frame={f}>
      <EscScene portal f={f} hit={[follow, m.at("step", 27), tips]} esc={{ run: runAt(f), lit: [[lit, 0.7 * k01(f, follow, 8)]] }} overlay={<><IllTag /><SourceLine p={p} /></>}>
        <Camera3D keys={keys} seed="v1621-climb" drift={0.01} />
        <Focus at={tread} range={7} />
        <group position={tread}><Rider color="#3e7bd6" detail hand={1} /></group>
        {gk > 0.01 && (
          <group position={ghostAt} scale={gk}>
            <group rotation-z={tilt}>
              <mesh position={[0, -0.02, 0]} material={glow("#ff4a4a", 0.75)}><BevelGeometry args={[0.36, 0.04, 0.5]} radius={0.01} /></mesh>
              <group rotation-z={lean}><Rider color="#ff5a4a" hair="#5a1a14" detail hand={0.2} blink={blinkAt(f, [tips + 4])} /></group>
            </group>
          </group>
        )}
        {fig.rise && <FigLabel3D fig={fig.rise} caption="feet up" at={plate} start={climbs} count={18} end={tips - 2} px={120} color={k01(f, feet, 6) > 0.5 ? TECH.white : TECH.amber} />}
      </EscScene>
    </Freeze>
  );
};
export default Climb;
