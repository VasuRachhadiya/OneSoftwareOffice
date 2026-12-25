import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useOfficeStore } from '../store/useOfficeStore';
import type { EmployeeStaticProfile, EmployeeStatus } from '../types/office';
import { getFaceTexture } from './textures';

const STATUS_META: Record<EmployeeStatus, { label: string; color: string }> = {
  idle: { label: 'Idle', color: '#64748b' },
  working: { label: 'Working', color: '#0ea5e9' },
  waiting: { label: 'Waiting', color: '#f59e0b' },
  done: { label: 'Done', color: '#22c55e' },
};

interface CharacterModelProps {
  profile: EmployeeStaticProfile;
  showLabels: boolean;
}

export const CharacterModel: React.FC<CharacterModelProps> = ({ profile, showLabels }) => {
  const runtime = useOfficeStore((s) => s.employees[profile.id]);
  const focusMonitor = useOfficeStore((s) => s.focusEmployeeMonitor);
  const setWorkstationOpen = useOfficeStore((s) => s.setWorkstationOpenId);

  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);

  const posRef = useRef(new THREE.Vector3(...profile.homePosition));
  const rotRef = useRef(profile.homeRotationY);

  const faceTex = useMemo(
    () => getFaceTexture(profile.appearance.skinTone, runtime.expression),
    [profile.appearance.skinTone, runtime.expression]
  );

  const ap = profile.appearance;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetPos = runtime.targetPosition;
    const dx = targetPos[0] - posRef.current.x;
    const dz = targetPos[2] - posRef.current.z;
    const dist = Math.hypot(dx, dz);
    const isWalking = dist > 0.08;

    if (isWalking) {
      const speed = 2.65;
      const step = Math.min(dist, speed * dt);
      posRef.current.x += (dx / dist) * step;
      posRef.current.z += (dz / dist) * step;
      const desiredRot = Math.atan2(dx, dz);
      rotRef.current = THREE.MathUtils.lerp(rotRef.current, desiredRot, Math.min(1, dt * 8));
    } else {
      const desiredRot =
        runtime.targetZone === 'desk' ||
        runtime.targetZone === 'hr' ||
        runtime.targetZone === 'reception' ||
        runtime.targetZone === 'door'
          ? profile.homeRotationY
          : runtime.targetZone === 'gaming'
            ? 0
            : Math.PI * 0.5;
      rotRef.current = THREE.MathUtils.lerp(rotRef.current, desiredRot, Math.min(1, dt * 6));
    }

    if (rootRef.current) {
      rootRef.current.position.set(posRef.current.x, 0, posRef.current.z);
      rootRef.current.rotation.y = rotRef.current;
    }

    const isSeated =
      !isWalking &&
      ((profile.seatedAtHome &&
        (runtime.targetZone === 'desk' ||
          runtime.targetZone === 'hr' ||
          runtime.targetZone === 'reception')) ||
        runtime.targetZone === 'lunch');

    if (bodyRef.current) {
      const targetY = isSeated ? -0.19 : 0;
      const bounce =
        runtime.expression === 'celebrating' && !isWalking
          ? Math.abs(Math.sin(t * 7 + profile.homePosition[0])) * 0.1
          : isWalking
            ? Math.abs(Math.sin(t * 9)) * 0.04
            : Math.sin(t * 1.8 + profile.homePosition[2]) * 0.012;
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, targetY + bounce, Math.min(1, dt * 9));
    }

    if (headRef.current) {
      if (runtime.status === 'working' && !isWalking) {
        headRef.current.rotation.x = 0.08 + Math.sin(t * 4.2 + profile.homePosition[0]) * 0.04;
        headRef.current.rotation.y = Math.sin(t * 1.9 + profile.homePosition[2]) * 0.12;
      } else if (runtime.expression === 'celebrating') {
        headRef.current.rotation.x = -0.06;
        headRef.current.rotation.y = Math.sin(t * 5) * 0.15;
      } else {
        headRef.current.rotation.x = 0;
        headRef.current.rotation.y = Math.sin(t * 0.9 + profile.homePosition[0]) * 0.08;
      }
    }

    // Arms & legs animation
    if (leftArmRef.current && rightArmRef.current) {
      if (isWalking) {
        const swing = Math.sin(t * 9) * 0.45;
        leftArmRef.current.rotation.x = swing;
        rightArmRef.current.rotation.x = -swing;
      } else if (runtime.status === 'working' && isSeated) {
        leftArmRef.current.rotation.x = -0.82 + Math.sin(t * 14 + 0.5) * 0.09;
        rightArmRef.current.rotation.x = -0.82 + Math.sin(t * 14 + 2.1) * 0.09;
      } else if (runtime.expression === 'celebrating') {
        leftArmRef.current.rotation.x = -2.4 + Math.sin(t * 8) * 0.25;
        rightArmRef.current.rotation.x = -2.4 - Math.sin(t * 8) * 0.25;
      } else if (runtime.targetZone === 'coffee') {
        leftArmRef.current.rotation.x = -0.1;
        rightArmRef.current.rotation.x = -0.95; // holding mug
      } else if (isSeated) {
        leftArmRef.current.rotation.x = -0.45;
        rightArmRef.current.rotation.x = -0.45;
      } else {
        leftArmRef.current.rotation.x = Math.sin(t * 1.4) * 0.05;
        rightArmRef.current.rotation.x = -Math.sin(t * 1.4) * 0.05;
      }
    }

    if (leftLegRef.current && rightLegRef.current) {
      if (isWalking) {
        const swing = Math.sin(t * 9) * 0.42;
        leftLegRef.current.rotation.x = -swing;
        rightLegRef.current.rotation.x = swing;
      } else if (isSeated) {
        leftLegRef.current.rotation.x = -1.42;
        rightLegRef.current.rotation.x = -1.42;
      } else {
        leftLegRef.current.rotation.x = 0;
        rightLegRef.current.rotation.x = 0;
      }
    }
  });

  const statusMeta = STATUS_META[runtime.status];

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    focusMonitor(profile.id);
    if (profile.isBuilder) {
      window.setTimeout(() => setWorkstationOpen(profile.id), 520);
    }
  };

  return (
    <group
      ref={rootRef}
      position={profile.homePosition}
      rotation={[0, profile.homeRotationY, 0]}
      scale={ap.heightScale}
      onClick={handleClick}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'default'; }}
    >
      <group ref={bodyRef}>
        {/* Shoes + Legs (hip pivots at y=0.62; shoes rest flush at y=0.00) */}
        <group ref={leftLegRef} position={[-0.1, 0.62, 0]}>
          <mesh position={[0, -0.26, 0]} castShadow>
            <boxGeometry args={[0.14, 0.52, 0.14]} />
            <meshStandardMaterial color={ap.pantsColor} roughness={0.82} />
          </mesh>
          <mesh position={[0, -0.57, 0.04]} castShadow>
            <boxGeometry args={[0.15, 0.1, 0.22]} />
            <meshStandardMaterial color={ap.shoeColor} roughness={ap.shoeStyle === 'formal' ? 0.35 : 0.7} />
          </mesh>
        </group>
        <group ref={rightLegRef} position={[0.1, 0.62, 0]}>
          <mesh position={[0, -0.26, 0]} castShadow>
            <boxGeometry args={[0.14, 0.52, 0.14]} />
            <meshStandardMaterial color={ap.pantsColor} roughness={0.82} />
          </mesh>
          <mesh position={[0, -0.57, 0.04]} castShadow>
            <boxGeometry args={[0.15, 0.1, 0.22]} />
            <meshStandardMaterial color={ap.shoeColor} roughness={ap.shoeStyle === 'formal' ? 0.35 : 0.7} />
          </mesh>
        </group>

        {/* Torso / Distinct Outfit */}
        <mesh position={[0, 0.88, 0]} castShadow>
          <boxGeometry args={[0.38, 0.54, 0.22]} />
          <meshStandardMaterial color={ap.outfitColor} roughness={0.72} />
        </mesh>

        {/* Outfit styling details (patterns / collars / lapels / trim) */}
        {ap.pattern === 'stripe' && (
          <mesh position={[0, 0.9, 0.114]}>
            <boxGeometry args={[0.38, 0.09, 0.01]} />
            <meshStandardMaterial color={ap.accentColor} />
          </mesh>
        )}
        {ap.pattern === 'plaid' && (
          <>
            <mesh position={[0, 0.88, 0.114]}><boxGeometry args={[0.04, 0.52, 0.01]} /><meshStandardMaterial color={ap.accentColor} /></mesh>
            <mesh position={[0, 0.92, 0.114]}><boxGeometry args={[0.37, 0.035, 0.01]} /><meshStandardMaterial color={ap.accentColor} /></mesh>
          </>
        )}
        {(ap.outfitType === 'blazer' || ap.outfitType === 'doorman' || ap.outfitType === 'reception') && (
          <mesh position={[0, 1.0, 0.114]}>
            <boxGeometry args={[0.12, 0.26, 0.012]} />
            <meshStandardMaterial color={ap.accentColor} />
          </mesh>
        )}
        {ap.outfitType === 'doorman' && (
          <>
            <mesh position={[-0.12, 1.04, 0.118]}><boxGeometry args={[0.04, 0.04, 0.01]} /><meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} /></mesh>
            <mesh position={[0.12, 1.04, 0.118]}><boxGeometry args={[0.04, 0.04, 0.01]} /><meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} /></mesh>
          </>
        )}
        {ap.accessories.includes('lanyard') && (
          <mesh position={[0, 0.95, 0.118]}>
            <boxGeometry args={[0.03, 0.22, 0.01]} />
            <meshStandardMaterial color={profile.accentColor} />
            <mesh position={[0, -0.14, 0.008]}>
              <boxGeometry args={[0.07, 0.09, 0.01]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
          </mesh>
        )}

        {/* Arms (shoulder pivots at y=1.12 for clean typing/celebrating/holding coffee) */}
        <group ref={leftArmRef} position={[-0.25, 1.12, 0]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <boxGeometry args={[0.11, 0.42, 0.11]} />
            <meshStandardMaterial color={ap.outfitColor} roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.44, 0]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color={ap.skinTone} roughness={0.65} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.25, 1.12, 0]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <boxGeometry args={[0.11, 0.42, 0.11]} />
            <meshStandardMaterial color={ap.outfitColor} roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.44, 0]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color={ap.skinTone} roughness={0.65} />
          </mesh>
          {/* Coffee mug in hand when taking a coffee break */}
          {runtime.targetZone === 'coffee' && (
            <mesh position={[0, -0.44, 0.08]}>
              <cylinderGeometry args={[0.045, 0.04, 0.1, 8]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
          )}
        </group>

        {/* Head with dynamic facial expression canvas texture */}
        <group ref={headRef} position={[0, 1.37, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.32, 0.32, 0.3]} />
            <meshStandardMaterial color={ap.skinTone} roughness={0.62} />
          </mesh>
          {/* Face plane (+Z front of head) */}
          <mesh position={[0, 0, 0.153]}>
            <planeGeometry args={[0.28, 0.28]} />
            <meshBasicMaterial map={faceTex} />
          </mesh>

          {/* Distinct Hairstyles */}
          <mesh position={[0, 0.16, -0.01]} castShadow>
            <boxGeometry args={[0.34, 0.11, 0.33]} />
            <meshStandardMaterial color={ap.hairColor} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.02, -0.155]}>
            <boxGeometry args={[0.34, 0.28, 0.05]} />
            <meshStandardMaterial color={ap.hairColor} roughness={0.85} />
          </mesh>
          {ap.hairStyle === 'bun' && (
            <mesh position={[0, 0.16, -0.2]}>
              <sphereGeometry args={[0.095, 10, 10]} />
              <meshStandardMaterial color={ap.hairColor} roughness={0.85} />
            </mesh>
          )}
          {ap.hairStyle === 'ponytail' && (
            <mesh position={[0, -0.02, -0.22]} rotation={[0.35, 0, 0]}>
              <boxGeometry args={[0.1, 0.26, 0.09]} />
              <meshStandardMaterial color={ap.hairColor} roughness={0.85} />
            </mesh>
          )}
          {ap.hairStyle === 'curly' && (
            <>
              <mesh position={[-0.14, 0.16, 0.08]}><sphereGeometry args={[0.09, 8, 8]} /><meshStandardMaterial color={ap.hairColor} /></mesh>
              <mesh position={[0.14, 0.16, 0.08]}><sphereGeometry args={[0.09, 8, 8]} /><meshStandardMaterial color={ap.hairColor} /></mesh>
              <mesh position={[0, 0.22, 0.02]}><sphereGeometry args={[0.1, 8, 8]} /><meshStandardMaterial color={ap.hairColor} /></mesh>
            </>
          )}
          {ap.hairStyle === 'spiky' && (
            <>
              <mesh position={[-0.08, 0.25, 0.04]} rotation={[0.2, 0, -0.2]}><coneGeometry args={[0.06, 0.14, 5]} /><meshStandardMaterial color={ap.hairColor} /></mesh>
              <mesh position={[0.06, 0.26, 0.02]} rotation={[0.1, 0, 0.2]}><coneGeometry args={[0.065, 0.16, 5]} /><meshStandardMaterial color={ap.hairColor} /></mesh>
            </>
          )}
          {ap.hairStyle === 'bob' && (
            <>
              <mesh position={[-0.175, -0.02, -0.01]}><boxGeometry args={[0.06, 0.28, 0.26]} /><meshStandardMaterial color={ap.hairColor} /></mesh>
              <mesh position={[0.175, -0.02, -0.01]}><boxGeometry args={[0.06, 0.28, 0.26]} /><meshStandardMaterial color={ap.hairColor} /></mesh>
            </>
          )}

          {/* Accessories */}
          {ap.accessories.includes('glasses') && (
            <group position={[0, 0.02, 0.162]}>
              <mesh position={[-0.07, 0, 0]}><boxGeometry args={[0.1, 0.06, 0.015]} /><meshStandardMaterial color="#0f172a" wireframe /></mesh>
              <mesh position={[0.07, 0, 0]}><boxGeometry args={[0.1, 0.06, 0.015]} /><meshStandardMaterial color="#0f172a" wireframe /></mesh>
              <mesh position={[0, 0, 0]}><boxGeometry args={[0.04, 0.015, 0.015]} /><meshStandardMaterial color="#0f172a" /></mesh>
            </group>
          )}
          {ap.accessories.includes('headphones') && (
            <>
              <mesh position={[0, 0.22, 0]}><boxGeometry args={[0.38, 0.035, 0.06]} /><meshStandardMaterial color="#334155" /></mesh>
              <mesh position={[-0.185, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.065, 0.065, 0.05, 10]} /><meshStandardMaterial color={profile.accentColor} /></mesh>
              <mesh position={[0.185, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.065, 0.065, 0.05, 10]} /><meshStandardMaterial color={profile.accentColor} /></mesh>
            </>
          )}
          {ap.accessories.includes('cap') && (
            <>
              <mesh position={[0, 0.19, 0.02]}><cylinderGeometry args={[0.19, 0.2, 0.09, 12]} /><meshStandardMaterial color="#0f172a" /></mesh>
              <mesh position={[0, 0.155, 0.19]}><boxGeometry args={[0.26, 0.025, 0.14]} /><meshStandardMaterial color="#0f172a" /></mesh>
            </>
          )}
        </group>

        {/* Floating nameplate + color-coded status indicator */}
        {showLabels && (
          <Html position={[0, 1.98, 0]} center distanceFactor={19} zIndexRange={[10, 0]}>
            <button
              type="button"
              onClick={handleClick}
              className="pointer-events-auto flex items-center gap-1.5 rounded-full bg-slate-900/85 px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-lg ring-1 ring-white/20 backdrop-blur-sm transition hover:scale-105 whitespace-nowrap cursor-pointer"
            >
              <span
                className={`h-2 w-2 rounded-full ${runtime.status === 'working' ? 'animate-pulse' : ''}`}
                style={{ backgroundColor: statusMeta.color }}
              />
              <span>{profile.shortRole}</span>
              <span className="text-[9px] font-medium text-slate-300">
                {runtime.status === 'working' ? `${runtime.progress}%` : statusMeta.label}
              </span>
            </button>
          </Html>
        )}
      </group>
    </group>
  );
};
