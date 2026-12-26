// Press: "मुँह खुला, ऊपर पूरा समंदर दबा, फिर भी बूँद नहीं आती।"
// Opens on the Hook's last framing (medium on the machine in its bore). "मुँह": the camera comes down onto the
// cutterhead's open face, still turning against the clay. "समंदर": it pulls back wide over the creek: the water in
// section darkens and fills from the left bank to the right, the boats riding on top. "दबा": back to medium on the
// face: the whole weight presses in, arrows of the creek's push gather on the face, the face goes wet and the clay
// bulges toward the cutter, trembling. "बूँद": one bead of creek water creeps out of the clay toward the open face and
// stops short of it, wobbling, held by something still hidden: over the whole shield behind the cutter the silver
// glint and the '?' (there since the Hook's medium) punch as it stops (Crack opens on this framing).
import React from "react";
import { PushArrows } from "./chamber";
import type { SceneProps } from "../../scenes/kit";
import {
  AXIS, Bead, CK, CREEK, Clods, CreekWorld, FACE_X, FaceBulge, GAP, GLINT_AT, QUERY_AT, Query, ShellGlint, VIEW, WaterWeight, WorkLights, camPath, k01, kickAt, lerp, motion, spinAt,
} from "./creekset";

const Press: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const munh = m.at("मुँह", 2);
  const samandar = Math.max(m.at("समंदर", 30), munh + 12);
  const daba = Math.max(m.at("दबा", 50), samandar + 12);
  const boond = Math.max(m.at("बूँद", 76), daba + 12);
  // two size changes only: out to the whole creek on "समंदर", back in to the face on "दबा", held to the end
  const pose = camPath(f, [
    CK(0, VIEW.HOOK_END.pos, VIEW.HOOK_END.look, VIEW.HOOK_END.fov),
    CK(Math.max(munh + 14, samandar - 30), [74, 6, 80], [28, AXIS * 0.6, -10], 44, 36),
    CK(daba + 2, VIEW.PRESS_END.pos, VIEW.PRESS_END.look, VIEW.PRESS_END.fov, 42),
  ], 22, 0, end);
  // the creek's weight: the water's section darkens from bank to bank on "समंदर" and stays dark
  const fill = k01(f, samandar, 26);
  const press = k01(f, daba, 16);
  const shake = Math.sin(f * 1.9) * 0.06 * press;
  const bulge = 0.75 * k01(f, daba + 3, 18) + shake;
  const creep = k01(f, boond, 20);
  const stopped = f > boond + 20 ? 1 : 0;
  // the '?' over the hidden part stays from the Hook on, and punches when the bead stops
  const hidden = 1;
  return (
    <CreekWorld f={f} pose={pose} t={f + 160} creek={{ seep: 0.15 + 0.85 * press, lights: 1 }}
      machine={{ spin: spinAt(f + 520), cut: 0, slurry: 0, push: 0.25 }} focus={f > daba ? [FACE_X + 1, AXIS + 2, 0.5] : null} bokeh={2.4}>
      <WorkLights k={1} t={f} />
      <WaterWeight to={lerp(-CREEK.water, CREEK.water, fill)} k={1.5 * fill * (1 + 0.15 * kickAt(f, daba, 14))} />
      {/* "दबा": the creek's whole weight as three thick arrows from the bed down onto the machine and the face */}
      <PushArrows f={f} list={[-8, 6, 20].map((x) => ({ from: [FACE_X + x, -9], to: [FACE_X + x * 0.35 + 1, AXIS + 9] }))}
        k={k01(f, samandar + 4, 14)} w={1.1} color="#3d9be0" hit={[daba, daba + 16]} z={0.6} alpha={1 - k01(f, daba + 10, 12)} xray />
      <FaceBulge k={bulge} tunnelTo={FACE_X + GAP} depth={0.5} />
      {/* the open face keeps shedding a little mud as the cutter turns */}
      <Clods f={f} hit={-20} at={[FACE_X + GAP * 0.5, AXIS + 1.5, 0.3]} n={10} spread={end + 20} floor={AXIS - 9} area={[0.6, 8]} size={0.3} depth={3} seed="pr" sink />
      <Bead from={[FACE_X + GAP + 4.6, AXIS + 2.6, 0.5]} to={[FACE_X + GAP + 1.1, AXIS + 2.25, 0.5]} k={creep} t={f} r={0.6} stop={stopped} />
      <ShellGlint at={GLINT_AT} k={hidden} f={f} s={0.8} hit={boond + 18} />
      <Query at={QUERY_AT} k={hidden} s={2.2 + 0.4 * kickAt(f, boond + 18, 14)} t={f} hit={boond + 18} />
    </CreekWorld>
  );
};
export default Press;
