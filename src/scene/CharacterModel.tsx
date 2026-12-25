import React, { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { BREAK_WAYPOINTS } from '../data/rooms';
import { useOfficeStore } from '../store/useOfficeStore';
import type { EmployeeStaticProfile, EmployeeStatus, HairStyle } from '../types/office';
import {
  findOfficePath,
  removeLivePerson,
  resolveStepWithCollisions,
  updateLivePerson,
} from './officeNavigation';

const STATUS_META: Record<EmployeeStatus, { label: string; color: string }> = {
  idle: { label: 'Active', color: '#10b981' },
  working: { label: 'Working', color: '#0ea5e9' },
  waiting: { label: 'Waiting', color: '#f59e0b' },
  done: { label: 'Done', color: '#22c55e' },
};

/**
 * Clean, warm, natural 3D sculpted face (inspired by OneSoftwareCompany):
 * soft eyes with white catchlights, brows, sculpted nose, warm curved smile — ZERO flat square patch!
 */
export const SculptedFace: React.FC<{
  headRadius?: number;
  skinColor: string;
  browColor: string;
  expression?: 'focused' | 'happy' | 'thinking' | 'celebrating' | 'relaxed';
  mustache?: boolean;
}> = ({ headRadius = 0.175, skinColor, browColor, expression = 'happy', mustache = false }) => {
  const s = headRadius / 0.175;
  const mouthRot =
    expression === 'focused'
      ? Math.PI
      : expression === 'celebrating'
        ? Math.PI * 1.08
        : Math.PI * 1.15;
  const mouthArc = expression === 'focused' ? Math.PI * 0.45 : Math.PI * 0.7;

  return (
    <group scale={s}>
      {[-0.056, 0.056].map((ex) => (
        <group key={ex}>
          <mesh position={[ex, 0.016, 0.165]}>
            <sphereGeometry args={[0.017, 10, 8]} />
            <meshStandardMaterial color="#231914" roughness={0.35} />
          </mesh>
          <mesh position={[ex + 0.005, 0.022, 0.179]}>
            <sphereGeometry args={[0.005, 6, 6]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh
            position={[ex, 0.052, 0.162]}
            rotation={[0, 0, ex < 0 ? (expression === 'focused' ? -0.1 : 0.1) : expression === 'focused' ? 0.1 : -0.1]}
          >
            <boxGeometry args={[0.05, 0.011, 0.012]} />
            <meshStandardMaterial color={browColor} roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* Subtle sculpted nose */}
      <mesh position={[0, -0.014, 0.176]} scale={[0.9, 1.05, 0.8]}>
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshStandardMaterial color={skinColor} roughness={0.72} />
      </mesh>
      {/* Soft natural rosy cheek warmth for youthful friendly look */}
      {[-0.098, 0.098].map((cx) => (
        <mesh key={`ck-${cx}`} position={[cx, -0.025, 0.143]} scale={[1.15, 0.65, 0.35]}>
          <sphereGeometry args={[0.028, 8, 6]} />
          <meshBasicMaterial color="#e88d7c" transparent opacity={0.18} />
        </mesh>
      ))}
      {/* Warm natural smile / focused mouth */}
      <mesh position={[0, expression === 'focused' ? -0.056 : -0.044, 0.163]} rotation={[0, 0, mouthRot]}>
        <torusGeometry args={[0.036, 0.006, 6, 14, mouthArc]} />
        <meshStandardMaterial color="#a8554d" roughness={0.65} />
      </mesh>
      {mustache && (
        <mesh position={[0, -0.028, 0.173]}>
          <boxGeometry args={[0.075, 0.018, 0.014]} />
          <meshStandardMaterial color={browColor} roughness={0.82} />
        </mesh>
      )}
    </group>
  );
};

/** Rounded, realistic hairstyle meshes centered on head sphere origin (0,0,0), face pointing +Z */
export const RoundedHair: React.FC<{
  style: HairStyle | 'crop' | 'sidepart' | 'waves';
  color: string;
}> = ({ style, color }) => {
  switch (style) {
    case 'bob':
      return (
        <group>
          <mesh position={[0, 0.065, -0.03]}>
            <sphereGeometry args={[0.178, 16, 14]} />
            <meshStandardMaterial color={color} roughness={0.82} />
          </mesh>
          {[-0.145, 0.145].map((hx) => (
            <mesh key={hx} position={[hx, -0.06, -0.06]}>
              <capsuleGeometry args={[0.042, 0.13, 6, 8]} />
              <meshStandardMaterial color={color} roughness={0.84} />
            </mesh>
          ))}
        </group>
      );
    case 'ponytail':
      return (
        <group>
          <mesh position={[0, 0.065, -0.025]}>
            <sphereGeometry args={[0.176, 16, 14]} />
            <meshStandardMaterial color={color} roughness={0.82} />
          </mesh>
          <mesh position={[0, -0.02, -0.19]} rotation={[-0.55, 0, 0]}>
            <capsuleGeometry args={[0.058, 0.22, 6, 8]} />
            <meshStandardMaterial color={color} roughness={0.84} />
          </mesh>
        </group>
      );
    case 'bun':
      return (
        <group>
          <mesh position={[0, 0.065, -0.025]}>
            <sphereGeometry args={[0.176, 16, 14]} />
            <meshStandardMaterial color={color} roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.16, -0.13]}>
            <sphereGeometry args={[0.088, 12, 10]} />
            <meshStandardMaterial color={color} roughness={0.85} />
          </mesh>
        </group>
      );
    case 'curly':
      return (
        <group>
          {[
            [0, 0.1, -0.03, 0.13],
            [-0.11, 0.08, -0.05, 0.09],
            [0.11, 0.08, -0.05, 0.09],
            [0, 0.07, -0.13, 0.095],
            [-0.08, 0.14, 0.01, 0.08],
            [0.08, 0.14, 0.01, 0.08],
          ].map(([cx, cy, cz, r], i) => (
            <mesh key={i} position={[cx, cy, cz]}>
              <sphereGeometry args={[r, 10, 8]} />
              <meshStandardMaterial color={color} roughness={0.9} />
            </mesh>
          ))}
        </group>
      );
    case 'waves':
      return (
        <group>
          <mesh position={[0, 0.065, -0.028]}>
            <sphereGeometry args={[0.178, 16, 14]} />
            <meshStandardMaterial color={color} roughness={0.82} />
          </mesh>
          <mesh position={[0, -0.08, -0.135]} rotation={[0.22, 0, 0]}>
            <capsuleGeometry args={[0.11, 0.1, 6, 10]} />
            <meshStandardMaterial color={color} roughness={0.85} />
          </mesh>
        </group>
      );
    case 'executive':
      /* Handsome, natural layered modern young-men's haircut (23yo founder textured crop-quiff!) */
      return (
        <group>
          {/* Seamless tapered dark crown/back skull cap hugging the head cleanly (never a floating slab!) */}
          <mesh position={[0, 0.056, -0.032]} scale={[0.985, 0.88, 0.99]}>
            <sphereGeometry args={[0.175, 18, 14]} />
            <meshStandardMaterial color={color} roughness={0.78} />
          </mesh>
          {/* Clean short-faded temples stopping cleanly above the ears */}
          {[-0.146, 0.146].map((sx) => (
            <mesh key={sx} position={[sx, 0.042, -0.008]} scale={[0.3, 0.62, 0.68]}>
              <sphereGeometry args={[0.125, 10, 8]} />
              <meshStandardMaterial color={color} roughness={0.82} />
            </mesh>
          ))}
          {/* Textured layered front sweep / modern soft side-part locks sitting flush on upper forehead */}
          <mesh position={[-0.045, 0.148, 0.068]} rotation={[0.18, -0.24, 0.22]} scale={[1.12, 0.62, 0.88]}>
            <sphereGeometry args={[0.072, 12, 10]} />
            <meshStandardMaterial color={color} roughness={0.72} />
          </mesh>
          <mesh position={[0.022, 0.162, 0.066]} rotation={[0.12, -0.18, 0.12]} scale={[1.15, 0.65, 0.92]}>
            <sphereGeometry args={[0.078, 12, 10]} />
            <meshStandardMaterial color={color} roughness={0.7} />
          </mesh>
          <mesh position={[0.088, 0.144, 0.052]} rotation={[0.16, 0.26, -0.24]} scale={[1.05, 0.6, 0.84]}>
            <sphereGeometry args={[0.068, 12, 10]} />
            <meshStandardMaterial color={color} roughness={0.72} />
          </mesh>
          <mesh position={[-0.015, 0.155, -0.01]} rotation={[-0.14, -0.15, 0.08]} scale={[1.38, 0.62, 1.05]}>
            <sphereGeometry args={[0.09, 12, 10]} />
            <meshStandardMaterial color={color} roughness={0.74} />
          </mesh>
          <mesh position={[0.068, 0.132, -0.045]} rotation={[-0.22, 0.22, -0.18]} scale={[1.08, 0.6, 0.92]}>
            <sphereGeometry args={[0.075, 10, 8]} />
            <meshStandardMaterial color={color} roughness={0.76} />
          </mesh>
        </group>
      );
    case 'fade':
      return (
        <mesh position={[0, 0.095, -0.015]} scale={[0.96, 0.68, 0.98]}>
          <sphereGeometry args={[0.176, 14, 12]} />
          <meshStandardMaterial color={color} roughness={0.85} />
        </mesh>
      );
    case 'spiky':
    case 'parted':
    case 'sidepart':
      return (
        <group>
          <mesh position={[0, 0.07, -0.025]} scale={[1.0, 0.88, 1.02]}>
            <sphereGeometry args={[0.176, 16, 14]} />
            <meshStandardMaterial color={color} roughness={0.78} />
          </mesh>
          <mesh position={[0.04, 0.155, 0.01]} rotation={[-0.08, -0.2, -0.08]}>
            <capsuleGeometry args={[0.045, 0.14, 6, 8]} />
            <meshStandardMaterial color={color} roughness={0.76} />
          </mesh>
        </group>
      );
    case 'crop':
    default:
      return (
        <mesh position={[0, 0.08, -0.025]} scale={[0.99, 0.82, 0.99]}>
          <sphereGeometry args={[0.176, 14, 12]} />
          <meshStandardMaterial color={color} roughness={0.84} />
        </mesh>
      );
  }
};

/** Delicate slim wireframe eyeglasses centered around eyes facing +Z */
export const WireframeGlasses: React.FC = () => (
  <group position={[0, 0.016, 0.188]}>
    {[-0.056, 0.056].map((gx) => (
      <mesh key={gx} position={[gx, 0, 0]}>
        <torusGeometry args={[0.036, 0.006, 8, 20]} />
        <meshStandardMaterial color="#64748b" metalness={0.82} roughness={0.25} />
      </mesh>
    ))}
    <mesh position={[0, 0.005, 0]}>
      <boxGeometry args={[0.04, 0.008, 0.008]} />
      <meshStandardMaterial color="#64748b" metalness={0.82} roughness={0.25} />
    </mesh>
  </group>
);

interface CharacterModelProps {
  profile: EmployeeStaticProfile;
  showLabels: boolean;
}

/**
 * Smooth, rounded, naturally proportioned 3D employee character
 * (modeled directly after OneSoftwareCompany/OfficePeople — zero blocky cube people!).
 */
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
  const pathRef = useRef<Array<[number, number]>>([]);
  const lastGoalKeyRef = useRef<string>(profile.homePosition.join(','));
  const stuckRef = useRef({ lastX: profile.homePosition[0], lastZ: profile.homePosition[2], timer: 0 });
  const ap = profile.appearance;

  useEffect(() => {
    // Publish stationary/seated position immediately on frame 0 so everyone avoids us from the start!
    updateLivePerson(`b:${profile.id}`, profile.homePosition[0], profile.homePosition[2], profile.seatedAtHome, 0, 0);
    return () => removeLivePerson(`b:${profile.id}`);
  }, [profile.id, profile.homePosition, profile.seatedAtHome]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime + profile.homePosition[0] * 0.37;
    const targetPos = runtime.targetPosition;
    const goalKey = `${targetPos[0].toFixed(2)},${targetPos[2].toFixed(2)}`;

    if (goalKey !== lastGoalKeyRef.current) {
      lastGoalKeyRef.current = goalKey;
      pathRef.current = findOfficePath(posRef.current.x, posRef.current.z, targetPos[0], targetPos[2]);
      stuckRef.current = { lastX: posRef.current.x, lastZ: posRef.current.z, timer: 0 };
    }

    const totalDist = Math.hypot(targetPos[0] - posRef.current.x, targetPos[2] - posRef.current.z);
    const isWalking = pathRef.current.length > 0 && totalDist > 0.07;

    const matchedWp = BREAK_WAYPOINTS.find(
      (wp) => Math.hypot(wp.position[0] - targetPos[0], wp.position[2] - targetPos[2]) < 0.08
    );

    let vx = 0;
    let vz = 0;

    if (isWalking) {
      const wp = pathRef.current[0];
      const wdx = wp[0] - posRef.current.x;
      const wdz = wp[1] - posRef.current.z;
      const wDist = Math.hypot(wdx, wdz);
      if (wDist < 0.24 && pathRef.current.length > 1) {
        pathRef.current.shift();
      } else {
        const speed = 2.35;
        const step = Math.min(wDist, speed * dt);
        const rawX = posRef.current.x + (wdx / Math.max(0.001, wDist)) * step;
        const rawZ = posRef.current.z + (wdz / Math.max(0.001, wDist)) * step;
        // Only slide straight in on the VERY last short leg (after standing straight behind chair/stool/sofa!)
        const slidingIntoChair = pathRef.current.length === 1 && wDist < 0.72;
        const prevX = posRef.current.x;
        const prevZ = posRef.current.z;
        const [safeX, safeZ] = resolveStepWithCollisions(
          `b:${profile.id}`,
          prevX,
          prevZ,
          rawX,
          rawZ,
          slidingIntoChair
        );
        vx = (safeX - prevX) / Math.max(0.001, dt);
        vz = (safeZ - prevZ) / Math.max(0.001, dt);
        posRef.current.x = safeX;
        posRef.current.z = safeZ;

        // Recompute A* smoothly if momentarily blocked/stuck by coworkers or furniture
        stuckRef.current.timer += dt;
        if (stuckRef.current.timer > 0.9) {
          const moved = Math.hypot(safeX - stuckRef.current.lastX, safeZ - stuckRef.current.lastZ);
          if (moved < 0.08 && !slidingIntoChair) {
            pathRef.current = findOfficePath(safeX, safeZ, targetPos[0], targetPos[2]);
          }
          stuckRef.current = { lastX: safeX, lastZ: safeZ, timer: 0 };
        }

        if (wDist > 0.05) {
          const desiredRot = Math.atan2(wdx, wdz);
          rotRef.current = THREE.MathUtils.lerp(rotRef.current, desiredRot, Math.min(1, dt * 8));
        }
        if (totalDist < 0.08) pathRef.current = [];
      }
      posRef.current.y = THREE.MathUtils.lerp(posRef.current.y, 0, Math.min(1, dt * 7));
    } else {
      pathRef.current = [];
      const isHomeStation =
        runtime.targetZone === 'desk' ||
        runtime.targetZone === 'hr' ||
        runtime.targetZone === 'manager' ||
        runtime.targetZone === 'boss' ||
        runtime.targetZone === 'reception' ||
        runtime.targetZone === 'door';
      const desiredRot = isHomeStation
        ? profile.homeRotationY
        : matchedWp
          ? matchedWp.facingY
          : runtime.targetZone === 'gaming'
            ? Math.PI / 2
            : runtime.targetZone === 'coffee' || runtime.targetZone === 'restroom'
              ? Math.PI
              : Math.PI * 0.5;
      rotRef.current = THREE.MathUtils.lerp(rotRef.current, desiredRot, Math.min(1, dt * 7));
      posRef.current.y = THREE.MathUtils.lerp(posRef.current.y, targetPos[1] ?? 0, Math.min(1, dt * 8));
    }

    if (rootRef.current) {
      rootRef.current.position.set(posRef.current.x, posRef.current.y, posRef.current.z);
      rootRef.current.rotation.y = rotRef.current;
    }

    const isSeated =
      !isWalking &&
      ((profile.seatedAtHome &&
        (runtime.targetZone === 'desk' ||
          runtime.targetZone === 'hr' ||
          runtime.targetZone === 'manager' ||
          runtime.targetZone === 'boss' ||
          runtime.targetZone === 'reception')) ||
        Boolean(matchedWp?.seated));

    updateLivePerson(`b:${profile.id}`, posRef.current.x, posRef.current.z, isSeated, vx, vz);

    if (bodyRef.current) {
      const baseY = isSeated ? -0.14 : 0;
      const bob =
        runtime.expression === 'celebrating' && !isWalking
          ? Math.abs(Math.sin(t * 6.5)) * 0.07
          : isWalking
            ? Math.abs(Math.sin(t * 9)) * 0.035
            : Math.sin(t * 1.4) * 0.008;
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, baseY + bob, Math.min(1, dt * 9));
    }

    if (headRef.current) {
      if (runtime.status === 'working' && !isWalking) {
        headRef.current.rotation.x = 0.07 + Math.sin(t * 3.8) * 0.03;
        headRef.current.rotation.y = Math.sin(t * 1.5) * 0.14;
      } else if (profile.id === 'boss' || profile.id === 'doorman') {
        headRef.current.rotation.x = 0;
        headRef.current.rotation.y = Math.sin(t * 0.55) * 0.28;
      } else {
        headRef.current.rotation.x = 0;
        headRef.current.rotation.y = Math.sin(t * 0.8) * 0.1;
      }
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (isWalking) {
        const swing = Math.sin(t * 9) * 0.42;
        leftArmRef.current.rotation.x = swing;
        rightArmRef.current.rotation.x = -swing;
      } else if ((runtime.status === 'working' || profile.id === 'boss' || profile.id === 'hr' || profile.id === 'manager') && isSeated) {
        const typeBounce = Math.sin(t * (runtime.status === 'working' ? 11 : 4.5)) * 0.055;
        leftArmRef.current.rotation.x = -0.96 + typeBounce;
        rightArmRef.current.rotation.x = -0.96 - typeBounce;
      } else if (runtime.expression === 'celebrating') {
        leftArmRef.current.rotation.x = -2.35 + Math.sin(t * 7) * 0.2;
        rightArmRef.current.rotation.x = -2.35 - Math.sin(t * 7) * 0.2;
      } else if (runtime.targetZone === 'coffee') {
        leftArmRef.current.rotation.x = -0.1;
        rightArmRef.current.rotation.x = -0.82;
      } else if (isSeated) {
        leftArmRef.current.rotation.x = -0.78 + Math.sin(t * 1.6) * 0.02;
        rightArmRef.current.rotation.x = -0.78 - Math.sin(t * 1.6) * 0.02;
      } else {
        leftArmRef.current.rotation.x = Math.sin(t * 1.3) * 0.04;
        rightArmRef.current.rotation.x = -Math.sin(t * 1.3) * 0.04;
      }
    }

    if (leftLegRef.current && rightLegRef.current) {
      if (isWalking) {
        const swing = Math.sin(t * 9) * 0.38;
        leftLegRef.current.rotation.x = -swing;
        rightLegRef.current.rotation.x = swing;
      } else if (isSeated) {
        leftLegRef.current.rotation.x = -1.48;
        rightLegRef.current.rotation.x = -1.48;
      } else {
        leftLegRef.current.rotation.x = 0;
        rightLegRef.current.rotation.x = 0;
      }
    }
  });

  const statusMeta = STATUS_META[runtime.status];
  const isSneaker = ap.shoeStyle === 'sneakers';
  const shoeH = ap.shoeStyle === 'boots' ? 0.13 : isSneaker ? 0.095 : 0.075;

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
        {/* Smooth rounded cylinder legs + sculpted realistic shoes (resting flush at y = 0) */}
        <group ref={leftLegRef} position={[-0.125, 0.68, 0]}>
          <mesh position={[0, -0.32, 0]} castShadow>
            <cylinderGeometry args={[0.078, 0.068, 0.62, 12]} />
            <meshStandardMaterial color={ap.pantsColor} roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.68 + shoeH / 2, 0.045]} castShadow>
            <boxGeometry args={[0.125, shoeH, ap.shoeStyle === 'formal' ? 0.25 : 0.22]} />
            <meshStandardMaterial color={ap.shoeColor} roughness={ap.shoeStyle === 'formal' ? 0.28 : 0.62} />
          </mesh>
          {isSneaker && (
            <mesh position={[0, -0.67, 0.045]}>
              <boxGeometry args={[0.132, 0.025, 0.23]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.5} />
            </mesh>
          )}
        </group>

        <group ref={rightLegRef} position={[0.125, 0.68, 0]}>
          <mesh position={[0, -0.32, 0]} castShadow>
            <cylinderGeometry args={[0.078, 0.068, 0.62, 12]} />
            <meshStandardMaterial color={ap.pantsColor} roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.68 + shoeH / 2, 0.045]} castShadow>
            <boxGeometry args={[0.125, shoeH, ap.shoeStyle === 'formal' ? 0.25 : 0.22]} />
            <meshStandardMaterial color={ap.shoeColor} roughness={ap.shoeStyle === 'formal' ? 0.28 : 0.62} />
          </mesh>
          {isSneaker && (
            <mesh position={[0, -0.67, 0.045]}>
              <boxGeometry args={[0.132, 0.025, 0.23]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.5} />
            </mesh>
          )}
        </group>

        {/* Rounded hips pelvis cap */}
        <mesh position={[0, 0.69, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.19, 0.14, 14]} />
          <meshStandardMaterial color={ap.pantsColor} roughness={0.8} />
        </mesh>

        {/* Tapered realistic torso (cylinder) */}
        <mesh position={[0, 1.0, 0]} castShadow>
          <cylinderGeometry args={[0.215, 0.178, 0.58, 16]} />
          <meshStandardMaterial color={ap.outfitColor} roughness={0.68} />
        </mesh>

        {/* Layered inner shirt collar / lapel / tie / belt */}
        {(ap.outfitType === 'blazer' || ap.outfitType === 'cardigan' || ap.outfitType === 'reception') && (
          <mesh position={[0, 1.12, 0.145]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[0.13, 0.26, 0.06]} />
            <meshStandardMaterial color={ap.accentColor} roughness={0.52} />
          </mesh>
        )}
        {profile.id === 'boss' && (
          <mesh position={[0, 1.05, 0.195]}>
            <boxGeometry args={[0.044, 0.28, 0.02]} />
            <meshStandardMaterial color="#0284c7" roughness={0.38} />
          </mesh>
        )}
        {profile.id === 'doorman' && (
          <>
            <mesh position={[0, 0.72, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.065, 16]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.72, 0.195]}>
              <boxGeometry args={[0.075, 0.055, 0.025]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.88} roughness={0.22} />
            </mesh>
            <mesh position={[0.1, 1.12, 0.19]}>
              <boxGeometry args={[0.055, 0.07, 0.018]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.2} />
            </mesh>
          </>
        )}
        {ap.accessories.includes('lanyard') && (
          <mesh position={[0.085, 1.06, 0.185]}>
            <boxGeometry args={[0.045, 0.08, 0.015]} />
            <meshStandardMaterial color={profile.accentColor} emissive={profile.accentColor} emissiveIntensity={0.2} />
          </mesh>
        )}

        {/* Smooth capsule arms with rounded hands */}
        <group ref={leftArmRef} position={[-0.245, 1.21, 0]}>
          <mesh position={[0, -0.19, 0]} castShadow>
            <capsuleGeometry args={[0.055, 0.34, 6, 10]} />
            <meshStandardMaterial color={ap.outfitColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.39, 0]}>
            <sphereGeometry args={[0.05, 10, 8]} />
            <meshStandardMaterial color={ap.skinTone} roughness={0.65} />
          </mesh>
          {ap.accessories.includes('watch') && (
            <mesh position={[0, -0.34, 0]}>
              <cylinderGeometry args={[0.056, 0.056, 0.026, 12]} />
              <meshStandardMaterial color={profile.id === 'boss' ? '#fbbf24' : '#64748b'} metalness={0.85} roughness={0.22} />
            </mesh>
          )}
        </group>

        <group ref={rightArmRef} position={[0.245, 1.21, 0]}>
          <mesh position={[0, -0.19, 0]} castShadow>
            <capsuleGeometry args={[0.055, 0.34, 6, 10]} />
            <meshStandardMaterial color={ap.outfitColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.39, 0]}>
            <sphereGeometry args={[0.05, 10, 8]} />
            <meshStandardMaterial color={ap.skinTone} roughness={0.65} />
          </mesh>
          {runtime.targetZone === 'coffee' && (
            <mesh position={[0, -0.38, 0.08]}>
              <cylinderGeometry args={[0.048, 0.042, 0.11, 10]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.3} />
            </mesh>
          )}
        </group>

        {/* Cylindrical Neck */}
        <mesh position={[0, 1.34, 0]}>
          <cylinderGeometry args={[0.065, 0.075, 0.13, 12]} />
          <meshStandardMaterial color={ap.skinTone} roughness={0.68} />
        </mesh>

        {/* Smooth Sphere Head + Sculpted Face + Rounded Hairstyle */}
        <group ref={headRef} position={[0, 1.52, 0.01]}>
          <mesh castShadow>
            <sphereGeometry args={[0.175, 22, 18]} />
            <meshStandardMaterial color={ap.skinTone} roughness={0.66} />
          </mesh>

          <RoundedHair style={ap.hairStyle} color={ap.hairColor} />
          {/* Natural sculpted ears peeking beneath short masculine haircuts (makes 23yo Boss look crisp & real!) */}
          {(ap.hairStyle === 'executive' || ap.hairStyle === 'fade' || ap.hairStyle === 'spiky') &&
            [-0.172, 0.172].map((ex) => (
              <mesh key={`ear-${ex}`} position={[ex, -0.008, -0.008]} scale={[0.45, 1.0, 0.72]}>
                <sphereGeometry args={[0.044, 8, 8]} />
                <meshStandardMaterial color={ap.skinTone} roughness={0.68} />
              </mesh>
            ))}
          <SculptedFace
            headRadius={0.175}
            skinColor={ap.skinTone}
            browColor={ap.hairColor}
            expression={runtime.expression}
            mustache={profile.id === 'doorman'}
          />

          {ap.accessories.includes('glasses') && <WireframeGlasses />}

          {ap.accessories.includes('headphones') && (
            <>
              <mesh position={[0, 0.03, 0]} rotation={[0, 0, Math.PI / 2]}>
                <torusGeometry args={[0.19, 0.016, 8, 20, Math.PI]} />
                <meshStandardMaterial color="#334155" roughness={0.4} />
              </mesh>
              <mesh position={[-0.186, 0.0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.055, 0.055, 0.045, 12]} />
                <meshStandardMaterial color={profile.accentColor} roughness={0.38} />
              </mesh>
              <mesh position={[0.186, 0.0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.055, 0.055, 0.045, 12]} />
                <meshStandardMaterial color={profile.accentColor} roughness={0.38} />
              </mesh>
            </>
          )}

          {ap.accessories.includes('cap') && (
            <group position={[0, 0.12, 0]}>
              <mesh>
                <cylinderGeometry args={[0.192, 0.178, 0.1, 18]} />
                <meshStandardMaterial color="#0f172a" roughness={0.5} />
              </mesh>
              <mesh position={[0, -0.04, 0.175]} rotation={[0.18, 0, 0]}>
                <boxGeometry args={[0.25, 0.024, 0.15]} />
                <meshStandardMaterial color="#0b0f17" roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.01, 0.186]}>
                <boxGeometry args={[0.048, 0.048, 0.014]} />
                <meshStandardMaterial color="#fbbf24" metalness={0.85} />
              </mesh>
            </group>
          )}
        </group>

        {/* Clean fast floating nameplate (no backdrop-blur/distanceFactor DOM reflow lag!) */}
        {showLabels && (
          <Html position={[0, 1.98, 0]} center zIndexRange={[10, 0]}>
            <button
              type="button"
              onClick={handleClick}
              className="pointer-events-auto flex items-center gap-1 rounded-full bg-slate-900/92 px-2 py-0.5 text-[10px] font-semibold text-white shadow-md ring-1 ring-white/20 transition hover:bg-indigo-700 whitespace-nowrap cursor-pointer"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${runtime.status === 'working' ? 'animate-pulse' : ''}`}
                style={{ backgroundColor: profile.id === 'boss' ? '#fbbf24' : statusMeta.color }}
              />
              <span>{profile.id === 'boss' ? profile.name : profile.shortRole}</span>
              <span className="text-[9px] font-medium text-slate-300">
                {runtime.status === 'working'
                  ? `${runtime.progress}%`
                  : profile.id === 'boss'
                    ? 'CEO'
                    : ''}
              </span>
            </button>
          </Html>
        )}
      </group>
    </group>
  );
};
