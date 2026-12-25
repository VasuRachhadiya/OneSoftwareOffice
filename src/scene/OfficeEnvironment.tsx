import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { OFFICE_BOUNDS } from '../data/rooms';
import type { GraphicsQuality } from '../types/office';
import type { LightingProfile } from '../utils/timeLighting';
import {
  getAsphaltTexture,
  getGrassTexture,
  getPlazaStoneTexture,
  getTowerWindowsTexture,
} from './textures';
import {
  RealisticBicycle,
  RealisticCar,
  RealisticCruiseShip,
  RealisticMotorcycle,
  RealisticYacht,
} from './CoastalVehicles';
import { RealisticOcean } from './RealisticOcean';
import { RealisticBuilding, type BuildingStyle } from './RealisticBuildings';
import { getSignalState, IntersectionTrafficSignals } from './TrafficSignals';

interface OfficeEnvironmentProps {
  lighting: LightingProfile;
  quality: GraphicsQuality;
}

const CROSS_X = 56;
const HALF_NS = 6.8; // 13.6m 4-lane N-S cross streets
const SOUTH_AVE_Z = 39.0;
const SOUTH_HALF_W = 8.4; // 16.8m 4-lane South Main Coastal Avenue (30.6..47.4)
const NORTH_RD_Z = -36.4;
const NORTH_HALF_W = 7.2; // 14.4m 4-lane North Waterfront Beach Road (-43.6..-29.2)
const BEACH_START_Z = -46.6;
const OCEAN_WATER_Y = -0.72;

/** Graceful swaying coastal palm tree */
const PalmTree: React.FC<{
  position: [number, number, number];
  scale?: number;
  tilt?: number;
  rotY?: number;
}> = ({ position, scale = 1, tilt = 0.14, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]} scale={scale}>
    <group rotation={[tilt, 0, 0]}>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.14, 0.24, 3.0, 7]} />
        <meshStandardMaterial color="#8c6846" roughness={0.92} />
      </mesh>
      <mesh position={[0, 3.85, 0.18]} rotation={[0.14, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.14, 2.0, 7]} />
        <meshStandardMaterial color="#9c7753" roughness={0.92} />
      </mesh>
      <group position={[0, 4.78, 0.3]}>
        {[0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4].map((a, i) => (
          <group key={i} rotation={[0, a, 0]}>
            <mesh position={[0, 0.02, 0.95]} rotation={[0.42, 0, 0]}>
              <boxGeometry args={[0.38, 0.06, 1.85]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#2f8545' : '#3ea355'} roughness={0.78} />
            </mesh>
            <mesh position={[0, -0.58, 2.05]} rotation={[0.92, 0, 0]}>
              <boxGeometry args={[0.24, 0.05, 0.9]} />
              <meshStandardMaterial color="#276e39" roughness={0.82} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  </group>
);

/** Natural multi-tiered park shade tree */
const ShadeTree: React.FC<{ position: [number, number, number]; scale?: number; shade?: number }> = ({
  position,
  scale = 1,
  shade = 0,
}) => {
  const c1 = ['#3b7d39', '#2e6b35', '#478436'][shade % 3];
  const c2 = ['#4e9647', '#3f8342', '#5ea14a'][shade % 3];
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.35, 0]}>
        <cylinderGeometry args={[0.18, 0.28, 2.7, 7]} />
        <meshStandardMaterial color="#6b4423" roughness={0.92} />
      </mesh>
      <mesh position={[0, 3.3, 0]}>
        <icosahedronGeometry args={[1.6, 1]} />
        <meshStandardMaterial color={c1} roughness={0.86} />
      </mesh>
      <mesh position={[0.85, 2.85, 0.55]}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color={c2} roughness={0.84} />
      </mesh>
      <mesh position={[-0.78, 3.0, -0.5]}>
        <icosahedronGeometry args={[0.98, 1]} />
        <meshStandardMaterial color={c2} roughness={0.85} />
      </mesh>
    </group>
  );
};

/** Coastal streetlamp along avenues & parking lot */
const StreetLamp: React.FC<{ position: [number, number, number]; rotY?: number; lit: boolean }> = ({
  position,
  rotY = 0,
  lit,
}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 2.6, 0]}>
      <cylinderGeometry args={[0.07, 0.11, 5.2, 7]} />
      <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.4} />
    </mesh>
    <mesh position={[0, 5.15, 0.55]}>
      <boxGeometry args={[0.08, 0.08, 1.2]} />
      <meshStandardMaterial color="#334155" metalness={0.55} />
    </mesh>
    <mesh position={[0, 5.06, 1.05]}>
      <boxGeometry args={[0.28, 0.09, 0.36]} />
      <meshStandardMaterial
        color="#fef3c7"
        emissive="#fde68a"
        emissiveIntensity={lit ? 2.6 : 0.15}
      />
    </mesh>
  </group>
);

const PALM_POSITIONS: Array<[number, number, number, number, number, number]> = [
  [-42, 0, -45.0, 1.15, 0.16, 0.5],
  [-24, 0, -45.2, 1.22, 0.14, 1.8],
  [-8, 0, -45.0, 1.12, 0.16, 0.9],
  [22, 0, -45.2, 1.2, 0.15, 2.6],
  [38, 0, -45.0, 1.15, 0.16, 3.2],
  [-32, 0, -52.5, 1.12, 0.2, 0.4],
  [28, 0, -53.0, 1.2, 0.18, 2.3],
  [-24, 0, 29.5, 1.06, 0.1, 0.8],
  [20, 0, 29.5, 1.1, 0.12, 1.4],
  [38, 0, 29.5, 1.08, 0.1, 3.6],
];

const PARK_TREES: Array<[number, number, number, number]> = [
  // East manicured lawn flanking patio deck (X: 39..46)
  [42.5, -18, 1.15, 1],
  [43.0, -2, 1.2, 0],
  [42.6, 14, 1.1, 2],
  // North-West park corner above parking lot
  [-41.5, -20.5, 1.18, 0],
  // Beyond West & East cross streets
  [-69, -14, 1.32, 0],
  [-68, 20, 1.24, 2],
  [69, -12, 1.3, 1],
  [68, 18, 1.22, 0],
  // South boulevard park buffer
  [-34, 53.5, 1.25, 1],
  [-10, 54.0, 1.3, 0],
  [18, 53.5, 1.22, 2],
  [40, 54.0, 1.26, 1],
];

