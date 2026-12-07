// Loop: "The kite or the spark: which mattered more? Either way, it began with Marconi's kite."
// Back over the North Atlantic at night (medium): "kite": the kite glints in Newfoundland; "giant": the mast ring
// lights in Cornwall; "masts" (wide): pull back to both shores; "mattered": both glow; "either": a pulse gathers at
// the masts; "began": it starts out over the ocean; "marconi's" (medium): his photo head returns, as the Short began.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { PhotoHead } from "../../studio/photo";
import { Camera3D, direct, glow, Kite, Label3D, SignalArc, Stage3D, TECH } from "../../three/index";
import { AtlanticGlobe, at, k01, Pin, POLDHU, R, SIGNAL_HILL, SPACE, up } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const kite = m.at("kite", 0);
  const giant = m.at("spark", 12);
  const masts = giant;
  const mattered = m.at("mattered", 30);
  const either = m.at("either", 44);
  const began = m.at("began", 54);
  const marconi = m.at("marconi's", 64);
  const end = Math.max(m.end, marconi + 8);
  const mid = at(46, -29);
  const sh = up(SIGNAL_HILL);
  const kitePos: [number, number, number] = [SIGNAL_HILL[0] + sh[0] * 0.55, SIGNAL_HILL[1] + sh[1] * 0.55, SIGNAL_HILL[2] + sh[2] * 0.55];
  const keys = direct({}, [
    { at: 0, move: "push", look: kitePos, dir: up(at(38, -45)), from: 4.6, to: 4.2, dur: Math.max(10, masts), fov: 40 },
    { at: masts, move: "pullback", look: [mid[0] * 0.8, mid[1] * 0.8, mid[2] * 0.8], dir: up(at(30, -29)), to: 10.5, dur: Math.max(10, began - masts) },
    { at: began, move: "push", look: [mid[0] * 0.8, mid[1] * 0.8, mid[2] * 0.8], dir: up(at(30, -29)), to: 10, dur: Math.max(8, end - began) },
  ]);
  const both = k01(f, mattered, 6);
  const gather = f >= either ? k01(f, either, 8) : 0;
  const head = k01(f, marconi, 6);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SPACE} floor={false} bloom={1} dof={0} blur={1} shadowBox={8}
        overlay={head > 0 ? (
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: head }}>
            <g transform={`translate(830, ${1230 - 20 * (1 - head)})`}><PhotoHead name="marconi" r={130} /></g>
            <text x={830} y={900} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={60} fill="#ffffff" stroke="#05070f" strokeWidth={8} paintOrder="stroke">Marconi</text>
          </svg>
        ) : null}>
        <Camera3D keys={keys} seed="v120322-loop" />
        <AtlanticGlobe lit={0.4} />
        <Pin p={POLDHU} color="#ffb340" on={k01(f, giant, 6)} h={0.22 + 0.2 * both} />
        <Pin p={SIGNAL_HILL} color="#38e1ff" on={1} h={0.22 + 0.2 * both} />
        <Kite t={f} tug={0.7} size={0.28} position={kitePos} />
        {f >= kite && f < kite + 12 && <mesh position={kitePos} material={glow("#ffffff", 1 - (f - kite) / 12)}><sphereGeometry args={[0.1, 12, 10]} /></mesh>}
        {gather > 0 && <mesh position={POLDHU} material={glow(TECH.amber, 0.8 * gather)}><sphereGeometry args={[0.08 + 0.12 * gather, 14, 10]} /></mesh>}
        <SignalArc a={POLDHU} b={SIGNAL_HILL} r={R} lift={0.12} u={f >= began ? k01(f, began, 40, (t) => t) * 0.35 : 0} />
        <Label3D at={kitePos} offset={[-0.4, 0.5, 0.2]} text="the kite" start={kite + 2} end={end + 10} px={56} color={TECH.cyan} align="center" />
        <Label3D at={POLDHU} offset={[0.5, 0.5, 0.2]} text="the spark" start={giant + 2} end={end + 10} px={56} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
