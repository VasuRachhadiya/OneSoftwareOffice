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

interface OfficeEnvironmentProps {
  lighting: LightingProfile;
  quality: GraphicsQuality;
}

/** Lush multi-layered corporate trees surrounding the 56m x 38m campus */
const CAMPUS_TREES: Array<[number, number, number, number, number]> = [
  [-36, 0, -24, 1.35, 0],
  [-35, 0, -10, 1.15, 1],
  [-36, 0, 5, 1.3, 2],
  [-35, 0, 19, 1.1, 0],
  [-26, 0, 29, 1.25, 1],
  [-15, 0, 31, 1.0, 2],
  [15, 0, 31, 1.05, 0],
  [27, 0, 29, 1.25, 2],
  [36, 0, 18, 1.35, 1],
  [37, 0, 4, 1.2, 0],
  [36, 0, -11, 1.3, 2],
  [35, 0, -24, 1.2, 1],
  [18, 0, -28, 1.4, 0],
  [0, 0, -30, 1.45, 2],
  [-18, 0, -28, 1.35, 1],
  [-48, 0, -18, 1.65, 2],
  [-47, 0, 14, 1.55, 0],
  [48, 0, -16, 1.6, 1],
  [49, 0, 16, 1.5, 2],
  [-44, 0, 34, 1.45, 1],
  [44, 0, 34, 1.4, 0],
];

const FOLIAGE_PALETTES = [
  ['#3f8f3a', '#4fa849', '#64be5c'],
  ['#2f7a38', '#419449', '#59ad5e'],
  ['#518f38', '#68ab49', '#81c25e'],
];

const SKYLINE_TOWERS: Array<[number, number, number, number, number]> = [
  [-95, -96, 20, 56, 18],
  [-68, -104, 18, 72, 16],
  [-40, -110, 22, 48, 18],
  [-12, -112, 20, 84, 18],
  [18, -108, 22, 62, 18],
  [48, -104, 18, 78, 16],
  [78, -98, 20, 52, 18],
  [104, -84, 18, 44, 16],
  [-110, -42, 18, 50, 18],
  [-114, 8, 20, 64, 18],
  [112, -36, 18, 58, 18],
  [114, 14, 20, 48, 18],
];

const CLOUDS: Array<[number, number, number, number]> = [
  [-52, 34, -48, 1.5],
  [18, 38, -56, 1.85],
  [64, 32, -22, 1.35],
  [-68, 35, 18, 1.45],
  [8, 42, 38, 1.6],
];

const PARKED_CARS: Array<[number, number, string, number]> = [
  [-24, 36.8, '#e2e8f0', 0],
  [-19, 36.8, '#1e3a8a', 0],
  [-14, 36.8, '#0f766e', 0],
  [14, 36.8, '#334155', Math.PI],
  [19, 36.8, '#b91c1c', Math.PI],
];

const StylizedTree: React.FC<{ position: [number, number, number]; scale: number; variant: number }> = ({
  position,
  scale,
  variant,
}) => {
  const pal = FOLIAGE_PALETTES[variant % FOLIAGE_PALETTES.length];
  return (
    <group position={position} scale={scale}>
      {/* Tapered trunk */}
      <mesh position={[0, 1.45, 0]} castShadow>
        <cylinderGeometry args={[0.17, 0.34, 2.9, 8]} />
        <meshStandardMaterial color="#6b4423" roughness={0.92} />
      </mesh>
      {/* Multi-tiered soft organic canopy */}
      <mesh position={[0, 3.55, 0]} castShadow>
        <icosahedronGeometry args={[1.65, 1]} />
        <meshStandardMaterial color={pal[0]} roughness={0.82} />
      </mesh>
      <mesh position={[0.92, 3.05, 0.65]} castShadow>
        <icosahedronGeometry args={[1.1, 1]} />
        <meshStandardMaterial color={pal[1]} roughness={0.82} />
      </mesh>
      <mesh position={[-0.85, 3.15, -0.55]} castShadow>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color={pal[1]} roughness={0.84} />
      </mesh>
      <mesh position={[0.15, 4.45, -0.15]} castShadow>
        <icosahedronGeometry args={[0.95, 1]} />
        <meshStandardMaterial color={pal[2]} roughness={0.8} />
      </mesh>
    </group>
  );
};

