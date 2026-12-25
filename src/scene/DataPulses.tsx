import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useOfficeStore } from '../store/useOfficeStore';

export const DataPulses: React.FC = () => {
  const pulses = useOfficeStore((s) => s.pulses);
  const prunePulses = useOfficeStore((s) => s.prunePulses);
  const meshRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const pruneAccum = useRef(0);

  useFrame((_, delta) => {
    pruneAccum.current += delta;
    if (pruneAccum.current > 0.6) {
      pruneAccum.current = 0;
      prunePulses();
    }

    const now = Date.now();
    pulses.forEach((p) => {
      const m = meshRefs.current[p.id];
      if (!m) return;
      const t = Math.min(1, Math.max(0, (now - p.createdAt) / p.durationMs));
      const x = THREE.MathUtils.lerp(p.from[0], p.to[0], t);
      const z = THREE.MathUtils.lerp(p.from[2], p.to[2], t);
      const arcLift = Math.sin(t * Math.PI) * 1.65;
      const y = THREE.MathUtils.lerp(p.from[1], p.to[1], t) + arcLift;
      m.position.set(x, y, z);
      const scale = 0.7 + Math.sin(t * Math.PI) * 0.65;
      m.scale.setScalar(scale);
    });
  });

  return (
    <group>
      {pulses.map((p) => (
        <mesh
          key={p.id}
          ref={(el) => {
            meshRefs.current[p.id] = el;
          }}
        >
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshStandardMaterial
            color={p.color}
            emissive={p.color}
            emissiveIntensity={2.4}
            transparent
            opacity={0.92}
          />
        </mesh>
      ))}
    </group>
  );
};
