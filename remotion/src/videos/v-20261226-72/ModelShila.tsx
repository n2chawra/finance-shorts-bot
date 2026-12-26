// Turntable: Bhim Shila as it stands today behind the Kedarnath temple (its flat face toward +z, where the temple is):
// the grey gneiss block bedded in mud and gravel in the stone paving, sindoor and ash marks on its face, marigold
// garlands, the brass plate with the lamp and incense on a low stone, the steel railing on its kerb with threads, cloth
// and bells; behind it the flood's boulders, wet, and chips and dust bursting off the back face from a strike. Whole
// from four sides (frames 0-3), then two close-ups: the offerings and garlands on the painted face; the struck back
// corner with its chipped scars, fissures and lichen, the chips in the air and a wet boulder at its foot.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { BhimShila, Boulders, SHILA } from "../../three/daylight/bhimshila";

const [, , D] = SHILA.size;
const ModelShila: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ModelTurntable
      size={[8.6, SHILA.size[1], 9.4]}
      at={[0, 0, 0.1]}
      ground="#7f7b72"
      close={[
        { look: [0.1, 0.8, D / 2 + 0.3], from: [1.5, 1.95, D / 2 + 2.6] },
        { look: [1.3, 1.5, -D / 2 - 0.6], from: [5.2, 3.4, -6.6] },
      ]}
    >
      <BhimShila f={f} today={1} hit={-12} />
      <Boulders wet={0.75} />
    </ModelTurntable>
  );
};
export default ModelShila;
