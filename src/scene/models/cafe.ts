import { rng, shade, VoxelGrid } from "../voxel";
import { P } from "./palette";

/**
 * The coffee shop. Room spans x 0..95, z 0..95; the floor surface is y 0.
 * Back wall is z 0..2, left wall x 0..2. The viewer looks from +x/+z.
 *
 *   back wall:  chalkboard menu | tile backsplash + shelves over the back counter
 *   left wall:  two windows; a round table against the second, the owner
 *               sitting beside it, parallel to the wall
 *   middle:     front counter with pastry case, POS, pour-over, kettle
 *   front:      open floor, plants in the corners
 */
export const ROOM = { w: 96, d: 96, h: 64 };

/** Where the character's hips sit, and which way they face (radians about y). */
export const SEAT = { x: 15, y: 0, z: 50, rotation: 0 };

export type CafeAnchors = {
  lamps: [number, number, number][];
  screen: [number, number, number];
  steam: [number, number, number];
  pos: [number, number, number];
  floorLamp: [number, number, number];
  candle: [number, number, number];
};

type R = () => number;

/** How far (in voxels) the counters are lowered from their drawn height. */
const BAR_DROP = 2;

export function buildCafe(): { grid: VoxelGrid; anchors: CafeAnchors } {
  const g = new VoxelGrid();
  const r = rng(42);

  ground(g, r);
  floor(g, r);
  walls(g);
  windowOnLeftWall(g, 14, 34);
  windowOnLeftWall(g, 52, 72);
  sillPlants(g, r);
  lightSwitch(g);
  chalkboard(g, r);
  frame(g, "back", 31, 30, 36, 38, [P.leafLight, P.glass, P.woodLight]);
  frame(g, "left", 78, 30, 88, 40, [P.rugB, P.code1, P.glass]);
  backsplash(g);
  shelves(g, r);
  // Both counters and everything on them sit BAR_DROP lower than they were
  // drawn, so the bar doesn't feel top-heavy.
  let pos: [number, number, number] = [0, 0, 0];
  g.at(0, -BAR_DROP, 0, () => {
    backCounter(g);
    espressoMachine(g);
    grinder(g, r);
    beanJars(g, r);
    frontCounter(g);
    pastryCase(g);
    const p = posTablet(g);
    pos = [p[0], p[1] - BAR_DROP, p[2]];
    pourOver(g);
    kettle(g);
    tipJar(g, r);
  });
  beams(g);
  const lamps = pendantLamps(g);
  fairyLights(g);
  hangingPlant(g, r, 10, 38, 40, [10, JOIST_Y - 1, 42]);
  table(g);
  chair(g);
  const screen = laptop(g);
  const steam = mug(g);
  succulent(g, 4, 60); // on the window sill
  monstera(g, 72, 84);
  const floorLampAt = akari(g, 82, 78); // paper lantern beside the monstera
  snakePlant(g, r, 7, 83); // under the picture on the left wall
  basketPlant(g, r, 89, 26);
  const candleAt = bookshelf(g, r, SHELF); // under the chalkboard, back-left corner

  return {
    grid: g,
    anchors: { lamps, screen, steam, pos, floorLamp: floorLampAt, candle: candleAt },
  };
}

// ---------------------------------------------------------------- room shell

function ground(g: VoxelGrid, r: R) {
  const { w, d } = ROOM;
  g.shell(
    0,
    -14,
    0,
    w - 1,
    -1,
    d - 1,
    (x, y, z) => {
      if (y >= -2) return P.slab;
      if (y === -3) return r() > 0.8 ? P.grassDark : P.grass;
      if (y >= -9) return r() > 0.93 ? P.pebble : r() > 0.5 ? P.dirt : P.dirtDark;
      // Stone courses with staggered mortar joints.
      const along = x === w - 1 || x === 0 ? z : x;
      const course = Math.floor((y + 14) / 2);
      if ((y + 14) % 2 === 1 || (along + course * 3) % 6 === 0) return P.stoneDark;
      return P.stone;
    },
    { jitter: 0.04 },
  );
}

function floor(g: VoxelGrid, r: R) {
  // Basket-weave parquet: 8x8 tiles of four 2-wide planks, alternating direction.
  const tones = [P.floorA, P.floorB, P.floorC];
  const tone = new Map<string, number>();
  for (let x = 0; x < ROOM.w; x++)
    for (let z = 0; z < ROOM.d; z++) {
      const tx = Math.floor(x / 8);
      const tz = Math.floor(z / 8);
      const alongX = (tx + tz) % 2 === 0;
      const plank = alongX ? Math.floor((z % 8) / 2) : Math.floor((x % 8) / 2);
      const key = `${tx},${tz},${plank}`;
      if (!tone.has(key)) tone.set(key, tones[Math.floor(r() * tones.length)]);
      const seam = alongX ? z % 2 === 1 && x % 8 === 7 : x % 2 === 1 && z % 8 === 7;
      g.setJ(x, 0, z, seam ? P.seam : tone.get(key)!, 0.025);
    }
}

function walls(g: VoxelGrid) {
  const { w, d, h } = ROOM;
  const color = (x: number, y: number, z: number) => {
    const along = z <= 2 ? x : z;
    if (y === h - 1) return P.wallTop;
    if (y <= 2) return P.trim; // baseboard
    if (y <= 14) return along % 6 === 0 ? P.wainscotDark : P.wainscot;
    if (y <= 16) return P.trim;
    return P.wall;
  };
  g.box(0, 1, 0, w - 1, h - 1, 2, color, { jitter: 0.012 });
  g.box(0, 1, 0, 2, h - 1, d - 1, color, { jitter: 0.012 });
}

