import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  type Group,
  type Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type OrthographicCamera,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { Band } from "../components/scene-slot";
import { fitRoom } from "./fit";
import { buildCafe, ROOM, SEAT } from "./models/cafe";
import { buildCharacter } from "./models/character";
import { meshLayer, type VoxelGrid } from "./voxel";

/** World units per voxel. The room ends up 4.8 units wide. */
const UNIT = 0.05;
const TARGET: [number, number, number] = [0, 1.25, 0];
const REST_AZIMUTH = 0.486; // a little towards the back wall, from 45°
const REST_POLAR = 1.231;
const DISTANCE = 20;
const INTRO_SECONDS = 2.4;
const INTRO_AZIMUTH = REST_AZIMUTH + 1.4;
const INTRO_POLAR = REST_POLAR - 0.35;
const INTRO_POS: [number, number, number] = [
  TARGET[0] + DISTANCE * Math.sin(INTRO_POLAR) * Math.sin(INTRO_AZIMUTH),
  TARGET[1] + DISTANCE * Math.cos(INTRO_POLAR),
  TARGET[2] + DISTANCE * Math.sin(INTRO_POLAR) * Math.cos(INTRO_AZIMUTH),
];

const toWorld = ([x, y, z]: [number, number, number]): [number, number, number] => [
  (x - ROOM.w / 2) * UNIT,
  y * UNIT,
  (z - ROOM.d / 2) * UNIT,
];

function useIsDark() {
  const [dark, setDark] = useState(
    () => typeof document !== "undefined" && document.documentElement.classList.contains("dark"),
  );
  useEffect(() => {
    const el = document.documentElement;
    const update = () => setDark(el.classList.contains("dark"));
    update();
    const mo = new MutationObserver(update);
    mo.observe(el, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return dark;
}

function meshes(grid: VoxelGrid) {
  return {
    solid: meshLayer(grid, "solid"),
    glow: meshLayer(grid, "glow"),
    glass: meshLayer(grid, "glass"),
    clear: meshLayer(grid, "clear"),
  };
}

function useMaterials(dark: boolean) {
  const mats = useMemo(
    () => ({
      solid: new MeshLambertMaterial({ vertexColors: true }),
      glowDay: new MeshLambertMaterial({ vertexColors: true }),
      glowNight: new MeshBasicMaterial({ vertexColors: true }),
      glassDay: new MeshLambertMaterial({
        vertexColors: true,
        color: 0xffffff,
        emissive: 0x223038,
      }),
      glassNight: new MeshLambertMaterial({
        vertexColors: true,
        color: 0x3a4f80,
        emissive: 0x0b1020,
      }),
      clear: new MeshLambertMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      }),
      steam: new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }),
    }),
    [],
  );
  return {
    ...mats,
    glow: dark ? mats.glowNight : mats.glowDay,
    glass: dark ? mats.glassNight : mats.glassDay,
  };
}

function Voxels({ grid, mats }: { grid: VoxelGrid; mats: ReturnType<typeof useMaterials> }) {
  const geo = useMemo(() => meshes(grid), [grid]);
  return (
    <>
      <mesh geometry={geo.solid} material={mats.solid} castShadow receiveShadow />
      <mesh geometry={geo.glow} material={mats.glow} castShadow />
      <mesh geometry={geo.glass} material={mats.glass} receiveShadow />
      <mesh geometry={geo.clear} material={mats.clear} renderOrder={1} />
    </>
  );
}

function Steam({ at, material }: { at: [number, number, number]; material: MeshBasicMaterial }) {
  const puffs = useRef<(Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    puffs.current.forEach((m, i) => {
      if (!m) return;
      const p = (t * 0.35 + i / puffs.current.length) % 1;
      m.position.set(
        at[0] + Math.sin((p + i) * 6) * 0.6,
        at[1] + p * 3.5, // short wisps, so they stay below the owner's face
        at[2] + Math.cos((p + i) * 5) * 0.5,
      );
      m.scale.setScalar(1 - p * 0.6);
      m.visible = p < 0.95;
    });
  });
  return (
    <>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            puffs.current[i] = m;
          }}
          material={material}
        >
          <boxGeometry args={[1.1, 1.1, 1.1]} />
        </mesh>
      ))}
    </>
  );
}

