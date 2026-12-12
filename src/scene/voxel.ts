import { BufferGeometry, Color, Float32BufferAttribute } from "three";

/** Voxel layers: `solid` is lit normally, `glow` lights up at night (screens, bulbs), `glass` is tinted by time of day, `clear` is see-through. */
export type Layer = "solid" | "glow" | "glass" | "clear";

const OFFSET = 512;
const pack = (x: number, y: number, z: number) =>
  (x + OFFSET) | ((y + OFFSET) << 10) | ((z + OFFSET) << 20);
const unpack = (k: number): [number, number, number] => [
  (k & 1023) - OFFSET,
  ((k >> 10) & 1023) - OFFSET,
  ((k >> 20) & 1023) - OFFSET,
];

/** Small deterministic PRNG so the scene looks the same on every load. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Shift a hex colour's lightness by `amount` (-1..1). */
export function shade(hex: number, amount: number): number {
  const c = new Color().setHex(hex, "srgb-linear");
  c.offsetHSL(0, 0, amount);
  return c.getHex("srgb-linear");
}

/**
 * A sparse voxel grid you draw into with a few primitives.
 * Coordinates are integers, y is up.
 */
export class VoxelGrid {
  readonly cells = new Map<number, { color: number; layer: Layer }>();
  private ox = 0;
  private oy = 0;
  private oz = 0;
  private random = rng(7);

  /** Run `draw` with the origin moved by (x, y, z). */
  at(x: number, y: number, z: number, draw: () => void) {
    this.ox += x;
    this.oy += y;
    this.oz += z;
    draw();
    this.ox -= x;
    this.oy -= y;
    this.oz -= z;
  }

  set(x: number, y: number, z: number, color: number, layer: Layer = "solid") {
    this.cells.set(pack(x + this.ox, y + this.oy, z + this.oz), { color, layer });
  }

  /** Like set, with a little random lightness so flat areas read as texture. */
  setJ(x: number, y: number, z: number, color: number, jitter = 0.025, layer: Layer = "solid") {
    this.set(x, y, z, shade(color, (this.random() - 0.5) * 2 * jitter), layer);
  }

  remove(x: number, y: number, z: number) {
    this.cells.delete(pack(x + this.ox, y + this.oy, z + this.oz));
  }

  has(x: number, y: number, z: number) {
    return this.cells.has(pack(x + this.ox, y + this.oy, z + this.oz));
  }

  /** Fill an inclusive box. */
  box(
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    color: number | ((x: number, y: number, z: number) => number),
    opts: { jitter?: number; layer?: Layer } = {},
  ) {
    const { jitter = 0.02, layer = "solid" } = opts;
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++)
      for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++)
        for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) {
          const c = typeof color === "function" ? color(x, y, z) : color;
          this.setJ(x, y, z, c, jitter, layer);
        }
  }

  /** Only the outer shell of an inclusive box: the faces you can see. */
  shell(
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    color: number | ((x: number, y: number, z: number) => number),
    opts: { jitter?: number; layer?: Layer } = {},
  ) {
    const { jitter = 0.02, layer = "solid" } = opts;
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++)
        for (let z = z0; z <= z1; z++) {
          if (x !== x0 && x !== x1 && y !== y0 && y !== y1 && z !== z0 && z !== z1) continue;
          const c = typeof color === "function" ? color(x, y, z) : color;
          this.setJ(x, y, z, c, jitter, layer);
        }
  }

  /** Clear an inclusive box. */
  carve(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) {
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++)
      for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++)
        for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) this.remove(x, y, z);
  }

  /** Vertical cylinder (disc stack) centred on (cx, cz), radius r. */
  cylinder(
    cx: number,
    cz: number,
    y0: number,
    y1: number,
    r: number,
    color: number | ((x: number, y: number, z: number) => number),
    opts: { jitter?: number; layer?: Layer; hollow?: boolean } = {},
  ) {
    const R = Math.ceil(r);
    for (let x = -R; x <= R; x++)
      for (let z = -R; z <= R; z++) {
        const d = Math.hypot(x, z);
        if (d > r + 0.01) continue;
        if (opts.hollow && d < r - 1) continue;
        this.box(cx + x, y0, cz + z, cx + x, y1, cz + z, color, opts);
      }
  }
}

// Ambient-occlusion brightness per corner (0 = most occluded).
const AO_CURVE = [0.5, 0.68, 0.84, 1];

type Face = { dir: [number, number, number]; corners: [number, number, number][] };
const FACES: Face[] = [
  {
    dir: [1, 0, 0],
    corners: [
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
      [1, 0, 1],
    ],
  },
  {
    dir: [-1, 0, 0],
    corners: [
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
      [0, 0, 0],
    ],
  },
  {
    dir: [0, 1, 0],
    corners: [
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [0, 1, 0],
    ],
  },
  {
    dir: [0, -1, 0],
    corners: [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
  },
  {
    dir: [0, 0, 1],
    corners: [
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
      [0, 0, 1],
    ],
  },
  {
    dir: [0, 0, -1],
    corners: [
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
      [1, 0, 0],
    ],
  },
];

/**
 * Turn one layer of a grid into a mesh: only faces that touch empty space,
 * with per-vertex colours darkened by ambient occlusion.
 */
export function meshLayer(grid: VoxelGrid, layer: Layer): BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  // See-through voxels must not hide what is behind them.
  const solid = (x: number, y: number, z: number) => {
    const cell = grid.cells.get(pack(x, y, z));
    if (!cell) return false;
    return layer === "clear" || cell.layer !== "clear";
  };
  const c = new Color();

  for (const [key, cell] of grid.cells) {
    if (cell.layer !== layer) continue;
    const [x, y, z] = unpack(key);
    c.setHex(cell.color);
    for (const { dir, corners } of FACES) {
      const [dx, dy, dz] = dir;
      if (solid(x + dx, y + dy, z + dz)) continue;
      const base = pos.length / 3;
      const ao: number[] = [];
      for (const [cx, cy, cz] of corners) {
        // The two edge neighbours and the corner neighbour on the face's open side.
        const sx = cx * 2 - 1,
          sy = cy * 2 - 1,
          sz = cz * 2 - 1;
        const ax = dx ? 0 : sx,
          ay = dy ? 0 : sy,
          az = dz ? 0 : sz;
        const nx = x + dx,
          ny = y + dy,
          nz = z + dz;
        let s1: boolean, s2: boolean;
        if (dx) {
          s1 = solid(nx, ny + ay, nz);
          s2 = solid(nx, ny, nz + az);
        } else if (dy) {
          s1 = solid(nx + ax, ny, nz);
          s2 = solid(nx, ny, nz + az);
        } else {
          s1 = solid(nx + ax, ny, nz);
          s2 = solid(nx, ny + ay, nz);
        }
        const corner = solid(nx + ax, ny + ay, nz + az);
        const level = s1 && s2 ? 0 : 3 - (+s1 + +s2 + +corner);
        ao.push(level);
        const b = layer === "glow" ? 1 : AO_CURVE[level];
        pos.push(x + cx, y + cy, z + cz);
        nor.push(dx, dy, dz);
        col.push(c.r * b, c.g * b, c.b * b);
      }
      // Flip the quad's diagonal so AO interpolates without a visible seam.
      if (ao[0] + ao[2] > ao[1] + ao[3]) {
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      } else {
        idx.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
      }
    }
  }

  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}
