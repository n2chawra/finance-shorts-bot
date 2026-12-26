// Hook: "ASML's chip machine shoots every drop of tin twice."
// Frame 0 (flash-forward of `flash`): close inside the cut-open source vessel, a tin drop at the crossing point already
// squashed into a pancake by the thin red pre-pulse, the thick orange main beam a moment from it; it fires and the
// pancake bursts violet-white (frames 0-12). Cut (white flash) on the first word to the hook's own shot: a fresh round
// drop falling past the gold collector, the stream of drops behind it. "ASML's": the thin red pulse comes up the axis
// and dents it. "machine": ASML's logo lands over the vessel. "shoots": the thick main beam swings into line on the
// same drop's path and waits under it, a "?" on it. "twice" (medium on the vessel): both beams on the one drop.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Photo } from "../../studio/photo";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { Beams, camKeys, CutFlash, flashForward, HeroDrop, IllTag, k01, lerpV, MAIN_FF, onLine, PRE_FF, SourceStage } from "./props";

/** The frame the hook's own shot starts (the first spoken word). */
const CUT = 12;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const asmls = m.at("asmls", 17);
  const machine = m.at("machine", 34);
  const shoots = m.at("shoots", 50);
  const twice = m.at("twice", 92);
  const ff = f < CUT ? flashForward(f) : null;

  // the hook's own shot: a fresh drop, slow motion. "ASML's": the thin red pre-pulse comes up the axis and dents it
  // (a visible flattening, not yet the pancake); "shoots": the thick main beam draws in on its diagonal from low right
  // and waits just short of the drop under its "?"; "twice": both beams on the one drop, the camera pulling back.
  const at = ff ? ff.at : onLine(0.0008 * (f - 70));
  const pre = ff ? ff.pre : k01(f, asmls, 7) + 0.55 * k01(f, asmls + 12, 16) - 0.55 * k01(f, twice, 8);
  const state = ff ? ff.state : 0.3 * k01(f, asmls + 6, 12, (t) => 1 - Math.pow(1 - t, 3));
  // the main beam's glowing tip waits just under the drop (it fires in the flash beat)
  const main = ff ? ff.main : 0.95 * k01(f, shoots, 18, (t) => 1 - Math.pow(1 - t, 2.2));
  const face = ff ? ff.face : 0.3 * k01(f, asmls + 6, 16);
  const qAt = lerpV(MAIN_FF, at, 0.95);
  const qStart = ff ? 0 : shoots + 10;
  return (
    <SourceStage f={f} hit={[asmls, shoots]} vessel={{ mirrorLit: ff ? 0.35 + 0.6 * k01(f, 6, 6) : 0.15 }}
      overlay={<>
        <IllTag />
        <CutFlash f={f} at={CUT} />
        {f >= machine && (
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, opacity: k01(f, machine, 8) }}>
            <g transform={`translate(540, ${560 + 4 * Math.sin(f * 0.08) - 30 * (1 - k01(f, machine, 10, (t) => 1 - Math.pow(1 - t, 3)))})`}><Photo name="asml" s={170} t={f / 30} /></g>
          </svg>
        )}
      </>}>
      <Camera3D keys={camKeys(p)} seed="v2621-hook" drift={0.004} />
      <Focus at={at} range={f < twice ? 0.6 : 3} />
      <HeroDrop at={at} state={state} face={face} f={f} seed={ff ? "v2621-ff" : "v2621-a"} />
      <Beams at={at} pre={pre} main={main} mainFrom={MAIN_FF} preFrom={PRE_FF} f={f} />
      <Label3D key={ff ? "q0" : "q1"} at={qAt} offset={[-0.3, 0.1, 0.08]} text="?" sub="second shot" start={qStart} end={ff ? CUT : undefined} px={78} color={TECH.amber} />
      {f >= shoots + 14 && <Label3D at={lerpV(PRE_FF, at, 0.9)} offset={[-0.13, 0.02, 0.1]} text="SHOT 1" start={shoots + 14} end={twice} px={48} color="#ff6a6a" />}
    </SourceStage>
  );
};
export default Hook;
