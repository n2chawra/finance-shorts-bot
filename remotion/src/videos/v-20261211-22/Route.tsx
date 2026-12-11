// Route: "Since {fact1}, Hovertravel has flown it between Southsea and Ryde in just under {fact2} minutes."
// Southsea's terminal at the water's edge (medium on its sign). "Since": the sign on the terminal lights with the
// year; "Hovertravel": the craft lifts on its pad beside it; "flown" (wide, out over the Solent): it slides off the
// beach onto the sea; "Southsea": the label over the terminal; "Ryde": the far shore's label across the water;
// "under": the crossing time starts on the route marker in the sea; "minutes": it lands.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Beach, Camera3D, FigLabel3D, Focus, HOVER, Label3D, Sea, Stage3D, TECH, TerminalBoard } from "../../three/index";
import { camKeys, Craft, k01, RecTag, SKY } from "./props";

const SLOPE = 0.06;
const groundY = (x: number) => Math.max(0, (x - HOVER.shore) * SLOPE + 0.05);
const RYDE = -24;
const MARK: [number, number, number] = [-2, 1.6, 2.6];

/** The far shore across the Solent: a strip of sand and green with a row of seafront houses. */
const FarShore: React.FC = () => (
  <group position={[RYDE, 0, 0]}>
    <mesh position={[-3, 0.15, 0]}><boxGeometry args={[8, 0.5, 40]} /><meshStandardMaterial color="#c9b48a" roughness={0.95} /></mesh>
    <mesh position={[-6, 0.9, 0]}><boxGeometry args={[6, 1.2, 40]} /><meshStandardMaterial color="#5f7d4e" roughness={0.95} /></mesh>
    {Array.from({ length: 12 }, (_, i) => (
      <mesh key={i} position={[-4.6, 1.0 + (i % 3) * 0.15, -11 + i * 2]}><boxGeometry args={[0.9, 1.0 + (i % 3) * 0.3, 1.4]} /><meshStandardMaterial color={i % 2 ? "#e9e3d6" : "#d6cbb6"} roughness={0.8} /></mesh>
    ))}
  </group>
);

const Route: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { year?: string; mins?: string } }).fig ?? {};
  const since = m.at("since", 2);
  const hv = m.at("hovertravel", 14);
  const flown = m.at("flown", 26);
  const south = m.at("southsea", 40);
  const ryde = m.at("ryde", 52);
  const under = m.at("under", 66);
  const mins = m.at("minutes", 76);
  const go = k01(f, flown, Math.max(20, m.end - flown));
  const x = 11.8 - 11.8 * go;
  const lift = 0.2 + 0.8 * k01(f, hv, 12);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY} floor={false} bloom={0.6} dof={1} blur={1} light={0.9} overlay={<><RecTag top={300} /><SourceLine p={p} /></>}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1122-route" />
        <Focus at={f >= flown ? [x, 0.6, 0] : [15.6, 1.5, 0]} range={5} />
        <directionalLight position={[5, 9, 6]} intensity={1.4} color="#fff6e6" />
        <Sea t={f} chop={0.4} gloss={0.35} />
        <Beach lights={0.6} />
        <FarShore />
        <Craft f={f} hit={[hv, flown]} pos={[x, groundY(x), 0]} yaw={Math.PI} lift={lift} fan={f * 1.1} props={f * (0.2 + 0.8 * k01(f, flown, 10))} spray={0.3 + 0.7 * lift} air={1} bob={false} />
        <TerminalBoard position={[15.6, 1.55, 0.08]} w={1.7} h={0.9} lit={k01(f, since, 6)} />
        {fig.year && <FigLabel3D fig={fig.year} caption="service since" at={[15.6, 1.6, 0.2]} start={since} end={flown + 8} count={0} px={100} color={TECH.amber} plate={false} />}
        <TerminalBoard position={MARK} rotation-y={1.2} w={1.6} h={0.9} lit={k01(f, under, 6)} color={TECH.cyan} />
        <mesh position={[MARK[0], 0.1, MARK[2]]}><cylinderGeometry args={[0.35, 0.4, 0.4, 16]} /><meshStandardMaterial color="#d8b53a" roughness={0.6} /></mesh>
        {fig.mins && <FigLabel3D fig={fig.mins} caption="minutes, just under" at={[MARK[0], MARK[1] + 0.05, MARK[2] + 0.1]} start={under} count={Math.max(8, mins - under)} px={100} color={TECH.cyan} plate={false} />}
        <Label3D at={[11.5, 0.8, -2.2]} offset={[0.3, 0.6, 0]} text="Southsea" start={south} px={60} color={TECH.white} />
        <Label3D at={[RYDE - 3, 1.4, 0]} offset={[0.3, 0.9, 0]} text="Ryde" start={ryde} px={64} color={TECH.cyan} />
      </Stage3D>
    </Freeze>
  );
};
export default Route;
