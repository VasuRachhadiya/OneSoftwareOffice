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
  getOceanTexture,
  getPlazaStoneTexture,
  getTowerWindowsTexture,
} from './textures';

interface OfficeEnvironmentProps {
  lighting: LightingProfile;
  quality: GraphicsQuality;
}

/** Graceful swaying palm tree along the beach, boardwalk & boulevard */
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
      {/* Crown of drooping tropical palm fronds */}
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

const PALM_POSITIONS: Array<[number, number, number, number, number, number]> = [
  // Beachfront promenade (East & West & North overlooking the bay!)
  [37.2, 0, -18, 1.1, 0.16, 0.4],
  [37.8, 0, -6, 1.2, 0.14, 1.2],
  [37.4, 0, 6, 1.05, 0.18, 2.1],
  [37.6, 0, 18, 1.15, 0.12, 0.8],
  [-36.8, 0, -18, 1.15, 0.16, 2.6],
  [-37.2, 0, -4, 1.22, 0.14, 1.9],
  [-36.8, 0, 10, 1.08, 0.16, 3.5],
  [-28, 0, -29.5, 1.18, 0.18, 0.2],
  [-14, 0, -30.5, 1.25, 0.14, 2.4],
  [12, 0, -30.2, 1.15, 0.16, 1.1],
  [26, 0, -29.8, 1.22, 0.14, 3.8],
  // South Coastal Boulevard sidewalk
  [-26, 0, 29.2, 1.12, 0.1, 0.5],
  [-14, 0, 29.4, 1.08, 0.12, 2.2],
  [14, 0, 29.4, 1.08, 0.12, 1.7],
  [26, 0, 29.2, 1.14, 0.1, 4.1],
];

const BEACH_UMBRELLAS: Array<[number, number, string, number]> = [
  [44.5, -14, '#0ea5e9', 0.2],
  [45.8, -4, '#f43f5e', -0.18],
  [45.2, 8, '#f59e0b', 0.15],
  [-44.5, -12, '#14b8a6', -0.22],
  [-45.0, 2, '#f97316', 0.16],
  [4, -36.2, '#0284c7', 0.12],
  [-10, -36.8, '#ec4899', -0.15],
  [18, -36.4, '#facc15', 0.18],
];

const SAILBOATS: Array<[number, number, number]> = [
  [-58, -56, 0.6],
  [18, -68, -0.4],
  [66, -34, 2.1],
  [68, 8, 1.5],
  [-68, -12, -0.8],
];

/** Coastal city skyline towers curving gracefully across the distant bay */
const COASTAL_TOWERS: Array<[number, number, number, number, number]> = [
  [-112, -88, 20, 62, 18],
  [-86, -108, 18, 84, 16],
  [-58, -118, 22, 54, 18],
  [-118, -46, 18, 48, 18],
  [-120, 4, 22, 70, 20],
  [-112, 54, 20, 52, 18],
  [84, -104, 20, 74, 18],
  [110, -76, 18, 56, 18],
  [118, -28, 20, 68, 18],
  [114, 34, 22, 58, 18],
  [-62, 92, 22, 46, 18],
  [-28, 98, 20, 64, 18],
  [12, 102, 24, 52, 18],
  [52, 94, 20, 72, 18],
];

const CLOUDS: Array<[number, number, number, number]> = [
  [-56, 36, -52, 1.6],
  [16, 40, -64, 1.9],
  [66, 34, -26, 1.4],
  [-68, 36, 18, 1.5],
  [10, 44, 42, 1.65],
];

const PARKED_CARS: Array<[number, number, string, number]> = [
  [-24, 36.8, '#e2e8f0', 0],
  [-18.5, 36.8, '#1d4ed8', 0],
  [-13, 36.8, '#0f766e', 0],
  [13, 36.8, '#334155', Math.PI],
  [18.5, 36.8, '#dc2626', Math.PI],
];

