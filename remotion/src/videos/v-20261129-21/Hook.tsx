// Hook: "ASML's machines print the newest chips with light from molten tin."
// Frame 0 (medium): a phone chip on a pedestal, a violet bar of light already sweeping across it, the EUV chamber
// cut open behind with tin drops crossing it. "print": the chip's circuits light; "chips": its label; "light":
// the violet glow pulses from the chamber; "molten" (wide): the camera pulls back past the chip to the chamber;
// "tin": the drops' label.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Photo } from "../../studio/photo";
import { Camera3D, direct, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, C, Catcher, Chamber, ChipOnPedestal, Collector, k01, LightRings, Nozzle, PlasmaBall, Stream, Sweep } from "./Parts";

export const CHIP_AT: [number, number, number] = [0.9, 0, 3.6];
export const OPEN_LOOK: [number, number, number] = [CHIP_AT[0], 0.95, CHIP_AT[2]];
export const OPEN_DIR: [number, number, number] = [0.2, 0.55, 0.81];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const print = m.at("print", 10);
  const chips = m.at("chips", 22);
  const light = m.at("light", 34);
  const molten = m.at("molten", 52);
  const tin = m.at("tin", 62);
  const end = Math.max(m.end, tin + 20);
  const keys = direct({}, [
    { at: 0, move: "push", look: OPEN_LOOK, dir: OPEN_DIR, from: 3.2, to: 2.7, dur: Math.max(8, light), fov: 40 },
    { at: light, move: "push", look: [0.7, 1.1, 2.6], dir: [0.18, 0.4, 0.9], to: 4.2, dur: Math.max(8, molten - light) },
    { at: molten, move: "pullback", look: [0.4, C[1] - 0.2, 1.2], dir: [0.15, 0.25, 0.96], to: 9.5, dur: Math.max(12, end - molten) },
  ]);
  const glowUp = k01(f, light, 10);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={8} fog={{ color: "#05070f", near: 12, far: 34 }}
        overlay={
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0 }}>
            <g transform={`translate(540, ${350 + 6 * Math.sin(f * 0.08)})`}><Photo name="asml" s={120} t={f / 30} /></g>
          </svg>
        }>
        <Camera3D keys={keys} seed="v2921-hook" />
        <Chamber lit={0.3 + 0.4 * glowUp} />
        <Nozzle lit={0.4} />
        <Catcher />
        <Collector lit={0.3 + 0.6 * glowUp} />
        <Stream phase={f * 0.06} hideCentre />
        <PlasmaBall k={0.5 + 0.4 * glowUp} beat={Math.sin(f * 0.5)} />
        <LightRings t={f} every={12} o={0.4 + 0.6 * glowUp} />
        <ChipOnPedestal position={CHIP_AT} lit={0.35 + 0.65 * k01(f, print, 10)} />
        <Sweep at={[CHIP_AT[0], 0.92, CHIP_AT[2]]} k={((f + 20) % 36) / 36} />
        <Label3D at={[CHIP_AT[0], 1.0, CHIP_AT[2]]} offset={[0.35, 0.5, 0.2]} text="phone chip" start={-20} end={molten + 6} px={58} color={TECH.white} align="center" />
        <Label3D at={[0, C[1] + 2.2, -1.5]} offset={[0, 0.3, 0.3]} text="EUV light source" sub="inside ASML's machine" start={-20} end={molten + 4} px={54} color={TECH.cyan} align="center" />
        <Label3D at={[C[0] - 1.0, C[1], 0]} offset={[-0.4, 0.8, 0.3]} text="molten tin" start={tin} px={58} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