const PlanterBed: React.FC<{ position: [number, number, number]; size: [number, number] }> = ({
  position,
  size,
}) => {
  const [w, d] = size;
  const bushCount = Math.max(2, Math.floor(Math.max(w, d) / 1.8));
  return (
    <group position={position}>
      {/* Stone curb border */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, 0.32, d]} />
        <meshStandardMaterial color="#d6d3cb" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.33, 0]}>
        <boxGeometry args={[w - 0.32, 0.04, d - 0.32]} />
        <meshStandardMaterial color="#4a3728" roughness={0.96} />
      </mesh>
      {Array.from({ length: bushCount }).map((_, i) => {
        const t = bushCount === 1 ? 0 : i / (bushCount - 1) - 0.5;
        const bx = w >= d ? t * (w - 1.3) : 0;
        const bz = d > w ? t * (d - 1.3) : 0;
        return (
          <mesh key={i} position={[bx, 0.62, bz]} castShadow>
            <icosahedronGeometry args={[0.48 + (i % 2) * 0.08, 1]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#3f8f3a' : '#55ab4e'} roughness={0.85} />
          </mesh>
        );
      })}
    </group>
  );
};

const ParkedCar: React.FC<{ position: [number, number]; color: string; rotY: number; evening: boolean }> = ({
  position,
  color,
  rotY,
  evening,
}) => (
  <group position={[position[0], OFFICE_BOUNDS.grassY + 0.04, position[1]]} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.42, 0]} castShadow>
      <boxGeometry args={[1.9, 0.55, 4.1]} />
      <meshStandardMaterial color={color} metalness={0.55} roughness={0.3} />
    </mesh>
    <mesh position={[0, 0.88, -0.15]} castShadow>
      <boxGeometry args={[1.65, 0.46, 2.15]} />
      <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.2} />
    </mesh>
    {[
      [-0.88, -1.25],
      [0.88, -1.25],
      [-0.88, 1.25],
      [0.88, 1.25],
    ].map(([wx, wz], i) => (
      <mesh key={i} position={[wx, 0.28, wz]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.28, 0.28, 0.24, 12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
    ))}
    <mesh position={[-0.6, 0.46, 2.06]}>
      <boxGeometry args={[0.38, 0.14, 0.04]} />
      <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={evening ? 1.4 : 0.2} />
    </mesh>
    <mesh position={[0.6, 0.46, 2.06]}>
      <boxGeometry args={[0.38, 0.14, 0.04]} />
      <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={evening ? 1.4 : 0.2} />
    </mesh>
  </group>
);