function windowOnLeftWall(g: VoxelGrid, z0: number, z1: number) {
  const [y0, y1] = [22, 46];
  g.carve(0, y0, z0, 2, y1, z1);
  const zm = Math.round((z0 + z1) / 2);
  const ym = Math.round((y0 + y1) / 2);
  // Frame: a 2-voxel border standing proud of the wall, plus a cross mullion.
  for (let z = z0 - 2; z <= z1 + 2; z++)
    for (let y = y0 - 2; y <= y1 + 2; y++) {
      const border = z < z0 || z > z1 || y < y0 || y > y1;
      const outer = z < z0 - 1 || z > z1 + 1 || y > y1 + 1;
      if (border) g.setJ(3, y, z, outer ? P.windowFrameDark : P.windowFrame);
    }
  for (let z = z0; z <= z1; z++)
    for (let y = y0; y <= y1; y++) {
      if (z === zm || y === ym) g.setJ(1, y, z, P.windowFrame);
      else g.set(1, y, z, P.glass, "glass");
    }
  // Sill.
  g.box(3, y0 - 4, z0 - 3, 6, y0 - 3, z1 + 3, P.woodLight);
}

function sillPlants(g: VoxelGrid, r: R) {
  // Window one gets two little pots; window two (behind the owner) stays clear.
  for (const [z, h] of [
    [18, 4],
    [28, 6],
  ] as const) {
    g.box(4, 20, z, 6, 22, z + 2, P.pot);
    g.box(4, 23, z, 6, 23, z + 2, P.soil);
    for (let i = 0; i < 12; i++)
      g.setJ(
        4 + Math.floor(r() * 3),
        24 + Math.floor(r() * h),
        z + Math.floor(r() * 3),
        r() > 0.5 ? P.leaf : P.leafLight,
        0.05,
      );
  }
}

function lightSwitch(g: VoxelGrid) {
  g.box(3, 26, 43, 3, 29, 44, P.switchPlate);
  g.set(4, 28, 43, P.ceramicShade);
}

function chalkboard(g: VoxelGrid, r: R) {
  const [x0, x1, y0, y1] = [8, 28, 28, 50];
  g.box(x0, y0, 3, x1, y1, 3, P.woodDark);
  g.box(x0 + 1, y0 + 1, 3, x1 - 1, y1 - 1, 3, P.blackSoft, { jitter: 0.03 });
  // Hanging string to a nail.
  const nx = Math.round((x0 + x1) / 2);
  for (let i = 0; i <= 5; i++) {
    g.set(x0 + 2 + Math.round((i * (nx - x0 - 2)) / 5), y1 + 1 + i, 3, P.rope);
    g.set(x1 - 2 - Math.round((i * (x1 - 2 - nx)) / 5), y1 + 1 + i, 3, P.rope);
  }
  g.set(nx, y1 + 7, 3, P.steelDeep);
  // Title row, then menu lines with prices.
  for (let x = x0 + 5; x <= x1 - 5; x++) g.set(x, y1 - 3, 4, P.code1);
  const ink = [P.white, P.white, P.rugTrim, P.leafLight];
  for (let y = y1 - 7; y >= y0 + 3; y -= 3) {
    const len = 5 + Math.floor(r() * 6);
    const c = ink[Math.floor(r() * ink.length)];
    for (let i = 0; i < len; i++) g.setJ(x0 + 3 + i, y, 4, c, 0.05);
    g.set(x1 - 4, y, 4, P.white);
    g.set(x1 - 3, y, 4, P.white);
  }
}

/** A small framed landscape on the back (z) or left (x) wall. */
function frame(
  g: VoxelGrid,
  wall: "back" | "left",
  a0: number,
  y0: number,
  a1: number,
  y1: number,
  art: number[],
) {
  for (let a = a0; a <= a1; a++)
    for (let y = y0; y <= y1; y++) {
      const edge = a === a0 || a === a1 || y === y0 || y === y1;
      const t = (y - y0) / (y1 - y0);
      const hill = Math.sin(((a - a0) / (a1 - a0)) * Math.PI) * 0.4 + 0.2;
      const c = edge ? P.woodDark : t > hill + 0.15 ? art[1] : t > hill - 0.1 ? art[0] : art[2];
      if (wall === "back") g.setJ(a, y, 3, c, 0.03);
      else g.setJ(3, y, a, c, 0.03);
    }
}

// ---------------------------------------------------------------- bar

function backsplash(g: VoxelGrid) {
  // Subway tiles: 4 wide, 2 tall, staggered, with grout lines.
  for (let x = 38; x <= 93; x++)
    for (let y = 27 - BAR_DROP; y <= 42; y++) {
      const row = Math.floor((y - 27 + BAR_DROP) / 2);
      const grout = (y - 27 + BAR_DROP) % 2 === 1 || (x + (row % 2) * 2) % 4 === 0;
      g.setJ(x, y, 3, grout ? P.grout : P.tile, 0.01);
    }
}

