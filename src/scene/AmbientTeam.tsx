import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ExtraDeskSlot } from '../data/employees';
import { BREAK_WAYPOINTS } from '../data/rooms';
import { useOfficeStore } from '../store/useOfficeStore';
import { RoundedHair, SculptedFace, WireframeGlasses } from './CharacterModel';

/**
 * Smooth, rounded, realistic ambient teammate filling out the 2x4 corporate pod grid!
 * When the studio is idle, teammates autonomously stand up, explore the Coffee Bar,
 * Lunch Bistro, Gaming Lounge, Restroom hallway, War Room corridor, and Patio —
 * then smoothly return to their desks when a Boss command arrives.
 */
export const AmbientSeatedEmployee: React.FC<{ slot: ExtraDeskSlot; index: number }> = ({
  slot,
  index,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);

  const look = slot.look;
  const shoeH = look.shoeStyle === 'boot' ? 0.13 : look.shoeStyle === 'sneaker' ? 0.095 : 0.075;

  // Per-character autonomous roaming state stored strictly in refs (60fps, zero React re-renders!)
  const roamRef = useRef({
    x: slot.chairPosition[0],
    y: slot.chairPosition[1],
    z: slot.chairPosition[2],
    rotY: slot.homeRotationY,
    targetX: slot.chairPosition[0],
    targetY: slot.chairPosition[1],
    targetZ: slot.chairPosition[2],
    targetZone: 'desk' as string,
    targetFacingY: slot.homeRotationY,
    targetSeated: true,
    // Stagger initial wander timers so ~7-8 ambient teammates are naturally roaming shortly after load!
    nextDecisionAt: index % 3 === 0 ? 1.4 + (index % 7) * 0.5 : 8.0 + index * 2.1,
  });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const bobT = t + index * 1.13;
    const r = roamRef.current;
    const isBuilding = useOfficeStore.getState().isBuilding;

    // Decision timer: return to desk during active builds; roam freely when idle!
    if (isBuilding) {
      r.targetX = slot.chairPosition[0];
      r.targetY = slot.chairPosition[1];
      r.targetZ = slot.chairPosition[2];
      r.targetZone = 'desk';
      r.targetFacingY = slot.homeRotationY;
      r.targetSeated = true;
    } else if (t >= r.nextDecisionAt) {
      if (r.targetZone !== 'desk' && Math.random() < 0.45) {
        r.targetX = slot.chairPosition[0];
        r.targetY = slot.chairPosition[1];
        r.targetZ = slot.chairPosition[2];
        r.targetZone = 'desk';
        r.targetFacingY = slot.homeRotationY;
        r.targetSeated = true;
        r.nextDecisionAt = t + 10 + Math.random() * 14;
      } else {
        const wp = BREAK_WAYPOINTS[(index * 3 + Math.floor(Math.random() * BREAK_WAYPOINTS.length)) % BREAK_WAYPOINTS.length];
        r.targetX = wp.position[0] + (Math.random() - 0.5) * 0.55;
        r.targetY = wp.position[1];
        r.targetZ = wp.position[2] + (Math.random() - 0.5) * 0.55;
        r.targetZone = wp.zone;
        r.targetFacingY = wp.facingY;
        r.targetSeated = wp.seated;
        r.nextDecisionAt = t + 9 + Math.random() * 12;
      }
    }

    const dx = r.targetX - r.x;
    const dz = r.targetZ - r.z;
    const dist = Math.hypot(dx, dz);
    const isWalking = dist > 0.08;

    if (isWalking) {
      const step = Math.min(dist, 2.35 * dt);
      r.x += (dx / dist) * step;
      r.z += (dz / dist) * step;
      r.rotY = THREE.MathUtils.lerp(r.rotY, Math.atan2(dx, dz), Math.min(1, dt * 7));
    } else {
      r.rotY = THREE.MathUtils.lerp(r.rotY, r.targetFacingY, Math.min(1, dt * 6));
    }
    r.y = THREE.MathUtils.lerp(r.y, r.targetY, Math.min(1, dt * 8));

    if (rootRef.current) {
      rootRef.current.position.set(r.x, r.y, r.z);
      rootRef.current.rotation.y = r.rotY;
    }

    const isSeated = !isWalking && r.targetSeated;
    if (bodyRef.current) {
      const targetBaseY = isSeated ? -0.14 : 0;
      const walkBob = isWalking ? Math.abs(Math.sin(bobT * 8.5)) * 0.032 : Math.sin(bobT * 1.4) * 0.006;
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, targetBaseY + walkBob, Math.min(1, dt * 9));
    }

    if (torsoRef.current) {
      torsoRef.current.rotation.x = isWalking ? 0.04 : isSeated ? 0.05 : 0;
    }
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(bobT * 0.7) * (isWalking ? 0.08 : 0.16);
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (isWalking) {
        const swing = Math.sin(bobT * 8.5) * 0.4;
        leftArmRef.current.rotation.x = swing;
        rightArmRef.current.rotation.x = -swing;
      } else if (isSeated && r.targetZone === 'desk') {
        const bounce = Math.sin(bobT * 6.5) * 0.045;
        leftArmRef.current.rotation.x = -0.95 + bounce;
        rightArmRef.current.rotation.x = -0.95 - bounce;
      } else if (r.targetZone === 'coffee') {
        leftArmRef.current.rotation.x = -0.08;
        rightArmRef.current.rotation.x = -0.82;
      } else if (isSeated) {
        leftArmRef.current.rotation.x = -0.75;
        rightArmRef.current.rotation.x = -0.75;
      } else {
        leftArmRef.current.rotation.x = Math.sin(bobT * 1.3) * 0.05;
        rightArmRef.current.rotation.x = -Math.sin(bobT * 1.3) * 0.05;
      }
    }

    if (leftLegRef.current && rightLegRef.current) {
      if (isWalking) {
        const swing = Math.sin(bobT * 8.5) * 0.36;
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

  return (
    <group ref={rootRef} position={slot.chairPosition} rotation={[0, slot.homeRotationY, 0]}>
      <group ref={bodyRef}>
        {/* Articulated legs for natural standing, strolling & seated poses */}
        <group ref={leftLegRef} position={[-0.125, 0.68, 0]}>
          <mesh position={[0, -0.32, 0]}>
            <cylinderGeometry args={[0.074, 0.064, 0.62, 10]} />
            <meshStandardMaterial color={look.pants} roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.68 + shoeH / 2, 0.045]}>
            <boxGeometry args={[0.12, shoeH, look.shoeStyle === 'oxford' ? 0.24 : 0.21]} />
            <meshStandardMaterial color={look.shoes} roughness={look.shoeStyle === 'oxford' ? 0.3 : 0.65} />
          </mesh>
          {look.shoeStyle === 'sneaker' && (
            <mesh position={[0, -0.67, 0.045]}>
              <boxGeometry args={[0.126, 0.022, 0.22]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.5} />
            </mesh>
          )}
        </group>

        <group ref={rightLegRef} position={[0.125, 0.68, 0]}>
          <mesh position={[0, -0.32, 0]}>
            <cylinderGeometry args={[0.074, 0.064, 0.62, 10]} />
            <meshStandardMaterial color={look.pants} roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.68 + shoeH / 2, 0.045]}>
            <boxGeometry args={[0.12, shoeH, look.shoeStyle === 'oxford' ? 0.24 : 0.21]} />
            <meshStandardMaterial color={look.shoes} roughness={look.shoeStyle === 'oxford' ? 0.3 : 0.65} />
          </mesh>
          {look.shoeStyle === 'sneaker' && (
            <mesh position={[0, -0.67, 0.045]}>
              <boxGeometry args={[0.126, 0.022, 0.22]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.5} />
            </mesh>
          )}
        </group>

        {/* Rounded hips cap */}
        <mesh position={[0, 0.69, 0]}>
          <cylinderGeometry args={[0.175, 0.185, 0.14, 12]} />
          <meshStandardMaterial color={look.pants} roughness={0.8} />
        </mesh>

        {/* Torso + arms + head */}
        <group ref={torsoRef} position={[0, 0.72, 0.0]}>
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.205, 0.172, 0.56, 12]} />
            <meshStandardMaterial color={look.top} roughness={0.7} />
          </mesh>
          {look.innerShirt && (
            <mesh position={[0, 0.41, 0.14]} rotation={[0.12, 0, 0]}>
              <boxGeometry args={[0.12, 0.22, 0.055]} />
              <meshStandardMaterial color={look.innerShirt} roughness={0.58} />
            </mesh>
          )}

          <group ref={leftArmRef} position={[-0.24, 0.48, 0.01]}>
            <mesh position={[0, -0.19, 0]}>
              <capsuleGeometry args={[0.052, 0.32, 4, 8]} />
              <meshStandardMaterial color={look.top} roughness={0.72} />
            </mesh>
            <mesh position={[0, -0.38, 0]}>
              <sphereGeometry args={[0.048, 8, 6]} />
              <meshStandardMaterial color={look.skin} roughness={0.65} />
            </mesh>
          </group>
          <group ref={rightArmRef} position={[0.24, 0.48, 0.01]}>
            <mesh position={[0, -0.19, 0]}>
              <capsuleGeometry args={[0.052, 0.32, 4, 8]} />
              <meshStandardMaterial color={look.top} roughness={0.72} />
            </mesh>
            <mesh position={[0, -0.38, 0]}>
              <sphereGeometry args={[0.048, 8, 6]} />
              <meshStandardMaterial color={look.skin} roughness={0.65} />
            </mesh>
          </group>

          <mesh position={[0, 0.61, 0.0]}>
            <cylinderGeometry args={[0.062, 0.072, 0.12, 8]} />
            <meshStandardMaterial color={look.skin} roughness={0.68} />
          </mesh>

          <group ref={headRef} position={[0, 0.78, 0.01]}>
            <mesh>
              <sphereGeometry args={[0.17, 14, 12]} />
              <meshStandardMaterial color={look.skin} roughness={0.66} />
            </mesh>
            <RoundedHair style={look.hairStyle} color={look.hair} />
            <SculptedFace headRadius={0.17} skinColor={look.skin} browColor={look.hair} expression="happy" />
            {look.glasses && <WireframeGlasses />}
          </group>
        </group>
      </group>
    </group>
  );
};
