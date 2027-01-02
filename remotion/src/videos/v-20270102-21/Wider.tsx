// Wider: "It enters at {fact9} pounds, shoves one piston, then the next, weaker each time, so each cylinder is wider, up
// to {fact5} inches across."
// Along the top of the starboard engine, all four cylinders cut open: "enters": the first, small cylinder fills bright
// gold and the pressure writes on; "piston": its piston drives down; "next" (glide to the second): the steam flows on and
// drives that wider piston; "weaker": it pales and splits into the two biggest; "wider" (wide on the row): the cylinders
// light in the order the steam uses them; "inches" (medium on the aft one): a dimension line pops across its top, an
// engineer on the platform beside it for scale.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DimensionCallout, FigLabel3D, Focus, TECH, TITANIC, tripleCyl } from "../../three/index";
import { Worker3D } from "../../three/Bagger";
import { A, crankAt, IllTag, k01, poseAt, Room } from "./props";

type Params = { fig?: { inlet?: string; bore?: string } };

const Wider: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const enters = m.at("enter", 6);
  const pounds = m.at("pounds", 22);
  const shoves = m.at("shoves", 28);
  const piston = m.at("piston", 36);
  const up = m.at("up", 136);
  const next = m.at("next", 56);
  const weaker = m.at("weaker", 76);
  const cylinder = m.at("cylinder", 96);
  const wider = m.at("wider", 110);
  const inches = m.at("inche", 150);
  const Z = TITANIC.engineZ;
  const hp = k01(f, enters, 12) * (1 - 0.3 * k01(f, shoves, 8)), ip = k01(f, next, 14), lp = k01(f, cylinder - 2, 14);
  // the cylinders light in the steam's order on "wider": HP, IP, then both LPs
  const litAt = (n: number) => k01(f, wider + n * 7, 6) * (1 - 0.6 * k01(f, inches, 10));
  const flare = 0.6 * k01(f, pounds, 5) * (1 - k01(f, shoves + 6, 8));
  const lit: [number, number, number, number] = [litAt(2), Math.max(flare, litAt(0)), litAt(1), litAt(2)];
  const lpc = tripleCyl(3), hpc = tripleCyl(1);
  return (
    <Freeze frame={f}>
      <Room f={f} hit={[enters, pounds, shoves, piston, next, up, inches]} crank={crankAt(f, 0.08)} fire={0.4} main={0.5 + 0.5 * k01(f, next, 20)} mainTo={f < weaker ? (f < next ? "hp" : "ip") : "lp"}
        starboard={{ see: 1, steam: [lp * 0.6, hp, ip * 0.8, lp * 0.6], lit, hit: [piston, next, inches] }}
        overlay={<IllTag />}>
        <Camera3D keys={[
          { f: 0, ...poseAt(A.hp, 1.1), fov: 40 },
          { f: Math.max(2, next - 2), ...poseAt(A.hp, 1.05), fov: 40 },
          // a pan at the same distance to the next, wider cylinder as the steam reaches it
          { f: Math.min(wider - 6, next + 30), ...poseAt({ ...A.ip, d: A.hp.d }, 1.1), fov: 40, ease: Easing.inOut(Easing.sin) },
          { f: Math.max(next + 32, wider - 2), ...poseAt({ ...A.ip, d: A.hp.d }, 1.05), fov: 40 },
          { f: Math.min(up - 4, wider + 30), ...poseAt(A.row, 1.55), fov: 40, ease: Easing.inOut(Easing.sin) },
          { f: Math.max(wider + 32, up - 2), ...poseAt(A.row, 1.5), fov: 40 },
          { f: Math.min(m.end - 2, up + 30), ...poseAt(A.lp, 1.05), fov: 40, ease: Easing.inOut(Easing.sin) },
        ]} seed="v0221-wider" />
        <Focus at={f < next ? A.hp.look : f < wider ? A.ip.look : f < up ? A.row.look : A.lp.look} range={18} />
        {fig.inlet && <FigLabel3D fig={fig.inlet} caption="POUNDS OF PRESSURE" at={[hpc.x + 1.8, hpc.y0 + 1.2, Z + 1.8]} start={enters} end={wider} count={Math.max(10, pounds - enters)} px={86} color={TECH.amber} />}
        {fig.bore && <DimensionCallout a={[lpc.x - lpc.r, lpc.y1 + 0.5, Z + 0.2]} b={[lpc.x + lpc.r, lpc.y1 + 0.5, Z + 0.2]} at={inches} text={fig.bore} sub="INCHES ACROSS" offset={[0, -0.6, 1.6]} px={64} color={TECH.amber} />}
        <Worker3D position={[lpc.x + 1.9, TITANIC.cylBottom + TITANIC.cylH + 0.58, Z + 2.5]} rotation-y={-0.5} coat="#2b3340" hat="none" turn={0.2 * Math.sin(f / 40)} />
      </Room>
    </Freeze>
  );
};
export default Wider;
