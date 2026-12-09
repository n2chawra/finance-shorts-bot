// Payoff: "Those lights shine at {fact1} nanometres, just past the reddest red we can see. A floodlight you only
// notice as a faint red glow."
// The light ring up close (close). "lights": one light pushes forward; "shine": its tag counts to the wavelength;
// "past" (medium on the strip): the rainbow of visible light draws on beside the camera; "reddest": a marker runs
// past its red end into the dark; "floodlight" (wide over the yard): the beam flares as the sensor sees it;
// "notice": it fades back to invisible; "glow": only the ring's faint red dots stay.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { BackYard, BrickWall, Camera3D, FigLabel3D, IRBeam, Label3D, SecurityCamera, SpectrumStrip, Stage3D, TECH, VIS_END } from "../../three/index";
import { camKeys, k01, LED0, SKY } from "./props";

const X0 = 0.45, LEN = 1.7, Y = 3.42, Z = 1.0;

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { nm?: string } }).fig ?? {};
  const lights = m.at("lights", 4);
  const shine = m.at("shine", 14);
  const past = m.at("past", 60);
  const reddest = m.at("reddest", 74);
  const see = m.at("see", 92);
  const flood = m.at("floodlight", 110);
  const notice = m.at("notice", 130);
  const glowW = m.at("glow", 150);
  const mk = 0.55 + (0.97 - 0.55) * k01(f, reddest, 18);
  const beam = f < flood ? 0.04 : 0.04 + 0.3 * k01(f, flood, 8) * (1 - k01(f, notice, 14));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY.night} floor={false} light={0.3} bloom={1.3} dof={0} blur={1} shadowBox={10}
        overlay={<><SourceLine p={p} /></>}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0921-payoff" />
        {f < flood && <BrickWall warm={0} />}
        <BackYard sun={0} light={0.1 + 0.25 * (beam - 0.04)} />
        <SecurityCamera f={f} hit={[lights, glowW]} leds={f >= glowW ? 0.3 : 0.6} push={k01(f, lights, 10) * (1 - k01(f, flood, 12))} />
        <IRBeam opacity={beam} />
        {fig.nm && f >= shine && f < flood && <FigLabel3D fig={`${fig.nm} nm`} caption="infrared light" at={[LED0[0] + 0.6, LED0[1] - 0.15, LED0[2]]} start={shine} count={16} px={96} color="#ff6a78" />}
        <SpectrumStrip position={[X0, Y, Z]} len={LEN} k={k01(f, past, 16)} />
        {f >= past && <Label3D at={[X0 + LEN * 0.35, Y + 0.08, Z]} offset={[0, 0.35, 0]} text="light we see" start={past + 4} end={flood} px={56} color={TECH.white} align="center" />}
        {f >= reddest && f < flood && (
          <mesh position={[X0 + LEN * mk, Y, Z + 0.02]}><sphereGeometry args={[0.05, 16, 12]} /><meshBasicMaterial color="#ff3040" toneMapped={false} /></mesh>
        )}
        {f >= reddest && <Label3D at={[X0 + LEN * Math.max(VIS_END, mk), Y - 0.06, Z]} offset={[0.05, -0.4, 0]} text="infrared" start={see} end={flood} px={56} color="#ff6a78" />}
        <Label3D at={[0.2, 0.5, 5.5]} offset={[0.5, 1.4, 0]} text="invisible floodlight" start={flood} end={glowW + 20} px={60} color="#ff6a78" />
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
