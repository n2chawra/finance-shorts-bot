// Hook: "A-S-M-L's mask pulls {fact1} g. Why?" A cleanroom; ASML's EUV scanner cut open
// (medium), the mask holder already racing along its track on top at frame 0. "ASML's": the ASML logo over it;
// "machine": the violet light comes on down the mirror column; "slams": the holder slams end to end, stops dead, the
// track shudders; "mask" (close): the camera pushes in on the mask; "gravity": a dial on the holder swings up and the
// g figure lands; "Why" (medium): it slams back the other way as the camera pulls out.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Photo } from "../../studio/photo";
import { Camera3D, FigLabel3D, Focus, LITHO, LITHO_STOP, Stage3D, TECH } from "../../three/index";
import { atStop, CLEAN, glide, k01, OPENING, RecTag, Scanner, slam, slamDir, StopFlare } from "./props";

type Params = { fig?: { g?: string } };

/** The near end stop, where the carriage slams in toward the camera. */
const STOP: [number, number, number] = [LITHO_STOP, LITHO.maskY + 0.3, 0];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const asml = m.at("asmls", 0);
  const machine = m.at("machine", 10);
  const slams = m.at("slams", 22);
  const mask = m.at("mask", 34);
  const gravity = m.at("gravity", 60);
  const why = m.at("why", 90);
  const period = 34;
  // the carriage already racing at frame 0; on "slams" it uses the whole track, dwelling dead at each end stop
  const mx = LITHO.track * slam(f, period) * (0.6 + 0.4 * k01(f, slams, 6));
  const near = atStop(f, period, 1) * k01(f, slams - 4, 6);
  const far = atStop(f, period, -1) * k01(f, slams - 4, 6);
  const end = Math.abs(slam(f, period)) > 0.97 ? 1 : 0;
  const shake = 0.03 * Math.max(near, far) * Math.sin(f * 3.1);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={CLEAN} floor="reflect" bloom={0.6} dof={1} blur={1} light={0.8}
        overlay={<>
          <RecTag />
          <SourceLine p={p} y={1240} />
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, opacity: (f < 2 ? 1 : k01(f, asml, 8)) * (1 - k01(f, mask, 10)) }}>
            <g transform={`translate(540, ${470 + 4 * Math.sin(f * 0.08)})`}><Photo name="asml" s={150} t={f / 30} /></g>
          </svg>
        </>}>
        <Camera3D keys={glide([
          OPENING,
          { at: mask, look: [2.5, LITHO.maskY + 0.35, 0], dir: OPENING.dir, d: 5.0, dur: 18 },
          { ...OPENING, at: why, d: 8.0, dur: 22 },
        ])} seed="v2022-hook" />
        <Focus at={f < mask ? [1.6, LITHO.maskY, 0] : STOP} range={3} />
        <Scanner mx={mx} wx={-0.25 * mx} slit={k01(f, machine, 8)} beam={k01(f, machine, 16)} mirrors={(i) => 0.2 + 0.6 * k01(f, machine + i * 3, 8)} printed={(f % 40) / 40} maskLit={0.8} shake={shake} blur={0.8 * slamDir(f, period) * (1 - end)} f={f} hit={[slams, why]} />
        <StopFlare k={near} />
        <StopFlare k={far} side={-1} />
        {fig.g && <FigLabel3D fig={fig.g} caption="times gravity" at={[STOP[0] - 0.1, LITHO.maskY + 1.3, -1.15]} start={gravity} count={14} px={110} color={TECH.amber} />}
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
