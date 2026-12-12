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
    body.box(xf, 20, 1, xf + 2, 20, 6, P.skin); // forearm
    body.box(xf - s, 21, 7, xf + 1 - s, 21, 9, P.skin); // hand
  }

  // Head: 11 wide, 10 tall, 10 deep, with bevelled front corners.
  head.box(-5, 23, -4, 5, 32, 5, P.skin, { jitter: 0.008 });
  for (let y = 23; y <= 32; y++) {
    head.remove(-5, y, 5);
    head.remove(5, y, 5);
  }

  // Hair: cap over top and back, sides, a bit of volume, fringe.
  const hair = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) =>
    head.box(x0, y0, z0, x1, y1, z1, (x, y) => ((x + y) % 7 === 0 ? P.hairShine : P.hair), {
      jitter: 0.03,
    });
  hair(-5, 31, -4, 5, 33, 5); // top
  hair(-4, 34, -3, 4, 34, 3); // crown
  hair(-5, 25, -5, 5, 34, -5); // back
  hair(-5, 28, -4, -5, 32, 3); // sides
  hair(5, 28, -4, 5, 32, 3);
  hair(-6, 30, -4, -6, 33, 2); // volume over the ears
  hair(6, 30, -4, 6, 33, 2);
  hair(-5, 26, 2, -5, 27, 3); // sideburns
  hair(5, 26, 2, 5, 27, 3);
  hair(-5, 30, 6, 5, 32, 6); // fringe
  for (const x of [-4, -1, 2]) head.set(x, 29, 6, P.hair);

  // Ears.
  head.box(-6, 26, -1, -6, 27, 0, P.skinShade);
  head.box(6, 26, -1, 6, 27, 0, P.skinShade);

  // Eyes, mouth, blush.
  head.box(-3, 26, 5, -3, 27, 5, P.eye);
  head.box(3, 26, 5, 3, 27, 5, P.eye);
  head.set(0, 24, 5, P.mouth);
  head.set(-4, 24, 5, P.blush);
  head.set(4, 24, 5, P.blush);

  // Black-rimmed glasses, one voxel off the face: two 4x4 rims and a bridge.
  for (const xl of [-4, 1]) {
    for (let x = xl; x <= xl + 3; x++)
      for (let y = 25; y <= 28; y++) {
        const ring = x === xl || x === xl + 3 || y === 25 || y === 28;
        if (ring) head.set(x, y, 6, P.glassesFrame);
      }
  }
  head.set(-2, 27, 6, P.glint);
  head.set(2, 27, 6, P.glint);
  head.set(0, 27, 6, P.glassesFrame); // bridge
  head.box(-6, 28, 0, -6, 28, 6, P.glassesFrame); // temples
  head.box(6, 28, 0, 6, 28, 6, P.glassesFrame);

  return { body, head, headPivot: [0, 23, 0] };
}
