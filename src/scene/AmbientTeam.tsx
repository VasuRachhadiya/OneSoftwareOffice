import React, { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ExtraDeskSlot } from '../data/employees';
import { BREAK_WAYPOINTS } from '../data/rooms';
import { useOfficeStore } from '../store/useOfficeStore';
import { RoundedHair, SculptedFace, WireframeGlasses } from './CharacterModel';
import { claimedBreakSpots } from './LivingOfficeController';
import {
  findOfficePath,
  removeLivePerson,
  resolveStepWithCollisions,
  updateLivePerson,
} from './officeNavigation';

/** Module-level cap so ONLY 3 ambient teammates ever leave their desks at once (zero hallway crowding!) */
const activeAmbientRoamers = new Set<number>();
const MAX_AMBIENT_ROAMERS = 3;

/**
 * Smooth, rounded, realistic ambient teammate filling out the 2x4 corporate pod grid!
 * Staggered real-world rhythm: ~85% stay seated calmly working at their desks,
 * while up to 3 take turns sitting neatly on Coffee Stools, Lunch Chairs, or the Gaming Sofa!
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
    claimedWpId: null as string | null,
    path: [] as Array<[number, number]>,
    lastCheckX: slot.chairPosition[0],
    lastCheckZ: slot.chairPosition[2],
    stuckTimer: 0,
    // Heavily staggered timers so teammates rotate smoothly one-by-one rather than all at once!
    nextDecisionAt:
      index === 2 ? 3.0 : index === 9 ? 7.5 : index === 14 ? 14.0 : 18.0 + index * 3.8,
  });

  useEffect(() => {
    // Publish stationary chair position immediately so roaming coworkers route cleanly around us from frame 0!
    updateLivePerson(`a:${index}`, slot.chairPosition[0], slot.chairPosition[2], true, 0, 0);
    return () => {
      activeAmbientRoamers.delete(index);
      claimedBreakSpots.delete(`a:${index}`);
      removeLivePerson(`a:${index}`);
    };
  }, [index, slot.chairPosition]);

  const releaseSpot = () => {
    const r = roamRef.current;
    activeAmbientRoamers.delete(index);
    claimedBreakSpots.delete(`a:${index}`);
    r.claimedWpId = null;
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const bobT = t + index * 1.13;
    const r = roamRef.current;
    const isBuilding = useOfficeStore.getState().isBuilding;

    if (isBuilding) {
      if (r.targetZone !== 'desk') {
        releaseSpot();
        r.targetX = slot.chairPosition[0];
        r.targetY = slot.chairPosition[1];
        r.targetZ = slot.chairPosition[2];
        r.targetZone = 'desk';
        r.targetFacingY = slot.homeRotationY;
        r.targetSeated = true;
        r.path = findOfficePath(r.x, r.z, r.targetX, r.targetZ);
      }
    } else if (t >= r.nextDecisionAt) {
      if (r.targetZone !== 'desk') {
        releaseSpot();
        r.targetX = slot.chairPosition[0];
        r.targetY = slot.chairPosition[1];
        r.targetZ = slot.chairPosition[2];
        r.targetZone = 'desk';
        r.targetFacingY = slot.homeRotationY;
        r.targetSeated = true;
        r.path = findOfficePath(r.x, r.z, r.targetX, r.targetZ);
        r.nextDecisionAt = t + 26 + Math.random() * 20;
      } else if (activeAmbientRoamers.size < MAX_AMBIENT_ROAMERS) {
        const used = new Set(claimedBreakSpots.values());
        const free = BREAK_WAYPOINTS.filter((wp) => !used.has(wp.id));
        if (free.length > 0) {
          const wp = free[Math.floor(Math.random() * free.length)];
          activeAmbientRoamers.add(index);
          claimedBreakSpots.set(`a:${index}`, wp.id);
          r.claimedWpId = wp.id;
          r.targetX = wp.position[0];
          r.targetY = wp.position[1];
          r.targetZ = wp.position[2];
          r.targetZone = wp.zone;
          r.targetFacingY = wp.facingY;
          r.targetSeated = wp.seated;
          r.path = findOfficePath(r.x, r.z, r.targetX, r.targetZ);
          r.nextDecisionAt = t + 18 + Math.random() * 14;
        } else {
          r.nextDecisionAt = t + 8 + Math.random() * 6;
        }
      } else {
        r.nextDecisionAt = t + 6 + Math.random() * 7;
      }
    }

    const totalDist = Math.hypot(r.targetX - r.x, r.targetZ - r.z);
    const isWalking = r.path.length > 0 && totalDist > 0.06;
    let vx = 0;
    let vz = 0;

    if (isWalking) {
      const wp = r.path[0];
      const wdx = wp[0] - r.x;
      const wdz = wp[1] - r.z;
      const wDist = Math.hypot(wdx, wdz);
      if (wDist < 0.24 && r.path.length > 1) {
        r.path.shift();
      } else {
        const step = Math.min(wDist, 2.15 * dt);
        const rawX = r.x + (wdx / Math.max(0.001, wDist)) * step;
        const rawZ = r.z + (wdz / Math.max(0.001, wDist)) * step;
        const slidingIntoChair = r.path.length === 1 && wDist < 0.72;
        const prevX = r.x;
        const prevZ = r.z;
        const [safeX, safeZ] = resolveStepWithCollisions(`a:${index}`, prevX, prevZ, rawX, rawZ, slidingIntoChair);
        vx = (safeX - prevX) / Math.max(0.001, dt);
        vz = (safeZ - prevZ) / Math.max(0.001, dt);
        r.x = safeX;
        r.z = safeZ;

        r.stuckTimer += dt;
        if (r.stuckTimer > 0.9) {
          const moved = Math.hypot(safeX - r.lastCheckX, safeZ - r.lastCheckZ);
          if (moved < 0.08 && !slidingIntoChair) {
            r.path = findOfficePath(safeX, safeZ, r.targetX, r.targetZ);
          }
          r.lastCheckX = safeX;
          r.lastCheckZ = safeZ;
          r.stuckTimer = 0;
        }

        if (wDist > 0.05) {
          r.rotY = THREE.MathUtils.lerp(r.rotY, Math.atan2(wdx, wdz), Math.min(1, dt * 7));
        }
        if (totalDist < 0.08) r.path = [];
      }
      r.y = THREE.MathUtils.lerp(r.y, 0, Math.min(1, dt * 7));
    } else {
      r.path = [];
      r.rotY = THREE.MathUtils.lerp(r.rotY, r.targetFacingY, Math.min(1, dt * 7));
      r.y = THREE.MathUtils.lerp(r.y, r.targetY, Math.min(1, dt * 8));
    }

    if (rootRef.current) {
      rootRef.current.position.set(r.x, r.y, r.z);
      rootRef.current.rotation.y = r.rotY;
    }

    const isSeated = !isWalking && r.targetSeated;
    updateLivePerson(`a:${index}`, r.x, r.z, isSeated, vx, vz);
    if (bodyRef.current) {
      const targetBaseY = isSeated ? -0.14 : 0;
      const walkBob = isWalking ? Math.abs(Math.sin(bobT * 8.2)) * 0.03 : Math.sin(bobT * 1.4) * 0.006;
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, targetBaseY + walkBob, Math.min(1, dt * 9));
    }

    if (torsoRef.current) {
      torsoRef.current.rotation.x = isWalking ? 0.04 : isSeated ? 0.05 : 0;
    }
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(bobT * 0.7) * (isWalking ? 0.08 : 0.14);
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (isWalking) {
        const swing = Math.sin(bobT * 8.2) * 0.38;
        leftArmRef.current.rotation.x = swing;
        rightArmRef.current.rotation.x = -swing;
      } else if (isSeated && r.targetZone === 'desk') {
        const bounce = Math.sin(bobT * 6.5) * 0.045;
        leftArmRef.current.rotation.x = -0.95 + bounce;
        rightArmRef.current.rotation.x = -0.95 - bounce;
      } else if (r.targetZone === 'coffee') {
        leftArmRef.current.rotation.x = -0.45;
        rightArmRef.current.rotation.x = -0.82;
      } else if (isSeated) {
        leftArmRef.current.rotation.x = -0.78;
        rightArmRef.current.rotation.x = -0.78;
      } else {
        leftArmRef.current.rotation.x = Math.sin(bobT * 1.3) * 0.05;
        rightArmRef.current.rotation.x = -Math.sin(bobT * 1.3) * 0.05;
      }
    }

    if (leftLegRef.current && rightLegRef.current) {
      if (isWalking) {
        const swing = Math.sin(bobT * 8.2) * 0.35;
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

        <mesh position={[0, 0.69, 0]}>
          <cylinderGeometry args={[0.175, 0.185, 0.14, 12]} />
          <meshStandardMaterial color={look.pants} roughness={0.8} />
        </mesh>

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