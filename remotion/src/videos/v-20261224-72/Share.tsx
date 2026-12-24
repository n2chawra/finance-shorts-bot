// Share: "देश की छोटी सिंचाई का {fact2}, ज़मीन के इसी पानी से चलता है।"
// The field after the drilling. "छोटी": the rig, mast folded, and its compressor drive away across the plot; a bolted
// cap drops onto the casing, the starter's lamp lights and water gushes from the pump's white pipe into the channel head;
// "सिंचाई": wide, the water runs along the mud channel toward the green wheat; "का": the farmer's slate drops onto its
// stake by the channel, the share chalked on it (from params); at 2.5 s the water reaches the crop rows and spreads into
// the furrows; "ज़मीन": a white flash and the camera sinks through the cut-open ground beside the well to the wet layer
// far below; "इसी": water seeps out of the wet layer into the pump's pipe; "पानी": close on the water rising up the pipe
// inside the casing, the camera rising with it to just under the mouth (the hook's first frame, the loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BoreRig, BoreWorld, CamNow, camPath, Channel, CutFlash, EarthCut, faceYaw, Field, HX, K, k01, motion, Person, PumpHead, Slate, SourceLine, Villagers, WellWater } from "./props";
import { DEEP_D, DEEP_LAYERS, TRENCH_W } from "./shots";

type Params = { fig?: { share?: string } };
const HOLE_DEPTH = 11.6;
const SLATE: [number, number, number] = [-1.5, 0, -2.7];
const WET: [number, number] = [10.4, 11.9];

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const share = (p.beat.params as Params).fig?.share ?? "";
  const desh = m.at("छोटी", 9);
  const sinchai = m.at("सिंचाई", 34);
  const ka = m.at("का", 44);
  const zameen = m.at("ज़मीन", 109);
  const isi = m.at("इसी", 123);
  const paani = m.at("पानी", 134);
  const end = p.beat.frames;
  const furrowAt = m.at("furrow", 75);   // the water reaches the crop rows (params: a moment at 2.5 s)
  const cut = f >= zameen;
  // under the field: close on the wet layer and the hole; on "पानी" the camera rides up the riser with the water's top
  const rise = k01(f, paani - 3, Math.max(20, end - paani - 2));
  const riserTop = -(HOLE_DEPTH - 1) + (HOLE_DEPTH - 1 + 0.45) * rise;
  let pose = camPath(f, cut ? [
    K(zameen, [-7.35, -10.75, 1.05], [HX, -11.05, 0], 44),
    K(zameen + 1, [-7.55, -10.95, 0.95], [HX, -11.1, 0], 44, Math.max(10, paani - zameen)),
  ] : [
    K(0, [-8.6, 1.5, 2.2], [HX + 0.4, 0.35, -0.7], 46),
    K(sinchai - 2, [-9.4, 3.3, 0.8], [2.0, 0.35, -2.4], 50, 28),
    K(furrowAt - 6, [-8.9, 3.5, 0.4], [3.4, 0.35, -2.6], 50, 30),
  ], 22, 0, 172);
  if (cut && f >= paani - 3) {
    const ly = Math.max(-11.05, riserTop - 0.15);
    pose = { pos: [-7.55 + 0.2 * rise, ly + 0.12, 0.95 - 0.15 * rise], look: [HX, ly, 0], fov: 44 };
  }
  const drive = Math.max(0, f - desh);
  const rigZ = -12 - 0.018 * drive * drive * (f < desh + 40 ? 1 : 0) - (f >= desh + 40 ? 28.8 + 1.44 * (drive - 40) : 0);
  const cap = k01(f, desh, 12);
  const gush = k01(f, desh + 14, 8);
  const water = 0.26 * k01(f, desh + 16, Math.max(20, furrowAt - desh - 20)) + 0.74 * k01(f, furrowAt, 90);
  const furrows = k01(f, furrowAt, 70);
  const farmer: [number, number, number] = [SLATE[0] + 1.0, 0, SLATE[2] - 0.45];
  const fy = Math.atan2(-(0.8 - farmer[2]), -9.4 - farmer[0]);
  // the farmer points from the slate to the water running past when it reaches the crops
  const point = k01(f, furrowAt - 4, 12);
  const handR: [number, number, number] = [farmer[0] + 0.15 + 0.45 * point, 0.95 + 0.5 * point, farmer[2] + 0.21 + 0.25 * point];
  return (
    <BoreWorld f={f + 1000} look={pose.look} shadowBox={cut ? 4 : 18} overlay={<><SourceLine p={p} /><CutFlash f={f} at={zameen} /></>}>
      <CamNow pose={pose} />
      <Field channel notch={cut ? { W: TRENCH_W, D: DEEP_D, layers: DEEP_LAYERS } : undefined} />
      {/* the rig and its compressor driving off down the plot, mast folded */}
      {!cut && rigZ > -70 && <BoreRig at={[1, 0, rigZ]} rot={Math.PI / 2} mast={0} headY={0.1} roll={-(rigZ + 12) / 0.5} heap={0} compressorOn={false} />}
      {!cut && <Villagers f={f} at={[-14.5, 0, -11.5]} face={SLATE} />}
      <PumpHead f={f} cap={cap} on={f >= desh + 12 ? 1 : 0} gush={gush} />
      {!cut && <Channel f={f} k={water} furrows={furrows} />}
      {!cut && <Slate at={SLATE} ry={faceYaw(SLATE, [-9.4, 3.3, 0.8])} text={share} sub="छोटी सिंचाई" f={f} hit={ka} w={1.5} />}
      {!cut && <Person feet={farmer} yaw={fy} hands={[handR, [SLATE[0] + 0.5, 1.2 + 0.02 * Math.sin(f * 0.1), SLATE[2] + 0.05]]} shirt="#e9e4d4" lean={0.08} />}
      {cut && <>
        <EarthCut D={DEEP_D} hole={HOLE_DEPTH} W={TRENCH_W} layers={DEEP_LAYERS} string="pump" f={f} />
        {/* the submersible pump at the riser's foot, its motor humming */}
        <group position={[HX + 0.004 * Math.sin(f * 2.1), -(HOLE_DEPTH - 1) - 0.32, 0]}>
          <mesh><cylinderGeometry args={[0.05, 0.05, 0.62, 18]} /><meshStandardMaterial color="#9aa3aa" metalness={0.8} roughness={0.3} /></mesh>
          <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.052, 0.052, 0.07, 18]} /><meshStandardMaterial color="#2f5d8a" metalness={0.4} roughness={0.5} /></mesh>
        </group>
        <WellWater hole={HOLE_DEPTH} wet={WET} level={10.15} seep={k01(f, zameen + 2, 14) * (0.6 + 0.4 * k01(f, isi - 2, 8))} fill={0.45 + 0.55 * k01(f, isi - 2, 18)} rise={rise} t={f / 30} W={1.4} />
      </>}
    </BoreWorld>
  );
};
export default Share;
