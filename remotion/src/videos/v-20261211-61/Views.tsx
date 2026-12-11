// Views: "एक राय: ज़्यादा कमाने वाले स्टेट, कम वापस पाते हैं। दूसरी राय: कम आमदनी वाले स्टेट को, ज़्यादा मदद चाहिए। तो
// फ़ॉर्मूला क्या कहता है?" All of India in two lit halves of equal weight; a signpost per view drops on its side, coin
// arrows run between Delhi and each side on the words the view names.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { FlowArrow, Sign } from "../../flat/life";
import { useAt } from "../../flat/map";
import { BG, F, LL_, MapView, NORTH_C, SOUTH_C, camera, lit, type M } from "./props";

const Arrows: React.FC<{ m: M; km: number; wp: number; md: number }> = ({ m, km, wp, md }) => {
  const at = useAt();
  const d = at(LL_.delhi), ka = at(LL_.ka), kl = at(LL_.kl), up = at(LL_.up), bh = at(LL_.bihar);
  if (!d || !ka || !kl || !up || !bh) return null;
  return (
    <g>
      <FlowArrow from={[ka[0] + 20, ka[1] - 60]} to={[d[0] + 10, d[1] + 60]} k={m.lerp([km, km + 16], [0, 1])} width={36} color={SOUTH_C} hit={km + 16} out={wp + 30} />
      <FlowArrow from={[d[0] - 40, d[1] + 70]} to={[kl[0] - 30, kl[1] - 70]} k={m.lerp([wp, wp + 16], [0, 1])} width={16} color="#f5c542" hit={wp + 16} />
      <FlowArrow from={[d[0] + 40, d[1] + 20]} to={[(up[0] + bh[0]) / 2, (up[1] + bh[1]) / 2]} k={m.lerp([md, md + 16], [0, 1])} width={44} color="#f5c542" hit={md + 16} />
    </g>
  );
};

const Views: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ek = m.at("ek", 2), km = m.at("kamane", 14), wp = m.at("wapas", 40), ds = m.at("doosri", 70), am = m.at("aamdani", 84), md = m.at("madad", 110);
  const frame = camera(m, [[0, F.india], [ds, F.centre], [md, F.north]]);
  return (
    <Stage p={p} bg={BG} vignette={0.35}>
      <View zoom={1.01 + m.wave(80, 0.01)}>
        <MapView t={m.t} frame={frame} states={{
          ...lit(["Uttar Pradesh", "Bihar"], NORTH_C, { lift: m.lerp([am, am + 10], [0.1, 0.4]), trace: m.lerp([am, am + 20], [0, 1]) }),
          ...lit(["Karnataka", "Kerala"], SOUTH_C, { lift: m.lerp([km, km + 10], [0.1, 0.5]), trace: m.lerp([km, km + 20], [0, 1]) }),
        }}>
          <Arrows m={m} km={km} wp={wp} md={md} />
        </MapView>
      </View>
      <Sign x={300} y={1240} text="एक राय" h={120} size={60} pole={160} color="#ffe9c2" k={m.pop(ek - 2, 8)} hit={km} />
      <Sign x={760} y={700} text="दूसरी राय" h={120} size={60} pole={160} color="#dbe9ff" k={m.pop(ds - 2, 8)} hit={am} />
    </Stage>
  );
};
export default Views;