const BeachUmbrella: React.FC<{ pos: [number, number]; color: string; tilt: number; y: number }> = ({
  pos,
  color,
  tilt,
  y,
}) => (
  <group position={[pos[0], y, pos[1]]}>
    <group rotation={[tilt, 0, tilt * 0.5]}>
      <mesh position={[0, 1.15, 0]}>
        <cylinderGeometry args={[0.04, 0.045, 2.3, 6]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 2.22, 0]}>
        <coneGeometry args={[1.65, 0.58, 8]} />
        <meshStandardMaterial color={color} roughness={0.68} />
      </mesh>
    </group>
    {/* Two wooden beach loungers */}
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
    <mesh position={[0, 2.8, -0.2]}>
      <cylinderGeometry args={[0.07, 0.08, 5.2, 6]} />
      <meshStandardMaterial color="#e2e8f0" />
    </mesh>
    <mesh position={[0, 3.1, 0.95]} rotation={[0, Math.PI / 2, 0]}>
      <coneGeometry args={[1.95, 4.4, 3]} />
      <meshStandardMaterial color="#ffffff" roughness={0.7} />
    </mesh>
  </group>
);

const ParkedCar: React.FC<{ position: [number, number]; color: string; rotY: number; evening: boolean }> = ({
  position,
  color,
  rotY,
  evening,
}) => (
  <group position={[position[0], OFFICE_BOUNDS.grassY + 0.05, position[1]]} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.42, 0]}>
      <boxGeometry args={[1.95, 0.56, 4.2]} />
      <meshStandardMaterial color={color} metalness={0.55} roughness={0.28} />
    </mesh>
    <mesh position={[0, 0.88, -0.18]}>
      <boxGeometry args={[1.68, 0.48, 2.25]} />
      <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.18} />
    </mesh>
    {[
      [-0.9, -1.28],
      [0.9, -1.28],
      [-0.9, 1.28],
      [0.9, 1.28],
    ].map(([wx, wz], i) => (
      <mesh key={i} position={[wx, 0.28, wz]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.28, 0.28, 0.24, 10]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
    ))}
    <mesh position={[-0.6, 0.46, 2.11]}>
      <boxGeometry args={[0.4, 0.14, 0.04]} />
      <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={evening ? 1.5 : 0.15} />
    </mesh>
    <mesh position={[0.6, 0.46, 2.11]}>
      <boxGeometry args={[0.4, 0.14, 0.04]} />
      <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={evening ? 1.5 : 0.15} />
    </mesh>
  </group>
);

