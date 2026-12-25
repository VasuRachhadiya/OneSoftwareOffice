import React from 'react';
import * as THREE from 'three';

/** Ceramic porcelain toilet bowl + cistern + seat + flush lever (front facing +Z) */
const ToiletFixture: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    {/* Pedestal base */}
    <mesh position={[0, 0.2, 0.08]}>
      <cylinderGeometry args={[0.17, 0.14, 0.4, 12]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.18} metalness={0.08} />
    </mesh>
    {/* Oval bowl & seat */}
    <mesh position={[0, 0.4, 0.16]} scale={[0.92, 0.52, 1.18]}>
      <sphereGeometry args={[0.21, 14, 10]} />
      <meshStandardMaterial color="#ffffff" roughness={0.14} metalness={0.06} />
    </mesh>
    <mesh position={[0, 0.45, 0.18]} scale={[0.95, 0.16, 1.15]}>
      <cylinderGeometry args={[0.19, 0.19, 0.12, 14]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.28} />
    </mesh>
    {/* Rear porcelain cistern tank */}
    <mesh position={[0, 0.68, -0.18]}>
      <boxGeometry args={[0.42, 0.46, 0.2]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.18} metalness={0.06} />
    </mesh>
    {/* Chrome dual flush button */}
    <mesh position={[0, 0.92, -0.18]}>
      <cylinderGeometry args={[0.036, 0.036, 0.025, 10]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} />
    </mesh>
  </group>
);

/** Wall-mounted white porcelain urinal (facing local +Z) */
const UrinalFixture: React.FC<{ position: [number, number, number]; rotY?: number }> = ({
  position,
  rotY = 0,
}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.85, 0.12]} scale={[0.76, 1.28, 0.72]}>
      <sphereGeometry args={[0.24, 12, 10]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.16} metalness={0.06} />
    </mesh>
    <mesh position={[0, 0.92, 0.18]}>
      <boxGeometry args={[0.26, 0.42, 0.16]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.28} />
    </mesh>
    {/* Chrome sensor flush valve pipe */}
    <mesh position={[0, 1.24, 0.09]}>
      <cylinderGeometry args={[0.025, 0.025, 0.28, 8]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
    </mesh>
    <mesh position={[0, 1.32, 0.12]}>
      <boxGeometry args={[0.09, 0.09, 0.07]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.22} />
    </mesh>
  </group>
);

/** Marble double-sink vanity with ceramic basins, chrome faucets, soap pumps & backlit LED mirror (facing local +Z) */
const VanityCounter: React.FC<{ position: [number, number, number]; rotY?: number }> = ({
  position,
  rotY = 0,
}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {/* Warm oak floating cabinet */}
    <mesh position={[0, 0.56, 0.28]}>
      <boxGeometry args={[2.68, 0.52, 0.54]} />
      <meshStandardMaterial color="#9c7753" roughness={0.62} />
    </mesh>
    {/* Crisp veined white marble slab top */}
    <mesh position={[0, 0.85, 0.31]}>
      <boxGeometry args={[2.76, 0.075, 0.62]} />
      <meshStandardMaterial color="#f1f5f9" roughness={0.18} metalness={0.08} />
    </mesh>
    {/* Dual vessel sinks, chrome faucets & soap pumps */}
    {[-0.68, 0.68].map((sx) => (
      <group key={sx} position={[sx, 0.9, 0.32]}>
        <mesh position={[0, 0.065, 0]}>
          <cylinderGeometry args={[0.24, 0.18, 0.14, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.12} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.085, 0]}>
          <cylinderGeometry args={[0.19, 0.17, 0.11, 14]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.25} />
        </mesh>
        {/* Chrome faucet neck */}
        <mesh position={[0, 0.16, -0.22]}>
          <cylinderGeometry args={[0.02, 0.024, 0.24, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.94} roughness={0.16} />
        </mesh>
        <mesh position={[0, 0.26, -0.14]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.016, 0.16, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.94} roughness={0.16} />
        </mesh>
        {/* Amber glass soap dispenser */}
        <mesh position={[0.26, 0.08, -0.18]}>
          <cylinderGeometry args={[0.042, 0.042, 0.16, 10]} />
          <meshStandardMaterial color="#0f766e" roughness={0.25} />
        </mesh>
      </group>
    ))}
    {/* Backlit LED Frameless Mirror */}
    <mesh position={[0, 1.72, 0.025]}>
      <boxGeometry args={[2.56, 1.18, 0.035]} />
      <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.65} />
    </mesh>
    <mesh position={[0, 1.72, 0.05]}>
      <boxGeometry args={[2.42, 1.06, 0.02]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.96} roughness={0.05} />
    </mesh>
  </group>
);

