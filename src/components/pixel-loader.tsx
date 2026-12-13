import type { Ref } from "react";
import { CUP_COLORS, cupRects } from "./pixel-cup";

/** Squares in the bar; the bar fills one per step. */
export const BLOCKS = 5;

/**
 * The scene's loading mark: the site's pixel cup with its steam rising in
 * steps, over a bar of pixel squares that fills one square at a time.
 * fillRef is the filling layer, whose animation scene-slot.tsx reads to
 * reveal the room the moment the bar is full.
 */
export function PixelLoader({ fillRef }: { fillRef?: Ref<HTMLDivElement> }) {
  const squares = Array.from({ length: BLOCKS }, (_, i) => <span key={i} />);
  return (
    <div className="pixel-loader" role="presentation">
      <svg width="64" height="64" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
        {cupRects().map((r, i) => {
          const steam = r.fill === CUP_COLORS.s;
          return (
            <rect
              key={i}
              x={r.x}
              y={r.y}
              width={r.w}
              height={1}
              // Alternate rows of steam take turns, so it seems to rise.
              className={steam ? `steam steam-${r.y % 2}` : undefined}
              fill={r.fill === CUP_COLORS.o ? `var(--cup-outline, ${r.fill})` : r.fill}
            />
          );
        })}
      </svg>
      <div className="pixel-bar">
        {squares}
        <div ref={fillRef} className="pixel-fill">
          {squares}
        </div>
      </div>
    </div>
  );
}