function backCounter(g: VoxelGrid) {
  // Cabinets with door panels and handles.
  // Drawn from 1 + BAR_DROP so it still meets the floor once lowered.
  g.box(
    38,
    1 + BAR_DROP,
    3,
    93,
    24,
    15,
    (x, y) => {
      const door = (x - 38) % 11;
      if (y <= 2 + BAR_DROP) return P.woodDark;
      if (door === 0 || y === 3 + BAR_DROP || y === 24) return P.wood;
      return P.woodLight;
    },
    { jitter: 0.02 },
  );
  for (let x = 38 + 9; x < 93; x += 11) g.box(x, 18, 16, x, 20, 16, P.steelDark);
  g.box(37, 25, 3, 94, 26, 16, P.woodPale, { jitter: 0.02 }); // worktop
}

function shelves(g: VoxelGrid, r: R) {
  for (const y of [46, 55]) {
    g.box(38, y, 3, 93, y, 9, P.woodLight);
    for (const x of [42, 66, 90]) g.box(x, y - 3, 3, x, y - 1, 4, P.black);
  }
  // Lower shelf: cups, saucers, coffee bags.
  for (const x of [40, 45, 50]) {
    g.box(x, 47, 5, x + 3, 50, 8, P.ceramic);
    g.box(x + 1, 50, 6, x + 2, 50, 7, P.ceramicShade);
  }
  g.box(55, 47, 4, 60, 48, 8, P.ceramicShade);
  for (const [x, c] of [
    [64, P.kraft],
    [70, P.kraftDark],
    [76, P.kraft],
  ] as const) {
    g.box(x, 47, 4, x + 4, 54, 7, c, { jitter: 0.04 });
    g.box(x + 1, 49, 8, x + 3, 51, 8, P.white); // label
    g.set(x + 2, 50, 8, P.bean);
  }
  // Upper shelf: cups and a pothos trailing over the edge.
  for (const x of [42, 48, 54, 60]) {
    g.box(x, 56, 5, x + 3, 58, 8, P.ceramic);
    g.set(x + 4, 57, 6, P.ceramic);
  }
  g.box(84, 56, 4, 90, 59, 8, P.ceramic);
  g.box(85, 59, 5, 89, 59, 7, P.soil);
  for (let i = 0; i < 40; i++)
    g.setJ(
      84 + Math.floor(r() * 7),
      60 + Math.floor(r() * 2),
      4 + Math.floor(r() * 5),
      r() > 0.5 ? P.leaf : P.leafLight,
      0.06,
    );
  for (let v = 0; v < 6; v++) {
    let x = 83 + Math.floor(r() * 9);
    const len = 6 + Math.floor(r() * 12);
    for (let y = 58; y > 58 - len; y--) {
      g.setJ(x, y, 10, r() > 0.4 ? P.leaf : P.leafLight, 0.06);
      if (r() > 0.75) x += r() > 0.5 ? 1 : -1;
    }
  }
}

function espressoMachine(g: VoxelGrid) {
  const [x0, x1, z0, z1, y0, y1] = [44, 64, 5, 14, 27, 43];
  g.box(x0, y0, z0, x1, y1, z1, P.steel, { jitter: 0.015 });
  g.box(x0, y0, z0, x1, y0 + 2, z1, P.steelDeep); // base
  g.box(x0, y1 - 1, z0, x1, y1 - 1, z1, P.steelDark); // seam under the top
  g.box(x0 + 1, y0 + 3, z1, x1 - 1, y0 + 3, z1, P.red); // accent stripe
  // Cups warming on top.
  for (let x = x0 + 2; x <= x1 - 3; x += 4)
    for (const z of [z0 + 1, z0 + 5]) g.box(x, y1 + 1, z, x + 2, y1 + 2, z + 2, P.ceramic);
  g.box(x0 + 2, y0 + 3, z1 + 1, x1 - 2, y0 + 3, z1 + 3, P.steelDeep); // drip tray
  // Two group heads with portafilters and cups.
  for (const x of [48, 58]) {
    g.box(x, y0 + 10, z1 + 1, x + 2, y0 + 12, z1 + 2, P.steelDark);
    g.box(x, y0 + 9, z1 + 1, x + 2, y0 + 9, z1 + 2, P.black);
    g.box(x + 1, y0 + 9, z1 + 3, x + 1, y0 + 9, z1 + 7, P.black); // handle
    g.box(x, y0 + 4, z1 + 1, x + 2, y0 + 6, z1 + 2, P.ceramic); // cup
    g.set(x + 1, y0 + 6, z1 + 1, P.coffee);
  }
  // Pressure gauges and status lights.
  for (const x of [51, 55]) {
    g.box(x, y1 - 5, z1 + 1, x + 1, y1 - 4, z1 + 1, P.white);
    g.set(x, y1 - 5, z1 + 1, P.black);
  }
  g.set(47, y1 - 4, z1 + 1, P.led, "glow");
  g.set(61, y1 - 4, z1 + 1, P.code1, "glow");
  for (const x of [x0 - 1, x1 + 1]) g.box(x, y0 + 6, 12, x, y0 + 13, 12, P.steelDark); // wands
}

function grinder(g: VoxelGrid, r: R) {
  const [x0, x1, z0, z1] = [68, 73, 7, 12];
  g.box(x0, 27, z0, x1, 29, z1 + 1, P.black);
  g.box(x0, 30, z0, x1, 38, z1, P.blackSoft);
  g.box(x0 + 2, 32, z1 + 1, x0 + 3, 34, z1 + 2, P.steelDark); // spout
  g.box(x0 + 2, 30, z1 + 1, x0 + 3, 31, z1 + 2, P.black); // dosing cup
  // Hopper widening upward, full of beans.
  for (let y = 39; y <= 45; y++) {
    const grow = y > 41 ? 1 : 0;
    g.box(x0 - grow, y, z0 - grow, x1 + grow, y, z1 + grow, () =>
      r() > 0.5 ? P.bean : P.beanLight,
    );
  }
  g.box(x0 - 1, 46, z0 - 1, x1 + 1, 46, z1 + 1, P.black); // lid
  // Knock box.
  g.box(76, 27, 9, 80, 30, 13, P.black);
  g.box(77, 30, 10, 79, 30, 12, P.coffee);
}