function Scene() {
  const dark = useIsDark();
  const mats = useMaterials(dark);
  const cafe = useMemo(buildCafe, []);
  const person = useMemo(buildCharacter, []);
  const head = useRef<Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (head.current) head.current.rotation.x = Math.sin(t * 1.6) * 0.035 + 0.04;
  });

  const [px, py, pz] = person.headPivot;
  return (
    <>
      <group scale={UNIT} position={[(-ROOM.w / 2) * UNIT, 0, (-ROOM.d / 2) * UNIT]}>
        <Voxels grid={cafe.grid} mats={mats} />
        <group position={[SEAT.x, SEAT.y, SEAT.z]} rotation-y={SEAT.rotation}>
          <Voxels grid={person.body} mats={mats} />
          <group position={[px, py, pz]} ref={head}>
            <group position={[-px, -py, -pz]}>
              <Voxels grid={person.head} mats={mats} />
            </group>
          </group>
        </group>
        <Steam at={cafe.anchors.steam} material={mats.steam} />
      </group>
      {dark ? (
        <>
          <hemisphereLight args={[0x6a7bb0, 0x2a1d18, 0.45]} />
          <directionalLight position={[6, 8, 5]} intensity={0.25} color={0x8fa6ff} />
          {cafe.anchors.lamps.map((p, i) => (
            <pointLight
              key={i}
              position={toWorld([p[0], p[1] - 1, p[2]])}
              color={0xffb35c}
              intensity={i === 3 ? 1.6 : 1.4}
              distance={2.4}
              decay={1.2}
            />
          ))}
          <pointLight
            position={toWorld(cafe.anchors.screen)}
            color={0x8fc8ff}
            intensity={1.2}
            distance={1}
            decay={1.5}
          />
          <pointLight
            position={toWorld(cafe.anchors.candle)}
            color={0xffa64d}
            intensity={0.45}
            distance={1}
            decay={1.5}
          />
          <pointLight
            position={toWorld(cafe.anchors.floorLamp)}
            color={0xffb35c}
            intensity={2.6}
            distance={3.6}
            decay={1.2}
          />
          <pointLight
            position={toWorld(cafe.anchors.pos)}
            color={0x8fc8ff}
            intensity={0.5}
            distance={0.6}
            decay={1.5}
          />
        </>
      ) : (
        <>
          <hemisphereLight args={[0xfff3dc, 0x9a7458, 1.5]} />
          <directionalLight
            position={[7, 9, 5.5]}
            intensity={2.1}
            color={0xfff0d6}
            castShadow
            shadow-mapSize={[4096, 4096]}
            shadow-bias={-0.0004}
            shadow-normalBias={0.02}
            shadow-camera-left={-4.5}
            shadow-camera-right={4.5}
            shadow-camera-top={4.5}
            shadow-camera-bottom={-4.5}
            shadow-camera-near={0.1}
            shadow-camera-far={30}
          />
        </>
      )}
    </>
  );
}

/**
 * Pointer turn, shared by the camera rig (which updates it) and the scene
 * group (which turns with it). x runs -1..1 across the canvas, eased
 * smoothly toward the pointer and back to 0 when it leaves.
 */
const sway = { x: 0, tx: 0 };
const SWAY_TURN = 0.08; // radians the room turns left/right at the edges
const ZOOM_MIN = 0.8;
const ZOOM_MAX = 1.6;
/** Half the room's size on screen, in units of the camera zoom (fit.ts). */
const ROOM_HALF = { w: 3.8, h: 3.45 };

/** Turns its children a little left or right with the pointer. */
function Sway({ children }: { children: ReactNode }) {
  const group = useRef<Group>(null);
  useFrame(() => {
    const g = group.current;
    if (g) g.rotation.y = sway.x * SWAY_TURN;
  });
  return <group ref={group}>{children}</group>;
}

/**
 * Spins the camera in on load, then hands over to orbit controls. Also owns
 * the framing (fitted zoom and view offset, times the wheel zoom) and
 * tracks the pointer for the turn.
 */
