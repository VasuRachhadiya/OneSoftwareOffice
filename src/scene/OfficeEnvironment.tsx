import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { OFFICE_BOUNDS } from '../data/rooms';
import type { GraphicsQuality } from '../types/office';
import type { LightingProfile } from '../utils/timeLighting';
import {
  getAsphaltTexture,
  getBeachSandTexture,
  getGrassTexture,
  getOceanTexture,
  getPlazaStoneTexture,
  getTowerWindowsTexture,
} from './textures';

interface OfficeEnvironmentProps {
  lighting: LightingProfile;
  quality: GraphicsQuality;
}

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

/** Natural multi-tiered park shade tree for realistic civic greenways */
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

/** Coastal streetlamp along every connected road */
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
    <mesh position={[0, 5.15, 0.55]} rotation={[0, 0, 0]}>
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
  // Waterfront Seawall Promenade (North beach overlook)
  [-38, 0, -40.2, 1.15, 0.16, 0.5],
  [-24, 0, -40.4, 1.22, 0.14, 1.8],
  [-10, 0, -40.2, 1.12, 0.16, 0.9],
  [10, 0, -40.4, 1.2, 0.15, 2.6],
  [24, 0, -40.2, 1.15, 0.16, 3.2],
  [38, 0, -40.4, 1.18, 0.14, 1.1],
  // Beach edge palms
  [-30, 0, -48.5, 1.12, 0.2, 0.4],
  [26, 0, -49.0, 1.2, 0.18, 2.3],
  // South Avenue sidewalks
  [-34, 0, 30.2, 1.08, 0.1, 0.8],
  [-18, 0, 30.2, 1.14, 0.12, 2.1],
  [18, 0, 30.2, 1.12, 0.12, 1.4],
  [34, 0, 30.2, 1.1, 0.1, 3.6],
];

const PARK_TREES: Array<[number, number, number, number]> = [
  [-36.5, -18, 1.1, 0],
  [-36.8, -2, 1.2, 1],
  [-36.8, 25.8, 1.02, 2],
  [37.2, -16, 1.15, 1],
  [37.8, 2, 1.18, 0],
  [37.2, 16, 1.05, 2],
  [-58, -14, 1.35, 0],
  [-56, 18, 1.28, 2],
  [58, -12, 1.32, 1],
  [57, 16, 1.25, 0],
  [-30, 48, 1.25, 1],
  [-8, 48.5, 1.3, 0],
  [16, 48.2, 1.22, 2],
  [36, 48.5, 1.28, 1],
];

const BEACH_UMBRELLAS: Array<[number, number, string, number]> = [
  [-36, -56, '#0ea5e9', 0.18],
  [-22, -58, '#f43f5e', -0.15],
  [-8, -55, '#f59e0b', 0.16],
  [22, -56, '#14b8a6', -0.18],
  [36, -58, '#f97316', 0.14],
];

const SAILBOATS: Array<[number, number, number]> = [
  [-58, -96, 0.6],
  [-12, -112, -0.4],
  [32, -104, 1.8],
  [74, -98, 2.2],
];

/** Realistic neighboring coastal city district buildings (across the connected West/East/South streets!) */
const NEIGHBOR_BUILDINGS: Array<[number, number, number, number, number, string]> = [
  // West block (beyond X = -46 cross street)
  [-74, -10, 26, 18, 22, '#cbd5e1'],
  [-74, 18, 24, 12, 18, '#e2e8f0'],
  [-78, 66, 28, 26, 24, '#94a3b8'],
  // East block (beyond X = +46 cross street)
  [74, -12, 26, 16, 22, '#e2e8f0'],
  [76, 18, 24, 22, 20, '#cbd5e1'],
  [78, 68, 30, 30, 24, '#94a3b8'],
  // South coastal city skyline (beyond South Avenue Z = +36.5!)
  [-34, 72, 22, 34, 20, '#94a3b8'],
  [-4, 78, 24, 48, 22, '#cbd5e1'],
  [28, 74, 22, 40, 20, '#94a3b8'],
  [-54, 108, 26, 62, 22, '#64748b'],
  [-14, 114, 26, 76, 22, '#94a3b8'],
  [22, 110, 24, 68, 22, '#64748b'],
  [60, 106, 28, 56, 22, '#94a3b8'],
];

