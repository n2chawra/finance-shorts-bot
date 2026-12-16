// Payoff: "By Mach {fact3}, the balance point has slid {fact2} feet back, right under the lift. Nose up, wing edges
// flat, no extra drag."
// The hero view at Mach 2 (the figure by the nose), nose sagging, elevons bent up, red drag streaks off them, the amber
// weight sitting ahead of the blue lift line. "balance": the weight pulses; "slid": it slides back along the fuselage,
// an amber ruler drawing out behind it (one push in to the middle); "feet": the shift lands beside the ruler; "lift": it
// stops right on the blue line and a ring bursts; "up": the nose lifts level; "edges": the elevons fold flat; "drag":
// the streaks die away.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CONC, FigLabel3D, Focus, TECH, type CamKey } from "../../three/index";
import { SIDE, IllTag, k01, LiftBar, NoseArc, PointRing, pose, pulse, Sky } from "./props";

type Params = { fig?: { shift?: string; mach?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const bal = m.at("balance", 33);
  const slid = m.at("slid", 56);
  const feet = m.at("feet", 72);
  const lift = m.at("lift", 111);
  const up = m.at("level", 143);
  const edges = m.at("edges", 159);
  const dragW = m.at("drag", 198);
  const travel = k01(f, slid, Math.max(20, lift - slid));
  const cgX = CONC.liftSub + (CONC.liftSuper - CONC.liftSub) * travel;
  const level = k01(f, up, 18);
  const fov = 38;
  const keys: CamKey[] = [
    { f: 0, ...pose(SIDE.look, SIDE.dir, SIDE.d), fov },
    { f: slid - 4, ...pose(SIDE.look, SIDE.dir, SIDE.d), fov },
    { f: slid + 32, ...pose([-0.3, -0.4, 0], SIDE.dir, SIDE.d * 0.88), fov },
  ];
  // the ruler along the fuselage top, from where the weight started to where it is now
  const x0 = CONC.liftSub, len = Math.max(0.01, x0 - cgX);
  const rulerK = k01(f, slid - 2, 6);
  return (
    <Freeze frame={f}>
      <Sky f={f} hit={[bal, slid, lift, up, edges, dragW]} high earth speed={2.0} pitch={-0.1 * (1 - level) + 0.02 * level}
        plane={{ shock: 0.35, burn: 1, cg: 1, cgX, onTop: 1, markerScale: 2.0 * (1 + 0.15 * pulse(f, bal + 4, 8)), elevon: 1 - k01(f, edges, 12), elevonLit: pulse(f, edges + 6, 10),
          drag: 1 - k01(f, dragW, 10), see: 0 }}
        inPlane={<>
          <LiftBar x={CONC.liftSuper} k={1} lit={pulse(f, lift + 4, 10)} f={f} />
          <PointRing x={CONC.liftSuper} k={k01(f, lift + 2, 22)} y={0.9} />
          {/* where the weight started: a faint amber ghost left behind */}
          {f > slid && <mesh position={[x0, 0.95, 0]} renderOrder={12}><sphereGeometry args={[0.4, 20, 14]} /><meshBasicMaterial color="#ffcc4a" toneMapped={false} transparent opacity={0.3 * k01(f, slid, 8)} depthTest={false} /></mesh>}
          <NoseArc k={k01(f, up, 14) * (1 - k01(f, dragW, 12))} color="#59ff8a" up x={3.4} />
          {rulerK > 0.02 && (
            <group position={[x0 - len / 2, 0.42, 0]}>
              <mesh renderOrder={13}><boxGeometry args={[len, 0.12, 0.16]} /><meshBasicMaterial color="#ffe08a" toneMapped={false} depthTest={false} transparent /></mesh>
              {[-1, 1].map((sd) => <mesh key={sd} position={[(sd * len) / 2, 0, 0]} renderOrder={13}><boxGeometry args={[0.1, 0.1, 0.9]} /><meshBasicMaterial color="#ffe08a" toneMapped={false} depthTest={false} transparent /></mesh>)}
            </group>
          )}
        </>}
        overlay={<IllTag />}>
        <Camera3D keys={keys} seed="v1622-payoff" />
        <Focus at={[-1.2, 0, 0]} range={10} />
        {fig.mach && <FigLabel3D fig={fig.mach} caption="Mach" at={[1.6, 0, -2.4]} start={0} count={0} end={slid + 6} px={96} color={TECH.white} />}
        {fig.shift && <FigLabel3D fig={fig.shift} caption="feet back" at={[2.6, 0.9, 0.8]} start={feet} count={14} px={110} color={TECH.amber} />}
      </Sky>
    </Freeze>
  );
};
export default Payoff;
