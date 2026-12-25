import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { OFFICE_BOUNDS } from '../data/rooms';
import { useOfficeStore } from '../store/useOfficeStore';
import type { LightingProfile } from '../utils/timeLighting';
import {
  drawClockCanvas,
  getBrandLogoTexture,
  getConcreteFloorTexture,
  getKanbanTexture,
  getMinecraftPaintingTexture,
  getTechPrintTexture,
  getTileFloorTexture,
  getWoodFloorTexture,
  getWoodSlatTexture,
} from './textures';

interface OfficeArchitectureProps {
  lighting: LightingProfile;
}

const PENDANT_POSITIONS: Array<[number, number, number]> = [
  [-2.6, 4.0, -2.8],
  [0.2, 4.0, -2.8],
  [-1.2, 4.0, 1.7],
  [-14.2, 4.0, -9.2],
  [-13.8, 4.0, 2.2],
  [8.0, 4.0, -9.7],
  [0.0, 4.0, 8.6],
  [13.8, 4.0, -1.8],
  [13.0, 4.0, 8.6],
];

const GlassWall: React.FC<{
  position: [number, number, number];
  size: [number, number, number];
  tint?: string;
  frosted?: boolean;
}> = ({ position, size, tint = '#dbeafe', frosted = false }) => (
  <mesh position={position}>
    <boxGeometry args={size} />
    <meshPhysicalMaterial
      color={tint}
      transparent
      opacity={frosted ? 0.62 : 0.2}
      roughness={frosted ? 0.68 : 0.08}
      metalness={0.05}
      depthWrite={false}
    />
  </mesh>
);

