// Payoff: "Sony has shipped more than {fact1} of its newest PlayStations, each with a pad hiding a motor behind each
// trigger." A warehouse of console boxes (wide). "Sony": the stack rises; "shipped": the figure counts up on its tag;
// "PlayStations": the stack fills; "pad" (medium): a DualSense rises in front; "motor": its grips open, motors lit;
// "trigger" (close): both triggers squeeze and stop.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { BoxStack, Camera3D, DualSensePad, FigLabel3D, Focus, Stage3D, TECH } from "../../three/index";
import { camKeys, k01 } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { shipped?: string } }).fig ?? {};
  const sony = m.at("sony", 3);
  const shipped = m.at("shipped", 14);
  const more = m.at("more", 22);
  const its = m.at("its", 34);
  const newest = m.at("newest", 40);
  const ps = m.at("playstations", 50);
  const hiding = m.at("hiding", 88);
  const pad = m.at("pad", 75);
  const motor = m.at("motor", 95);
  const trig = m.at("trigger", 115);
  const rise = k01(f, pad, 14);
  const squeeze = 0.05 + 0.95 * k01(f, trig, 12);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1} overlay={<SourceLine p={p} />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1021-payoff" />
        <Focus at={f >= pad ? [0.3, 0.9, 2.4] : [0, 1.7, 0]} range={3} />
        <BoxStack k={0.1 + 0.3 * k01(f, sony, 20) + 0.12 * k01(f, its, 8) + 0.23 * k01(f, newest, 12) + 0.25 * k01(f, ps, 12)} />
        {fig.shipped && <FigLabel3D fig={f >= more ? `${fig.shipped}+` : fig.shipped} caption="consoles shipped" at={[0, 1.6, 0.45]} start={shipped} count={18} px={110} color={TECH.cyan} end={pad + 10} />}
        {f >= pad - 2 && (
          <DualSensePad position={[0.3, -1.2 + 2.1 * rise, 2.4]} scale={0.8} f={f} hit={[trig]} ghost={k01(f, hiding, 10)} ghostL={k01(f, hiding, 10)}
            rMotorLit={f >= motor ? 0.7 : 0} lMotorLit={f >= motor ? 0.7 : 0} rPull={squeeze} lPull={squeeze} rBlock={0.6} lBlock={0.6} rArmLit={f >= motor ? 0.5 : 0} lArmLit={f >= motor ? 0.5 : 0} />
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