function beanJars(g: VoxelGrid, r: R) {
  for (const x of [83, 88]) {
    g.box(x, 27, 6, x + 3, 33, 9, () => (r() > 0.5 ? P.bean : P.beanLight));
    g.box(x, 34, 6, x + 3, 34, 9, P.amberGlass);
    g.box(x, 35, 6, x + 3, 35, 9, P.cork);
  }
}

function frontCounter(g: VoxelGrid) {
  // Fluted front: alternating pale and light slats, two voxels each.
  // Drawn from 1 + BAR_DROP so it still meets the floor once lowered.
  g.box(
    44,
    1 + BAR_DROP,
    36,
    93,
    25,
    46,
    (x, y, z) => {
      if (y <= 2 + BAR_DROP) return P.woodDark;
      const a = z === 46 ? x : z;
      return Math.floor(a / 2) % 2 === 0 ? P.woodPale : P.woodLight;
    },
    { jitter: 0.015 },
  );
  g.box(43, 26, 35, 94, 27, 47, P.wood, { jitter: 0.02 });
  g.box(44, 27, 36, 93, 27, 46, P.woodLight, { jitter: 0.02 });
}

function pastryCase(g: VoxelGrid) {
  const [x0, x1, z0, z1, y0, y1] = [47, 63, 37, 45, 28, 41];
  g.box(x0, y0, z0, x1, y0 + 1, z1, P.wood); // base
  // Glass walls and lid with wooden posts and rim.
  for (let x = x0; x <= x1; x++)
    for (let y = y0 + 2; y <= y1; y++)
      for (let z = z0; z <= z1; z++) {
        const onSide = x === x0 || x === x1 || z === z0 || z === z1 || y === y1;
        if (!onSide) continue;
        const corner = (x === x0 || x === x1) && (z === z0 || z === z1);
        const rim = y === y1 && (x === x0 || x === x1 || z === z0 || z === z1);
        if (corner || rim) g.setJ(x, y, z, P.woodDark);
        else g.set(x, y, z, P.glass, "clear");
      }
  g.box(x0 + 1, 34, z0 + 1, x1 - 1, 34, z1 - 1, P.ceramic); // middle tray
  // Bottom tray: croissants and cookies.
  const croissant = (x: number, z: number) => {
    g.box(x, 30, z, x + 3, 31, z + 1, P.croissant);
    g.set(x, 30, z + 2, P.croissantDark);
    g.set(x + 3, 30, z + 2, P.croissantDark);
    g.set(x + 1, 31, z, P.croissantDark);
  };
  croissant(x0 + 2, z0 + 2);
  croissant(x0 + 8, z0 + 4);
  g.box(x0 + 13, 30, z0 + 3, x0 + 15, 30, z0 + 5, P.cookie);
  // Top tray: cake slices and a muffin.
  for (const x of [x0 + 2, x0 + 7]) {
    g.box(x, 35, z0 + 2, x + 3, 37, z0 + 4, P.cake);
    g.box(x, 37, z0 + 2, x + 3, 37, z0 + 4, P.cakeCream);
    g.set(x + 1, 38, z0 + 3, P.red);
  }
  g.box(x0 + 12, 35, z0 + 2, x0 + 14, 36, z0 + 4, P.kraft);
  g.box(x0 + 12, 37, z0 + 2, x0 + 14, 38, z0 + 4, P.muffin);
}

function posTablet(g: VoxelGrid): [number, number, number] {
  g.box(67, 28, 41, 70, 28, 43, P.steelDark); // foot
  g.box(68, 29, 42, 69, 31, 42, P.steelDark); // stand
  g.box(66, 31, 42, 71, 35, 43, P.black);
  g.box(67, 32, 44, 70, 34, 44, P.screen, { layer: "glow" });
  g.set(67, 34, 44, P.code1, "glow");
  return [68.5, 33, 47];
}

function pourOver(g: VoxelGrid) {
  // Glass server with coffee, V60 cone on top.
  g.box(75, 28, 39, 78, 31, 42, P.amberGlass, { jitter: 0.04 });
  g.box(75, 32, 39, 78, 32, 42, P.ceramic);
  g.box(74, 33, 38, 79, 35, 43, P.ceramic);
  g.box(75, 35, 39, 78, 35, 42, P.crema);
}

function kettle(g: VoxelGrid) {
  g.cylinder(84, 41, 28, 33, 2.5, P.black);
  g.cylinder(84, 41, 34, 34, 1.5, P.blackSoft);
  g.set(84, 35, 41, P.steelDark);
  // Gooseneck spout curving up and out.
  for (const [x, y] of [
    [81, 29],
    [80, 30],
    [80, 31],
    [80, 32],
    [80, 33],
    [79, 34],
    [78, 35],
  ])
    g.set(x, y, 41, P.black);
  g.box(87, 30, 41, 87, 34, 41, P.black); // handle
  g.set(86, 34, 41, P.black);
}

