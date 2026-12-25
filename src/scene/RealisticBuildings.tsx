import React from 'react';
import * as THREE from 'three';

export type BuildingStyle = 'glass-tower' | 'coastal-midrise' | 'tech-campus';

interface RealisticBuildingProps {
  position: [number, number]; // [x, z]
  width: number;
  height: number;
  depth: number;
  style: BuildingStyle;
  accent?: string;
  wallColor?: string;
  windowTex: THREE.CanvasTexture;
  isEvening: boolean;
  groundY: number;
}

/**
 * Multi-tier realistic contemporary coastal city building:
 * - Ground-floor stone podium + recessed lobby glazing + entrance awning
 * - Articulated upper facade (3D floor slab bands, vertical mullions OR protruding balconies)
 * - Roof parapet coping + mechanical penthouse / AC chillers / solar panels / aviation beacon
 */
export const RealisticBuilding: React.FC<RealisticBuildingProps> = ({
  position,
  width,
  height,
  depth,
  style,
  accent = '#334155',
  wallColor = '#e2e8f0',
  windowTex,
  isEvening,
  groundY,
}) => {
  const [x, z] = position;
  const podiumH = Math.min(5.4, Math.max(4.0, height * 0.16));
  const bodyH = Math.max(6, height - podiumH);
  const floorStep = style === 'coastal-midrise' ? 3.8 : 4.2;
  const bandCount = Math.min(10, Math.max(2, Math.floor(bodyH / floorStep)));
  const glassTint = isEvening ? '#1e293b' : style === 'glass-tower' ? '#8ab4d8' : '#7ba0be';
  const bodyTint = style === 'glass-tower' ? glassTint : wallColor;

  return (
    <group position={[x, groundY, z]}>
      {/* 1. Grounded architectural podium / lobby base */}
      <mesh position={[0, podiumH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.8, podiumH, depth + 0.8]} />
        <meshStandardMaterial color={isEvening ? '#334155' : '#cbd5e1'} roughness={0.78} />
      </mesh>
      {/* Recessed dark ground-floor retail/lobby glazing */}
      <mesh position={[0, podiumH * 0.44, 0]}>
        <boxGeometry args={[width + 0.92, podiumH * 0.62, depth - 1.6]} />
        <meshStandardMaterial
          color={isEvening ? '#fef08a' : '#1e293b'}
          emissive={isEvening ? '#fbbf24' : '#000000'}
          emissiveIntensity={isEvening ? 0.55 : 0}
          metalness={0.6}
          roughness={0.18}
        />
      </mesh>
      <mesh position={[0, podiumH * 0.44, 0]}>
        <boxGeometry args={[width - 1.6, podiumH * 0.62, depth + 0.92]} />
        <meshStandardMaterial
          color={isEvening ? '#fef08a' : '#1e293b'}
          emissive={isEvening ? '#fbbf24' : '#000000'}
          emissiveIntensity={isEvening ? 0.55 : 0}
          metalness={0.6}
          roughness={0.18}
        />
      </mesh>
      {/* Podium awning cornice */}
      <mesh position={[0, podiumH + 0.2, 0]}>
        <boxGeometry args={[width + 1.4, 0.36, depth + 1.4]} />
        <meshStandardMaterial color={accent} roughness={0.5} metalness={0.4} />
      </mesh>

      {/* 2. Articulated Upper Tower / Facade Core */}
      <mesh position={[0, podiumH + bodyH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, bodyH, depth]} />
        <meshStandardMaterial
          color={bodyTint}
          map={windowTex}
          emissiveMap={isEvening ? windowTex : undefined}
          emissive={isEvening ? '#fde68a' : '#000000'}
          emissiveIntensity={isEvening ? 0.45 : 0}
          roughness={style === 'glass-tower' ? 0.22 : 0.58}
          metalness={style === 'glass-tower' ? 0.52 : 0.14}
        />
      </mesh>

      {/* Real 3D Structural Corner Columns / Fins */}
      {[
        [-width / 2, -depth / 2],
        [width / 2, -depth / 2],
        [-width / 2, depth / 2],
        [width / 2, depth / 2],
      ].map(([cx, cz], i) => (
        <mesh key={i} position={[cx, podiumH + bodyH / 2, cz]}>
          <boxGeometry args={[0.9, bodyH + 0.4, 0.9]} />
          <meshStandardMaterial color={accent} roughness={0.5} metalness={0.35} />
        </mesh>
      ))}

      {/* Real 3D Horizontal Slab Bands / Coastal Residential Balconies */}
      {Array.from({ length: bandCount }).map((_, idx) => {
        const y = podiumH + (idx + 1) * (bodyH / (bandCount + 1));
        if (style === 'coastal-midrise') {
          return (
            <group key={idx} position={[0, y, 0]}>
              <mesh>
                <boxGeometry args={[width + 1.1, 0.32, depth + 1.1]} />
                <meshStandardMaterial color="#e7e5e4" roughness={0.74} />
              </mesh>
              <mesh position={[0, 0.62, 0]}>
                <boxGeometry args={[width + 1.02, 0.85, depth + 1.02]} />
                <meshStandardMaterial
                  color="#bae6fd"
                  transparent
                  opacity={0.34}
                  metalness={0.55}
                  roughness={0.14}
                  depthWrite={false}
                />
              </mesh>
            </group>
          );
        }
        return (
          <mesh key={idx} position={[0, y, 0]}>
            <boxGeometry args={[width + 0.32, 0.24, depth + 0.32]} />
            <meshStandardMaterial color={accent} roughness={0.48} metalness={0.42} />
          </mesh>
        );
      })}

      {/* 3. Architectural Roof Parapet Crown */}
      <mesh position={[0, podiumH + bodyH + 0.45, 0]}>
        <boxGeometry args={[width + 0.7, 0.9, depth + 0.7]} />
        <meshStandardMaterial color={accent} roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, podiumH + bodyH + 0.68, 0]}>
        <boxGeometry args={[width - 1.1, 0.55, depth - 1.1]} />
        <meshStandardMaterial color="#64748b" roughness={0.85} />
      </mesh>

      {/* 4. Rooftop Mechanical Penthouse / AC Units / Solar Array / Beacon */}
      {style === 'glass-tower' ? (
        <group position={[0, podiumH + bodyH + 0.9, 0]}>
          <mesh position={[-width * 0.14, 1.8, 0]}>
            <boxGeometry args={[width * 0.52, 3.6, depth * 0.54]} />
            <meshStandardMaterial color={isEvening ? '#334155' : '#94a3b8'} roughness={0.52} metalness={0.35} />
          </mesh>
          {/* Setback upper crown cap */}
          <mesh position={[width * 0.2, 0.75, depth * 0.12]}>
            <boxGeometry args={[width * 0.24, 1.5, depth * 0.24]} />
            <meshStandardMaterial color="#64748b" roughness={0.62} />
          </mesh>
          {/* Antenna spire + red evening aviation beacon */}
          {height > 44 && (
            <group position={[-width * 0.14, 3.6, 0]}>
              <mesh position={[0, 3.2, 0]}>
                <cylinderGeometry args={[0.08, 0.24, 6.4, 8]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.3} />
              </mesh>
              <mesh position={[0, 6.5, 0]}>
                <sphereGeometry args={[0.26, 8, 8]} />
                <meshStandardMaterial
                  color="#ef4444"
                  emissive="#ef4444"
                  emissiveIntensity={isEvening ? 2.8 : 0.4}
                />
              </mesh>
            </group>
          )}
        </group>
      ) : (
        <group position={[0, podiumH + bodyH + 0.95, 0]}>
          {/* Solar panel array */}
          {[-width * 0.24, 0, width * 0.24].map((sx) => (
            <mesh key={sx} position={[sx, 0.35, -depth * 0.16]} rotation={[0.28, 0, 0]}>
              <boxGeometry args={[width * 0.18, 0.08, depth * 0.36]} />
              <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.18} />
            </mesh>
          ))}
          {/* Rooftop stairwell core */}
          <mesh position={[width * 0.2, 1.25, depth * 0.2]}>
            <boxGeometry args={[4.2, 2.5, 4.2]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
          </mesh>
        </group>
      )}
    </group>
  );
};
