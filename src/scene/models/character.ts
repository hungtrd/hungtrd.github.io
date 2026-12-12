import { VoxelGrid } from "../voxel";
import { P } from "./palette";

/**
 * Chibi of the owner, seated, typing: short black hair, black-rimmed glasses,
 * plain black tee, jeans, white sneakers.
 *
 * Local space: facing +z, centred on x = 0, hips at z = 0; y is the room's y
 * (chair seat top is y 11). The scene places it on the chair with SEAT.
 * The head is a separate grid so it can nod while typing.
 */
export function buildCharacter(): {
  body: VoxelGrid;
  head: VoxelGrid;
  headPivot: [number, number, number];
} {
  const body = new VoxelGrid();
  const head = new VoxelGrid();

  // Legs: thighs on the seat, shins down, sneakers.
  for (const [x0, x1] of [
    [-3, -1],
    [1, 3],
  ]) {
    body.box(x0, 12, -2, x1, 14, 7, (_x, y) => (y === 14 ? P.jeans : P.jeansDark));
    body.box(x0, 3, 5, x1, 11, 7, P.jeans);
    body.box(x0, 1, 5, x1, 1, 9, P.sole);
    body.box(x0, 2, 5, x1, 2, 9, P.shoe);
  }

  // Torso in a plain black tee.
  body.box(-4, 14, -2, 4, 22, 2, (_x, y, z) => (y === 14 || z === -2 ? P.teeShade : P.tee), {
    jitter: 0.015,
  });
  body.box(-1, 22, 0, 1, 22, 2, P.skin); // neck

  // Arms: sleeves, upper arms down the sides, forearms on the table, hands on keys.
  for (const s of [-1, 1]) {
    const xo = s > 0 ? 5 : -6; // outer column pair
    body.box(xo, 20, -1, xo + 1, 22, 1, P.tee); // sleeve
    body.box(xo, 16, -1, xo + 1, 19, 1, P.skin); // upper arm
    const xf = s > 0 ? 3 : -5;
    body.box(xf, 19, 1, xf + 2, 19, 6, P.skin); // forearm
    body.box(xf - s, 20, 7, xf + 1 - s, 20, 9, P.skin); // hand
  }

  // Head: 11 wide, 10 tall, 10 deep, with bevelled front corners.
  head.box(-5, 23, -4, 5, 32, 5, P.skin, { jitter: 0.008 });
  for (let y = 23; y <= 32; y++) {
    head.remove(-5, y, 5);
    head.remove(5, y, 5);
  }

  // Hair: a close-cropped cap hugging the skull, with a short side-swept fringe.
  const hair = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) =>
    head.box(x0, y0, z0, x1, y1, z1, (x, y) => ((x + y) % 7 === 0 ? P.hairShine : P.hair), {
      jitter: 0.03,
    });
  hair(-5, 31, -4, 5, 32, 5); // top of the skull
  hair(-4, 33, -3, 4, 33, 4); // a single rounded layer on top
  hair(-5, 26, -5, 5, 32, -5); // back
  hair(-5, 29, -4, -5, 30, 2); // sides, ending above the ears
  hair(5, 29, -4, 5, 30, 2);
  hair(-5, 31, 6, 5, 32, 6); // fringe
  hair(1, 30, 6, 4, 30, 6); // swept to one side

  // Ears.
  head.box(-6, 26, -1, -6, 27, 0, P.skinShade);
  head.box(6, 26, -1, 6, 27, 0, P.skinShade);

  // Mouth and blush.
  head.set(0, 24, 5, P.mouth);
  head.set(-4, 24, 5, P.blush);
  head.set(4, 24, 5, P.blush);

  // Thin black-rimmed glasses, flush with the face: a top bar and side posts
  // per lens (open at the bottom), each framing one eye and a glint, a bridge,
  // and temples running back to the ears.
  for (const [xl, eye, glint] of [
    [-4, -3, -2],
    [1, 3, 2],
  ] as const) {
    for (let x = xl; x <= xl + 3; x++)
      for (let y = 26; y <= 27; y++) {
        const ring = (x === xl || x === xl + 3) && y === 26 ? true : y === 27;
        if (ring) head.set(x, y, 5, P.glassesFrame);
      }
    head.set(eye, 26, 5, P.eye);
    head.set(glint, 26, 5, P.glint);
  }
  head.set(0, 27, 5, P.glassesFrame); // bridge
  head.box(-5, 27, 0, -5, 27, 4, P.glassesFrame); // temples
  head.box(5, 27, 0, 5, 27, 4, P.glassesFrame);

  return { body, head, headPivot: [0, 23, 0] };
}
