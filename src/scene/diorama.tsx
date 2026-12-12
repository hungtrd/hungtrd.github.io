import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Color,
  type Group,
  type Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type OrthographicCamera,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { buildCafe, ROOM, SEAT } from "./models/cafe";
import { buildCharacter } from "./models/character";
import { meshLayer, type VoxelGrid } from "./voxel";

/** World units per voxel. The room ends up 4.8 units wide. */
const UNIT = 0.05;
const TARGET: [number, number, number] = [0, 1.25, 0];
const REST_AZIMUTH = Math.PI / 4;
const REST_POLAR = 1.12;
const DISTANCE = 20;
const INTRO_SECONDS = 2.4;

const toWorld = ([x, y, z]: [number, number, number]): [number, number, number] => [
  (x - ROOM.w / 2) * UNIT,
  y * UNIT,
  (z - ROOM.d / 2) * UNIT,
];

function useIsDark() {
  const [dark, setDark] = useState(false);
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
      glass: new MeshLambertMaterial({ vertexColors: true }),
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
  useEffect(() => {
    mats.glass.color = new Color(dark ? 0x3a4f80 : 0xffffff);
    mats.glass.emissive = new Color(dark ? 0x0b1020 : 0x223038);
  }, [dark, mats]);
  return { ...mats, glow: dark ? mats.glowNight : mats.glowDay };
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
        at[1] + p * 6, // short wisps, so they stay below the owner's face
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

/** Spins the camera in on load, then hands over to orbit controls. */
function CameraRig() {
  const { camera, size, gl } = useThree();
  const controls = useRef<OrbitControls | null>(null);
  const start = useRef<number | null>(null);

  // Fit the room to the canvas.
  useEffect(() => {
    const cam = camera as OrthographicCamera;
    const { width: w, height: h } = size;
    // The hero text sits bottom-left: on wide screens push the room right,
    // on tall ones push it up.
    // Matches the layout breakpoint in styles.css.
    // Must match the CSS breakpoint exactly, whatever the aspect ratio.
    const wide = w > 860;
    if (wide) {
      // Fit the room into the hero band (--hero-h in styles.css), right of
      // the text, so the cards below fit on the first screen.
      const band = Math.min(Math.max(480, h * 0.64), 760);
      // Centre the room 64% across the 1180px content column (.hero, .sheet).
      const pad = Math.max(48, (w - 1180) / 2);
      // A little larger than the band, so the name overlaps the room's left
      // corner and the cards overlap its base: layered, not side by side.
      const centreX = pad + (w - 2 * pad) * 0.62;
      cam.zoom = Math.min((band + 70) / 6.9, (w * 0.62) / 7.3);
      cam.setViewOffset(w, h, w / 2 - centreX, h / 2 - (band / 2 + 62), w, h);
    } else {
      // Under the two-row header, with the hero text right below it.
      cam.zoom = w / 7.6;
      cam.setViewOffset(w, h, 0, h / 2 - (100 + cam.zoom * 3.45), w, h);
    }
    cam.updateProjectionMatrix();
  }, [camera, size]);

  useEffect(() => {
    const c = new OrbitControls(camera, gl.domElement);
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

  useFrame(({ clock }) => {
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

export default function Diorama() {
  return (
    <Canvas
      orthographic
      shadows
      flat
      dpr={[1, 2]}
      camera={{ position: [14, 12, 14], near: 0.1, far: 100, zoom: 100 }}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
    >
      <Scene />
      <CameraRig />
    </Canvas>
  );
}
