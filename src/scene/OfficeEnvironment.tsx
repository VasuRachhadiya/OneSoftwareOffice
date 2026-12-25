import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GraphicsQuality } from '../types/office';
import type { LightingProfile } from '../utils/timeLighting';

interface OfficeEnvironmentProps {
  lighting: LightingProfile;
  quality: GraphicsQuality;
}

const TREE_POSITIONS: Array<[number, number, number, number]> = [
  [-28, 0, -18, 1.35],
  [-25, 0, -6, 1.1],
  [-27, 0, 8, 1.25],
  [-22, 0, 20, 1.05],
  [-12, 0, 24, 0.95],
  [12, 0, 24, 1.0],
  [24, 0, 18, 1.3],
  [28, 0, 5, 1.2],
  [26, 0, -8, 1.35],
  [24, 0, -21, 1.15],
  [6, 0, -24, 1.4],
  [-8, 0, -25, 1.25],
  [-19, 0, -23, 1.15],
  [16, 0, -25, 1.1],
  [36, 0, -16, 1.45],
  [-36, 0, 15, 1.4],
  [34, 0, 20, 1.25],
];

const SKYLINE_BUILDINGS: Array<[number, number, number, number, number]> = [
  [-65, 22, -62, 16, 44],
  [-42, 16, -68, 14, 32],
  [-18, 28, -74, 18, 56],
  [12, 20, -72, 16, 40],
  [38, 30, -66, 18, 60],
  [64, 18, -58, 15, 36],
  [-72, 15, -24, 14, 30],
  [-75, 24, 12, 16, 48],
  [74, 21, -20, 14, 42],
  [72, 16, 18, 15, 32],
];

const CLOUDS: Array<[number, number, number, number]> = [
  [-36, 26, -34, 1.4],
  [18, 30, -40, 1.7],
  [46, 24, -12, 1.2],
  [-44, 28, 18, 1.3],
  [6, 34, 28, 1.5],
];

export const OfficeEnvironment: React.FC<OfficeEnvironmentProps> = ({ lighting, quality }) => {
  const cloudsRef = useRef<THREE.Group>(null);
  const shadowSize = quality === 'ultra' ? 2048 : quality === 'balanced' ? 1024 : 512;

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
          vec3 col = mix(uHorizon, uMid, smoothstep(-0.05, 0.25, h));
          col = mix(col, uTop, smoothstep(0.22, 0.78, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  skyMaterial.uniforms.uTop.value.set(lighting.skyTop);
  skyMaterial.uniforms.uMid.value.set(lighting.skyMid);
  skyMaterial.uniforms.uHorizon.value.set(lighting.skyHorizon);

  useFrame((_, delta) => {
    if (cloudsRef.current && quality !== 'performance') {
      cloudsRef.current.children.forEach((child, idx) => {
        child.position.x += delta * (0.45 + idx * 0.12);
        if (child.position.x > 65) child.position.x = -65;
      });
    }
  });

  return (
    <group>
      <fog attach="fog" args={[lighting.fogColor, lighting.fogNear, lighting.fogFar]} />

      {/* Sky dome */}
      <mesh material={skyMaterial}>
        <sphereGeometry args={[180, 28, 16]} />
      </mesh>

      {/* Main lighting synced with real local time */}
      <ambientLight intensity={lighting.ambientIntensity} color="#ffffff" />
      <hemisphereLight
        args={[lighting.hemiSky, lighting.hemiGround, lighting.hemiIntensity]}
      />
      <directionalLight
        position={lighting.sunPosition}
        intensity={lighting.sunIntensity}
        color={lighting.sunColor}
        castShadow={quality !== 'performance'}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-camera-near={2}
        shadow-camera-far={95}
        shadow-bias={-0.0005}
      />

      {/* Soft drifting clouds */}
      <group ref={cloudsRef}>
        {CLOUDS.map(([x, y, z, s], i) => (
          <group key={i} position={[x, y, z]} scale={s}>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[7.5, 1.5, 3.8]} />
              <meshStandardMaterial color={lighting.cloudColor} roughness={1} transparent opacity={0.9} />
            </mesh>
            <mesh position={[-2.1, 0.9, 0.3]}>
              <boxGeometry args={[4.2, 1.3, 3.1]} />
              <meshStandardMaterial color={lighting.cloudColor} roughness={1} transparent opacity={0.9} />
            </mesh>
            <mesh position={[1.8, 0.7, -0.4]}>
              <boxGeometry args={[3.8, 1.1, 2.8]} />
              <meshStandardMaterial color={lighting.cloudColor} roughness={1} transparent opacity={0.9} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Outdoor lush green ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.14, 0]} receiveShadow>
        <planeGeometry args={[280, 280]} />
        <meshStandardMaterial color="#7cb369" roughness={0.95} />
      </mesh>

      {/* Sunlit architectural stone plaza wrapping the building */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.09, 0]} receiveShadow>
        <planeGeometry args={[46, 36]} />
        <meshStandardMaterial color="#d6d3cb" roughness={0.82} />
      </mesh>

      {/* Front entrance walkway leading to South main doors */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.075, 22.5]} receiveShadow>
        <planeGeometry args={[7.2, 19]} />
        <meshStandardMaterial color="#e5e1d8" roughness={0.78} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.07, 13.8]} receiveShadow>
        <planeGeometry args={[5.2, 1.6]} />
        <meshStandardMaterial color="#334155" roughness={0.9} />
      </mesh>

      {/* Lush stylized outdoor trees */}
      {TREE_POSITIONS.map(([x, y, z, scale], i) => (
        <group key={i} position={[x, y, z]} scale={scale}>
          <mesh position={[0, 1.3, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.3, 2.6, 7]} />
            <meshStandardMaterial color="#6b4423" roughness={0.9} />
          </mesh>
          <mesh position={[0, 3.25, 0]} castShadow>
            <dodecahedronGeometry args={[1.65, 1]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#4d9b41' : '#3d8334'} roughness={0.82} />
          </mesh>
          <mesh position={[0.85, 2.65, 0.5]} castShadow>
            <dodecahedronGeometry args={[1.05, 1]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#5faf4f' : '#4a963f'} roughness={0.82} />
          </mesh>
          <mesh position={[-0.7, 2.7, -0.6]} castShadow>
            <dodecahedronGeometry args={[0.95, 1]} />
            <meshStandardMaterial color="#468c3a" roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* Subtle distant city skyline silhouettes */}
      <group>
        {SKYLINE_BUILDINGS.map(([x, y, z, w, h], i) => (
          <mesh key={i} position={[x, y - 0.2, z]}>
            <boxGeometry args={[w, h, w * 0.85]} />
            <meshStandardMaterial color={lighting.skylineColor} roughness={0.75} transparent opacity={0.48} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
