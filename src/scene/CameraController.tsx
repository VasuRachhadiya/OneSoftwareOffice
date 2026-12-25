import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useOfficeStore } from '../store/useOfficeStore';

export const CameraController: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const cameraRequest = useOfficeStore((s) => s.cameraRequest);
  const panMode = useOfficeStore((s) => s.panMode);

  const desiredPos = useRef(new THREE.Vector3(...cameraRequest.position));
  const desiredTarget = useRef(new THREE.Vector3(...cameraRequest.target));
  const transitioning = useRef(false);

  useEffect(() => {
    desiredPos.current.set(...cameraRequest.position);
    desiredTarget.current.set(...cameraRequest.target);
    if (cameraRequest.instant && controlsRef.current) {
      camera.position.copy(desiredPos.current);
      controlsRef.current.target.copy(desiredTarget.current);
      controlsRef.current.update();
      transitioning.current = false;
    } else {
      transitioning.current = true;
    }
  }, [camera, cameraRequest]);

  useFrame((_, delta) => {
    if (!transitioning.current || !controlsRef.current) return;
    const t = Math.min(1, delta * 4.5);
    camera.position.lerp(desiredPos.current, t);
    controlsRef.current.target.lerp(desiredTarget.current, t);
    controlsRef.current.update();
    if (
      camera.position.distanceTo(desiredPos.current) < 0.08 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.08
    ) {
      transitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan
      screenSpacePanning={false}
      enableZoom
      minDistance={1.4}
      maxDistance={52}
      minPolarAngle={0.14}
      maxPolarAngle={Math.PI * 0.485}
      mouseButtons={{
        LEFT: panMode ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      }}
      touches={{
        ONE: panMode ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      onStart={() => {
        transitioning.current = false;
      }}
    />
  );
};
