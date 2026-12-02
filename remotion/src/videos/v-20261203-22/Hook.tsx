// Hook: "Marconi's kite caught an impossible signal."
// The Earth over the North Atlantic at night (wide): "marconi's": his photo head appears, named; "kite": a kite glints
// on the far shore; "caught": a pulse arcs out from Cornwall; "impossible" (medium): the ocean's bulge glows red between
// the shores as the camera follows the pulse; "signal" (close): the pulse lands and the kite's wire flashes.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { PhotoHead } from "../../studio/photo";
import { Camera3D, direct, glow, Kite, Label3D, SignalArc, Stage3D, TECH } from "../../three/index";
import { AtlanticGlobe, at, k01, Pin, POLDHU, R, SIGNAL_HILL, SPACE, up } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const marconi = m.at("marconi's", 0);
  const kite = m.at("kite", 8);
  const caught = m.at("caught", 14);
  const never = m.at("impossible", 30);
  const arrived = m.at("signal", 56);
  const signal = never;
  const end = Math.max(m.end, arrived + 16);
  const mid = at(46, -29);
  const sh = up(SIGNAL_HILL);
  const kitePos: [number, number, number] = [SIGNAL_HILL[0] + sh[0] * 0.55, SIGNAL_HILL[1] + sh[1] * 0.55, SIGNAL_HILL[2] + sh[2] * 0.55];
  const keys = direct({}, [
    { at: 0, move: "push", look: [mid[0] * 0.8, mid[1] * 0.8, mid[2] * 0.8], dir: up(at(30, -29)), from: 10.5, to: 9.6, dur: Math.max(10, signal), fov: 40 },
    { at: signal, move: "push", look: [mid[0], mid[1], mid[2]], dir: up(at(38, -32)), to: 7, dur: Math.max(10, arrived - signal) },
    { at: arrived, move: "push", look: kitePos, dir: up(at(40, -48)), to: 2.6, dur: Math.max(10, end - arrived) },
  ]);
  const u = k01(f, caught, Math.max(12, arrived - caught), (t) => t);
  const head = 1 - k01(f, arrived - 6, 8);
  const red = f >= never ? k01(f, never, 8) * (1 - k01(f, arrived, 10)) : 0;
  
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SPACE} floor={false} bloom={1} dof={0} blur={1} shadowBox={8}
        overlay={head > 0 ? (
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: head }}>
            <g transform="translate(830, 1230)"><PhotoHead name="marconi" r={130} /></g>
            <text x={830} y={900} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={60} fill="#ffffff" stroke="#05070f" strokeWidth={8} paintOrder="stroke">Marconi</text>
          </svg>
        ) : null}>
        <Camera3D keys={keys} seed="v120322-hook" />
        <AtlanticGlobe lit={0.4} />
        <Pin p={POLDHU} color="#ffb340" on={1} />
        <Pin p={SIGNAL_HILL} color="#38e1ff" on={k01(f, kite, 6)} />
        <Kite t={f} tug={0.7} size={0.28} position={kitePos} />
        <SignalArc a={POLDHU} b={SIGNAL_HILL} r={R} lift={0.12} u={u} />
        {red > 0 && <SignalArc a={at(52, -40)} b={at(47, -18)} r={R} lift={0.03} u={red} color="#ff4d6d" width={0.05} />}
        {f >= arrived && f < arrived + 12 && <mesh position={kitePos} material={glow("#ffffff", 1 - (f - arrived) / 12)}><sphereGeometry args={[0.12, 12, 10]} /></mesh>}
        <Label3D at={POLDHU} offset={[0.5, 0.5, 0.2]} text="Cornwall" start={0} end={end + 10} px={52} color={TECH.amber} align="center" />
        <Label3D at={SIGNAL_HILL} offset={[-0.5, -0.6, 0.2]} text="Newfoundland" start={0} end={end + 10} px={52} color={TECH.cyan} align="center" />
        <Label3D at={kitePos} offset={[0.1, 0.55, 0.2]} text="kite" start={0} end={end + 10} px={52} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