const BEACH_UMBRELLAS: Array<[number, number, string, number]> = [
  [-36, -60, '#0ea5e9', 0.18],
  [-20, -62, '#f43f5e', -0.15],
  [-4, -59, '#f59e0b', 0.16],
  [24, -60, '#14b8a6', -0.18],
  [40, -62, '#f97316', 0.14],
];

const CLOUDS: Array<[number, number, number, number]> = [
  [-68, 40, -86, 1.7],
  [22, 44, -98, 2.0],
  [82, 38, -46, 1.5],
  [-78, 40, 22, 1.55],
  [14, 48, 60, 1.7],
];

const NEIGHBOR_BUILDINGS: Array<{
  pos: [number, number];
  size: [number, number, number];
  style: BuildingStyle;
  accent: string;
  wallColor?: string;
}> = [
  // West block (beyond X = -62.8 cross street)
  { pos: [-84, -8], size: [26, 22, 22], style: 'coastal-midrise', accent: '#475569', wallColor: '#ebe6dc' },
  { pos: [-86, 20], size: [24, 15, 18], style: 'tech-campus', accent: '#334155', wallColor: '#cbd5e1' },
  { pos: [-88, 72], size: [28, 32, 24], style: 'glass-tower', accent: '#1e293b' },
  // East block (beyond X = +62.8 cross street)
  { pos: [84, -10], size: [26, 19, 22], style: 'coastal-midrise', accent: '#64748b', wallColor: '#f1ece4' },
  { pos: [86, 20], size: [24, 26, 20], style: 'glass-tower', accent: '#334155' },
  { pos: [88, 74], size: [30, 36, 24], style: 'glass-tower', accent: '#1e293b' },
  // South coastal city skyline (strictly beyond South Ave Z = +49.4 sidewalk!)
  { pos: [-34, 78], size: [22, 38, 20], style: 'glass-tower', accent: '#334155' },
  { pos: [-2, 84], size: [24, 52, 22], style: 'glass-tower', accent: '#1e293b' },
  { pos: [30, 79], size: [22, 42, 20], style: 'coastal-midrise', accent: '#475569', wallColor: '#e5dfd5' },
  { pos: [-56, 118], size: [26, 62, 22], style: 'glass-tower', accent: '#0f172a' },
  { pos: [-14, 124], size: [26, 76, 22], style: 'glass-tower', accent: '#1e293b' },
  { pos: [24, 120], size: [24, 68, 22], style: 'glass-tower', accent: '#334155' },
  { pos: [66, 116], size: [28, 56, 22], style: 'coastal-midrise', accent: '#475569', wallColor: '#e2e8f0' },
];

/** Dedicated Campus Parking Lot vehicles (ZERO cars parked on main roads!) */
const LOT_CARS: Array<{
  z: number;
  color: string;
  variant: 'sedan' | 'suv' | 'hatchback';
}> = [
  { z: 21.2, color: '#94a3b8', variant: 'suv' },
  { z: 18.0, color: '#f8fafc', variant: 'sedan' }, // EV bay
  { z: 14.8, color: '#1d4ed8', variant: 'sedan' },
  // Z = 11.6 left open as an available visitor stall!
  { z: 8.4, color: '#0f766e', variant: 'suv' },
  { z: 5.2, color: '#dc2626', variant: 'hatchback' },
  { z: 2.0, color: '#334155', variant: 'sedan' },
  { z: -1.2, color: '#c8b091', variant: 'suv' },
];

const LOT_MOTORCYCLES: Array<{ z: number; color: string }> = [
  { z: -4.2, color: '#ef4444' },
  { z: -5.4, color: '#0f172a' },
  { z: -6.6, color: '#0284c7' },
  { z: -7.8, color: '#94a3b8' },
];

const LOT_BICYCLES: Array<{ z: number; color: string }> = [
  { z: -10.2, color: '#0d9488' },
  { z: -11.05, color: '#f43f5e' },
  { z: -11.9, color: '#65a30d' },
  { z: -12.75, color: '#4f46e5' },
];

interface MovingCarConfig {
  id: string;
  laneZ: number;
  dir: 1 | -1; // +1 = Eastbound (+X), -1 = Westbound (-X)
  startX: number;
  speed: number;
  color: string;
  variant: 'sedan' | 'suv' | 'hatchback';
}

const MOVING_CARS: MovingCarConfig[] = [
  { id: 's-e1', laneZ: 45.4, dir: 1, startX: -88, speed: 12.5, color: '#2563eb', variant: 'sedan' },
  { id: 's-e2', laneZ: 41.6, dir: 1, startX: -18, speed: 14.2, color: '#e2e8f0', variant: 'suv' },
  { id: 's-w1', laneZ: 32.6, dir: -1, startX: 78, speed: 13.0, color: '#dc2626', variant: 'hatchback' },
  { id: 'n-e1', laneZ: -31.0, dir: 1, startX: -36, speed: 11.8, color: '#0f766e', variant: 'sedan' },
  { id: 'n-w1', laneZ: -41.6, dir: -1, startX: 44, speed: 12.2, color: '#475569', variant: 'suv' },
];

const BeachUmbrella: React.FC<{ pos: [number, number]; color: string; tilt: number; y: number }> = ({
  pos,
  color,
  tilt,
  y,
}) => (
  <group position={[pos[0], y, pos[1]]}>
    <group rotation={[tilt, 0, tilt * 0.5]}>
      <mesh position={[0, 1.15, 0]}><cylinderGeometry args={[0.04, 0.045, 2.3, 6]} /><meshStandardMaterial color="#f8fafc" /></mesh>
      <mesh position={[0, 2.22, 0]}><coneGeometry args={[1.65, 0.58, 8]} /><meshStandardMaterial color={color} roughness={0.68} /></mesh>
    </group>
    {[-0.95, 0.95].map((lx) => (
      <mesh key={lx} position={[lx, 0.14, 0.3]} rotation={[0, 0.12, 0]}>
        <boxGeometry args={[0.72, 0.14, 1.7]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.7} />
      </mesh>
    ))}
  </group>
);

