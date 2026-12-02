// Payoff: "The clicks had crossed {fact6} kilometres of ocean, bending around the curve of the Earth."
// The globe from high over the Atlantic (medium): "clicks": the pulse leaves Cornwall again; "crossed": it runs out
// over the ocean; "kilometres": the distance counts up along the arc; "ocean" (wide): pull back over the Atlantic;
// "bending": the arc bends down over the bulge; "curve": the ocean's curve lights; "earth" (medium): it lands.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, glow, Kite, SignalArc, Stage3D, TECH } from "../../three/index";
import { AtlanticGlobe, at, k01, Pin, POLDHU, R, SIGNAL_HILL, SPACE, up } from "./props";

type Params = { fig?: { distance?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const clicks = m.at("clicks", 0);
  const km = m.at("kilometres", 24);
  const ocean = m.at("ocean", 32);
  const bending = m.at("past", 42);
  const curve = m.at("curve", 54);
  const earth = m.at("earth", 64);
  const end = Math.max(m.end, earth + 16);
  const mid = at(47, -29);
  const u = k01(f, clicks, Math.max(14, earth - clicks), (t) => t);
  const sh = up(SIGNAL_HILL);
  const kitePos: [number, number, number] = [SIGNAL_HILL[0] + sh[0] * 0.55, SIGNAL_HILL[1] + sh[1] * 0.55, SIGNAL_HILL[2] + sh[2] * 0.55];
  const keys = direct({}, [
    { at: 0, move: "push", look: mid, dir: up(at(30, -20)), from: 7.4, to: 7.1, dur: 48, fov: 40 },
    { at: 48, move: "orbit", center: [0, 0, 0], radius: 7.6, height: mid[1] * 1.6, from: 0.02, to: 0.0, dur: Math.max(10, ocean - 48) },
    { at: ocean, move: "pullback", look: [mid[0] * 0.7, mid[1] * 0.7, mid[2] * 0.7], dir: up(at(20, -29)), to: 10, dur: Math.max(10, earth - ocean) },
    { at: earth, move: "push", look: SIGNAL_HILL, dir: up(at(35, -40)), to: 4.2, dur: Math.max(10, end - earth) },
  ]);
  const curveLit = k01(f, curve, 8);
  const peak = at(49, -29, R * 1.14);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SPACE} floor={false} bloom={1} dof={0} blur={1} shadowBox={8}>
        <Camera3D keys={keys} seed="v120322-payoff" />
        <AtlanticGlobe lit={0.4 + 0.6 * curveLit} />
        <Pin p={POLDHU} color="#ffb340" on={1} />
        <Pin p={SIGNAL_HILL} color="#38e1ff" on={k01(f, earth, 6)} />
        <Kite t={f} tug={0.7} size={0.28} position={kitePos} />
        <SignalArc a={POLDHU} b={SIGNAL_HILL} r={R} lift={0.12 - 0.05 * k01(f, bending, 10)} u={u} width={0.045} />
        {curveLit > 0 && <mesh position={at(48, -29, R * 1.0)} material={glow(TECH.cyan, 0.4 * curveLit)}><sphereGeometry args={[0.35, 16, 12]} /></mesh>}
        {f >= km && <FigLabel3D fig={fig.distance ?? ""} caption="kilometres" at={peak} start={km} count={Math.max(10, ocean - km + 6)} px={104} end={end + 10} />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
