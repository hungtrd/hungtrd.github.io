/**
 * The site's mark: a 16x16 pixel-art coffee cup. The same grid is drawn as
 * the logo here and as public/favicon.svg / favicon.ico.
 */
export const CUP_GRID = [
  "................",
  ".....s...s......",
  "......s...s.....",
  ".....s...s......",
  "......s...s.....",
  "................",
  ".ooooooooooo....",
  ".occcccccccoooo.",
  ".owwwwwwwwwo..o.",
  ".owaaaaaaawo..o.",
  ".owwwwwwwwwoooo.",
  ".owwwwwwwhwo....",
  "..owwwwwhho.....",
  "...ooooooo......",
  ".aaaaaaaaaaaa...",
  "..oooooooooo....",
];

export const CUP_COLORS: Record<string, string> = {
  o: "#3b2a20", // outline
  w: "#fbf4e8", // cup
  h: "#e3d3bb", // cup shade
  c: "#6b3f26", // coffee
  a: "#c9744a", // band and saucer
  s: "#b39d87", // steam
};

/** Runs of same-coloured pixels on each row, as SVG rects. */
export function cupRects() {
  const rects: { x: number; y: number; w: number; fill: string }[] = [];
  CUP_GRID.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const ch = row[x];
      let end = x + 1;
      while (row[end] === ch) end++;
      if (ch !== ".") rects.push({ x, y, w: end - x, fill: CUP_COLORS[ch] });
      x = end;
    }
  });
  return rects;
}

export function PixelCup({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden
    >
      {cupRects().map((r, i) => (
        <rect
          key={i}
          x={r.x}
          y={r.y}
          width={r.w}
          height={1}
          // The outline follows the theme (--cup-outline in styles.css).
          fill={r.fill === CUP_COLORS.o ? `var(--cup-outline, ${r.fill})` : r.fill}
        />
      ))}
    </svg>
  );
}
