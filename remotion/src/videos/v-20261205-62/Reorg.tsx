// "फिर {fact7} में आंध्र, कर्नाटक, केरल, मध्य प्रदेश और तमिलनाडु। पर दक्षिण का एक कोना खाली क्यों?" The calendar flips on
// "फिर"; Andhra Pradesh, Karnataka, Keralam, Madhya Pradesh and Tamil Nadu paint in on their names down the south; a
// question mark pops on the still-blank Telangana on "खाली".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FillBeat } from "./Fill";
import { F, G56, Question } from "./props";
import { useAt } from "../../flat/map";

const Blank: React.FC<{ k: number }> = ({ k }) => {
  const xy = useAt()([79.0, 18.0]);
  return xy ? <Question x={xy[0]} y={xy[1]} k={k} /> : null;
};

const Reorg: React.FC<SceneProps> = (p) => (
  <FillBeat p={p} id="y56" names={G56} events={["andhra", "karnataka", "kerala", "mp", "tn"]} hit={"phir"}
    keys={[["start", F.north], ["andhra", F.south]]} tagDy={{ Kerala: 40, "Tamil Nadu": -70 }} years={[["y1956", "phir"]]}
    tagAt={{ "Madhya Pradesh": [77.0, 22.2], Kerala: [76.3, 10.6], "Tamil Nadu": [78.9, 10.6], "Andhra Pradesh": [80.5, 15.6] }}>
    {(m) => <Blank k={m.pop(m.at("khali", 200), 10)} />}
  </FillBeat>
);
export default Reorg;
