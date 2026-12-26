// Turn: "अब हर पत्थर पहले उससे टकराता, और बाढ़ दोनों तरफ़ बँटकर निकल जाती।"
// The same night, the rock now wedged behind the temple and the flood parting on it. "पत्थर": the next boulder rides
// the water straight at the temple's back. "टकराता": close beside the rock: the boulder crashes into the rock's back
// instead, stops dead in a burst of chips and spray, and drops at its foot. "दोनों": high over the rock and the temple:
// the flood splits on the rock into two streams, blue flow arrows running left and right past both sides of the temple
// (the hook's split, now with its cause). "बँटकर": the two streams join again below the temple; another boulder hits the
// rock and the wall behind it takes nothing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, flashAt, FlowArrows, k01, KedarWorld, KV, Lightning, motion, SHILA } from "./props";
import { Carried, KedarSet, KN, NEAR, SHILA_SPLIT, Tumbler, waterY, SWEPT } from "./shots";
import type { V3 } from "../../three/daylight/stage";

// no kit split at the yard's scale (its spray, sized for the whole valley, whites out a close shot): the shallow water
// stands round the rock's foot and the flow arrows show it parting
const FLOOD = { front: 0.62, split: null, level: 0.5, debris: 0.12, boulders: 0.6 };
const BACKZ = KV.shila[2] - SHILA.size[2] / 2;
/** the two streams' lines past the temple, from above the rock to where they meet below it */
const stream = (side: number, f: number): V3[] => [[0, -68], [side * 9, -46], [side * 16, -24], [side * 18, -2], [side * 16, 26], [side * 8, 58], [side * 2, 86]]
  .map(([x, z]) => [x!, waterY(x!, z!, f, FLOOD), z!] as V3);

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const patthar = m.at("पत्थर", 25);
  const takrata = Math.max(m.at("टकराता", 49), patthar + 12);
  const donon = Math.max(m.at("दोनों", 73), takrata + 12);
  const bantkar = Math.max(m.at("बँटकर", 89), donon + 8);
  const hit2 = bantkar + 10;
  const pose = camPath(f, [
    // the rock's view from upstream, the temple's back right behind it
    KN(0, [9.5, 5.2, -41], [0, 2.2, -21], 42),
    // "पत्थर" .. "टकराता": rising a little as the next boulder rides in under the camera and smashes into the rock's back
    KN(Math.max(1, patthar - 6), [8.5, 4.6, -41], [0, 1.6, -26], 42, Math.max(20, takrata - patthar + 8)),
    // "दोनों" .. "बँटकर": up high over the rock and the temple, then on down the two streams to where they join
    KN(donon - 4, [-30, 40, -70], [0, 0, 0], 46, 26),
    KN(bantkar + 2, [-34, 40, -46], [0, 0, 40], 46, Math.max(16, end - bantkar)),
  ], 18, 0.02, end);
  const arrows = k01(f, donon - 2, 18);
  const bolts = [takrata, end - 10];
  return (
    <KedarWorld f={f} look={pose.look} focus={pose.pos[1] < 16 * NEAR ? pose.look : null} night={1} s={NEAR} flash={flashAt(f, bolts)} shadowBox={pose.pos[1] > 20 ? 30 : 10}>
      <CamNow pose={pose} />
      <KedarSet gone={SWEPT} f={f + 980} s={NEAR} night={1} rain={0.85} flood={FLOOD} shila={{ wet: 1, hit: [takrata, hit2] }} rainAt={[0, 16, -40]} rainBox={[80, 40, 100]}>
        {/* the lamp on the temple's back corner, lighting the yard behind it */}
        <pointLight position={[7, 6.5, -16.5]} color="#ffcf9a" intensity={0.9} distance={9} decay={0} />
        {/* the boulders that strike the rock, not the temple */}
        <Carried f={f} seed="t1" size={2.4} from={[2, -110]} to={[0.6, BACKZ - 1.1]} hit={takrata} len={Math.max(30, takrata - patthar + 10)} flood={FLOOD} floor={1.4} back={1.6} />
        <Carried f={f} seed="t2" size={1.9} from={[-6, -120]} to={[-1.2, BACKZ - 0.9]} hit={hit2} len={36} flood={FLOOD} floor={1.1} back={1.4} />
        {/* the rocks in the streams passing the temple */}
        <Tumbler f={f} seed="t3" size={1.5} x0={-16} z0={-70} v={0.55} drift={-0.01} flood={FLOOD} />
        <Tumbler f={f} seed="t4" size={1.9} x0={17} z0={-90} v={0.6} drift={0.01} flood={FLOOD} />
        {/* "दोनों": the two streams, drawn as flow arrows past both sides */}
        <FlowArrows f={f} path={stream(-1, f)} k={arrows} n={9} s={3.2} speed={0.007} hit={bantkar} lift={1.2} />
        <FlowArrows f={f + 23} path={stream(1, f)} k={arrows} n={9} s={3.2} speed={0.007} hit={bantkar} lift={1.2} />
        <Lightning f={f} hits={bolts} at={[60, 540, -940]} len={440} width={4} seed="turn" />
      </KedarSet>
    </KedarWorld>
  );
};
export default Turn;