/** Modern enclosed toilet stall row (2 stalls side-by-side spanning width 4.2m against North inner wall) */
const StallRow: React.FC<{ centerX: number; slightlyOpenIdx?: number }> = ({
  centerX,
  slightlyOpenIdx = -1,
}) => {
  const stallCenters = [centerX - 1.05, centerX + 1.05];
  return (
    <group>
      {/* Center privacy divider between stall 1 & stall 2 */}
      <mesh position={[centerX, 1.18, -17.86]}>
        <boxGeometry args={[0.07, 2.02, 1.98]} />
        <meshStandardMaterial color="#334155" roughness={0.48} />
      </mesh>
      {/* Stall front pilaster headers */}
      {[-2.02, -0.02, 2.02].map((ox) => (
        <mesh key={ox} position={[centerX + ox, 1.18, -16.86]}>
          <boxGeometry args={[0.14, 2.02, 0.08]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[centerX, 2.18, -16.86]}>
        <boxGeometry args={[4.2, 0.08, 0.09]} />
        <meshStandardMaterial color="#1e293b" metalness={0.45} />
      </mesh>
      {stallCenters.map((sx, idx) => (
        <group key={sx}>
          <ToiletFixture position={[sx, 0.04, -18.35]} />
          {/* Toilet paper dispenser */}
          <mesh position={[sx - 0.62, 0.85, -17.85]}>
            <boxGeometry args={[0.12, 0.14, 0.14]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
          {/* Stall privacy door (hinged!) */}
          <group
            position={[sx - 0.72, 1.12, -16.86]}
            rotation={[0, slightlyOpenIdx === idx ? 0.48 : 0.02, 0]}
          >
            <mesh position={[0.72, 0, 0]}>
              <boxGeometry args={[1.38, 1.88, 0.055]} />
              <meshStandardMaterial color="#475569" roughness={0.46} />
            </mesh>
            <mesh position={[1.26, -0.06, 0.045]}>
              <boxGeometry args={[0.08, 0.05, 0.04]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
};

interface RestroomInteriorProps {
  tileTex: THREE.CanvasTexture;
}

/**
 * Fully furnished, spotless tiled Men's & Women's Restroom interiors
 * tucked cleanly inside the solid-walled roofed block (X: 19.14..27.86, Z: -18.86..-11.34).
 */
export const RestroomInterior: React.FC<RestroomInteriorProps> = ({ tileTex }) => {
  return (
    <group>
      {/* Clean interior tiled floor spanning both restrooms (Y = 0.024, flush with hallway apron) */}
      <mesh position={[23.5, 0.024, -15.1]} receiveShadow>
        <boxGeometry args={[8.76, 0.032, 7.56]} />
        <meshStandardMaterial map={tileTex} roughness={0.34} metalness={0.08} polygonOffset polygonOffsetFactor={-2} />
      </mesh>

      {/* Solid interior acoustic partition separating MEN (West) & WOMEN (East) completely */}
      <mesh position={[23.5, 2.0, -15.1]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 4.0, 7.56]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.72} />
      </mesh>

      {/* Subtle bright recessed LED ceiling panels + crisp interior light inside BOTH restrooms */}
      {[21.3, 25.7].map((cx) => (
        <group key={cx}>
          <mesh position={[cx, 3.97, -14.8]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.6, 0.7]} />
            <meshStandardMaterial color="#ffffff" emissive="#e0f2fe" emissiveIntensity={1.65} />
          </mesh>
          <pointLight position={[cx, 3.55, -14.8]} intensity={3.8} distance={9.5} color="#f0f9ff" />
        </group>
      ))}

      {/* ---- MEN'S RESTROOM (X: 19.14..23.38) ---- */}
      <StallRow centerX={21.26} slightlyOpenIdx={0} />
      <UrinalFixture position={[19.18, 0, -13.2]} rotY={Math.PI / 2} />
      <UrinalFixture position={[19.18, 0, -14.8]} rotY={Math.PI / 2} />
      {/* Frosted glass privacy screen between urinals */}
      <mesh position={[19.48, 1.05, -14.0]}>
        <boxGeometry args={[0.62, 1.1, 0.04]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.55} roughness={0.5} />
      </mesh>
      {/* Men's marble double vanity on center wall facing West */}
      <VanityCounter position={[23.36, 0, -14.1]} rotY={-Math.PI / 2} />
      {/* Stainless hand dryer & pedal waste bin */}
      <mesh position={[23.28, 1.24, -12.1]}><boxGeometry args={[0.16, 0.34, 0.28]} /><meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.22} /></mesh>
      <mesh position={[23.1, 0.28, -12.1]}><cylinderGeometry args={[0.17, 0.15, 0.56, 12]} /><meshStandardMaterial color="#64748b" metalness={0.82} roughness={0.28} /></mesh>

      {/* ---- WOMEN'S RESTROOM (X: 23.62..27.86) ---- */}
      <StallRow centerX={25.74} slightlyOpenIdx={1} />
      {/* Women's marble double vanity on East wall facing West */}
      <VanityCounter position={[27.84, 0, -14.1]} rotY={-Math.PI / 2} />
      {/* Hand dryer / paper towel dispenser & bin on center wall */}
      <mesh position={[23.74, 1.26, -13.8]}><boxGeometry args={[0.18, 0.42, 0.36]} /><meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.22} /></mesh>
      <mesh position={[23.86, 0.28, -13.8]}><cylinderGeometry args={[0.17, 0.15, 0.56, 12]} /><meshStandardMaterial color="#64748b" metalness={0.82} roughness={0.28} /></mesh>
      {/* Small sleek potted fern accent near corner */}
      <group position={[27.36, 0.04, -12.0]}>
        <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.18, 0.14, 0.4, 10]} /><meshStandardMaterial color="#f8fafc" roughness={0.5} /></mesh>
        <mesh position={[0, 0.54, 0]}><icosahedronGeometry args={[0.24, 0]} /><meshStandardMaterial color="#2f8545" roughness={0.85} /></mesh>
      </group>
    </group>
  );
};