/** Dedicated smooth 60fps traffic controller moving realistic cars strictly inside 4-lane carriageways */
const LiveMovingTraffic: React.FC<{ roadY: number; evening: boolean; quality: GraphicsQuality }> = ({
  roadY,
  evening,
  quality,
}) => {
  const carRefs = useRef<Array<THREE.Group | null>>([]);
  const posXRef = useRef<number[]>(MOVING_CARS.map((c) => c.startX));
  const velRef = useRef<number[]>(MOVING_CARS.map((c) => c.speed));

  useFrame((state, delta) => {
    if (quality === 'performance') return;
    const dt = Math.min(delta, 0.05);
    const sig = getSignalState(state.clock.elapsedTime).ew;
    const mustStop = sig === 'red' || sig === 'yellow';

    MOVING_CARS.forEach((car, i) => {
      let x = posXRef.current[i];
      let stopping = false;

      if (mustStop) {
        for (const ix of [-CROSS_X, CROSS_X]) {
          // Stop bar is ~9.5m before intersection center on approach side
          const stopBar = car.dir === 1 ? ix - 10.6 : ix + 10.6;
          const distToBar = (stopBar - x) * car.dir;
          if (distToBar >= -1.2 && distToBar <= 15.0) {
            stopping = true;
            break;
          }
        }
      }

      const targetV = stopping ? 0 : car.speed;
      velRef.current[i] = THREE.MathUtils.lerp(velRef.current[i], targetV, Math.min(1, dt * (stopping ? 4.8 : 2.2)));
      x += car.dir * velRef.current[i] * dt;

      if (car.dir === 1 && x > 142) x = -142;
      if (car.dir === -1 && x < -142) x = 142;
      posXRef.current[i] = x;

      const grp = carRefs.current[i];
      if (grp) grp.position.x = x;
    });
  });

  return (
    <group>
      {MOVING_CARS.map((car, i) => (
        <group
          key={car.id}
          ref={(el) => { carRefs.current[i] = el; }}
          position={[car.startX, roadY, car.laneZ]}
        >
          <RealisticCar
            rotY={car.dir === 1 ? Math.PI / 2 : -Math.PI / 2}
            color={car.color}
            variant={car.variant}
            evening={evening}
          />
        </group>
      ))}
    </group>
  );
};