function tipJar(g: VoxelGrid, r: R) {
  g.shell(89, 28, 40, 92, 32, 43, P.glass, { layer: "clear" });
  for (let i = 0; i < 6; i++)
    g.set(90 + Math.floor(r() * 2), 29, 41 + Math.floor(r() * 2), r() > 0.5 ? P.code1 : P.steel);
}

// ---------------------------------------------------------------- ceiling

/** Y of the underside of the ceiling joists that lamps and plants hang from. */
const JOIST_Y = ROOM.h - 3;

function beams(g: VoxelGrid) {
  const { w, d, h } = ROOM;
  const top = h - 1;
  const c = (_x: number, y: number) => (y === top - 3 ? P.beamDark : P.beam);
  g.box(3, top - 3, 3, w - 1, top, 6, c); // along the back wall
  g.box(3, top - 3, 3, 6, top, d - 1, c); // along the left wall
  // Two slim joists the lamps hang from: one across the room over the front
  // counter, one from the back wall out over the table.
  const j = (_x: number, y: number) => (y === JOIST_Y ? P.beamDark : P.beam);
  g.box(7, JOIST_Y, 41, w - 1, top, 42, j);
  g.box(15, JOIST_Y, 7, 16, top, 66, j);
}

/** Square lanterns: a warm glowing cube in a brass frame, capped, on a cord. */
function pendantLamps(g: VoxelGrid): [number, number, number][] {
  const lamps: [number, number, number][] = [
    [51, 46, 42],
    [69, 46, 42],
    [87, 46, 42],
    [15, 40, 62],
  ];
  const brass = 0xb8873a;
  for (const [x, yb, z] of lamps) {
    const yt = yb + 5;
    g.box(x - 2, yb, z - 2, x + 2, yt, z + 2, P.lantern, { layer: "glow", jitter: 0.02 });
    // Frame: corner posts, top and bottom rims.
    for (const dx of [-2, 2])
      for (const dz of [-2, 2]) g.box(x + dx, yb, z + dz, x + dx, yt, z + dz, brass);
    for (const y of [yb, yt]) g.shell(x - 2, y, z - 2, x + 2, y, z + 2, brass, { jitter: 0 });
    g.box(x - 1, yt + 1, z - 1, x + 1, yt + 1, z + 1, P.black); // cap
    g.box(x, yt + 2, z, x, JOIST_Y - 1, z, P.black); // cord up to the joist
  }
  return lamps.map(([x, y, z]) => [x + 0.5, y + 2.5, z + 0.5]);
}

function fairyLights(g: VoxelGrid) {
  // A sagging string under the back beam with a bulb every few voxels.
  for (let x = 8; x <= 92; x++) {
    const sag = Math.round(Math.sin(((x - 8) / 14) * Math.PI) ** 2 * 3);
    const y = 58 - sag;
    g.set(x, y, 7, P.black);
    if (x % 5 === 0) g.set(x, y - 1, 7, x % 10 === 0 ? P.bulb : P.code1, "glow");
  }
}

/** Macramé planter: four cords converge from the pot rim to a hook on a beam. */
/**
 * A round terracotta pot hanging from the joist hook on three cords that
 * gather into one drop, with a compact tuft on top and a few tidy vines
 * trailing on the side facing the room.
 */
function hangingPlant(
  g: VoxelGrid,
  r: R,
  x: number,
  z: number,
  yPot: number,
  hook: [number, number, number],
) {
  const [hx, hy, hz] = hook;
  const potR = 4;
  const rim = yPot + 4;
  // Three cords from the rim to a knot, then a single drop to the hook.
  const knot = rim + 6;
  for (const [dx, dz] of [
    [-potR, -1],
    [potR - 1, -2],
    [0, potR],
  ])
    for (let y = rim; y <= knot; y++) {
      const k = (y - rim) / (knot - rim);
      g.set(Math.round(x + dx * (1 - k)), y, Math.round(z + dz * (1 - k)), P.rope);
    }
  for (let y = knot; y <= hy; y++) {
    const k = (y - knot) / (hy - knot);
    g.set(Math.round(x + (hx - x) * k), y, Math.round(z + (hz - z) * k), P.rope);
  }
  g.set(hx, hy, hz, P.steelDeep);

  // Pot with a darker rim and a narrower base, filled with soil.
  g.cylinder(x, z, yPot, rim, potR, (_x, y) => (y === rim ? P.potDark : P.pot), { jitter: 0.02 });
  g.cylinder(x, z, yPot, yPot, potR - 1, P.potDark);
  g.cylinder(x, z, rim, rim, potR - 1, P.soil);

  // A compact tuft on top.
  for (let dx = -2; dx <= 2; dx++)
    for (let dz = -2; dz <= 2; dz++)
      if (Math.abs(dx) + Math.abs(dz) <= 3 && r() > 0.25)
        g.setJ(x + dx, rim + 1 + (Math.abs(dx) + Math.abs(dz) < 2 ? 1 : 0), z + dz, P.leaf, 0.05);
  // Trailing vines on the side facing the room: few, straight, tidy.
  for (const [dx, dz, len] of [
    [potR, 0, 9],
    [2, potR - 1, 12],
    [potR - 1, -2, 6],
  ])
    for (let i = 0; i < len; i++) {
      const off = i > len / 2 ? 1 : 0; // drift out a little lower down
      const vx = x + dx + Math.sign(dx) * off;
      const vz = z + dz + Math.sign(dz) * off;
      g.setJ(vx, rim - i, vz, i % 3 === 2 ? P.leafLight : P.leaf, 0.05);
      if (i % 3 === 1) g.setJ(vx + Math.sign(dx || 1), rim - i, vz, P.leafLight, 0.05); // a leaf
    }
}

