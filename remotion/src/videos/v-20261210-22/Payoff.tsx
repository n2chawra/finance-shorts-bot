// Payoff: "So up high, the sky itself flushes the toilet. Lower down, a vacuum blower does the job."
// The airliner over the clouds (wide). "sky": the sky brightens; "flushes": a pulse of air runs from the cabin into the
// tank; "toilet": the vent breathes out; "lower" (cut, medium): the airliner at the gate on the apron; "blower"
// (close): the blower by the tank spins up; "job": the slug runs down the pipe again.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CloudSea, Focus, Label3D, LAV, ServiceTruck, Stage3D, TECH, VacuumBlower, VentFlow } from "../../three/index";
import { camKeys, k01, OutsidePlane, PlaneSet, SKY, TK } from "./props";

const GY = 1.6;

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sky = m.at("sky", 4);
  const flushes = m.at("flushes", 14);
  const toilet = m.at("toilet", 24);
  const lower = m.at("lower", 50);
  const blower = m.at("blower", 66);
  const job = m.at("job", 78);
  const ground = f >= lower;
  const u = ground ? (f >= job ? k01(f, job, 20) : -1) : (f >= flushes ? k01(f, flushes, 16) : -1);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ground ? "void" : SKY} floor={ground ? "reflect" : false} bloom={1} dof={1} blur={1} light={ground ? 0.8 : 0.7 + 0.2 * k01(f, sky, 10)}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1022-payoff" />
        <Focus at={ground ? [TK[0] - 0.8, TK[1] + GY, 0.3] : [1, 0, 0]} range={4} />
        <directionalLight position={[4, 8, 6]} intensity={ground ? 1.2 : 1.3} color={ground ? "#ffd7a0" : "#ffffff"} />
        {!ground && <CloudSea y={-4.5} t={f} />}
        <group position={[0, ground ? GY : 0, 0]}>
          {ground ? <PlaneSet floorGhost={1} f={f} hit={[flushes, blower]} ghost={1} fill={0.45} slug={u} pipeLit={u >= 0 ? 0.5 : 0} /> : <OutsidePlane f={f} hit={[flushes, toilet]} see={0.35} fill={0.45} slug={u} pipeLit={u >= 0 ? 0.6 : 0} ventLit={f >= toilet ? 0.9 : 0} />}
          {ground && <VacuumBlower position={[TK[0] - 0.85, TK[1] + 0.05, 0.35]} scale={0.8} spin={f >= blower ? (f - blower) * 0.6 : 0} lit={f >= blower ? 0.8 : 0} />}
          {/* the landing gear */}
          {ground && [-4.5, 1.5].map((x) => (
            <group key={x} position={[x, -1.2, 0]}>
              <mesh><cylinderGeometry args={[0.06, 0.06, 0.8, 10]} /><meshStandardMaterial color="#9aa2ad" metalness={0.8} roughness={0.3} /></mesh>
              <mesh position={[0, -0.4, 0.2]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.28, 0.28, 0.2, 20]} /><meshStandardMaterial color="#1d1f24" roughness={0.9} /></mesh>
            </group>
          ))}
        </group>
        {!ground && <VentFlow at={LAV.vent} dir={[0.5, -1, 0]} k={k01(f, toilet, 8)} t={f} n={8} />}
        {ground && <ServiceTruck position={[TK[0] + 2.2, 0, 2.2]} />}
        {!ground && <Label3D at={[TK[0], TK[1], 0]} offset={[-0.6, 0.9, 0.4]} text="pulled by the sky" start={flushes + 4} end={lower} px={60} color={TECH.cyan} />}
        {ground && <Label3D at={[TK[0] - 0.85, TK[1] + GY, 0.35]} offset={[-0.5, 0.6, 0.4]} text="vacuum blower" start={blower + 2} px={60} color={TECH.amber} />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
