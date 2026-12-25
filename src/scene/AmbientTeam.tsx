import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ExtraDeskSlot } from '../data/employees';
import { RoundedHair, SculptedFace, WireframeGlasses } from './CharacterModel';

/**
 * Smooth, rounded, realistic seated ambient teammate filling out the 2x4 corporate pod grid!
 * Gentle natural breathing, typing hand bounce, and subtle head scanning.
 */
export const AmbientSeatedEmployee: React.FC<{ slot: ExtraDeskSlot; index: number }> = ({
  slot,
  index,
}) => {
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);

  const look = slot.look;
  const shoeH = look.shoeStyle === 'boot' ? 0.13 : look.shoeStyle === 'sneaker' ? 0.095 : 0.075;

  useFrame((state) => {
    const t = state.clock.elapsedTime + index * 1.13;
    if (torsoRef.current) {
      torsoRef.current.rotation.x = 0.05 + Math.sin(t * 1.4) * 0.015;
    }
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.7) * 0.14;
    }
    if (leftArmRef.current && rightArmRef.current) {
      const bounce = Math.sin(t * 6.5) * 0.045;
      leftArmRef.current.rotation.x = -0.95 + bounce;
      rightArmRef.current.rotation.x = -0.95 - bounce;
    }
  });

  return (
    <group position={slot.chairPosition} rotation={[0, slot.homeRotationY, 0]}>
      {/* Seated hips/thighs & lower legs + realistic shoes */}
      <mesh position={[0, 0.56, 0.14]} castShadow>
        <boxGeometry args={[0.42, 0.14, 0.44]} />
        <meshStandardMaterial color={look.pants} roughness={0.8} />
      </mesh>
      {[-0.125, 0.125].map((lx) => (
        <group key={lx}>
          <mesh position={[lx, 0.3, 0.34]} castShadow>
            <cylinderGeometry args={[0.072, 0.062, 0.52, 10]} />
            <meshStandardMaterial color={look.pants} roughness={0.8} />
          </mesh>
          <mesh position={[lx, shoeH / 2, 0.4]} castShadow>
            <boxGeometry args={[0.12, shoeH, look.shoeStyle === 'oxford' ? 0.24 : 0.21]} />
            <meshStandardMaterial color={look.shoes} roughness={look.shoeStyle === 'oxford' ? 0.3 : 0.65} />
          </mesh>
          {look.shoeStyle === 'sneaker' && (
            <mesh position={[lx, 0.016, 0.4]}>
              <boxGeometry args={[0.126, 0.022, 0.22]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.5} />
            </mesh>
          )}
        </group>
      ))}

      {/* Torso + arms + head */}
      <group ref={torsoRef} position={[0, 0.64, 0.0]}>
        <mesh position={[0, 0.29, 0]} castShadow>
          <cylinderGeometry args={[0.205, 0.172, 0.56, 14]} />
          <meshStandardMaterial color={look.top} roughness={0.7} />
        </mesh>
        {look.innerShirt && (
          <mesh position={[0, 0.42, 0.14]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[0.12, 0.22, 0.055]} />
            <meshStandardMaterial color={look.innerShirt} roughness={0.58} />
          </mesh>
        )}

        <group ref={leftArmRef} position={[-0.24, 0.49, 0.02]}>
          <mesh position={[0, -0.19, 0]} castShadow>
            <capsuleGeometry args={[0.052, 0.32, 6, 8]} />
            <meshStandardMaterial color={look.top} roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.38, 0]}>
            <sphereGeometry args={[0.048, 8, 8]} />
            <meshStandardMaterial color={look.skin} roughness={0.65} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.24, 0.49, 0.02]}>
          <mesh position={[0, -0.19, 0]} castShadow>
            <capsuleGeometry args={[0.052, 0.32, 6, 8]} />
            <meshStandardMaterial color={look.top} roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.38, 0]}>
            <sphereGeometry args={[0.048, 8, 8]} />
            <meshStandardMaterial color={look.skin} roughness={0.65} />
          </mesh>
        </group>

        <mesh position={[0, 0.62, 0.0]}>
          <cylinderGeometry args={[0.062, 0.072, 0.12, 10]} />
          <meshStandardMaterial color={look.skin} roughness={0.68} />
        </mesh>

        <group ref={headRef} position={[0, 0.79, 0.01]}>
          <mesh castShadow>
            <sphereGeometry args={[0.17, 18, 16]} />
            <meshStandardMaterial color={look.skin} roughness={0.66} />
          </mesh>
          <RoundedHair style={look.hairStyle} color={look.hair} />
          <SculptedFace headRadius={0.17} skinColor={look.skin} browColor={look.hair} expression="happy" />
          {look.glasses && <WireframeGlasses />}
        </group>
      </group>
    </group>
  );
};