// ---------------------------------------------------------------- seating

/** Round café table pushed against the window, its top level with the sill. */
function table(g: VoxelGrid) {
  const [cx, cz] = [16, 62];
  g.cylinder(cx, cz, 18, 18, 10, (x, _y, z) =>
    Math.hypot(x - cx, z - cz) > 9.2 ? P.woodDark : P.woodLight,
  );
  g.cylinder(cx, cz, 17, 17, 9, P.wood);
  g.cylinder(cx, cz, 2, 16, 1.5, P.black);
  g.cylinder(cx, cz, 1, 1, 2.5, P.black);
}

function chair(g: VoxelGrid) {
  // Seat and legs; the backrest is behind the sitter (low z).
  g.box(9, 10, 45, 21, 11, 55, P.wood);
  for (const [x, z] of [
    [9, 45],
    [20, 45],
    [9, 54],
    [20, 54],
  ])
    g.box(x, 1, z, x + 1, 9, z + 1, P.woodDark);
  g.box(9, 12, 43, 21, 23, 44, (x, y) => (y >= 21 || x <= 10 || x >= 20 ? P.wood : P.woodDark));
  g.carve(12, 13, 43, 14, 19, 44);
  g.carve(16, 13, 43, 18, 19, 44);
}

function laptop(g: VoxelGrid): [number, number, number] {
  // Base with keyboard; the lid stands at the far side, screen facing the sitter.
  g.box(11, 19, 56, 21, 19, 63, P.steel);
  for (let x = 12; x <= 20; x++)
    for (let z = 57; z <= 60; z++) if ((x + z) % 2 === 0) g.set(x, 19, z, P.steelDark);
  g.box(14, 19, 61, 18, 19, 62, P.steel); // trackpad
  g.box(11, 20, 65, 21, 27, 65, P.steel);
  g.box(11, 20, 64, 21, 27, 64, P.screenDark);
  // Code on screen.
  const lines = [
    [P.code1, 12, 17],
    [P.code2, 13, 19],
    [P.code4, 13, 16],
    [P.code3, 12, 15],
  ] as const;
  lines.forEach(([c, a, b], i) => {
    for (let x = a; x <= b; x++) g.set(x, 26 - i * 2, 64, c, "glow");
  });
  return [16.5, 24, 61];
}

function mug(g: VoxelGrid): [number, number, number] {
  // Beside the laptop lid, out of the camera's line to the right arm.
  g.box(22, 19, 61, 25, 19, 64, P.ceramicShade); // saucer
  g.box(22, 20, 61, 24, 23, 63, P.ceramic);
  g.set(23, 23, 62, P.coffee);
  g.box(25, 21, 62, 25, 22, 62, P.ceramic); // handle
  return [23.5, 24, 62.5];
}

function succulent(g: VoxelGrid, x: number, z: number) {
  g.box(x, 20, z, x + 2, 22, z + 2, P.pot);
  g.box(x, 23, z, x + 2, 23, z + 2, P.leafLight);
  g.set(x + 1, 24, z + 1, P.leaf);
  g.set(x, 24, z + 1, P.leaf);
}

// ---------------------------------------------------------------- plants & front

function leafBlob(g: VoxelGrid, r: R, cx: number, cy: number, cz: number, rad: number) {
  for (let x = -rad; x <= rad; x++)
    for (let y = -rad; y <= rad; y++)
      for (let z = -rad; z <= rad; z++) {
        if (x * x + y * y * 1.8 + z * z > rad * rad + r() * 3) continue;
        const t = r();
        g.setJ(
          cx + x,
          cy + y,
          cz + z,
          t > 0.66 ? P.leafLight : t > 0.33 ? P.leaf : P.leafDark,
          0.04,
        );
      }
}

/**
 * Monstera in a woven basket: a few big heart-shaped leaves on long stems.
 * Each blade arches out and droops; it is rolled so its face turns toward the
 * viewer, which keeps the heart shape and the side splits readable.
 */
