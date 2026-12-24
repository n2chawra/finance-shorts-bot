// Turntable: the Chenab cable crane, drawn with a shortened span (170 m instead of 915 m) so both pylons, their guys and
// anchors read in one picture, each pylon on its own rocky rim ledge over a cut-down gorge (the beats place the crane on
// the real gorge of chenab.tsx). Whole from four sides (frames 0-3), then two close-ups: the trolley parked near the
// Kauri head with a segment hooked on (the head's saddles and sheaves, the trolley's bogies on the two track ropes, the
// hook blocks, spreader, slings); and the Kauri pylon's foot (footing, base frame, pin bearing, foot sheaves, the rope
// lead) with the winch house, its drums, motors and roof.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { CableCrane, CRANE, RimLedge, type CraneProps } from "../../three/daylight/chenabcrane";

const S = 0.04;
const s3 = (p: V3): V3 => [p[0] * S, p[1] * S, p[2] * S];
const SPAN = 170, FLOOR = -62;
const BASE: CraneProps = { span: SPAN, trolley: 0.42, drop: 42, load: 1, sway: 0.015 };
const CLOSE1: CraneProps = { ...BASE, trolley: 0.0443, drop: 7, sway: 0 };
const H = CRANE.pylonH[0];
const X0 = -SPAN / 2;

const tr = CRANE.trolleyAt(CLOSE1.trolley!, CLOSE1).pos;
const seg = CRANE.segmentAt(CLOSE1);
const look1: V3 = [(X0 + tr[0]) / 2 + 2.5, (H + 4 + seg[1] - 5) / 2, 0];
const close1 = { look: s3(look1), from: s3([look1[0] + 22, look1[1] + 9, 58]) };
const look2: V3 = [X0 + 2.5, 4, -11];
const close2 = { look: s3(look2), from: s3([look2[0] + 40, 24, 44]) };

const ModelCrane: React.FC = () => {
  const f = useCurrentFrame();
  const props = f === 4 ? CLOSE1 : BASE;
  return (
    <ModelTurntable size={s3([SPAN + 2 * 0.3 * H, H - FLOOR, 60])} at={[0, FLOOR * S, 0]} ground="#8f8574" close={[close1, close2]}>
      <group scale={S}>
        <RimLedge x0={-SPAN / 2} inward={1} seed={3} floor={FLOOR} />
        <RimLedge x0={SPAN / 2} inward={-1} seed={11} floor={FLOOR} yard={false} />
        <CableCrane {...props} rope={f < 4 ? 6 : 2} />
      </group>
    </ModelTurntable>
  );
};
export default ModelCrane;