function CameraRig({ band }: { band: Band }) {
  const { camera, gl } = useThree();
  const controls = useRef<OrbitControls | null>(null);
  const start = useRef<number | null>(null);
  const fit = useRef({ zoom: 100, ox: 0, oy: 0 });
  const zoom = useRef({ now: 1, target: 1 });
  // Inner pages only sway with the pointer: no drag to turn, no wheel zoom.
  const still = useRef(band !== null);
  still.current = band !== null;

  // Fit the room to the layout (fit.ts; the loader uses the same centre).
  // Done in the frame loop below, from the canvas box as laid out now: when
  // the page changes, the stage goes from full screen to the band at once,
  // and waiting for the resize to reach React drew a frame or two with the
  // old size and framing, so the room dropped and jumped back.
  const fitFor = useRef<{ w: number; h: number; band: Band | undefined }>({
    w: 0,
    h: 0,
    band: undefined,
  });
  const bandNow = useRef(band);
  bandNow.current = band;

  useEffect(() => {
    const el = gl.domElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onMove = (e: PointerEvent) => {
      if (reduced || e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      // Relative to the room's centre on screen (the fitted view offset).
      const cx = r.width / 2 - fit.current.ox;
      sway.tx = Math.max(-1, Math.min(1, (e.clientX - r.left - cx) / (r.width / 2)));
    };
    const onLeave = () => {
      sway.tx = 0;
    };
    // Wheel zooms the room; at either limit the wheel scrolls the page.
    const onWheel = (e: WheelEvent) => {
      if (still.current) return;
      const z = zoom.current;
      const next = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z.target * Math.exp(-e.deltaY * 0.0015)));
      if (next === z.target) return;
      e.preventDefault();
      z.target = next;
    };
    // Two fingers pinch the room's zoom, between the same limits as the
    // wheel. One finger is left to the page (scroll) and the controls (turn).
    let pinch: { dist: number; zoom: number } | null = null;
    const spread = (t: TouchList) =>
      Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    // A finger that lands on the room turns it, and the page must not
    // scroll under it: the browser would otherwise take any slightly
    // upward or downward start as a scroll and cancel the turn halfway.
    // Elsewhere (the title, empty space) the swipe still scrolls the page.
    const onRoom = (t: Touch) => {
      const r = el.getBoundingClientRect();
      const f = fit.current;
      const x = t.clientX - r.left - (r.width / 2 - f.ox);
      const y = t.clientY - r.top - (r.height / 2 - f.oy);
      return Math.abs(x) < ROOM_HALF.w * f.zoom && Math.abs(y) < ROOM_HALF.h * f.zoom;
    };
    let turning = false;
    const onTouchStart = (e: TouchEvent) => {
      if (still.current) return;
      if (e.touches.length === 1) {
        turning = onRoom(e.touches[0]);
        if (turning) e.preventDefault();
        return;
      }
      if (e.touches.length !== 2) return;
      // Keep the browser from panning or zooming the page instead.
      e.preventDefault();
      pinch = { dist: spread(e.touches), zoom: zoom.current.target };
      // The first finger started a turn; stop it, or the room jumps to the
      // fingers' midpoint.
      if (controls.current) controls.current.enableRotate = false;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (turning && e.touches.length === 1) {
        e.preventDefault();
        return;
      }
      if (!pinch || e.touches.length !== 2) return;
      e.preventDefault();
      const next = (pinch.zoom * spread(e.touches)) / pinch.dist;
      zoom.current.target = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, next));
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) pinch = null;
      if (e.touches.length === 0) turning = false;
      // Turning comes back once every finger is up.
      if (e.touches.length === 0 && controls.current) {
        controls.current.enableRotate = !still.current;
      }
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: false });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [gl]);

  useEffect(() => {
    const c = new OrbitControls(camera, gl.domElement);
    // OrbitControls sets touch-action: none inline. Let vertical swipes
    // scroll the page on phones; sideways drags still turn the room.
    gl.domElement.style.touchAction = "pan-y";
    c.target.set(...TARGET);
    c.enabled = false;
    c.enablePan = false;
    c.enableZoom = false;
    c.enableDamping = true;
    c.minAzimuthAngle = -0.2;
    c.maxAzimuthAngle = Math.PI / 2 + 0.2;
    c.minPolarAngle = 0.55;
    c.maxPolarAngle = 1.35;
    controls.current = c;
    return () => c.dispose();
  }, [camera, gl]);

  // Coming to an inner page: back to the resting view, and lock it there.
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    c.enableRotate = band === null;
    gl.domElement.style.touchAction = band === null ? "pan-y" : "auto";
    if (band === null) return;
    zoom.current.target = 1;
    if (c.enabled) {
      // One undamped update spends any spin left over from a drag.
      c.enableDamping = false;
      c.update();
      c.enableDamping = true;
      camera.position.set(
        TARGET[0] + DISTANCE * Math.sin(REST_POLAR) * Math.sin(REST_AZIMUTH),
        TARGET[1] + DISTANCE * Math.cos(REST_POLAR),
        TARGET[2] + DISTANCE * Math.sin(REST_POLAR) * Math.cos(REST_AZIMUTH),
      );
      c.update();
    }
  }, [band, camera, gl]);

  useFrame(({ clock, size: drawn, setSize }, delta) => {
    // The canvas box and the page's band as they are on screen right now;
    // resize the renderer and refit before drawing. The band comes from the
    // stage's class, not the band prop: the prop reaches this component (in
    // the canvas's own React tree) a frame after the page has changed.
    const stage = gl.domElement.closest(".stage");
    const box = gl.domElement.parentElement?.getBoundingClientRect();
    const w = box?.width || drawn.width;
    const h = box?.height || drawn.height;
    const now: Band = stage?.classList.contains("stage-post")
      ? "post"
      : stage?.classList.contains("stage-inner")
        ? "page"
        : stage
          ? null
          : bandNow.current;
    if (Math.abs(w - drawn.width) > 0.5 || Math.abs(h - drawn.height) > 0.5) setSize(w, h);
    const last = fitFor.current;
    if (Math.abs(last.w - w) > 0.5 || Math.abs(last.h - h) > 0.5 || last.band !== now) {
      fit.current = fitRoom(w, h, now);
      fitFor.current = { w, h, band: now };
    }

    // Framing: fitted zoom and offset, times the wheel zoom; ease the turn.
    const dt = Math.min(delta, 0.05);
    const z = zoom.current;
    z.now += (z.target - z.now) * (1 - Math.exp(-dt * 10));
    sway.x += (sway.tx - sway.x) * (1 - Math.exp(-dt * 4));
    const cam = camera as OrthographicCamera;
    const f = fit.current;
    cam.zoom = f.zoom * z.now;
    cam.setViewOffset(w, h, f.ox, f.oy, w, h);
    cam.updateProjectionMatrix();

    const c = controls.current;
    if (!c) return;
    if (c.enabled) {
      c.update();
      return;
    }
    if (start.current === null) start.current = clock.getElapsedTime();
    const k = Math.min((clock.getElapsedTime() - start.current) / INTRO_SECONDS, 1);
    const ease = 1 - (1 - k) ** 4;
    const az = REST_AZIMUTH + (1 - ease) * 1.4;
    const po = REST_POLAR - (1 - ease) * 0.35;
    camera.position.set(
      TARGET[0] + DISTANCE * Math.sin(po) * Math.sin(az),
      TARGET[1] + DISTANCE * Math.cos(po),
      TARGET[2] + DISTANCE * Math.sin(po) * Math.cos(az),
    );
    camera.lookAt(...TARGET);
    if (k >= 1) {
      c.enabled = true;
      c.update();
    }
  });

  return null;
}

/**
 * Reports once the room has drawn its first frame: building the meshes and
 * compiling the shaders for that frame are the slow part, so the loader
 * stays until both are done.
 */
function Ready({ onReady }: { onReady?: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    // This frame is drawn after the callbacks run; report on the next one.
    requestAnimationFrame(() => onReady?.());
  });
  return null;
}

export default function Diorama({ band = null, onReady }: { band?: Band; onReady?: () => void }) {
  return (
    <Canvas
      orthographic
      shadows
      flat
      dpr={[1, 2]}
      camera={{ position: INTRO_POS, near: 0.1, far: 100, zoom: 100 }}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
    >
      <Sway>
        <Scene />
      </Sway>
      <CameraRig band={band} />
      <Ready onReady={onReady} />
    </Canvas>
  );
}