function monstera(g: VoxelGrid, cx: number, cz: number) {
  g.cylinder(cx, cz, 1, 7, 4, (_x, y) => (y % 3 === 0 ? P.basketDark : P.basket));
  g.cylinder(cx, cz, 7, 7, 3, P.soil);
  const inRoom = (x: number, z: number) => x >= 3 && z >= 3 && x < ROOM.w && z < ROOM.d;
  // Direction toward the default camera (azimuth 45 deg, ~26 deg above the floor).
  const cam = [0.636, 0.438, 0.636];
  const cross = (u: number[], v: number[]) => [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  ];
  const norm = (u: number[]) => {
    const l = Math.hypot(u[0], u[1], u[2]) || 1;
    return u.map((c) => c / l);
  };
  // Angle a: 0 points +x, PI/2 points +z (toward the viewer).
  // Spread mostly across the view (screen left/right) so blades don't stack.
  const leaves = [
    { a: -0.75, top: 22, len: 11 },
    { a: 2.3, top: 19, len: 11 },
    { a: 0.8, top: 15, len: 9 },
    { a: 3.9, top: 26, len: 10 },
  ];
  leaves.forEach(({ a, top, len }, li) => {
    const tint = li % 2 === 0 ? 0 : -0.05; // neighbouring leaves differ a little
    const [dx, dz] = [Math.cos(a), Math.sin(a)];
    const out = 2;
    // Stem: up from the soil, leaning out at the top.
    for (let y = 8; y <= top; y++) {
      const k = Math.max(0, (y - (top - 6)) / 6);
      const x = cx + Math.round(dx * out * k);
      const z = cz + Math.round(dz * out * k);
      if (inRoom(x, z)) g.set(x, y, z, P.leafDeep);
    }
    // Walk along the midrib: pitch starts at +40 deg and droops to -40 deg.
    const half = len * 0.4;
    let m = [cx + dx * out, top, cz + dz * out];
    const step = 0.35;
    for (let u = 0; u <= len; u += step) {
      const t = u / len;
      const pitch = ((40 - 80 * t) * Math.PI) / 180;
      const dir = [dx * Math.cos(pitch), Math.sin(pitch), dz * Math.cos(pitch)];
      m = [m[0] + dir[0] * step, m[1] + dir[1] * step, m[2] + dir[2] * step];
      // Across-blade axis: mostly perpendicular to the view, a little horizontal.
      const flat = norm([-dz, 0, dx]);
      const facing = norm(cross(dir, cam));
      const side = norm(flat.map((c, i) => c * 0.3 + facing[i] * 0.7));
      // Heart outline: widest a third of the way along, notched at the stem.
      const width = half * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)) ** 0.55;
      const ui = Math.floor(u);
      for (let v = -width; v <= width; v += step) {
        const av = Math.abs(v);
        // Deep splits, two voxels wide, every four along the blade.
        if (ui % 4 >= 2 && av > width * 0.38 && t > 0.12 && t < 0.9) continue;
        const x = Math.round(m[0] + side[0] * v);
        const y = Math.round(m[1] + side[1] * v);
        const z = Math.round(m[2] + side[2] * v);
        if (!inRoom(x, z)) continue;
        const c =
          av < 0.6
            ? P.leafDeep
            : av > width - 0.9
              ? P.leafDark
              : av < width * 0.5
                ? P.leafLight
                : P.leaf;
        g.setJ(x, y, z, shade(c, tint), 0.03);
      }
    }
  });
}

type ShelfSpot = {
  wall: "back" | "left";
  u0: number; // start along the wall (x on the back wall, z on the left)
  top: number; // y of the top board
  tiers: [number, number][]; // [lowest, highest] y of each tier's books
  decor: { frame: number; duck: number; candle: number }; // u of each item
  decorW: number; // how far out from the wall the items stand
};

/** Under the chalkboard in the back-left corner, partly behind the bar. */
const SHELF: ShelfSpot = {
  wall: "back",
  u0: 5,
  top: 21,
  tiers: [
    [3, 7],
    [9, 13],
    [15, 20],
  ],
  decor: { candle: 8, duck: 15, frame: 21 },
  decorW: 1,
};

/**
 * A low bookcase against a wall: tiers in two bays, filled with books of
 * mixed heights (some leaning, a few lying flat), with a small framed
 * picture, a rubber duck and a candle on top. Coordinates are local: u runs
 * along the wall, w out from it, so the spines face into the room. Returns
 * where the candle flame is.
 */