const CLOUDS: Array<[number, number, number, number]> = [
  [-62, 38, -78, 1.7],
  [18, 42, -92, 2.0],
  [72, 36, -42, 1.5],
  [-72, 38, 18, 1.55],
  [12, 46, 52, 1.7],
];

const PARKED_CARS: Array<[number, number, string, number]> = [
  [-24, 33.8, '#e2e8f0', 0],
  [-18.5, 33.8, '#1d4ed8', 0],
  [-13, 33.8, '#0f766e', 0],
  [13, 33.8, '#334155', Math.PI],
  [18.5, 33.8, '#dc2626', Math.PI],
  // Cars parked cleanly inside West campus side bay (East of X = -40.8 curb)
  [-37.8, 18.2, '#475569', Math.PI / 2],
  [-37.8, 13.4, '#f8fafc', Math.PI / 2],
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

const Sailboat: React.FC<{ position: [number, number, number]; rotY: number }> = ({ position, rotY }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.35, 0]} scale={[1.1, 0.7, 2.3]}>
      <sphereGeometry args={[1.4, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.4} />
    </mesh>
    <mesh position={[0, 2.8, -0.2]}><cylinderGeometry args={[0.07, 0.08, 5.2, 6]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
    <mesh position={[0, 3.1, 0.95]} rotation={[0, Math.PI / 2, 0]}><coneGeometry args={[1.95, 4.4, 3]} /><meshStandardMaterial color="#ffffff" roughness={0.7} /></mesh>
  </group>
);

const ParkedCar: React.FC<{ position: [number, number]; color: string; rotY: number; evening: boolean }> = ({
  position,
  color,
  rotY,
  evening,
}) => (
  <group position={[position[0], OFFICE_BOUNDS.grassY + 0.06, position[1]]} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.42, 0]}><boxGeometry args={[1.95, 0.56, 4.2]} /><meshStandardMaterial color={color} metalness={0.55} roughness={0.28} /></mesh>
    <mesh position={[0, 0.88, -0.18]}><boxGeometry args={[1.68, 0.48, 2.25]} /><meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.18} /></mesh>
    {[[-0.9, -1.28], [0.9, -1.28], [-0.9, 1.28], [0.9, 1.28]].map(([wx, wz], i) => (
      <mesh key={i} position={[wx, 0.28, wz]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.28, 0.28, 0.24, 10]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
    ))}
    <mesh position={[-0.6, 0.46, 2.11]}><boxGeometry args={[0.4, 0.14, 0.04]} /><meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={evening ? 1.5 : 0.15} /></mesh>
    <mesh position={[0.6, 0.46, 2.11]}><boxGeometry args={[0.4, 0.14, 0.04]} /><meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={evening ? 1.5 : 0.15} /></mesh>
  </group>
);