export const OfficeEnvironment: React.FC<OfficeEnvironmentProps> = ({ lighting, quality }) => {
  const cloudsRef = useRef<THREE.Group>(null);
  const boatsRef = useRef<THREE.Group>(null);
  const motorboatRef = useRef<THREE.Group>(null);
  const shadowSize = quality === 'ultra' ? 2048 : quality === 'balanced' ? 1024 : 512;
  const isEvening = lighting.effectiveMode === 'evening';
  const isGolden = lighting.effectiveMode === 'golden';
  const lampsLit = isEvening || isGolden;

  const grassTex = useMemo(() => getGrassTexture(), []);
  const plazaTex = useMemo(() => getPlazaStoneTexture(), []);
  const asphaltTex = useMemo(() => getAsphaltTexture(), []);
  const towerTex = useMemo(() => getTowerWindowsTexture(isEvening), [isEvening]);
  const sunPos: [number, number, number] = isEvening
    ? [-65, 52, -145]
    : isGolden
      ? [38, 18, -165]
      : [48, 78, -135];

  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(lighting.skyTop) },
        uMid: { value: new THREE.Color(lighting.skyMid) },
        uHorizon: { value: new THREE.Color(lighting.skyHorizon) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col = mix(uHorizon, uMid, smoothstep(-0.04, 0.24, h));
          col = mix(col, uTop, smoothstep(0.22, 0.78, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  skyMaterial.uniforms.uTop.value.set(lighting.skyTop);
  skyMaterial.uniforms.uMid.value.set(lighting.skyMid);
  skyMaterial.uniforms.uHorizon.value.set(lighting.skyHorizon);

  useFrame((state, delta) => {
    if (quality === 'performance') return;
    const t = state.clock.elapsedTime;
    if (cloudsRef.current) {
      cloudsRef.current.children.forEach((child, idx) => {
        child.position.x += delta * (0.36 + idx * 0.08);
        if (child.position.x > 135) child.position.x = -135;
      });
    }
    if (boatsRef.current) {
      boatsRef.current.children.forEach((boat, idx) => {
        boat.rotation.z = Math.sin(t * 0.72 + idx * 1.4) * 0.032;
        boat.rotation.x = Math.cos(t * 0.58 + idx) * 0.018;
        boat.position.y = -0.74 + Math.sin(t * 0.95 + idx) * 0.09;
      });
    }
    if (motorboatRef.current) {
      // Grand wide scenic round-trip ocean loop (rx=112m, rz=46m, ~71s per lap — NEVER disappears or teleports!)
      const angle = t * 0.088;
      const rx = 112;
      const rz = 46;
      const cx = Math.cos(angle) * rx;
      const cz = -148 + Math.sin(angle) * rz;
      const vx = -Math.sin(angle) * rx;
      const vz = Math.cos(angle) * rz;
      motorboatRef.current.position.set(cx, -0.72 + Math.sin(t * 1.35) * 0.09, cz);
      motorboatRef.current.rotation.y = Math.atan2(-vz, vx);
      // Gentle realistic ocean roll + subtle banking on turns
      motorboatRef.current.rotation.x = Math.sin(angle) * 0.028 + Math.cos(t * 1.05) * 0.015;
      motorboatRef.current.rotation.z = Math.sin(t * 0.9) * 0.012;
    }
  });

  const gY = OFFICE_BOUNDS.grassY; // -0.38 solid continental land
  const pY = OFFICE_BOUNDS.plazaY; // -0.26 raised stone plaza
  const roadTopY = gY + 0.06; // -0.32 asphalt surface
  const lotTopY = gY + 0.062; // -0.318 dedicated parking lot asphalt

  // Horizontal sidewalk segment helper so intersections & driveways are ALWAYS clean open asphalt
  const southNorthSegments: Array<[number, number]> = [
    [-126.4, 127.2], // -190..-62.8
    [-46.2, 6.0],    // -49.2..-43.2
    [-20.6, 30.0],   // -35.6..-5.6
    [27.4, 43.6],    // +5.6..+49.2
    [126.4, 127.2],  // +62.8..+190
  ];
  const eastWestFullSplit: Array<[number, number]> = [
    [-126.4, 127.2], // -190..-62.8
    [0, 98.4],       // -49.2..+49.2
    [126.4, 127.2],  // +62.8..+190
  ];

  // Landscaped central median islands on South 4-Lane Avenue (broken cleanly at intersections & driveways!)
  const southMedianSegments: Array<[number, number]> = [
    [-126.4, 127.2], // -190..-62.8
    [-20.6, 29.2],   // -35.2..-6.0 (between parking entry & main campus entry!)
    [27.6, 43.2],    // +6.0..+49.2
    [126.4, 127.2],  // +62.8..+190
  ];

  return (
    <group>
      <fog attach="fog" args={[lighting.fogColor, lighting.fogNear + 44, lighting.fogFar + 160]} />

      {/* Coastal Sky Dome */}
      <mesh material={skyMaterial}>
        <sphereGeometry args={[280, 28, 16]} />
      </mesh>

      {/* Sun / Moon over the open North ocean horizon (exact same vector passed to ocean reflection!) */}
      <mesh position={sunPos}>
        <sphereGeometry args={[isEvening ? 4.8 : isGolden ? 9.0 : 6.8, 16, 16]} />
        <meshBasicMaterial color={isEvening ? '#e2e8f0' : isGolden ? '#fde68a' : '#fffbe6'} />
      </mesh>

      {/* Lighting */}
      <ambientLight intensity={lighting.ambientIntensity + 0.08} color="#ffffff" />
      <hemisphereLight args={[lighting.hemiSky, '#9dbd88', lighting.hemiIntensity]} />
      <directionalLight
        position={[38, 46, 32]}
        intensity={lighting.sunIntensity}
        color={lighting.sunColor}
        castShadow={quality !== 'performance'}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-left={-58}
        shadow-camera-right={54}
        shadow-camera-top={44}
        shadow-camera-bottom={-44}
        shadow-camera-near={4}
        shadow-camera-far={165}
        shadow-bias={-0.0003}
        shadow-normalBias={0.045}
      />

      {/* Soft drifting clouds */}
      <group ref={cloudsRef}>
        {CLOUDS.map(([x, y, z, s], i) => (
          <group key={i} position={[x, y, z]} scale={s}>
            <mesh scale={[1.8, 0.72, 1.0]}><sphereGeometry args={[2.5, 10, 8]} /><meshBasicMaterial color={lighting.cloudColor} transparent opacity={0.9} /></mesh>
            <mesh position={[-2.9, -0.3, 0.4]} scale={[1.25, 0.62, 0.85]}><sphereGeometry args={[2.2, 8, 8]} /><meshBasicMaterial color={lighting.cloudColor} transparent opacity={0.86} /></mesh>
            <mesh position={[3.0, -0.25, -0.3]} scale={[1.35, 0.65, 0.9]}><sphereGeometry args={[2.1, 8, 8]} /><meshBasicMaterial color={lighting.cloudColor} transparent opacity={0.86} /></mesh>
          </group>
        ))}
      </group>

      {/* ---- SOLID CONTINENTAL LAND (Office HQ & city sit firmly on dry land: Z = -46.8..+210) ---- */}
      <mesh position={[0, gY - 0.25, 81.6]} receiveShadow>
        <boxGeometry args={[420, 0.5, 256.8]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>

      {/* Stone Coastal Seawall Balustrade separating promenade from beach (with viewing opening at Pier X = +10) */}
      <mesh position={[-91.8, gY + 0.36, -46.5]} castShadow><boxGeometry args={[196.4, 0.82, 0.56]} /><meshStandardMaterial color="#d6d3cb" roughness={0.78} /></mesh>
      <mesh position={[101.8, gY + 0.36, -46.5]} castShadow><boxGeometry args={[176.4, 0.82, 0.56]} /><meshStandardMaterial color="#d6d3cb" roughness={0.78} /></mesh>

      {/* Timber Coastal Pier extending straight over sloped beach & surf into turquoise water */}
      <group position={[10, gY - 0.08, -70.4]}>
        <mesh position={[0, 0.2, 0]} receiveShadow><boxGeometry args={[6.8, 0.24, 48]} /><meshStandardMaterial color="#a67c52" roughness={0.78} /></mesh>
        {[-3.1, 3.1].map((rx) =>
          [-21, -14, -7, 0, 7, 14, 21].map((rz) => (
            <React.Fragment key={`${rx}-${rz}`}>
              <mesh position={[rx, 0.68, rz]}><boxGeometry args={[0.2, 1.0, 0.2]} /><meshStandardMaterial color="#7c5636" /></mesh>
              <mesh position={[rx, -0.55, rz]}><cylinderGeometry args={[0.16, 0.16, 1.6, 7]} /><meshStandardMaterial color="#5c4028" /></mesh>
            </React.Fragment>
          ))
        )}
      </group>

      {/* ---- REAL SLOPING BEACH + GLSL ANIMATED OCEAN (real sun reflections, zero covered water!) ---- */}
      <RealisticOcean
        lighting={lighting}
        quality={quality}
        beachStartZ={BEACH_START_Z}
        waterY={OCEAN_WATER_Y}
        sunPos={sunPos}
      />

      {/* Beach Umbrellas seated cleanly on the gentle sloped golden beach */}
      {BEACH_UMBRELLAS.map(([bx, bz, col, tilt], i) => (
        <BeachUmbrella key={i} pos={[bx, bz]} color={col} tilt={tilt} y={-0.5} />
      ))}

      {/* Realistic Sailing Yachts moored cleanly outside the grand cruise ship loop */}
      <group ref={boatsRef}>
        <RealisticYacht position={[-142, -0.74, -138]} rotY={0.35} stripeColor="#0284c7" scale={1.15} />
        <RealisticYacht position={[0, -0.74, -214]} rotY={-0.28} stripeColor="#0f766e" scale={1.25} />
        <RealisticYacht position={[142, -0.74, -142]} rotY={2.72} stripeColor="#1e3a8a" scale={1.1} />
      </group>
      {/* Luxury Coastal Cruise Ship gliding smoothly in a grand 224m×92m continuous round-trip loop */}
      <group ref={motorboatRef} position={[112, -0.72, -148]}>
        <RealisticCruiseShip evening={isEvening} />
      </group>

      {/* ---- 4-LANE SOUTH MAIN COASTAL AVENUE (Z = 39.0, 16.8m wide: 30.6..47.4, zero parked cars!) ---- */}
      <mesh position={[0, gY + 0.03, SOUTH_AVE_Z]} receiveShadow>
        <boxGeometry args={[380, 0.06, SOUTH_HALF_W * 2]} />
        <meshStandardMaterial map={asphaltTex} roughness={0.86} />
      </mesh>
      {/* Solid white outer shoulder edge lines */}
      {[SOUTH_AVE_Z - 7.8, SOUTH_AVE_Z + 7.8].map((ez) => (
        <mesh key={ez} position={[0, roadTopY + 0.008, ez]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[380, 0.18]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
      ))}
      {/* Raised landscaped central median dividing 2 Eastbound & 2 Westbound lanes */}
      {southMedianSegments.map(([mx, mw]) => (
        <group key={`sm-${mx}`} position={[mx, gY + 0.09, SOUTH_AVE_Z]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[mw, 0.14, 1.2]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <boxGeometry args={[Math.max(0.5, mw - 0.6), 0.24, 0.72]} />
            <meshStandardMaterial color="#3f8342" roughness={0.9} />
          </mesh>
        </group>
      ))}
      {/* South Ave North & South concrete sidewalks (split cleanly at cross streets & driveways!) */}
      {southNorthSegments.map(([cx, w]) => (
        <mesh key={`sn-${cx}`} position={[cx, gY + 0.075, 29.6]} receiveShadow>
          <boxGeometry args={[w, 0.08, 2.0]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
        </mesh>
      ))}
      {eastWestFullSplit.map(([cx, w]) => (
        <mesh key={`ss-${cx}`} position={[cx, gY + 0.075, 48.4]} receiveShadow>
          <boxGeometry args={[w, 0.08, 2.0]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
        </mesh>
      ))}

      {/* ---- 4-LANE NORTH WATERFRONT BEACH ROAD (Z = -36.4, 14.4m wide: -43.6..-29.2) ---- */}
      <mesh position={[0, gY + 0.03, NORTH_RD_Z]} receiveShadow>
        <boxGeometry args={[380, 0.06, NORTH_HALF_W * 2]} />
        <meshStandardMaterial map={asphaltTex} roughness={0.86} />
      </mesh>
      {[NORTH_RD_Z - 6.7, NORTH_RD_Z + 6.7].map((ez) => (
        <mesh key={ez} position={[0, roadTopY + 0.008, ez]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[380, 0.16]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
      ))}
      {/* Double-yellow center divider skipping T-junctions */}
      {eastWestFullSplit.map(([cx, w]) => (
        <React.Fragment key={`ny-${cx}`}>
          <mesh position={[cx, roadTopY + 0.008, NORTH_RD_Z - 0.16]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w, 0.14]} /><meshBasicMaterial color="#facc15" /></mesh>
          <mesh position={[cx, roadTopY + 0.008, NORTH_RD_Z + 0.16]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w, 0.14]} /><meshBasicMaterial color="#facc15" /></mesh>
        </React.Fragment>
      ))}
      {/* Continuous waterfront seawall promenade sidewalk */}
      <mesh position={[0, gY + 0.075, -44.9]} receiveShadow><boxGeometry args={[380, 0.08, 2.6]} /><meshStandardMaterial color="#d6d3cb" roughness={0.82} /></mesh>
      {/* South sidewalk of Beach Road (split around X = ±56!) */}
      {eastWestFullSplit.map(([cx, w]) => (
        <mesh key={`ns-${cx}`} position={[cx, gY + 0.075, -28.2]} receiveShadow>
          <boxGeometry args={[w, 0.08, 2.0]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
        </mesh>
      ))}

      {/* Dashed white lane dividers on BOTH 4-lane East-West avenues (skipping intersection boxes!) */}
      {[-150, -132, -114, -96, -78, -36, -18, 0, 18, 36, 78, 96, 114, 132, 150].map((dx) => (
        <React.Fragment key={`dl-${dx}`}>
          <mesh position={[dx, roadTopY + 0.008, 34.5]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[6.0, 0.18]} /><meshBasicMaterial color="#f8fafc" /></mesh>
          <mesh position={[dx, roadTopY + 0.008, 43.5]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[6.0, 0.18]} /><meshBasicMaterial color="#f8fafc" /></mesh>
          <mesh position={[dx, roadTopY + 0.008, -40.0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[6.0, 0.16]} /><meshBasicMaterial color="#f8fafc" /></mesh>
          <mesh position={[dx, roadTopY + 0.008, -32.8]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[6.0, 0.16]} /><meshBasicMaterial color="#f8fafc" /></mesh>
        </React.Fragment>
      ))}

      {/* ---- TWO CONNECTED 4-LANE NORTH–SOUTH CROSS STREETS (X = -56 and X = +56) ---- */}
      {[-CROSS_X, CROSS_X].map((rx) => (
        <group key={rx}>
          <mesh position={[rx, gY + 0.034, 43.2]} receiveShadow>
            <boxGeometry args={[HALF_NS * 2, 0.062, 173.6]} />
            <meshStandardMaterial map={asphaltTex} roughness={0.86} />
          </mesh>
          {/* Pedestrian sidewalks connecting Beach Rd (-27.2) to South Ave (+28.6) */}
          <mesh position={[rx - HALF_NS - 0.9, gY + 0.075, 0.7]} receiveShadow><boxGeometry args={[1.8, 0.08, 55.8]} /><meshStandardMaterial color="#cbd5e1" roughness={0.82} /></mesh>
          <mesh position={[rx + HALF_NS + 0.9, gY + 0.075, 0.7]} receiveShadow><boxGeometry args={[1.8, 0.08, 55.8]} /><meshStandardMaterial color="#cbd5e1" roughness={0.82} /></mesh>

          {/* Double-yellow N-S center line on mid-block & South stretch */}
          {[[-27.2, 30.6], [47.4, 128]].map(([z1, z2], si) => {
            const len = z2 - z1;
            const cz = (z1 + z2) / 2;
            return (
              <React.Fragment key={si}>
                <mesh position={[rx - 0.15, roadTopY + 0.012, cz]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.14, len]} /><meshBasicMaterial color="#facc15" /></mesh>
                <mesh position={[rx + 0.15, roadTopY + 0.012, cz]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.14, len]} /><meshBasicMaterial color="#facc15" /></mesh>
              </React.Fragment>
            );
          })}
          {/* Dashed N-S lane dividers */}
          {[-20, -6, 8, 22, 56, 72, 88, 104].map((dz) => (
            <React.Fragment key={`nsd-${dz}`}>
              <mesh position={[rx - 3.4, roadTopY + 0.012, dz]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.16, 5.2]} /><meshBasicMaterial color="#f8fafc" /></mesh>
              <mesh position={[rx + 3.4, roadTopY + 0.012, dz]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.16, 5.2]} /><meshBasicMaterial color="#f8fafc" /></mesh>
            </React.Fragment>
          ))}

          {/* Zebra crosswalks & solid white stop bars at BOTH South 4-way & North T-junction */}
          {[-28.2, 29.6, 48.4].map((cz) => (
            <group key={`xw-${cz}`}>
              {[-5.0, -3.3, -1.6, 0, 1.6, 3.3, 5.0].map((ox) => (
                <mesh key={ox} position={[rx + ox, roadTopY + 0.014, cz]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[0.92, 1.9]} />
                  <meshBasicMaterial color="#f8fafc" />
                </mesh>
              ))}
            </group>
          ))}
          {[SOUTH_AVE_Z, NORTH_RD_Z].map((rz) => (
            <React.Fragment key={`xwe-${rz}`}>
              {[-HALF_NS - 1.0, HALF_NS + 1.0].map((ox) => (
                <group key={ox}>
                  {[-5.5, -3.6, -1.8, 0, 1.8, 3.6, 5.5].map((oz) => (
                    <mesh key={oz} position={[rx + ox, roadTopY + 0.014, rz + oz]} rotation={[-Math.PI / 2, 0, 0]}>
                      <planeGeometry args={[1.9, 0.92]} />
                      <meshBasicMaterial color="#f8fafc" />
                    </mesh>
                  ))}
                </group>
              ))}
            </React.Fragment>
          ))}

          {/* Solid white traffic-light STOP BARS approaching each intersection */}
          <mesh position={[rx - HALF_NS - 3.6, roadTopY + 0.013, SOUTH_AVE_Z + 4.4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.55, 7.6]} /><meshBasicMaterial color="#f8fafc" /></mesh>
          <mesh position={[rx + HALF_NS + 3.6, roadTopY + 0.013, SOUTH_AVE_Z - 4.4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.55, 7.6]} /><meshBasicMaterial color="#f8fafc" /></mesh>
          <mesh position={[rx - HALF_NS - 3.6, roadTopY + 0.013, NORTH_RD_Z + 3.6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.55, 6.6]} /><meshBasicMaterial color="#f8fafc" /></mesh>
          <mesh position={[rx + HALF_NS + 3.6, roadTopY + 0.013, NORTH_RD_Z - 3.6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.55, 6.6]} /><meshBasicMaterial color="#f8fafc" /></mesh>
          <mesh position={[rx + 3.4, roadTopY + 0.013, NORTH_RD_Z + NORTH_HALF_W + 2.8]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[6.4, 0.55]} /><meshBasicMaterial color="#f8fafc" /></mesh>
          <mesh position={[rx + 3.4, roadTopY + 0.013, SOUTH_AVE_Z + SOUTH_HALF_W + 3.0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[6.4, 0.55]} /><meshBasicMaterial color="#f8fafc" /></mesh>
          <mesh position={[rx - 3.4, roadTopY + 0.013, SOUTH_AVE_Z - SOUTH_HALF_W - 3.0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[6.4, 0.55]} /><meshBasicMaterial color="#f8fafc" /></mesh>
        </group>
      ))}

      {/* ---- LIVE SYNCHRONIZED TRAFFIC SIGNALS AT ALL 4 INTERSECTIONS ---- */}
      <IntersectionTrafficSignals center={[-CROSS_X, SOUTH_AVE_Z]} groundY={gY} halfNS={HALF_NS} halfEW={SOUTH_HALF_W} />
      <IntersectionTrafficSignals center={[CROSS_X, SOUTH_AVE_Z]} groundY={gY} halfNS={HALF_NS} halfEW={SOUTH_HALF_W} />
      <IntersectionTrafficSignals center={[-CROSS_X, NORTH_RD_Z]} groundY={gY} halfNS={HALF_NS} halfEW={NORTH_HALF_W} tJunction />
      <IntersectionTrafficSignals center={[CROSS_X, NORTH_RD_Z]} groundY={gY} halfNS={HALF_NS} halfEW={NORTH_HALF_W} tJunction />

      {/* ---- LIVE CRUISING TRAFFIC (respecting red lights on the 4-lane roads!) ---- */}
      <LiveMovingTraffic roadY={roadTopY + 0.005} evening={isEvening} quality={quality} />

      {/* ---- DEDICATED OFF-ROAD CAMPUS PARKING LOT (Cars, Motorbikes & Bicycles!) ---- */}
      <group>
        {/* Main paved asphalt parking deck: X = -47.4..-32.1, Z = -14.0..+28.6 */}
        <mesh position={[-39.75, gY + 0.032, 7.3]} receiveShadow>
          <boxGeometry args={[15.3, 0.06, 42.6]} />
          <meshStandardMaterial map={asphaltTex} roughness={0.88} />
        </mesh>
        {/* Connecting driveway apron cleanly entering from South Avenue (X = -43.2..-35.6, Z = 28.6..30.6) */}
        <mesh position={[-39.4, gY + 0.031, 29.6]} receiveShadow>
          <boxGeometry args={[7.6, 0.058, 2.0]} />
          <meshStandardMaterial map={asphaltTex} roughness={0.88} />
        </mesh>
        {/* Entry yellow divider stripe */}
        <mesh position={[-39.4, lotTopY + 0.005, 28.2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.16, 4.4]} /><meshBasicMaterial color="#facc15" /></mesh>
        {/* Low perimeter hedge borders & curbs framing the parking lot cleanly */}
        <mesh position={[-39.75, gY + 0.16, -14.2]}><boxGeometry args={[15.4, 0.24, 0.42]} /><meshStandardMaterial color="#cbd5e1" roughness={0.8} /></mesh>
        <mesh position={[-39.75, gY + 0.36, -14.2]}><boxGeometry args={[14.6, 0.38, 0.36]} /><meshStandardMaterial color="#3b7d39" roughness={0.9} /></mesh>
        <mesh position={[-47.2, gY + 0.16, 7.3]}><boxGeometry args={[0.38, 0.24, 42.4]} /><meshStandardMaterial color="#cbd5e1" roughness={0.8} /></mesh>
        <mesh position={[-32.25, gY + 0.16, 5.2]}><boxGeometry args={[0.38, 0.24, 38.2]} /><meshStandardMaterial color="#cbd5e1" roughness={0.8} /></mesh>

        {/* Illuminated "P  STAFF & VISITOR PARKING" monument sign */}
        <group position={[-44.8, gY + 0.06, 26.6]}>
          <mesh position={[0, 1.0, 0]} castShadow><boxGeometry args={[2.5, 1.9, 0.24]} /><meshStandardMaterial color="#1e293b" roughness={0.42} /></mesh>
          <mesh position={[-0.78, 1.25, 0.13]}><planeGeometry args={[0.68, 0.68]} /><meshStandardMaterial color="#0284c7" emissive="#0ea5e9" emissiveIntensity={0.4} /></mesh>
          <Text position={[-0.78, 1.25, 0.145]} fontSize={0.46} color="#ffffff" anchorX="center" anchorY="middle">P</Text>
          <Text position={[0.35, 1.38, 0.145]} fontSize={0.18} color="#f8fafc" anchorX="center" anchorY="middle">STAFF &amp;</Text>
          <Text position={[0.35, 1.12, 0.145]} fontSize={0.18} color="#7dd3fc" anchorX="center" anchorY="middle">VISITOR</Text>
          <Text position={[0, 0.62, 0.145]} fontSize={0.15} color="#cbd5e1" anchorX="center" anchorY="middle">CARS • BIKES • EV</Text>
        </group>

        {/* 8 Perpendicular Car Parking Stalls (white dividers + wheel stops + accessible & EV pads!) */}
        {[22.8, 19.6, 16.4, 13.2, 10.0, 6.8, 3.6, 0.4, -2.8].map((sz) => (
          <mesh key={sz} position={[-43.55, lotTopY + 0.004, sz]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[6.4, 0.14]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
        ))}
        {/* Accessible blue bay tint (Z = 21.2) */}
        <mesh position={[-43.55, lotTopY + 0.003, 21.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6.3, 3.04]} />
          <meshBasicMaterial color="#0284c7" transparent opacity={0.34} />
        </mesh>
        {/* EV Charging Stall green outline + Pedestal Charger (Z = 18.0) */}
        <mesh position={[-43.55, lotTopY + 0.003, 18.0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6.3, 3.04]} />
          <meshBasicMaterial color="#10b981" transparent opacity={0.28} />
        </mesh>
        <group position={[-46.65, lotTopY, 18.0]}>
          <mesh position={[0, 0.68, 0]} castShadow><boxGeometry args={[0.38, 1.36, 0.36]} /><meshStandardMaterial color="#f8fafc" roughness={0.4} /></mesh>
          <mesh position={[0.2, 0.92, 0]}><boxGeometry args={[0.04, 0.34, 0.24]} /><meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.4} /></mesh>
        </group>

        {/* Concrete wheel stops in every car stall */}
        {LOT_CARS.map((c) => (
          <mesh key={`ws-${c.z}`} position={[-45.85, lotTopY + 0.075, c.z]} castShadow>
            <boxGeometry args={[0.2, 0.15, 1.75]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
          </mesh>
        ))}
        {/* Realistic Parked Cars inside dedicated stalls */}
        {LOT_CARS.map((c) => (
          <RealisticCar
            key={`car-${c.z}`}
            position={[-43.3, lotTopY, c.z]}
            rotY={Math.PI / 2}
            color={c.color}
            variant={c.variant}
            evening={isEvening}
          />
        ))}

        {/* Dedicated Motorcycle / Motorbike Bay (Z = -8.6..-3.4) */}
        <mesh position={[-43.55, lotTopY + 0.003, -6.0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6.2, 5.0]} />
          <meshBasicMaterial color="#eab308" transparent opacity={0.22} />
        </mesh>
        {[-3.4, -4.8, -6.0, -7.2, -8.6].map((mz) => (
          <mesh key={mz} position={[-43.55, lotTopY + 0.004, mz]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[6.2, 0.1]} />
            <meshBasicMaterial color="#facc15" />
          </mesh>
        ))}
        <Text position={[-40.75, lotTopY + 0.015, -6.0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} fontSize={0.55} color="#facc15" anchorX="center" anchorY="middle">
          MOTORBIKES
        </Text>
        {LOT_MOTORCYCLES.map((m) => (
          <RealisticMotorcycle key={`moto-${m.z}`} position={[-43.7, lotTopY, m.z]} rotY={Math.PI / 2 - 0.18} color={m.color} />
        ))}

        {/* Dedicated Covered Bicycle Rack Shelter (Z = -13.4..-9.4) */}
        <group position={[-43.6, lotTopY, -11.45]}>
          {/* Steel canopy posts + translucent glass/polycarbonate roof */}
          {[[-2.6, -1.55], [2.6, -1.55], [-2.6, 1.55], [2.6, 1.55]].map(([px, pz], i) => (
            <mesh key={i} position={[px, 1.05, pz]} castShadow>
              <cylinderGeometry args={[0.055, 0.055, 2.1, 8]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
            </mesh>
          ))}
          <mesh position={[0, 2.15, 0]} rotation={[0.06, 0, 0]} castShadow>
            <boxGeometry args={[5.8, 0.08, 3.6]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.32} roughness={0.14} metalness={0.45} depthWrite={false} />
          </mesh>
          <mesh position={[0, 2.12, -1.78]}><boxGeometry args={[5.85, 0.12, 0.08]} /><meshStandardMaterial color="#1e293b" metalness={0.6} /></mesh>
          <mesh position={[0, 2.12, 1.78]}><boxGeometry args={[5.85, 0.12, 0.08]} /><meshStandardMaterial color="#1e293b" metalness={0.6} /></mesh>
          {/* Stainless U-rack hoops */}
          {[-1.7, -0.85, 0, 0.85, 1.7].map((rz) => (
            <mesh key={rz} position={[-0.25, 0.42, rz]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.38, 0.025, 6, 16, Math.PI]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.22} />
            </mesh>
          ))}
        </group>
        {LOT_BICYCLES.map((b) => (
          <RealisticBicycle key={`bike-${b.z}`} position={[-43.4, lotTopY, b.z]} rotY={Math.PI / 2} color={b.color} />
        ))}

        {/* Parking lot ambient pole lights */}
        <StreetLamp position={[-33.0, lotTopY, 22.0]} rotY={-Math.PI / 2} lit={lampsLit} />
        <StreetLamp position={[-33.0, lotTopY, 2.0]} rotY={-Math.PI / 2} lit={lampsLit} />
      </group>

      {/* Main Executive Campus Entry Apron (strictly pedestrian/drop-off plaza link, ZERO parked cars!) */}
      <mesh position={[0, gY + 0.032, 28.05]} receiveShadow>
        <boxGeometry args={[11.2, 0.056, 5.1]} />
        <meshStandardMaterial color="#d9d4c9" roughness={0.78} />
      </mesh>
      {[-3, -1.5, 0, 1.5, 3].map((cx) => (
        <mesh key={cx} position={[cx, roadTopY + 0.011, 29.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.9, 1.9]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
      ))}

      {/* Streetlamps lining both 4-lane avenues */}
      {[-34, -14, 14, 34].map((lx) => (
        <React.Fragment key={lx}>
          <StreetLamp position={[lx, gY + 0.08, 29.4]} rotY={0} lit={lampsLit} />
          <StreetLamp position={[lx, gY + 0.08, 48.6]} rotY={Math.PI} lit={lampsLit} />
          <StreetLamp position={[lx, gY + 0.08, -44.8]} rotY={0} lit={lampsLit} />
        </React.Fragment>
      ))}

      {/* ---- SOLID RAISED TRAVERTINE STONE PLAZA TERRACE ---- */}
      <mesh position={[0, (gY + pY) / 2, 1.5]} receiveShadow>
        <boxGeometry args={[64, pY - gY + 0.06, 48]} />
        <meshStandardMaterial map={plazaTex} roughness={0.8} />
      </mesh>
      {/* Non-overlapping Wooden Patio Decks */}
      <mesh position={[34.86, gY + 0.05, 1.52]} receiveShadow>
        <boxGeometry args={[5.64, 0.14, 47.96]} />
        <meshStandardMaterial color="#c29a6c" roughness={0.76} />
      </mesh>
      <mesh position={[2.84, gY + 0.05, -24.71]} receiveShadow>
        <boxGeometry args={[69.68, 0.14, 4.38]} />
        <meshStandardMaterial color="#c29a6c" roughness={0.76} />
      </mesh>

      {/* Non-overlapping entrance steps */}
      <mesh position={[0, -0.17, 21.67]} receiveShadow><boxGeometry args={[9.4, 0.12, 1.5]} /><meshStandardMaterial color="#d9d4c9" roughness={0.76} /></mesh>
      <mesh position={[0, -0.125, 20.16]} receiveShadow><boxGeometry args={[9.4, 0.21, 1.48]} /><meshStandardMaterial color="#e5e0d5" roughness={0.72} /></mesh>
      <mesh position={[0, -0.008, 20.16]}><boxGeometry args={[4.6, 0.016, 0.88]} /><meshStandardMaterial color="#334155" roughness={0.95} polygonOffset polygonOffsetFactor={-1} /></mesh>

      {/* Courtyard Reflecting Pool */}
      <group position={[-8.8, pY, 23.6]}>
        <mesh position={[0, 0.2, 0]}><boxGeometry args={[8.4, 0.4, 3.8]} /><meshStandardMaterial color="#cbc6bb" roughness={0.68} /></mesh>
        <mesh position={[0, 0.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[7.7, 3.1]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#38bdf8" emissiveIntensity={0.28} roughness={0.08} metalness={0.3} />
        </mesh>
      </group>

      {/* Executive Outdoor Monument Sign */}
      <group position={[8.6, pY, 24.4]}>
        <mesh position={[0, 0.9, 0]}><boxGeometry args={[5.8, 1.5, 0.36]} /><meshStandardMaterial color="#334155" metalness={0.55} roughness={0.35} /></mesh>
        <mesh position={[0, 0.9, 0.04]}><boxGeometry args={[5.5, 1.24, 0.32]} /><meshStandardMaterial color="#1e293b" roughness={0.42} /></mesh>
        <mesh position={[0, 0.14, 0]}><boxGeometry args={[6.1, 0.28, 0.68]} /><meshStandardMaterial color="#cbd5e1" roughness={0.65} /></mesh>
        <mesh position={[0, 0.3, 0.2]}><boxGeometry args={[4.6, 0.04, 0.04]} /><meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.1} /></mesh>
        <Text position={[0, 1.02, 0.22]} fontSize={0.42} color="#f8fafc" anchorX="center" anchorY="middle">OneSoftwareOffice</Text>
        <Text position={[0, 0.62, 0.22]} fontSize={0.14} color="#7dd3fc" anchorX="center" anchorY="middle">COASTAL AI SOFTWARE CAMPUS</Text>
      </group>

      {/* Outdoor Cafe Patio Tables */}
      <group position={[30.8, pY, -1.5]}>
        {[-3.6, 0.4, 4.4].map((tz, i) => (
          <group key={i} position={[0, 0.06, tz]}>
            <mesh position={[0, 0.72, 0]}><cylinderGeometry args={[0.75, 0.75, 0.06, 12]} /><meshStandardMaterial color="#f8fafc" /></mesh>
            <mesh position={[0, 0.36, 0]}><cylinderGeometry args={[0.06, 0.22, 0.72, 8]} /><meshStandardMaterial color="#334155" /></mesh>
            <mesh position={[0, 1.45, 0]}><cylinderGeometry args={[0.035, 0.035, 2.2, 6]} /><meshStandardMaterial color="#475569" /></mesh>
            <mesh position={[0, 2.5, 0]}><coneGeometry args={[1.38, 0.48, 8]} /><meshStandardMaterial color={i % 2 === 0 ? '#0284c7' : '#f59e0b'} roughness={0.7} /></mesh>
          </group>
        ))}
      </group>

      {/* Pathway lighting bollards */}
      {[[-6.6, 22.8], [6.6, 22.8], [-6.6, 26.8], [6.6, 26.8]].map(([bx, bz], i) => (
        <group key={i} position={[bx, pY, bz]}>
          <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.1, 0.12, 0.84, 8]} /><meshStandardMaterial color="#1e293b" /></mesh>
          <mesh position={[0, 0.82, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.14, 8]} />
            <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={lampsLit ? 2.4 : 0.2} />
          </mesh>
        </group>
      ))}

      {/* Natural Coastal Trees & Palms */}
      {PALM_POSITIONS.map(([x, , z, s, tilt, ry], i) => (
        <PalmTree key={i} position={[x, gY, z]} scale={s} tilt={tilt} rotY={ry} />
      ))}
      {PARK_TREES.map(([tx, tz, s, sh], i) => (
        <ShadeTree key={i} position={[tx, gY, tz]} scale={s} shade={sh} />
      ))}

      {/* ---- REALISTIC MULTI-TIER COASTAL CITY ARCHITECTURE ---- */}
      <group>
        {NEIGHBOR_BUILDINGS.map((b, i) => (
          <RealisticBuilding
            key={i}
            position={b.pos}
            width={b.size[0]}
            height={b.size[1]}
            depth={b.size[2]}
            style={b.style}
            accent={b.accent}
            wallColor={b.wallColor}
            windowTex={towerTex}
            isEvening={isEvening}
            groundY={gY}
          />
        ))}
      </group>
    </group>
  );
};