export const OfficeEnvironment: React.FC<OfficeEnvironmentProps> = ({ lighting, quality }) => {
  const cloudsRef = useRef<THREE.Group>(null);
  const waterRef = useRef<THREE.Mesh>(null);
  const shadowSize = quality === 'ultra' ? 2048 : quality === 'balanced' ? 1024 : 512;
  const isEvening = lighting.effectiveMode === 'evening';

  const grassTex = useMemo(() => getGrassTexture(), []);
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
    if (cloudsRef.current && quality !== 'performance') {
      cloudsRef.current.children.forEach((child, idx) => {
        child.position.x += delta * (0.45 + idx * 0.1);
        if (child.position.x > 95) child.position.x = -95;
      });
    }
    if (waterRef.current && quality !== 'performance') {
      const mat = waterRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.2 + Math.sin(state.clock.elapsedTime * 2.1) * 0.08;
    }
  });

  const gY = OFFICE_BOUNDS.grassY;
  const pY = OFFICE_BOUNDS.plazaY;

  return (
    <group>
      <fog attach="fog" args={[lighting.fogColor, lighting.fogNear + 22, lighting.fogFar + 85]} />

      {/* Atmospheric Sky Dome */}
      <mesh material={skyMaterial}>
        <sphereGeometry args={[230, 32, 18]} />
      </mesh>

      {/* Glowing Sun / Moon disc */}
      <mesh position={lighting.sunPosition.map((v) => v * 3.8) as [number, number, number]}>
        <sphereGeometry args={[isEvening ? 4.2 : 6.2, 20, 20]} />
        <meshBasicMaterial color={isEvening ? '#e2e8f0' : lighting.effectiveMode === 'golden' ? '#ffdfa0' : '#fff9db'} />
      </mesh>

      {/* Local-time sunlight & fill */}
      <ambientLight intensity={lighting.ambientIntensity} color="#ffffff" />
      <hemisphereLight args={[lighting.hemiSky, lighting.hemiGround, lighting.hemiIntensity]} />
      <directionalLight
        position={[32, 38, 28]}
        intensity={lighting.sunIntensity}
        color={lighting.sunColor}
        castShadow={quality !== 'performance'}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-left={-44}
        shadow-camera-right={44}
        shadow-camera-top={36}
        shadow-camera-bottom={-36}
        shadow-camera-near={2}
        shadow-camera-far={130}
        shadow-bias={-0.0006}
      />

      {/* Soft rounded drifting clouds (replaced boxy cubes!) */}
      <group ref={cloudsRef}>
        {CLOUDS.map(([x, y, z, s], i) => (
          <group key={i} position={[x, y, z]} scale={s}>
            <mesh position={[0, 0, 0]} scale={[1.8, 0.75, 1.0]}>
              <sphereGeometry args={[2.5, 14, 10]} />
              <meshStandardMaterial color={lighting.cloudColor} roughness={1} transparent opacity={0.92} />
            </mesh>
            <mesh position={[-2.9, -0.3, 0.4]} scale={[1.25, 0.62, 0.85]}>
              <sphereGeometry args={[2.2, 12, 10]} />
              <meshStandardMaterial color={lighting.cloudColor} roughness={1} transparent opacity={0.9} />
            </mesh>
            <mesh position={[3.0, -0.25, -0.3]} scale={[1.35, 0.65, 0.9]}>
              <sphereGeometry args={[2.1, 12, 10]} />
              <meshStandardMaterial color={lighting.cloudColor} roughness={1} transparent opacity={0.9} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Lush manicured corporate campus grass lawn (strictly below plaza & building!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, gY, 0]} receiveShadow>
        <planeGeometry args={[360, 360]} />
        <meshStandardMaterial map={grassTex} roughness={0.94} />
      </mesh>

      {/* Solid raised travertine stone plaza terrace wrapping the entire building */}
      <mesh position={[0, (gY + pY) / 2, 1.5]} castShadow receiveShadow>
        <boxGeometry args={[66, pY - gY, 49]} />
        <meshStandardMaterial map={plazaTex} roughness={0.8} />
      </mesh>
      {/* Stone curb rim framing the plaza terrace */}
      <mesh position={[0, pY - 0.02, 26.1]}>
        <boxGeometry args={[66.6, 0.12, 0.35]} />
        <meshStandardMaterial color="#b8b3a8" roughness={0.8} />
      </mesh>

      {/* Grand Front Entrance Walkway & Architectural Steps (pY -> SlabTopY 0) */}
      <mesh position={[0, pY + 0.06, 20.6]} receiveShadow castShadow>
        <boxGeometry args={[10.8, 0.12, 3.6]} />
        <meshStandardMaterial color="#d9d4c9" roughness={0.75} />
      </mesh>
      <mesh position={[0, pY + 0.18, 19.75]} receiveShadow castShadow>
        <boxGeometry args={[9.4, 0.12, 1.7]} />
        <meshStandardMaterial color="#e5e0d5" roughness={0.72} />
      </mesh>
      {/* Dark architectural welcome mat flush right outside sliding doors */}
      <mesh position={[0, 0.004, 19.45]}>
        <boxGeometry args={[5.8, 0.015, 1.1]} />
        <meshStandardMaterial color="#1e293b" roughness={0.95} />
      </mesh>

      {/* Reflecting Pool / Fountain in front courtyard */}
      <group position={[-8.8, pY, 23.6]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.4, 0.44, 3.8]} />
          <meshStandardMaterial color="#cbc6bb" roughness={0.68} />
        </mesh>
        <mesh ref={waterRef} position={[0, 0.38, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[7.7, 3.1]} />
          <meshStandardMaterial
            color="#0ea5e9"
            emissive="#38bdf8"
            emissiveIntensity={0.22}
            roughness={0.08}
            metalness={0.25}
          />
        </mesh>
      </group>

      {/* Outdoor "OneSoftwareOffice" Monument Sign */}
      <group position={[8.6, pY, 24.4]}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[5.4, 1.7, 0.45]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[5.8, 0.3, 0.72]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
        </mesh>
        <Text position={[0, 0.96, 0.24]} fontSize={0.42} color="#f8fafc" anchorX="center" anchorY="middle">
          OneSoftwareOffice
        </Text>
        <Text position={[0, 0.56, 0.24]} fontSize={0.16} color="#38bdf8" anchorX="center" anchorY="middle">
          AI ENGINEERING CAMPUS
        </Text>
      </group>

      {/* Campus Access Driveway & Parking Bays (South side) */}
      <mesh position={[0, gY + 0.025, 36.5]} receiveShadow>
        <boxGeometry args={[130, 0.05, 11.5]} />
        <meshStandardMaterial map={asphaltTex} roughness={0.88} />
      </mesh>
      {/* White road dashes */}
      {[-36, -24, -12, 0, 12, 24, 36].map((dx) => (
        <mesh key={dx} position={[dx, gY + 0.055, 36.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.5, 0.22]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.8} />
        </mesh>
      ))}
      {/* Walk-in crosswalk connecting front plaza to driveway */}
      {[-3, -1.5, 0, 1.5, 3].map((cx) => (
        <mesh key={cx} position={[cx, gY + 0.056, 29.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.9, 5.8]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.85} />
        </mesh>
      ))}

      {/* Stylized parked cars */}
      {PARKED_CARS.map(([cx, cz, col, rot], idx) => (
        <ParkedCar key={idx} position={[cx, cz]} color={col} rotY={rot} evening={isEvening} />
      ))}

      {/* Outdoor Cafe Patio Deck & Umbrella Tables (East side outside Lounge/Cafe) */}
      <group position={[30.8, pY, -1.5]}>
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <boxGeometry args={[4.8, 0.12, 11.5]} />
          <meshStandardMaterial color="#b08962" roughness={0.72} />
        </mesh>
        {[-3.2, 0.4, 4.0].map((tz, i) => (
          <group key={i} position={[0, 0.12, tz]}>
            <mesh position={[0, 0.72, 0]} castShadow><cylinderGeometry args={[0.75, 0.75, 0.06, 16]} /><meshStandardMaterial color="#f8fafc" /></mesh>
            <mesh position={[0, 0.36, 0]}><cylinderGeometry args={[0.06, 0.22, 0.72, 8]} /><meshStandardMaterial color="#334155" /></mesh>
            {/* Patio Umbrella */}
            <mesh position={[0, 1.45, 0]}><cylinderGeometry args={[0.035, 0.035, 2.2, 6]} /><meshStandardMaterial color="#475569" /></mesh>
            <mesh position={[0, 2.5, 0]} castShadow><coneGeometry args={[1.38, 0.48, 8]} /><meshStandardMaterial color={i % 2 === 0 ? '#0284c7' : '#f59e0b'} roughness={0.7} /></mesh>
          </group>
        ))}
      </group>

      {/* Landscaped Raised Stone Planter Beds framing the glass building */}
      <PlanterBed position={[-17.5, pY, 20.6]} size={[9.5, 1.8]} />
      <PlanterBed position={[17.5, pY, 20.6]} size={[9.5, 1.8]} />
      <PlanterBed position={[-30.5, pY, 4.0]} size={[1.8, 12.0]} />
      <PlanterBed position={[-30.5, pY, -11.0]} size={[1.8, 10.0]} />
      <PlanterBed position={[30.5, pY, 13.0]} size={[1.8, 9.5]} />
      <PlanterBed position={[0, pY, -21.2]} size={[18.0, 1.8]} />

      {/* Warm outdoor pathway lighting bollards (glow softly in evening!) */}
      {[
        [-5.8, 22.8],
        [5.8, 22.8],
        [-5.8, 26.8],
        [5.8, 26.8],
        [-28.8, 19.6],
        [28.8, 19.6],
        [-28.8, -19.6],
        [28.8, -19.6],
      ].map(([bx, bz], i) => (
        <group key={i} position={[bx, pY, bz]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.12, 0.84, 10]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.82, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.14, 10]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#fbbf24"
              emissiveIntensity={isEvening ? 2.4 : lighting.effectiveMode === 'golden' ? 1.1 : 0.2}
            />
          </mesh>
        </group>
      ))}

      {/* Lush multi-layered outdoor trees */}
      {CAMPUS_TREES.map(([x, , z, s, v], i) => (
        <StylizedTree key={i} position={[x, gY, z]} scale={s} variant={v} />
      ))}

      {/* Rolling Horizon Green Hills */}
      {[
        [-75, -72, 42, 11],
        [-10, -84, 52, 14],
        [62, -76, 46, 12],
        [-92, 12, 38, 10],
        [92, 10, 40, 11],
      ].map(([hx, hz, r, h], i) => (
        <mesh key={i} position={[hx, gY - 2, hz]} scale={[1.35, h / r, 0.85]}>
          <sphereGeometry args={[r, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={isEvening ? '#1f363d' : '#73ab63'} roughness={0.96} />
        </mesh>
      ))}

      {/* Detailed Modern City Skyline Towers with glowing window grid textures */}
      <group>
        {SKYLINE_TOWERS.map(([x, z, w, h, d], i) => (
          <group key={i} position={[x, gY + h / 2, z]}>
            <mesh>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial
                map={towerTex}
                emissiveMap={isEvening ? towerTex : undefined}
                emissive={isEvening ? '#fbbf24' : '#000000'}
                emissiveIntensity={isEvening ? 0.35 : 0}
                roughness={0.55}
              />
            </mesh>
            {/* Architectural rooftop crown */}
            <mesh position={[0, h / 2 + 1.4, 0]}>
              <boxGeometry args={[w * 0.65, 2.8, d * 0.65]} />
              <meshStandardMaterial color={isEvening ? '#334155' : '#94a3b8'} roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