function bookshelf(g: VoxelGrid, r: R, spot: ShelfSpot): [number, number, number] {
  const L = 23; // length along the wall
  const D = 6; // depth, 0..D out from the wall
  const { u0, top, tiers } = spot;
  const u1 = u0 + L - 1;
  const mid = u0 + Math.floor(L / 2);
  const w0 = 3; // the wall's inner face
  const at = (u: number, w: number): [number, number] =>
    spot.wall === "back" ? [u, w0 + w] : [w0 + w, u];
  const box = (
    ua: number,
    ya: number,
    wa: number,
    ub: number,
    yb: number,
    wb: number,
    c: number,
    opts?: Parameters<VoxelGrid["box"]>[7],
  ) => {
    const [xa, za] = at(ua, wa);
    const [xb, zb] = at(ub, wb);
    g.box(Math.min(xa, xb), ya, Math.min(za, zb), Math.max(xa, xb), yb, Math.max(za, zb), c, opts);
  };
  const set = (u: number, y: number, w: number, c: number, layer?: "glow") => {
    const [x, z] = at(u, w);
    g.set(x, y, z, c, layer);
  };

  // Carcass: back panel, sides, middle divider, shelves and top.
  box(u0, 1, 0, u1, top, 0, P.woodDark);
  for (const u of [u0, mid, u1]) box(u, 1, 0, u, top, D, P.wood);
  box(u0, 1, 0, u1, 2, D, P.wood);
  for (const [, yb] of tiers.slice(0, -1)) box(u0, yb + 1, 0, u1, yb + 1, D, P.wood);
  box(u0 - 1, top, 0, u1 + 1, top, D + 1, P.woodLight, { jitter: 0.02 });

  const spines = [0x8c3b2e, 0x3f5e4a, 0xd9c7a0, 0x5a4636, 0xb5653a, 0x2f4660, 0xc9a25a, 0x6e2f3a];
  const pick = () => spines[Math.floor(r() * spines.length)];
  for (const [ya, yb] of tiers)
    for (const [ua, ub] of [
      [u0 + 1, mid - 1],
      [mid + 1, u1 - 1],
    ]) {
      let u = ua;
      // Leave a gap at the end of some bays, with a book leaning into it.
      const end = ub - (r() < 0.5 ? 2 : 0);
      while (u <= end) {
        if (r() < 0.12 && end - u >= 4) {
          // A short stack lying flat.
          const n = 2 + Math.floor(r() * 2);
          for (let i = 0; i < n; i++)
            box(u, ya + i, 2, u + 3, ya + i, D - 1, pick(), { jitter: 0.03 });
          u += 5;
          continue;
        }
        const color = pick();
        const wd = r() < 0.3 ? 2 : 1;
        const h = Math.min(yb, ya + 2 + Math.floor(r() * (yb - ya)));
        box(u, ya, 1, u + wd - 1, h, D - 1, color, { jitter: 0.03 });
        if (h > ya + 2) set(u, h - 1, D - 1, shade(color, 0.25)); // spine label
        u += wd;
      }
      if (end < ub) {
        // Foot away from the upright, top resting on it.
        const color = pick();
        const h = yb - ya;
        for (let i = 0; i < h; i++) set(end + (i < h / 2 ? 2 : 1), ya + i, D - 2, color);
      }
    }

  // On top: a small framed picture, a rubber duck and a candle in a holder.
  const y = top + 1;
  const w = spot.decorW;
  const { frame: fu, duck: du, candle: cu } = spot.decor;
  box(fu, y, w, fu + 5, y + 5, w, P.woodDark);
  box(fu + 1, y + 1, w, fu + 4, y + 4, w, P.glass);
  box(fu + 1, y + 1, w, fu + 4, y + 1, w, P.leafLight);
  set(fu + 3, y + 3, w, P.code1); // a sun

  const duck = 0xf5c518;
  const beak = 0xf08a24;
  box(du, y, w + 1, du + 2, y + 1, w + 3, duck); // body
  set(du + 1, y + 2, w + 1, duck); // tail
  box(du, y + 2, w + 2, du + 2, y + 3, w + 3, duck); // head
  box(du + 1, y + 2, w + 4, du + 1, y + 2, w + 4, beak); // beak, into the room
  set(du, y + 3, w + 3, P.blackSoft); // eyes
  set(du + 2, y + 3, w + 3, P.blackSoft);

  box(cu, y, w + 1, cu + 2, y, w + 3, P.ceramicShade); // holder
  box(cu + 1, y + 1, w + 2, cu + 1, y + 2, w + 2, P.ceramic); // candle
  set(cu + 1, y + 3, w + 2, 0xffb347, "glow"); // flame
  const [fx, fz] = at(cu + 1, w + 2);
  return [fx + 0.5, y + 3.5, fz + 0.5];
}

/**
 * Akari: a low round paper lantern on a small wooden foot, glowing at night.
 * Returns where its light sits.
 */
function akari(g: VoxelGrid, cx: number, cz: number): [number, number, number] {
  const washi = 0xf7ecd6;
  const rib = 0xe6d3b0;
  g.cylinder(cx, cz, 1, 1, 1.5, P.woodDark);
  const [y0, y1] = [2, 10];
  const mid = (y0 + y1) / 2;
  for (let y = y0; y <= y1; y++) {
    const t = (y - mid) / ((y1 - y0) / 2 + 0.6);
    const r = 3.8 * Math.sqrt(Math.max(0, 1 - t * t));
    g.cylinder(cx, cz, y, y, r, y % 3 === 0 ? rib : washi, { layer: "glow", jitter: 0.01 });
  }
  return [cx + 0.5, 6, cz + 0.5];
}

/**
 * Small snake plant in a terracotta pot: upright pointed blades with yellow
 * edges, about half the monstera's height.
 */
function snakePlant(g: VoxelGrid, r: R, cx: number, cz: number) {
  g.cylinder(cx, cz, 1, 5, 3, (_x, y) => (y === 5 ? P.potDark : P.pot));
  g.cylinder(cx, cz, 5, 5, 2, P.soil);
  const edge = 0xb7c25e;
  const blades = [
    [0, 0, 15],
    [-1, 1, 12],
    [1, -1, 13],
    [1, 1, 10],
    [-1, -1, 11],
    [-2, 0, 9],
    [2, 0, 11],
  ];
  for (const [dx, dz, h] of blades) {
    const lean = r() > 0.5 ? 1 : -1;
    for (let y = 6; y <= h; y++) {
      // Lean a little outward toward the tip; narrow to a point.
      const k = (y - 6) / (h - 6);
      const x = cx + dx + Math.round(Math.sign(dx) * k);
      const z = cz + dz + Math.round(Math.sign(dz || lean) * k * 0.6);
      const tip = y === h;
      g.setJ(x, y, z, tip ? P.leaf : (y + dx) % 3 === 0 ? P.leafDeep : P.leafDark, 0.04);
      // A thin pale edge on alternate rows, leaf-coloured in between.
      if (!tip && y < h - 1)
        g.setJ(x + (dx >= 0 ? 1 : -1), y, z, y % 2 === 0 ? edge : P.leaf, 0.04);
    }
  }
}

function basketPlant(g: VoxelGrid, r: R, cx: number, cz: number) {
  g.cylinder(cx, cz, 1, 7, 4, (_x, y) => (y % 3 === 0 ? P.basketDark : P.basket));
  g.cylinder(cx, cz, 7, 7, 3, P.soil);
  g.box(cx, 10, cz, cx, 22, cz, P.woodDark);
  leafBlob(g, r, cx, 21, cz, 5);
  leafBlob(g, r, cx - 2, 28, cz + 1, 5);
  leafBlob(g, r, cx + 2, 34, cz - 1, 4);
}