export const OfficeEnvironment: React.FC<OfficeEnvironmentProps> = ({ lighting, quality }) => {
  const cloudsRef = useRef<THREE.Group>(null);
  const boatsRef = useRef<THREE.Group>(null);
  const foamRef = useRef<THREE.Mesh>(null);
  const shadowSize = quality === 'ultra' ? 2048 : quality === 'balanced' ? 1024 : 512;
  const isEvening = lighting.effectiveMode === 'evening';
  const isGolden = lighting.effectiveMode === 'golden';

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
    // Gently scroll ocean shimmer
    oceanTex.offset.x += delta * 0.012;
    oceanTex.offset.y += delta * 0.008;

    if (cloudsRef.current) {
      cloudsRef.current.children.forEach((child, idx) => {
        child.position.x += delta * (0.4 + idx * 0.08);
        if (child.position.x > 105) child.position.x = -105;
      });
    }
    if (boatsRef.current) {
      boatsRef.current.children.forEach((boat, idx) => {
        boat.rotation.z = Math.sin(t * 0.9 + idx * 1.4) * 0.045;
        boat.position.y = -0.78 + Math.sin(t * 1.1 + idx) * 0.08;
      });
    }
    if (foamRef.current) {
      foamRef.current.position.z = -43.5 + Math.sin(t * 0.85) * 1.25;
    }
  });

  const sY = OFFICE_BOUNDS.grassY; // base beach sand level (-0.38)
  const pY = OFFICE_BOUNDS.plazaY; // raised plaza (-0.26)

  return (
    <group>
      <fog attach="fog" args={[lighting.fogColor, lighting.fogNear + 28, lighting.fogFar + 115]} />

      {/* Atmospheric Coastal Sky Dome */}
      <mesh material={skyMaterial}>
        <sphereGeometry args={[240, 28, 16]} />
      </mesh>

      {/* Glowing Sun / Moon over the ocean horizon */}
      <mesh position={isEvening ? [-60, 48, -110] : isGolden ? [35, 16, -125] : [45, 72, -95]}>
        <sphereGeometry args={[isEvening ? 4.8 : isGolden ? 8.5 : 6.4, 16, 16]} />
        <meshBasicMaterial color={isEvening ? '#e2e8f0' : isGolden ? '#fde68a' : '#fffbe6'} />
      </mesh>

      {/* Clean sunlit 3-point lighting */}
      <ambientLight intensity={lighting.ambientIntensity + 0.08} color="#ffffff" />
      <hemisphereLight args={[lighting.hemiSky, '#ead4a4', lighting.hemiIntensity]} />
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

      {/* Soft rounded drifting coastal clouds */}
      <group ref={cloudsRef}>
        {CLOUDS.map(([x, y, z, s], i) => (
          <group key={i} position={[x, y, z]} scale={s}>
            <mesh scale={[1.8, 0.72, 1.0]}>
              <sphereGeometry args={[2.5, 10, 8]} />
              <meshBasicMaterial color={lighting.cloudColor} transparent opacity={0.9} />
            </mesh>
            <mesh position={[-2.9, -0.3, 0.4]} scale={[1.25, 0.62, 0.85]}>
              <sphereGeometry args={[2.2, 8, 8]} />
              <meshBasicMaterial color={lighting.cloudColor} transparent opacity={0.86} />
            </mesh>
            <mesh position={[3.0, -0.25, -0.3]} scale={[1.35, 0.65, 0.9]}>
              <sphereGeometry args={[2.1, 8, 8]} />
              <meshBasicMaterial color={lighting.cloudColor} transparent opacity={0.86} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ---- SPARKLING TURQUOISE OCEAN BAY ---- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, sY - 0.36, 0]}>
        <planeGeometry args={[420, 420]} />
        <meshStandardMaterial
          map={oceanTex}
          roughness={0.18}
          metalness={0.32}
          color={isEvening ? '#38bdf8' : '#ffffff'}
        />
      </mesh>

      {/* ---- GOLDEN SAND BEACH PENINSULA (around the beachfront tech HQ) ---- */}
      <mesh position={[0, sY - 0.14, 16]} receiveShadow>
        <boxGeometry args={[104, 0.3, 122]} />
        <meshStandardMaterial map={sandTex} roughness={0.96} />
      </mesh>
      {/* Gentle shoreline white wave foam strip along North beach */}
      <mesh ref={foamRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, sY - 0.31, -44.2]}>
        <planeGeometry args={[112, 3.2]} />
        <meshBasicMaterial color="#e0f2fe" transparent opacity={isEvening ? 0.25 : 0.72} />
      </mesh>
      {/* Subtle shoreline foam strips on East & West beaches */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[52.5, sY - 0.31, 0]}>
        <planeGeometry args={[3.2, 118]} />
        <meshBasicMaterial color="#e0f2fe" transparent opacity={isEvening ? 0.22 : 0.65} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-52.5, sY - 0.31, 0]}>
        <planeGeometry args={[3.2, 118]} />
        <meshBasicMaterial color="#e0f2fe" transparent opacity={isEvening ? 0.22 : 0.65} />
      </mesh>

      {/* Wooden Pier extending straight out into the bay (North-East side!) */}
      <group position={[12, sY - 0.02, -56]}>
        <mesh position={[0, 0.18, 0]}>
          <boxGeometry args={[6.4, 0.22, 26]} />
          <meshStandardMaterial color="#a67c52" roughness={0.78} />
        </mesh>
        {[-2.8, 2.8].map((rx) =>
          [-10, -5, 0, 5, 10].map((rz) => (
            <mesh key={`${rx}-${rz}`} position={[rx, 0.65, rz]}>
              <boxGeometry args={[0.2, 1.0, 0.2]} />
              <meshStandardMaterial color="#7c5636" />
            </mesh>
          ))
        )}
      </group>

      {/* Non-overlapping Wooden Beachfront Boardwalk Promenade flanking North & East plaza edges */}
      <mesh position={[0.84, sY + 0.05, -26.38]} receiveShadow>
        <boxGeometry args={[73.68, 0.14, 5.24]} />
        <meshStandardMaterial color="#c29a6c" roughness={0.76} />
      </mesh>
      <mesh position={[34.88, sY + 0.05, 0.9]} receiveShadow>
        <boxGeometry args={[5.6, 0.14, 49.2]} />
        <meshStandardMaterial color="#c29a6c" roughness={0.76} />
      </mesh>

      {/* Beach Umbrellas & Wooden Loungers on the golden sand */}
      {BEACH_UMBRELLAS.map(([bx, bz, col, tilt], i) => (
        <BeachUmbrella key={i} pos={[bx, bz]} color={col} tilt={tilt} y={sY} />
      ))}

      {/* Bobbing Sailboats in the ocean bay */}
      <group ref={boatsRef}>
        {SAILBOATS.map(([sx, sz, rot], i) => (
          <Sailboat key={i} position={[sx, -0.78, sz]} rotY={rot} />
        ))}
      </group>

      {/* ---- SOLID RAISED TRAVERTINE STONE PLAZA TERRACE ---- */}
      <mesh position={[0, (sY + pY) / 2, 1.5]} receiveShadow>
        <boxGeometry args={[64, pY - sY + 0.06, 48]} />
        <meshStandardMaterial map={plazaTex} roughness={0.8} />
      </mesh>
      {/* Non-overlapping architectural entrance steps strictly outside foundation slab (Z >= 19.42) */}
      <mesh position={[0, -0.17, 21.67]} receiveShadow>
        <boxGeometry args={[9.4, 0.12, 1.5]} />
        <meshStandardMaterial color="#d9d4c9" roughness={0.76} />
      </mesh>
      <mesh position={[0, -0.125, 20.16]} receiveShadow>
        <boxGeometry args={[9.4, 0.21, 1.48]} />
        <meshStandardMaterial color="#e5e0d5" roughness={0.72} />
      </mesh>
      {/* Crisp charcoal welcome mat floating 4mm cleanly above Upper Step (-0.02 -> -0.016..0.000) */}
      <mesh position={[0, -0.008, 20.16]}>
        <boxGeometry args={[4.6, 0.016, 0.88]} />
        <meshStandardMaterial color="#334155" roughness={0.95} polygonOffset polygonOffsetFactor={-1} />
      </mesh>

      {/* Courtyard Reflecting Pool */}
      <group position={[-8.8, pY, 23.6]}>
        <mesh position={[0, 0.2, 0]}><boxGeometry args={[8.4, 0.4, 3.8]} /><meshStandardMaterial color="#cbc6bb" roughness={0.68} /></mesh>
        <mesh position={[0, 0.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[7.7, 3.1]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#38bdf8" emissiveIntensity={0.28} roughness={0.08} metalness={0.3} />
        </mesh>
      </group>

      {/* Outdoor "OneSoftwareOffice" Monument Sign matching executive brand board */}
      <group position={[8.6, pY, 24.4]}>
        <mesh position={[0, 0.9, 0]}><boxGeometry args={[5.8, 1.5, 0.36]} /><meshStandardMaterial color="#334155" metalness={0.55} roughness={0.35} /></mesh>
        <mesh position={[0, 0.9, 0.04]}><boxGeometry args={[5.5, 1.24, 0.32]} /><meshStandardMaterial color="#1e293b" roughness={0.42} /></mesh>
        <mesh position={[0, 0.14, 0]}><boxGeometry args={[6.1, 0.28, 0.68]} /><meshStandardMaterial color="#cbd5e1" roughness={0.65} /></mesh>
        <mesh position={[0, 0.3, 0.2]}><boxGeometry args={[4.6, 0.04, 0.04]} /><meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.1} /></mesh>
        <Text position={[0, 1.02, 0.22]} fontSize={0.42} color="#f8fafc" anchorX="center" anchorY="middle">
          OneSoftwareOffice
        </Text>
        <Text position={[0, 0.62, 0.22]} fontSize={0.14} color="#7dd3fc" anchorX="center" anchorY="middle">
          AGENTIC AI SOFTWARE STUDIO
        </Text>
      </group>

      {/* South Coastal City Boulevard & Parking */}
      <mesh position={[0, sY + 0.03, 36.5]} receiveShadow>
        <boxGeometry args={[124, 0.06, 11.5]} />
        <meshStandardMaterial map={asphaltTex} roughness={0.88} />
      </mesh>
      {[-36, -24, -12, 0, 12, 24, 36].map((dx) => (
        <mesh key={dx} position={[dx, sY + 0.065, 36.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.5, 0.22]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
      ))}
      {[-3, -1.5, 0, 1.5, 3].map((cx) => (
        <mesh key={cx} position={[cx, sY + 0.066, 29.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.9, 5.8]} />
          <meshBasicMaterial color="#f1f5f9" />
        </mesh>
      ))}
      {PARKED_CARS.map(([cx, cz, col, rot], idx) => (
        <ParkedCar key={idx} position={[cx, cz]} color={col} rotY={rot} evening={isEvening} />
      ))}

      {/* Outdoor Cafe Patio Tables overlooking the East Beach */}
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

      {/* Warm beachfront pathway lighting bollards (neatly aligned outside steps & columns) */}
      {[
        [-6.6, 22.8],
        [6.6, 22.8],
        [-6.6, 26.8],
        [6.6, 26.8],
        [-28.8, 19.6],
        [28.8, 19.6],
      ].map(([bx, bz], i) => (
        <group key={i} position={[bx, pY, bz]}>
          <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.1, 0.12, 0.84, 8]} /><meshStandardMaterial color="#1e293b" /></mesh>
          <mesh position={[0, 0.82, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.14, 8]} />
            <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={isEvening ? 2.4 : isGolden ? 1.1 : 0.2} />
          </mesh>
        </group>
      ))}

      {/* Swaying Coastal Palm Trees */}
      {PALM_POSITIONS.map(([x, , z, s, tilt, ry], i) => (
        <PalmTree key={i} position={[x, sY, z]} scale={s} tilt={tilt} rotY={ry} />
      ))}

      {/* Curving Coastal City Skyline across the Bay */}
      <group>
        {COASTAL_TOWERS.map(([x, z, w, h, d], i) => (
          <group key={i} position={[x, sY - 0.3 + h / 2, z]}>
            <mesh>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial
                map={towerTex}
                emissiveMap={isEvening ? towerTex : undefined}
                emissive={isEvening ? '#fbbf24' : '#000000'}
                emissiveIntensity={isEvening ? 0.4 : 0}
                roughness={0.48}
              />
            </mesh>
            <mesh position={[0, h / 2 + 1.4, 0]}>
              <boxGeometry args={[w * 0.65, 2.8, d * 0.65]} />
              <meshStandardMaterial color={isEvening ? '#334155' : '#94a3b8'} roughness={0.45} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