export const OfficeEnvironment: React.FC<OfficeEnvironmentProps> = ({ lighting, quality }) => {
  const cloudsRef = useRef<THREE.Group>(null);
  const boatsRef = useRef<THREE.Group>(null);
  const foamRef = useRef<THREE.Mesh>(null);
  const shadowSize = quality === 'ultra' ? 2048 : quality === 'balanced' ? 1024 : 512;
  const isEvening = lighting.effectiveMode === 'evening';
  const isGolden = lighting.effectiveMode === 'golden';
  const lampsLit = isEvening || isGolden;

  const grassTex = useMemo(() => getGrassTexture(), []);
  const sandTex = useMemo(() => getBeachSandTexture(), []);
  const oceanTex = useMemo(() => getOceanTexture(lighting.effectiveMode), [lighting.effectiveMode]);
  const plazaTex = useMemo(() => getPlazaStoneTexture(), []);
  const asphaltTex = useMemo(() => getAsphaltTexture(), []);
  const towerTex = useMemo(() => getTowerWindowsTexture(isEvening), [isEvening]);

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
    oceanTex.offset.x += delta * 0.012;
    oceanTex.offset.y += delta * 0.008;
    if (cloudsRef.current) {
      cloudsRef.current.children.forEach((child, idx) => {
        child.position.x += delta * (0.38 + idx * 0.08);
        if (child.position.x > 115) child.position.x = -115;
      });
    }
    if (boatsRef.current) {
      boatsRef.current.children.forEach((boat, idx) => {
        boat.rotation.z = Math.sin(t * 0.85 + idx * 1.4) * 0.04;
        boat.position.y = -0.82 + Math.sin(t * 1.05 + idx) * 0.08;
      });
    }
    if (foamRef.current) {
      foamRef.current.position.z = -70.0 + Math.sin(t * 0.85) * 1.3;
    }
  });

  const gY = OFFICE_BOUNDS.grassY; // -0.38 solid continental land level
  const pY = OFFICE_BOUNDS.plazaY; // -0.26 raised travertine stone plaza

  return (
    <group>
      <fog attach="fog" args={[lighting.fogColor, lighting.fogNear + 34, lighting.fogFar + 140]} />

      {/* Coastal Sky Dome */}
      <mesh material={skyMaterial}>
        <sphereGeometry args={[260, 28, 16]} />
      </mesh>

      {/* Sun / Moon over the open North ocean horizon */}
      <mesh position={isEvening ? [-65, 52, -135] : isGolden ? [38, 18, -155] : [48, 76, -125]}>
        <sphereGeometry args={[isEvening ? 4.8 : isGolden ? 9.0 : 6.8, 16, 16]} />
        <meshBasicMaterial color={isEvening ? '#e2e8f0' : isGolden ? '#fde68a' : '#fffbe6'} />
      </mesh>

      {/* Lighting */}
      <ambientLight intensity={lighting.ambientIntensity + 0.08} color="#ffffff" />
      <hemisphereLight args={[lighting.hemiSky, '#9dbd88', lighting.hemiIntensity]} />
      <directionalLight
        position={[34, 42, 28]}
        intensity={lighting.sunIntensity}
        color={lighting.sunColor}
        castShadow={quality !== 'performance'}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-left={-44}
        shadow-camera-right={44}
        shadow-camera-top={36}
        shadow-camera-bottom={-36}
        shadow-camera-near={4}
        shadow-camera-far={135}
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

      {/* ---- SOLID CONTINENTAL LAND (Office HQ sits firmly on dry land: Z = -42 to +200!) ---- */}
      <mesh position={[0, gY - 0.25, 79]} receiveShadow>
        <boxGeometry args={[380, 0.5, 242]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>

      {/* ---- NORTH BEACH STRIP (Strictly far North beyond the waterfront road & seawall: Z = -42..-70!) ---- */}
      <mesh position={[0, gY - 0.28, -56]} receiveShadow>
        <boxGeometry args={[380, 0.48, 28]} />
        <meshStandardMaterial map={sandTex} roughness={0.96} />
      </mesh>
      {/* Stone Coastal Seawall Balustrade separating the green park road from the golden beach */}
      <mesh position={[0, gY + 0.35, -42.0]} castShadow>
        <boxGeometry args={[340, 0.78, 0.55]} />
        <meshStandardMaterial color="#d6d3cb" roughness={0.78} />
      </mesh>
      {/* Timber Coastal Pier extending straight out from the beach into the North ocean */}
      <group position={[10, gY - 0.14, -84]}>
        <mesh position={[0, 0.2, 0]}><boxGeometry args={[6.4, 0.24, 34]} /><meshStandardMaterial color="#a67c52" roughness={0.78} /></mesh>
        {[-2.8, 2.8].map((rx) =>
          [-14, -7, 0, 7, 14].map((rz) => (
            <mesh key={`${rx}-${rz}`} position={[rx, 0.68, rz]}><boxGeometry args={[0.2, 1.0, 0.2]} /><meshStandardMaterial color="#7c5636" /></mesh>
          ))
        )}
      </group>

      {/* ---- SPARKLING NORTH OCEAN (Strictly beyond the sandy beach at Z < -70!) ---- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, gY - 0.42, -160]}>
        <planeGeometry args={[420, 184]} />
        <meshStandardMaterial map={oceanTex} roughness={0.18} metalness={0.32} color={isEvening ? '#38bdf8' : '#ffffff'} />
      </mesh>
      {/* Animated white shoreline wave foam right along Z = -70 */}
      <mesh ref={foamRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, gY - 0.39, -70]}>
        <planeGeometry args={[380, 3.6]} />
        <meshBasicMaterial color="#e0f2fe" transparent opacity={isEvening ? 0.25 : 0.75} />
      </mesh>

      {/* Beach Umbrellas & Sailboats far out in the bay */}
      {BEACH_UMBRELLAS.map(([bx, bz, col, tilt], i) => (
        <BeachUmbrella key={i} pos={[bx, bz]} color={col} tilt={tilt} y={gY - 0.04} />
      ))}
      <group ref={boatsRef}>
        {SAILBOATS.map(([sx, sz, rot], i) => (
          <Sailboat key={i} position={[sx, -0.82, sz]} rotY={rot} />
        ))}
      </group>

      {/* ---- FULLY CONNECTED COASTAL CITY ROAD NETWORK (zero dead-end floating roads!) ---- */}
      {/* 1. South Main Coastal Avenue (continuous East-West X: -170..+170 at Z = +36.5) */}
      <mesh position={[0, gY + 0.03, 36.5]} receiveShadow>
        <boxGeometry args={[340, 0.06, 11.2]} />
        <meshStandardMaterial map={asphaltTex} roughness={0.88} />
      </mesh>
      {/* Raised concrete sidewalks lining South Avenue (split cleanly around X = ±46 cross streets & center driveway!) */}
      {[
        [-110.6, 118.8],
        [-23.2, 35.2],
        [23.2, 35.2],
        [110.6, 118.8],
      ].map(([cx, w]) => (
        <mesh key={`sn-${cx}`} position={[cx, gY + 0.075, 29.9]} receiveShadow>
          <boxGeometry args={[w, 0.08, 2.0]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
        </mesh>
      ))}
      {[
        [-110.6, 118.8],
        [0, 81.6],
        [110.6, 118.8],
      ].map(([cx, w]) => (
        <mesh key={`ss-${cx}`} position={[cx, gY + 0.075, 43.1]} receiveShadow>
          <boxGeometry args={[w, 0.08, 2.0]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
        </mesh>
      ))}

      {/* 2. North Waterfront Beach Road (continuous East-West X: -170..+170 at Z = -34.0) */}
      <mesh position={[0, gY + 0.03, -34.0]} receiveShadow>
        <boxGeometry args={[340, 0.06, 9.6]} />
        <meshStandardMaterial map={asphaltTex} roughness={0.88} />
      </mesh>
      {/* Continuous waterfront promenade sidewalk along seawall (North side of T-junctions) */}
      <mesh position={[0, gY + 0.075, -39.9]} receiveShadow><boxGeometry args={[340, 0.08, 2.2]} /><meshStandardMaterial color="#d6d3cb" roughness={0.82} /></mesh>
      {/* South sidewalk of Beach Road (split cleanly around X = ±46 intersections!) */}
      {[
        [-110.6, 118.8],
        [0, 81.6],
        [110.6, 118.8],
      ].map(([cx, w]) => (
        <mesh key={`ns-${cx}`} position={[cx, gY + 0.075, -28.2]} receiveShadow>
          <boxGeometry args={[w, 0.08, 2.0]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
        </mesh>
      ))}

      {/* 3. TWO Connected North–South Cross Streets (X = -46 and X = +46) forming crisp T-junctions with Beach Road & 4-ways with South Ave! */}
      {[-46, 46].map((rx) => (
        <group key={rx}>
          {/* Continuous road segment from Beach Road North edge (-38.8) straight South into City (+125.5) */}
          <mesh position={[rx, gY + 0.034, 43.35]} receiveShadow>
            <boxGeometry args={[10.4, 0.062, 164.3]} />
            <meshStandardMaterial map={asphaltTex} roughness={0.88} />
          </mesh>
          {/* Pedestrian sidewalks connecting Beach Road (-27.2) to South Avenue (+28.9) along cross streets */}
          <mesh position={[rx - 6.1, gY + 0.075, 0.85]} receiveShadow>
            <boxGeometry args={[1.8, 0.08, 56.1]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
          </mesh>
          {/* Outer sidewalk skips the West side staff parking bay (Z = 9.2..22.8) cleanly */}
          {rx === 46 ? (
            <mesh position={[rx + 6.1, gY + 0.075, 0.85]} receiveShadow>
              <boxGeometry args={[1.8, 0.08, 56.1]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
            </mesh>
          ) : (
            <>
              <mesh position={[rx + 6.1, gY + 0.075, -9.0]} receiveShadow>
                <boxGeometry args={[1.8, 0.08, 36.4]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
              </mesh>
              <mesh position={[rx + 6.1, gY + 0.075, 25.85]} receiveShadow>
                <boxGeometry args={[1.8, 0.08, 6.1]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
              </mesh>
            </>
          )}
          {/* Intersection crosswalk markings cleanly visible at open T-junction & 4-way asphalt */}
          {[-28.2, 29.9, 43.1].map((cz) => (
            <group key={cz}>
              {[-3.2, -1.6, 0, 1.6, 3.2].map((ox) => (
                <mesh key={ox} position={[rx + ox, gY + 0.072, cz]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[0.9, 1.8]} />
                  <meshBasicMaterial color="#f8fafc" />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}

      {/* Road center dashed lane markings (skipping intersection zones cleanly!) */}
      {[-120, -96, -72, -26, -8, 8, 26, 72, 96, 120].map((dx) => (
        <React.Fragment key={dx}>
          <mesh position={[dx, gY + 0.068, 36.5]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[5.5, 0.24]} /><meshBasicMaterial color="#facc15" /></mesh>
          <mesh position={[dx, gY + 0.068, -34.0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[5.5, 0.22]} /><meshBasicMaterial color="#f8fafc" /></mesh>
        </React.Fragment>
      ))}

      {/* 4. Connected Campus Entry Driveway & Side Parking Apron branching directly off South Avenue! */}
      <mesh position={[0, gY + 0.032, 28.2]} receiveShadow>
        <boxGeometry args={[11.2, 0.056, 5.4]} />
        <meshStandardMaterial color="#d9d4c9" roughness={0.78} />
      </mesh>
      {[-3, -1.5, 0, 1.5, 3].map((cx) => (
        <mesh key={cx} position={[cx, gY + 0.069, 29.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.9, 2.0]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
      ))}
      {/* Connected West side staff parking bay branching flush off East curb of West Cross Street (X = -40.8) */}
      <mesh position={[-37.8, gY + 0.031, 16.0]} receiveShadow>
        <boxGeometry args={[5.98, 0.056, 13.6]} />
        <meshStandardMaterial map={asphaltTex} roughness={0.9} />
      </mesh>

      {/* Streetlamps lining connected avenues */}
      {[-32, -16, 16, 32].map((lx) => (
        <React.Fragment key={lx}>
          <StreetLamp position={[lx, gY + 0.08, 30.0]} rotY={0} lit={lampsLit} />
          <StreetLamp position={[lx, gY + 0.08, -39.6]} rotY={0} lit={lampsLit} />
        </React.Fragment>
      ))}

      {PARKED_CARS.map(([cx, cz, col, rot], idx) => (
        <ParkedCar key={idx} position={[cx, cz]} color={col} rotY={rot} evening={isEvening} />
      ))}

      {/* ---- SOLID RAISED TRAVERTINE STONE PLAZA TERRACE ---- */}
      <mesh position={[0, (gY + pY) / 2, 1.5]} receiveShadow>
        <boxGeometry args={[64, pY - gY + 0.06, 48]} />
        <meshStandardMaterial map={plazaTex} roughness={0.8} />
      </mesh>
      {/* Non-overlapping Wooden Patio Decks flanking East & North glass (zero overlap with plaza or sidewalk!) */}
      <mesh position={[34.86, gY + 0.05, 1.52]} receiveShadow>
        <boxGeometry args={[5.64, 0.14, 47.96]} />
        <meshStandardMaterial color="#c29a6c" roughness={0.76} />
      </mesh>
      <mesh position={[2.84, gY + 0.05, -24.71]} receiveShadow>
        <boxGeometry args={[69.68, 0.14, 4.38]} />
        <meshStandardMaterial color="#c29a6c" roughness={0.76} />
      </mesh>

      {/* Non-overlapping architectural entrance steps strictly outside foundation slab (Z >= 19.42) */}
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

      {/* Realistic Neighboring Modern City Blocks & Skyline (on West, East & South land!) */}
      <group>
        {NEIGHBOR_BUILDINGS.map(([x, z, w, h, d, tint], i) => (
          <group key={i} position={[x, gY + h / 2, z]}>
            <mesh>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial
                color={isEvening ? '#cbd5e1' : tint}
                map={towerTex}
                emissiveMap={isEvening ? towerTex : undefined}
                emissive={isEvening ? '#fbbf24' : '#000000'}
                emissiveIntensity={isEvening ? 0.4 : 0}
                roughness={0.5}
              />
            </mesh>
            <mesh position={[0, h / 2 + 0.9, 0]}>
              <boxGeometry args={[w * 0.72, 1.8, d * 0.72]} />
              <meshStandardMaterial color={isEvening ? '#334155' : '#94a3b8'} roughness={0.45} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
