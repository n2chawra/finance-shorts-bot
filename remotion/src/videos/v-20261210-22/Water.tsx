// Water: "Why not just use water? It's heavy to carry. In {fact1}, Boeing first fitted this vacuum toilet."
// The airliner side-on over the clouds (wide). "why": a big water tank swings in under it; "water": it sloshes;
// "heavy": the tail sags; "carry": the tank drops away and the plane levels; "Boeing" (medium on the tag): a
// delivery tag swings down by the lavatory; "fitted": the year counts up on it; "toilet": its label.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, CloudSea, DeliveryTag, FigLabel3D, Focus, glass, Label3D, Stage3D, TECH } from "../../three/index";
import { camKeys, k01, OutsidePlane, SKY, T } from "./props";

const Water: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { year?: string } }).fig ?? {};
  const why = m.at("why", 4);
  const water = m.at("water", 16);
  const heavy = m.at("heavy", 30);
  const carry = m.at("carry", 40);
  const inW = m.at("in", 50);
  const boeing = m.at("boeing", 58);
  const fitted = m.at("fitted", 64);
  const vac = m.at("vacuum", 70);
  const toilet = m.at("toilet", 76);
  const just = m.at("just", 10);
  const sag = 0.1 * k01(f, heavy, 10) * (1 - k01(f, carry, 12));
  const tankIn = k01(f, why, 12);
  const drop = k01(f, carry, 16, (x) => x * x);
  const slosh = f >= water ? 0.12 * Math.sin((f - water) / 4) * (1 - drop) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY} floor={false} bloom={1} dof={1} blur={1} light={0.75} overlay={<SourceLine p={p} />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1022-water" />
        <Focus at={f >= inW ? [-2.6, 0.2, 2.2] : [0.5, 0, 0]} range={4} />
        <directionalLight position={[4, 8, 6]} intensity={1.3} color="#ffffff" />
        <CloudSea y={-4.5} t={f} />
        <group rotation-z={-sag}>
          <OutsidePlane f={f} hit={[heavy, carry]} see={f >= toilet ? 0.6 : 0} />
          {tankIn > 0.02 && drop < 0.99 && (
            <group position={[0.5, -1.6 + 1.2 * (1 - tankIn) - 4 * drop, 0]} rotation-z={slosh}>
              <mesh rotation-z={Math.PI / 2} material={glass("#7fc7ff", { opacity: 0.55 })}>
                <capsuleGeometry args={[0.8, 3.2, 10, 24]} />
              </mesh>
              <mesh position={[0, -0.12, 0]} rotation-z={Math.PI / 2} scale={[0.2 + 0.8 * k01(f, just, 10), 1, 1]}>
                <capsuleGeometry args={[0.66, 3.0, 8, 20]} />
                <meshStandardMaterial color="#2f8ee0" transparent opacity={0.8} />
              </mesh>
              {[-1.2, 1.2].map((x) => (
                <mesh key={x} position={[x, 0.85, 0]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.6, 6]} />
                  <meshStandardMaterial color="#555" />
                </mesh>
              ))}
            </group>
          )}
        </group>
        {f >= inW - 2 && <DeliveryTag position={[T[0] + 0.6, 1.4, 2.2]} swing={0.25 * Math.sin((f - inW) / 6) * Math.exp(-(f - inW) / 25)} />}
        {fig.year && f >= inW && <FigLabel3D fig={fig.year} caption={f >= boeing ? "first Boeing fit" : "first fit"} at={[T[0] + 0.6, 0.55, 2.25]} start={inW} count={14} px={92} color={TECH.amber} />}
        <Label3D at={[T[0] + 0.6, 0.55, 2.25]} offset={[0.5, -0.7, 0]} text="vacuum toilet" start={vac} px={54} color={TECH.white} />
        <Label3D at={[0.5, -1.2, 0]} offset={[0.8, -0.6, 0.4]} text="water: heavy" start={heavy} end={carry + 10} px={58} color={TECH.cyan} />
      </Stage3D>
    </Freeze>
  );
};
export default Water;