const WindowMullions: React.FC<{
  start: [number, number, number];
  end: [number, number, number];
  height: number;
  bays: number;
}> = ({ start, end, height, bays }) => {
  const posts = [];
  for (let i = 0; i <= bays; i += 1) {
    const t = i / bays;
    posts.push([
      start[0] + (end[0] - start[0]) * t,
      height / 2,
      start[2] + (end[2] - start[2]) * t,
    ] as [number, number, number]);
  }
  const mid: [number, number, number] = [
    (start[0] + end[0]) / 2,
    height - 0.09,
    (start[2] + end[2]) / 2,
  ];
  const length = Math.hypot(end[0] - start[0], end[2] - start[2]);
  const rotY = -Math.atan2(end[2] - start[2], end[0] - start[0]);

  return (
    <group>
      {posts.map((p, idx) => (
        <mesh key={idx} position={p} castShadow>
          <boxGeometry args={[0.11, height, 0.11]} />
          <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={mid} rotation={[0, rotY, 0]}>
        <boxGeometry args={[length, 0.18, 0.15]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[mid[0], 0.12, mid[2]]} rotation={[0, rotY, 0]}>
        <boxGeometry args={[length, 0.24, 0.16]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
};

export const OfficeArchitecture: React.FC<OfficeArchitectureProps> = ({ lighting }) => {
  const doorOpen = useOfficeStore((s) => s.doorOpen);
  const triggerDoor = useOfficeStore((s) => s.triggerDoorAutoCycle);
  const setOpenDoorman = useOfficeStore((s) => s.setOpenDoormanPopover);

  const leftDoorRef = useRef<THREE.Mesh>(null);
  const rightDoorRef = useRef<THREE.Mesh>(null);
  const pendantMeshRef = useRef<THREE.InstancedMesh>(null);
  const rodMeshRef = useRef<THREE.InstancedMesh>(null);

  const woodTex = useMemo(() => getWoodFloorTexture(), []);
  const concreteTex = useMemo(() => getConcreteFloorTexture(), []);
  const tileTex = useMemo(() => getTileFloorTexture(), []);
  const slatTex = useMemo(() => getWoodSlatTexture(), []);
  const minecraftTex = useMemo(() => getMinecraftPaintingTexture(), []);
  const valuesTex = useMemo(() => getTechPrintTexture('values'), []);
  const bauhausTex = useMemo(() => getTechPrintTexture('bauhaus'), []);
  const codePrintTex = useMemo(() => getTechPrintTexture('code'), []);
  const kanbanTex = useMemo(() => getKanbanTexture(), []);
  const brandLogoTex = useMemo(() => getBrandLogoTexture(), []);

  // Real-time digital LED wall clock canvas texture
  const { clockTex, clockCtx } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 220;
    const ctx = canvas.getContext('2d')!;
    drawClockCanvas(ctx, new Date());
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { clockTex: tex, clockCtx: ctx };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      drawClockCanvas(clockCtx, new Date());
      clockTex.needsUpdate = true;
    }, 1000);
    return () => window.clearInterval(id);
  }, [clockCtx, clockTex]);

  // Populate instanced overhead pendant lights & rods
  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (pendantMeshRef.current) {
      PENDANT_POSITIONS.forEach(([x, y, z], i) => {
        dummy.position.set(x, y, z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pendantMeshRef.current!.setMatrixAt(i, dummy.matrix);
      });
      pendantMeshRef.current.instanceMatrix.needsUpdate = true;
    }
    if (rodMeshRef.current) {
      PENDANT_POSITIONS.forEach(([x, y, z], i) => {
        dummy.position.set(x, y + 0.55, z);
        dummy.updateMatrix();
        rodMeshRef.current!.setMatrixAt(i, dummy.matrix);
      });
      rodMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  // Smoothly animate glass entrance doors
  useFrame((_, delta) => {
    const targetOffset = doorOpen ? 1.55 : 0;
    const step = Math.min(1, delta * 5.2);
    if (leftDoorRef.current) {
      leftDoorRef.current.position.x = THREE.MathUtils.lerp(
        leftDoorRef.current.position.x,
        -0.95 - targetOffset,
        step
      );
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.position.x = THREE.MathUtils.lerp(
        rightDoorRef.current.position.x,
        0.95 + targetOffset,
        step
      );
    }
  });

  const H = OFFICE_BOUNDS.wallHeight;

  return (
    <group>
      {/* ---- FLOORING ZONES ---- */}
      {/* Main warm oak floor across whole building */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[OFFICE_BOUNDS.width, OFFICE_BOUNDS.depth]} />
        <meshStandardMaterial map={woodTex} roughness={0.62} metalness={0.04} />
      </mesh>
      {/* Polished concrete zone under Reception Lobby & walkways */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 9.6]} receiveShadow>
        <planeGeometry args={[14.5, 6.8]} />
        <meshStandardMaterial map={concreteTex} roughness={0.48} metalness={0.06} />
      </mesh>
      {/* Polished concrete zone in Mini Server Room */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-15.4, 0.008, 10.6]} receiveShadow>
        <planeGeometry args={[5.2, 4.8]} />
        <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.18} />
      </mesh>
      {/* Ceramic tiled floor for Washroom Zone (rear North-East corner) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[14.8, 0.008, -10.5]} receiveShadow>
        <planeGeometry args={[6.4, 5.0]} />
        <meshStandardMaterial map={tileTex} roughness={0.4} metalness={0.08} />
      </mesh>

      {/* Outer perimeter floor curb */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[OFFICE_BOUNDS.width + 0.5, 0.1, OFFICE_BOUNDS.depth + 0.5]} />
        <meshStandardMaterial color="#334155" roughness={0.65} />
      </mesh>

      {/* ---- EXTERIOR WALLS & PANORAMIC GLASS ---- */}
      {/* North solid gallery wall (behind Boss office, Open floor art/clock, HR Cabin, Washrooms) */}
      <mesh position={[-3.0, H / 2, -13]} receiveShadow castShadow>
        <boxGeometry args={[29.8, H, 0.24]} />
        <meshStandardMaterial color="#f5f3ef" roughness={0.85} />
      </mesh>
      {/* Upper East North glass bay next to washrooms / corner */}
      <mesh position={[14.8, H / 2, -13]} receiveShadow castShadow>
        <boxGeometry args={[6.4, H, 0.24]} />
        <meshStandardMaterial color="#e9eef2" roughness={0.8} />
      </mesh>

      {/* Acoustic wood-slat accent panel on main North Gallery wall */}
      <mesh position={[-1.5, H / 2, -12.83]}>
        <boxGeometry args={[12.5, H - 0.15, 0.09]} />
        <meshStandardMaterial map={slatTex} roughness={0.72} />
      </mesh>

      {/* EAST panoramic floor-to-ceiling glass wall */}
      <GlassWall position={[18, H / 2, 0]} size={[0.08, H, 26]} tint={lighting.windowTint} />
      <WindowMullions start={[18, 0, -13]} end={[18, 0, 13]} height={H} bays={7} />

      {/* WEST panoramic floor-to-ceiling glass wall (Boss Office, Conference Room, Server Room) */}
      <GlassWall position={[-18, H / 2, 0]} size={[0.08, H, 26]} tint={lighting.windowTint} />
      <WindowMullions start={[-18, 0, -13]} end={[-18, 0, 13]} height={H} bays={7} />

      {/* Conference Room solid backing panel behind big live display */}
      <mesh position={[-17.78, 2.25, 2.2]} castShadow>
        <boxGeometry args={[0.14, 3.1, 5.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>

      {/* SOUTH panoramic glass wall — split around main sliding glass entrance doors (X: -1.9 to +1.9) */}
      <GlassWall position={[-9.95, H / 2, 13]} size={[16.1, H, 0.08]} tint={lighting.windowTint} />
      <WindowMullions start={[-18, 0, 13]} end={[-1.9, 0, 13]} height={H} bays={4} />
      <GlassWall position={[9.95, H / 2, 13]} size={[16.1, H, 0.08]} tint={lighting.windowTint} />
      <WindowMullions start={[1.9, 0, 13]} end={[18, 0, 13]} height={H} bays={4} />

      {/* Main Entrance Transom & Interactive Sliding Glass Doors */}
      <mesh position={[0, 3.7, 13]} castShadow>
        <boxGeometry args={[4.1, 1.8, 0.16]} />
        <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.5} />
      </mesh>
      <Text
        position={[0, 3.7, 13.1]}
        fontSize={0.34}
        color="#38bdf8"
        anchorX="center"
        anchorY="middle"
      >
        OneSoftwareOffice
      </Text>
      {/* Left & right animated sliding glass door panels */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          triggerDoor();
          setOpenDoorman(true);
        }}
      >
        <mesh ref={leftDoorRef} position={[-0.95, 1.4, 13]}>
          <boxGeometry args={[1.82, 2.75, 0.07]} />
          <meshPhysicalMaterial
            color="#e0f2fe"
            transparent
            opacity={0.42}
            roughness={0.1}
            metalness={0.2}
          />
        </mesh>
        <mesh ref={rightDoorRef} position={[0.95, 1.4, 13]}>
          <boxGeometry args={[1.82, 2.75, 0.07]} />
          <meshPhysicalMaterial
            color="#e0f2fe"
            transparent
            opacity={0.42}
            roughness={0.1}
            metalness={0.2}
          />
        </mesh>
      </group>
      {/* Door side posts */}
      <mesh position={[-1.9, 1.45, 13]}><boxGeometry args={[0.14, 2.9, 0.2]} /><meshStandardMaterial color="#0f172a" /></mesh>
      <mesh position={[1.9, 1.45, 13]}><boxGeometry args={[0.14, 2.9, 0.2]} /><meshStandardMaterial color="#0f172a" /></mesh>

      {/* ---- INTERIOR ROOM PARTITIONS ---- */}
      {/* 1. Boss's Personal Office (X: -18..-10.5, Z: -13..-5.0) */}
      <GlassWall position={[-14.25, 1.65, -5.0]} size={[7.5, 3.3, 0.08]} />
      <WindowMullions start={[-18, 0, -5.0]} end={[-10.5, 0, -5.0]} height={3.3} bays={3} />
      <GlassWall position={[-10.5, 1.65, -9.9]} size={[0.08, 3.3, 6.2]} />
      <WindowMullions start={[-10.5, 0, -13]} end={[-10.5, 0, -6.8]} height={3.3} bays={2} />
      <Text position={[-14.25, 3.55, -4.92]} fontSize={0.2} color="#334155" anchorX="center">
        EXECUTIVE SUITE • CEO
      </Text>

      {/* 2. Conference / War Room (X: -18..-9.5, Z: -1.8..+6.4) */}
      <GlassWall position={[-13.75, 1.65, -1.8]} size={[8.5, 3.3, 0.08]} />
      <WindowMullions start={[-18, 0, -1.8]} end={[-9.5, 0, -1.8]} height={3.3} bays={3} />
      <GlassWall position={[-13.75, 1.65, 6.4]} size={[8.5, 3.3, 0.08]} />
      <WindowMullions start={[-18, 0, 6.4]} end={[-9.5, 0, 6.4]} height={3.3} bays={3} />
      <GlassWall position={[-9.5, 1.65, -0.3]} size={[0.08, 3.3, 3.0]} />
      <GlassWall position={[-9.5, 1.65, 4.6]} size={[0.08, 3.3, 3.6]} />
      <mesh position={[-9.5, 3.22, 2.0]}><boxGeometry args={[0.12, 0.16, 8.2]} /><meshStandardMaterial color="#1e293b" /></mesh>
      <Text position={[-9.4, 3.55, 2.2]} rotation={[0, Math.PI / 2, 0]} fontSize={0.2} color="#334155" anchorX="center">
        CONFERENCE • WAR ROOM
      </Text>

      {/* 3. Mini Server Room Corner (X: -18..-12.8, Z: +8.2..+13) */}
      <GlassWall position={[-15.4, 1.65, 8.2]} size={[5.2, 3.3, 0.08]} tint="#a5f3fc" />
      <GlassWall position={[-12.8, 1.65, 10.6]} size={[0.08, 3.3, 4.8]} tint="#a5f3fc" />
      <WindowMullions start={[-12.8, 0, 8.2]} end={[-12.8, 0, 13]} height={3.3} bays={2} />
      <Text position={[-12.7, 3.5, 10.6]} rotation={[0, Math.PI / 2, 0]} fontSize={0.18} color="#0284c7" anchorX="center">
        SERVER & API CORE
      </Text>

      {/* 4. HR & Manager Cabin (X: +4.8..+11.2, Z: -13..-6.8) */}
      <mesh position={[4.8, 1.65, -11.4]}><boxGeometry args={[0.14, 3.3, 3.2]} /><meshStandardMaterial color="#c69767" roughness={0.65} /></mesh>
      <GlassWall position={[4.8, 1.65, -8.3]} size={[0.08, 3.3, 3.0]} />
      <GlassWall position={[7.0, 1.65, -6.8]} size={[4.4, 3.3, 0.08]} />
      <WindowMullions start={[4.8, 0, -6.8]} end={[9.2, 0, -6.8]} height={3.3} bays={2} />
      <mesh position={[11.2, 1.65, -9.9]}><boxGeometry args={[0.18, 3.3, 6.2]} /><meshStandardMaterial color="#e7e5e4" roughness={0.75} /></mesh>
      <Text position={[7.4, 3.55, -6.72]} fontSize={0.2} color="#6b21a8" anchorX="center">
        HR & PROJECT MANAGER
      </Text>

      {/* 5. Washroom Zone (Rear North-East: X: +11.6..+18, Z: -13..-8.0) */}
      <mesh position={[14.8, 1.65, -8.0]}><boxGeometry args={[6.4, 3.3, 0.18]} /><meshStandardMaterial color="#f1f5f9" roughness={0.7} /></mesh>
      {/* Frosted glass Men's & Women's restroom doors */}
      <GlassWall position={[13.2, 1.25, -7.88]} size={[1.1, 2.4, 0.08]} tint="#cbd5e1" frosted />
      <GlassWall position={[16.2, 1.25, -7.88]} size={[1.1, 2.4, 0.08]} tint="#cbd5e1" frosted />
      <mesh position={[13.2, 2.68, -7.87]}><boxGeometry args={[1.15, 0.36, 0.06]} /><meshStandardMaterial color="#0f172a" /></mesh>
      <mesh position={[16.2, 2.68, -7.87]}><boxGeometry args={[1.15, 0.36, 0.06]} /><meshStandardMaterial color="#0f172a" /></mesh>
      <Text position={[13.2, 2.68, -7.82]} fontSize={0.14} color="#38bdf8" anchorX="center" anchorY="middle">
        MEN
      </Text>
      <Text position={[16.2, 2.68, -7.82]} fontSize={0.14} color="#f472b6" anchorX="center" anchorY="middle">
        WOMEN
      </Text>
      <Text position={[14.7, 3.48, -7.86]} fontSize={0.18} color="#475569" anchorX="center">
        RESTROOMS
      </Text>

      {/* 6. Reception Feature Partition Wall with Backlit "OneSoftwareOffice" Logo */}
      <mesh position={[0, 1.45, 6.25]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 2.9, 0.2]} />
        <meshStandardMaterial map={slatTex} roughness={0.68} />
      </mesh>
      {/* Backlit Logo facing South toward entrance */}
      <mesh position={[0, 1.85, 6.38]}>
        <planeGeometry args={[4.4, 1.1]} />
        <meshStandardMaterial
          map={brandLogoTex}
          emissive="#38bdf8"
          emissiveMap={brandLogoTex}
          emissiveIntensity={0.42}
          roughness={0.35}
        />
      </mesh>

      {/* ---- REAL-TIME DIGITAL LED CLOCK + WALL ART ---- */}
      {/* Prominent LED Digital Wall Clock on North acoustic slat wall */}
      <group position={[-0.8, 3.55, -12.74]}>
        <mesh castShadow>
          <boxGeometry args={[3.4, 1.15, 0.14]} />
          <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.08]}>
          <planeGeometry args={[3.2, 1.0]} />
          <meshStandardMaterial
            map={clockTex}
            emissive="#38bdf8"
            emissiveMap={clockTex}
            emissiveIntensity={0.75}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Prominent Minecraft-Inspired Voxel Landscape Painting */}
      <group position={[-5.1, 2.25, -12.74]}>
        <mesh castShadow>
          <boxGeometry args={[3.55, 2.28, 0.11]} />
          <meshStandardMaterial color="#3b2618" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.065]}>
          <planeGeometry args={[3.3, 2.04]} />
          <meshStandardMaterial map={minecraftTex} roughness={0.45} />
        </mesh>
      </group>

      {/* Glass Kanban Whiteboard covered in colorful sticky notes */}
      <group position={[2.35, 2.1, -12.74]}>
        <mesh castShadow>
          <boxGeometry args={[3.35, 1.9, 0.08]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.35} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[3.2, 1.75]} />
          <meshStandardMaterial map={kanbanTex} roughness={0.22} />
        </mesh>
      </group>

      {/* Company Values Poster & Modern Tech Prints */}
      <group position={[-8.85, 2.2, -12.82]}>
        <mesh><boxGeometry args={[1.38, 1.82, 0.06]} /><meshStandardMaterial color="#18181b" /></mesh>
        <mesh position={[0, 0, 0.04]}><planeGeometry args={[1.24, 1.66]} /><meshStandardMaterial map={valuesTex} /></mesh>
      </group>
      <group position={[-13.0, 2.3, -12.82]}>
        <mesh><boxGeometry args={[1.38, 1.82, 0.06]} /><meshStandardMaterial color="#3b2618" /></mesh>
        <mesh position={[0, 0, 0.04]}><planeGeometry args={[1.24, 1.66]} /><meshStandardMaterial map={bauhausTex} /></mesh>
      </group>
      <group position={[11.08, 2.2, -9.8]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh><boxGeometry args={[1.38, 1.82, 0.06]} /><meshStandardMaterial color="#18181b" /></mesh>
        <mesh position={[0, 0, 0.04]}><planeGeometry args={[1.24, 1.66]} /><meshStandardMaterial map={codePrintTex} /></mesh>
      </group>

      {/* ---- INSTANCED OVERHEAD PENDANT LIGHTS ---- */}
      <instancedMesh ref={pendantMeshRef} args={[undefined, undefined, PENDANT_POSITIONS.length]}>
        <cylinderGeometry args={[0.36, 0.44, 0.22, 16]} />
        <meshStandardMaterial
          color="#fff7ed"
          emissive="#ffedd5"
          emissiveIntensity={lighting.pendantEmissive}
          roughness={0.35}
        />
      </instancedMesh>
      <instancedMesh ref={rodMeshRef} args={[undefined, undefined, PENDANT_POSITIONS.length]}>
        <cylinderGeometry args={[0.02, 0.02, 1.1, 6]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
      </instancedMesh>
      {/* Subtle warm interior fill lights active mainly in Golden Hour / Evening */}
      {lighting.pendantLightIntensity > 0.35 && (
        <>
          <pointLight position={[-1.0, 3.6, -0.5]} intensity={lighting.pendantLightIntensity * 6} distance={18} color="#ffe8c2" />
          <pointLight position={[-14.2, 3.6, -9.2]} intensity={lighting.pendantLightIntensity * 4} distance={12} color="#ffe8c2" />
          <pointLight position={[13.2, 3.6, 4.0]} intensity={lighting.pendantLightIntensity * 5} distance={14} color="#ffedd5" />
          <pointLight position={[0.0, 3.6, 8.8]} intensity={lighting.pendantLightIntensity * 4} distance={12} color="#e0f2fe" />
        </>
      )}
    </group>
  );
};
