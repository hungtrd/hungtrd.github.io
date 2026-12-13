import { VoxelGrid } from "../voxel";
import { P } from "./palette";

/**
 * Cute chibi penguin, seated, typing: soft blue-grey plumage, thick plump
 * cream belly and large clean white face mask, tiny rounded orange beak, rosy
 * cheeks, little head tuft, dangling webbed feet, and stubby flippers resting
 * on the keys.
 *
 * Local space: facing +z, centred on x = 0, hips at z = 0; y is the room's y
 * (chair seat top is y 11, backrest at z -6, table edge at z +5, keyboard at
 * z 10..13). The scene places it on the chair with SEAT.
 * The head is a separate grid so it can nod while typing.
 */
export function buildCharacter(): {
  body: VoxelGrid;
  head: VoxelGrid;
  headPivot: [number, number, number];
} {
  const body = new VoxelGrid();
  const head = new VoxelGrid();

  const feather = (x: number, y: number, z: number) =>
    z <= -4 || y <= 13 ? P.penguinShade : (x + y) % 8 === 0 ? P.penguinHighlight : P.penguinDark;

  // Thick, plump torso seated on the chair (y = 12..23, depth z = -5..5).
  body.box(-4, 12, -5, 4, 13, 4, feather, { jitter: 0.014 });
  body.box(-5, 14, -5, 5, 19, 5, feather, { jitter: 0.014 });
  body.box(-4, 20, -4, 4, 23, 4, feather, { jitter: 0.014 });

  // Round off the torso's vertical corners cleanly.
  for (let y = 12; y <= 13; y++) {
    for (const x of [-4, 4]) {
      body.remove(x, y, -5);
      body.remove(x, y, 4);
    }
  }
  for (let y = 14; y <= 19; y++) {
    for (const x of [-5, 5]) {
      body.remove(x, y, -5);
      body.remove(x, y, 5);
      body.remove(x, y, -4);
      body.remove(x, y, 4);
    }
    for (const x of [-4, 4]) {
      body.remove(x, y, -5);
      body.remove(x, y, 5);
    }
  }
  for (let y = 20; y <= 23; y++) {
    for (const x of [-4, 4]) {
      body.remove(x, y, -4);
      body.remove(x, y, 4);
    }
  }

  // Larger cream belly patch on the front of the torso, wrapping gently around the sides.
  body.box(-3, 13, 4, 3, 13, 4, P.penguinBellyShade, { jitter: 0.008 });
  body.box(
    -3,
    14,
    5,
    3,
    19,
    5,
    (x, y) => (Math.abs(x) === 3 && (y === 14 || y === 19) ? P.penguinBellyShade : P.penguinBelly),
    { jitter: 0.008 },
  );
  body.box(-4, 14, 4, -4, 19, 4, P.penguinBellyShade, { jitter: 0.008 });
  body.box(4, 14, 4, 4, 19, 4, P.penguinBellyShade, { jitter: 0.008 });
  body.box(-3, 20, 4, 3, 23, 4, P.penguinBelly, { jitter: 0.008 });

  // Little round tail at the back (staying clear of the backrest at z = -6).
  body.box(-1, 12, -5, 1, 13, -5, P.penguinShade);
  body.set(0, 14, -5, P.penguinDark);

  // Short, chubby orange webbed feet dangling off the front edge of the chair.
  for (const [x0, x1] of [
    [-3, -1],
    [1, 3],
  ]) {
    body.box(x0, 12, 4, x1, 12, 6, P.penguinBeak, { jitter: 0.012 });
    body.box(x0, 11, 5, x1, 11, 7, P.penguinBeakDark, { jitter: 0.012 });
    body.set((x0 + x1) / 2, 12, 7, P.penguinBeak);
  }

  // Balanced, stubby flippers: trim at the shoulder, fuller along the wing,
  // tapering softly onto the table edge.
  for (const s of [-1, 1]) {
    const xOut = s > 0 ? 5 : -6;
    const xIn = s > 0 ? 4 : -5;
    body.box(s * 5, 19, 0, s * 5, 20, 1, P.penguinShade, { jitter: 0.014 }); // trim shoulder
    body.box(xOut, 19, 2, xOut + 1, 20, 3, P.penguinDark, { jitter: 0.014 }); // mid flipper
    body.box(xIn, 19, 4, xIn + 1, 20, 5, P.penguinDark, { jitter: 0.014 }); // fore flipper
    body.box(xIn, 19, 6, xIn + 1, 19, 6, P.penguinDark, { jitter: 0.014 }); // rounded tip
    body.set(s * 4, 20, 6, P.penguinHighlight);
  }

  // Head: same clean chibi shape as before, made thicker in depth (z = -5..5)
  // with a flat front face so features stay crisp and cute (pivot at y = 24).
  head.box(-5, 24, -5, 5, 31, 5, feather, { jitter: 0.014 });
  head.box(-4, 32, -4, 4, 32, 4, P.penguinDark, { jitter: 0.014 });
  head.box(-3, 33, -3, 3, 33, 3, P.penguinHighlight, { jitter: 0.014 });
  // Chubby cheek puffs on both sides.
  for (const x of [-6, 6]) {
    head.box(x, 25, -1, x, 27, 3, P.penguinDark, { jitter: 0.012 });
    head.remove(x, 25, -1);
    head.remove(x, 27, 3);
  }
  // Tiny fluffy head tuft on top.
  head.set(0, 34, 0, P.penguinHighlight);
  head.set(1, 34, -1, P.penguinDark);

  // Round off vertical corners and top/chin edges cleanly.
  for (let y = 24; y <= 31; y++) {
    for (const x of [-5, 5]) {
      head.remove(x, y, -5);
      head.remove(x, y, 5);
      if (y >= 30 || y === 24) {
        head.remove(x, y, -4);
        head.remove(x, y, 4);
      }
    }
    if (y === 31) {
      for (const x of [-4, 4]) {
        head.remove(x, y, -5);
        head.remove(x, y, 5);
      }
    }
  }
  for (const x of [-4, 4]) {
    head.remove(x, 32, -4);
    head.remove(x, 32, 4);
  }
  for (const x of [-3, 3]) {
    head.remove(x, 33, -3);
    head.remove(x, 33, 3);
  }

  // Larger, cleaner heart-shaped cream face mask on the flat front (+z = 5),
  // extending higher on the forehead and wrapping onto the front cheeks (+z = 4).
  head.box(-4, 24, 5, 4, 29, 5, P.penguinBelly, { jitter: 0.006 });
  head.box(-3, 30, 5, -1, 30, 5, P.penguinBelly, { jitter: 0.006 });
  head.box(1, 30, 5, 3, 30, 5, P.penguinBelly, { jitter: 0.006 });
  // Wider cream wrap on the side edges of the face.
  head.box(-5, 25, 4, -5, 28, 4, P.penguinBellyShade, { jitter: 0.006 });
  head.box(5, 25, 4, 5, 28, 4, P.penguinBellyShade, { jitter: 0.006 });

  // Clean 1x2 chibi oval eyes and rosy pink cheeks on the flat front face.
  head.box(-3, 27, 5, -3, 28, 5, P.eye);
  head.box(3, 27, 5, 3, 28, 5, P.eye);
  head.box(-4, 26, 5, -3, 26, 5, P.blush);
  head.box(3, 26, 5, 4, 26, 5, P.blush);

  // Small, cute rounded orange beak nestled right between the eyes and cheeks.
  head.box(-1, 26, 6, 1, 27, 6, P.penguinBeak, { jitter: 0.01 });
  head.set(0, 26, 7, P.penguinBeak);
  head.set(-1, 26, 6, P.penguinBeakDark);
  head.set(1, 26, 6, P.penguinBeakDark);

  return { body, head, headPivot: [0, 24, 0] };
}
