/** Registers social items as stills, one per slide: `<id>-<n>`. Used by index.tsx (every item) and by the small entry
 * scripts/social.ts writes for the items it was asked to draw. */
import React from "react";
import { registerRoot, Still } from "remotion";
import "../design/fonts";
import { SIZE, type SocialItem } from "./kit";

export function register(items: [id: string, module: { default?: SocialItem }][]): void {
  const Root: React.FC = () => (
    <>
      {items.flatMap(([id, m]) => {
        const item = m.default;
        if (!item) return [];
        return item.slides.map((C, i) => <Still key={`${id}-${i + 1}`} id={`${id}-${i + 1}`} component={C} width={SIZE[item.kind].w} height={SIZE[item.kind].h} />);
      })}
    </>
  );
  registerRoot(Root);
}
