import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type SignalPhase = 'green' | 'yellow' | 'red';

/** Deterministic synchronized 24s traffic light cycle shared by signal poles & cruising cars */
export function getSignalState(elapsed: number): { ew: SignalPhase; ns: SignalPhase } {
  const t = ((elapsed % 24) + 24) % 24;
  if (t < 9.0) return { ew: 'green', ns: 'red' };
  if (t < 11.5) return { ew: 'yellow', ns: 'red' };
  if (t < 12.5) return { ew: 'red', ns: 'red' };
  if (t < 21.0) return { ew: 'red', ns: 'green' };
  if (t < 23.5) return { ew: 'red', ns: 'yellow' };
  return { ew: 'red', ns: 'red' };
}

/**
 * Realistic steel cantilever mast-arm traffic signal pole:
 * Local rule: lenses face +Z (toward approaching traffic), mast arm overhangs along -X (over both incoming lanes!).
 */
const TrafficSignalPole: React.FC<{
  position: [number, number, number];
  rotY: number;
  axis: 'ew' | 'ns';
  armLength?: number;
}> = ({ position, rotY, axis, armLength = 6.2 }) => {
  const rRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const yRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const gRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const pedRef = useRef<THREE.MeshStandardMaterial | null>(null);

  useFrame((state) => {
    const phase = getSignalState(state.clock.elapsedTime)[axis];
    const rVal = phase === 'red' ? 3.2 : 0.08;
    const yVal = phase === 'yellow' ? 3.2 : 0.08;
    const gVal = phase === 'green' ? 3.4 : 0.08;
    rRefs.current.forEach((m) => { if (m) m.emissiveIntensity = rVal; });
    yRefs.current.forEach((m) => { if (m) m.emissiveIntensity = yVal; });
    gRefs.current.forEach((m) => { if (m) m.emissiveIntensity = gVal; });
    if (pedRef.current) {
      pedRef.current.color.set(phase === 'green' ? '#e2e8f0' : '#f97316');
      pedRef.current.emissive.set(phase === 'green' ? '#38bdf8' : '#ea580c');
      pedRef.current.emissiveIntensity = phase === 'green' ? 2.0 : 1.6;
    }
  });

  const heads: Array<[number, number, number, boolean]> = [
    [-armLength * 0.42, 5.45, 0.2, false],
    [-armLength * 0.85, 5.45, 0.2, false],
    [0, 3.35, 0.22, true], // pole-mounted secondary signal head
  ];

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Concrete anchor plinth */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.3, 0.44, 10]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
      </mesh>
      {/* Tapered matte-charcoal steel upright mast */}
      <mesh position={[0, 3.15, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.16, 5.9, 10]} />
        <meshStandardMaterial color="#1e293b" metalness={0.62} roughness={0.38} />
      </mesh>
      {/* Horizontal overhanging cantilever mast arm along -X */}
      <mesh position={[-armLength / 2, 5.62, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.068, 0.105, armLength, 8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.62} roughness={0.38} />
      </mesh>
      {/* Subtle diagonal brace strut */}
      <mesh position={[-0.95, 5.18, 0]} rotation={[0, 0, -1.08]}>
        <cylinderGeometry args={[0.032, 0.032, 1.9, 6]} />
        <meshStandardMaterial color="#334155" metalness={0.6} />
      </mesh>

      {/* Signal head housings (overhead x2 + side pole x1) */}
      {heads.map(([hx, hy, hz, compact], idx) => (
        <group key={idx} position={[hx, hy, hz]} scale={compact ? 0.8 : 1}>
          {/* High-visibility yellow safety backplate */}
          <mesh position={[0, 0, -0.04]}>
            <boxGeometry args={[0.52, 1.24, 0.05]} />
            <meshStandardMaterial color="#eab308" roughness={0.55} />
          </mesh>
          {/* Matte black aluminum housing */}
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[0.42, 1.12, 0.24]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </mesh>
          {/* Red / Yellow / Green lenses */}
          <mesh position={[0, 0.34, 0.145]}>
            <sphereGeometry args={[0.125, 10, 8]} />
            <meshStandardMaterial
              ref={(el) => { rRefs.current[idx] = el; }}
              color="#7f1d1d"
              emissive="#ef4444"
              emissiveIntensity={axis === 'ns' ? 3.2 : 0.08}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, 0, 0.145]}>
            <sphereGeometry args={[0.125, 10, 8]} />
            <meshStandardMaterial
              ref={(el) => { yRefs.current[idx] = el; }}
              color="#78350f"
              emissive="#facc15"
              emissiveIntensity={0.08}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, -0.34, 0.145]}>
            <sphereGeometry args={[0.125, 10, 8]} />
            <meshStandardMaterial
              ref={(el) => { gRefs.current[idx] = el; }}
              color="#14532d"
              emissive="#22c55e"
              emissiveIntensity={axis === 'ew' ? 3.4 : 0.08}
              roughness={0.2}
            />
          </mesh>
          {/* Protective upper sun visors */}
          {[0.44, 0.1, -0.24].map((vy, vi) => (
            <mesh key={vi} position={[0, vy, 0.24]} rotation={[0.15, 0, 0]}>
              <boxGeometry args={[0.3, 0.04, 0.22]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
          ))}
        </group>
      ))}

      {/* Pedestrian Crossing Signal Box facing crosswalk */}
      <group position={[0.24, 2.35, 0.04]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[0.34, 0.4, 0.2]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.11]}>
          <planeGeometry args={[0.22, 0.28]} />
          <meshStandardMaterial
            ref={pedRef}
            color="#e2e8f0"
            emissive="#38bdf8"
            emissiveIntensity={1.6}
          />
        </mesh>
      </group>
    </group>
  );
};

/** Complete 4-way (or waterfront 3-way T-junction) signal gantry */
export const IntersectionTrafficSignals: React.FC<{
  center: [number, number]; // [cx, cz]
  groundY: number;
  halfNS: number; // half width of N-S cross street (6.8)
  halfEW: number; // half width of E-W avenue (8.4 or 7.2)
  tJunction?: boolean;
}> = ({ center, groundY, halfNS, halfEW, tJunction = false }) => {
  const [cx, cz] = center;
  const px = halfNS + 1.45;
  const pz = halfEW + 1.45;
  const y = groundY + 0.08;

  return (
    <group>
      {/* Eastbound far-right corner (SE): faces West, arm extends North */}
      <TrafficSignalPole position={[cx + px, y, cz + pz]} rotY={-Math.PI / 2} axis="ew" armLength={6.4} />
      {/* Westbound far-right corner (NW): faces East, arm extends South */}
      <TrafficSignalPole position={[cx - px, y, cz - pz]} rotY={Math.PI / 2} axis="ew" armLength={6.4} />
      {/* Northbound far-right corner (NE): faces South, arm extends West */}
      <TrafficSignalPole position={[cx + px, y, cz - pz]} rotY={0} axis="ns" armLength={5.8} />
      {/* Southbound far-right corner (SW) — omitted on North waterfront T-junction */}
      {!tJunction && (
        <TrafficSignalPole position={[cx - px, y, cz + pz]} rotY={Math.PI} axis="ns" armLength={5.8} />
      )}
    </group>
  );
};
