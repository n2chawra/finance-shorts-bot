// Turntable: the Ratha Khala on the Grand Road, the bare chariot frame half built on its sixteen wheels inside the bamboo
// scaffold, logs and planks stacked round it, the carpenters at work, the thatched shed and the chalk board.
// Close-ups: the saw horses with the log and the toothed two-man saw beside the adzes dressing a beam, then the carpenters on
// the frame (chisel and mallet at a joint, a beam lifted into place from the scaffold).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { RathYard } from "../../three/daylight/rathyard";

const ModelYard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <ModelTurntable size={[19, 9, 21]} at={[0, 0, -1]} ground="#bba27c"
      close={[{ look: [-4.5, 0.95, 8.3], from: [-0.2, 3.0, 10.7] }, { look: [2.0, 3.6, 4.2], from: [6.8, 5.2, 12.4] }]}>
      <RathYard t={2 + f / fps} k={0.6} />
    </ModelTurntable>
  );
};
export default ModelYard;
