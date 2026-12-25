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

const GlassWall: React.FC<{
  position: [number, number, number];
  size: [number, number, number];
  tint?: string;
}> = ({ position, size, tint = '#dbeafe' }) => (
  <mesh position={position}>
    <boxGeometry args={size} />
    <meshPhysicalMaterial
      color={tint}
      transparent
      opacity={0.18}
      roughness={0.08}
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
    height - 0.1,
    (start[2] + end[2]) / 2,
  ];
  const length = Math.hypot(end[0] - start[0], end[2] - start[2]);
  const rotY = -Math.atan2(end[2] - start[2], end[0] - start[0]);

  return (
    <group>
      {posts.map((p, idx) => (
        <mesh key={idx} position={p} castShadow>
          <boxGeometry args={[0.13, height, 0.13]} />
          <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={mid} rotation={[0, rotY, 0]}>
        <boxGeometry args={[length, 0.2, 0.17]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[mid[0], 0.11, mid[2]]} rotation={[0, rotY, 0]}>
        <boxGeometry args={[length, 0.22, 0.18]} />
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

  const woodTex = useMemo(() => {
    const t = getWoodFloorTexture().clone();
    t.repeat.set(14, 9);
    t.needsUpdate = true;
    return t;
  }, []);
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

  useFrame((_, delta) => {
    const targetOffset = doorOpen ? 2.15 : 0;
    const step = Math.min(1, delta * 5.2);
    if (leftDoorRef.current) {
      leftDoorRef.current.position.x = THREE.MathUtils.lerp(
        leftDoorRef.current.position.x,
        -1.35 - targetOffset,
        step
      );
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.position.x = THREE.MathUtils.lerp(
        rightDoorRef.current.position.x,
        1.35 + targetOffset,
        step
      );
    }
  });

  const H = OFFICE_BOUNDS.wallHeight;
  const W = OFFICE_BOUNDS.width; // 56
  const D = OFFICE_BOUNDS.depth; // 38

  return (
    <group>
      {/* ---- SOLID ARCHITECTURAL FOUNDATION SLAB (Strictly below y=0 — ZERO z-fighting!) ---- */}
      <mesh position={[0, -0.22, 0]} receiveShadow castShadow>
        <boxGeometry args={[W + 0.8, 0.4, D + 0.8]} />
        <meshStandardMaterial color="#334155" roughness={0.62} />
      </mesh>
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[W + 0.3, 0.08, D + 0.3]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} />
      </mesh>

      {/* ---- FLOORING ZONES (Non-overlapping, clean separation) ---- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={woodTex} roughness={0.62} metalness={0.04} />
      </mesh>

      {/* Atrium architectural mat beneath the 2x4 desk pod grid */}
      <mesh position={[0, 0.008, -0.8]} receiveShadow>
        <boxGeometry args={[26.2, 0.016, 15.6]} />
        <meshStandardMaterial color="#d5dae2" roughness={0.94} />
      </mesh>
      <mesh position={[0, 0.019, -0.8]}>
        <boxGeometry args={[25.8, 0.004, 0.14]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.85} />
      </mesh>

      {/* Polished concrete Reception Lobby floor */}
      <mesh position={[0, 0.01, 14.5]} receiveShadow>
        <boxGeometry args={[18.8, 0.02, 8.9]} />
        <meshStandardMaterial map={concreteTex} roughness={0.46} metalness={0.06} />
      </mesh>

      {/* Mini Server Room anti-static floor */}
      <mesh position={[-23.75, 0.012, 15.1]} receiveShadow>
        <boxGeometry args={[8.4, 0.024, 7.7]} />
        <meshStandardMaterial color="#273244" roughness={0.42} metalness={0.22} />
      </mesh>

      {/* Restroom corridor tiled threshold apron outside closed doors */}
      <mesh position={[23.5, 0.012, -10.3]} receiveShadow>
        <boxGeometry args={[9.0, 0.024, 1.8]} />
        <meshStandardMaterial map={tileTex} roughness={0.38} metalness={0.08} />
      </mesh>

      {/* ---- EXTERIOR WALLS & PANORAMIC FLOOR-TO-CEILING GLASS ---- */}
      {/* North solid gallery wall */}
      <mesh position={[0, H / 2, -19]} receiveShadow castShadow>
        <boxGeometry args={[W, H, 0.28]} />
        <meshStandardMaterial color="#f5f3ef" roughness={0.85} />
      </mesh>
      {/* Acoustic wooden slat feature wall centered cleanly in the open gallery (X: -15.6 to +3.4) */}
      <mesh position={[-6.1, H / 2, -18.8]}>
        <boxGeometry args={[19.0, H - 0.16, 0.1]} />
        <meshStandardMaterial map={slatTex} roughness={0.72} />
      </mesh>

      {/* EAST wall: Panoramic glass ONLY from Z = -11.2 to +19 (Restroom block X:19..28, Z:-19..-11.2 is solid!) */}
      <GlassWall position={[28, H / 2, 3.9]} size={[0.08, H, 30.2]} tint={lighting.windowTint} />
      <WindowMullions start={[28, 0, -11.2]} end={[28, 0, 19]} height={H} bays={8} />

      {/* WEST panoramic glass wall */}
      <GlassWall position={[-28, H / 2, 0]} size={[0.08, H, D]} tint={lighting.windowTint} />
      <WindowMullions start={[-28, 0, -19]} end={[-28, 0, 19]} height={H} bays={10} />

      {/* Solid backing behind Conference Room live wall display */}
      <mesh position={[-27.8, 2.5, 3.3]} castShadow>
        <boxGeometry args={[0.16, 3.7, 7.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.68} />
      </mesh>

      {/* SOUTH panoramic glass wall — split around main sliding entrance doors (-2.7 to +2.7) */}
      <GlassWall position={[-15.35, H / 2, 19]} size={[25.3, H, 0.08]} tint={lighting.windowTint} />
      <WindowMullions start={[-28, 0, 19]} end={[-2.7, 0, 19]} height={H} bays={6} />
      <GlassWall position={[15.35, H / 2, 19]} size={[25.3, H, 0.08]} tint={lighting.windowTint} />
      <WindowMullions start={[2.7, 0, 19]} end={[28, 0, 19]} height={H} bays={6} />

      {/* Entrance architectural canopy overhang outside South doors */}
      <mesh position={[0, 3.85, 20.6]} castShadow>
        <boxGeometry args={[9.6, 0.28, 3.4]} />
        <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.38} />
      </mesh>
      <mesh position={[-4.4, 1.9, 21.8]} castShadow><boxGeometry args={[0.22, 3.8, 0.22]} /><meshStandardMaterial color="#334155" /></mesh>
      <mesh position={[4.4, 1.9, 21.8]} castShadow><boxGeometry args={[0.22, 3.8, 0.22]} /><meshStandardMaterial color="#334155" /></mesh>

      {/* Entrance Transom Sign & Sliding Glass Doors */}
      <mesh position={[0, 4.15, 19]} castShadow>
        <boxGeometry args={[5.7, 2.05, 0.2]} />
        <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.5} />
      </mesh>
      <Text position={[0, 4.15, 19.12]} fontSize={0.46} color="#38bdf8" anchorX="center" anchorY="middle">
        OneSoftwareOffice
      </Text>
      <group
        onClick={(e) => {
          e.stopPropagation();
          triggerDoor();
          setOpenDoorman(true);
        }}
      >
        <mesh ref={leftDoorRef} position={[-1.35, 1.55, 19]}>
          <boxGeometry args={[2.6, 3.05, 0.08]} />
          <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.4} roughness={0.1} metalness={0.2} />
        </mesh>
        <mesh ref={rightDoorRef} position={[1.35, 1.55, 19]}>
          <boxGeometry args={[2.6, 3.05, 0.08]} />
          <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.4} roughness={0.1} metalness={0.2} />
        </mesh>
      </group>
      <mesh position={[-2.7, 1.6, 19]}><boxGeometry args={[0.16, 3.2, 0.24]} /><meshStandardMaterial color="#0f172a" /></mesh>
      <mesh position={[2.7, 1.6, 19]}><boxGeometry args={[0.16, 3.2, 0.24]} /><meshStandardMaterial color="#0f172a" /></mesh>

      {/* ---- INTERIOR ROOM PARTITIONS ---- */}
      {/* 1. Boss / CEO Executive Suite (X: -28..-16.5, Z: -19..-7.0) */}
      <GlassWall position={[-22.25, 1.8, -7.0]} size={[11.5, 3.6, 0.08]} />
      <WindowMullions start={[-28, 0, -7.0]} end={[-16.5, 0, -7.0]} height={3.6} bays={4} />
      <GlassWall position={[-16.5, 1.8, -14.2]} size={[0.08, 3.6, 9.6]} />
      <WindowMullions start={[-16.5, 0, -19]} end={[-16.5, 0, -9.4]} height={3.6} bays={3} />
      <Text position={[-22.25, 3.9, -6.92]} fontSize={0.26} color="#334155" anchorX="center">
        EXECUTIVE SUITE • CEO
      </Text>

      {/* 2. Conference / War Room (X: -28..-15.5, Z: -2.8..+9.5) */}
      <GlassWall position={[-21.75, 1.8, -2.8]} size={[12.5, 3.6, 0.08]} />
      <WindowMullions start={[-28, 0, -2.8]} end={[-15.5, 0, -2.8]} height={3.6} bays={4} />
      <GlassWall position={[-21.75, 1.8, 9.5]} size={[12.5, 3.6, 0.08]} />
      <WindowMullions start={[-28, 0, 9.5]} end={[-15.5, 0, 9.5]} height={3.6} bays={4} />
      <GlassWall position={[-15.5, 1.8, -0.4]} size={[0.08, 3.6, 4.8]} />
      <GlassWall position={[-15.5, 1.8, 6.8]} size={[0.08, 3.6, 5.4]} />
      <mesh position={[-15.5, 3.5, 3.3]}><boxGeometry args={[0.14, 0.18, 12.2]} /><meshStandardMaterial color="#1e293b" /></mesh>
      <Text position={[-15.38, 3.9, 3.3]} rotation={[0, Math.PI / 2, 0]} fontSize={0.26} color="#334155" anchorX="center">
        CONFERENCE • WAR ROOM
      </Text>

      {/* 3. Mini Server Room Corner (X: -28..-19.5, Z: +11.2..+19) */}
      <GlassWall position={[-23.75, 1.8, 11.2]} size={[8.5, 3.6, 0.08]} tint="#a5f3fc" />
      <GlassWall position={[-19.5, 1.8, 15.1]} size={[0.08, 3.6, 7.8]} tint="#a5f3fc" />
      <WindowMullions start={[-19.5, 0, 11.2]} end={[-19.5, 0, 19]} height={3.6} bays={3} />
      <Text position={[-19.38, 3.85, 15.1]} rotation={[0, Math.PI / 2, 0]} fontSize={0.22} color="#0284c7" anchorX="center">
        SERVER &amp; API CORE
      </Text>

      {/* 4A. CABIN 1: HR CABIN (X: +4.5..+11.2, Z: -19..-10.5) — Elena Novak */}
      <mesh position={[4.5, 1.8, -16.8]}><boxGeometry args={[0.16, 3.6, 4.4]} /><meshStandardMaterial color="#c69767" roughness={0.65} /></mesh>
      <GlassWall position={[4.5, 1.8, -12.6]} size={[0.08, 3.6, 4.2]} />
      <GlassWall position={[6.7, 1.8, -10.5]} size={[4.4, 3.6, 0.08]} />
      <WindowMullions start={[4.5, 0, -10.5]} end={[8.9, 0, -10.5]} height={3.6} bays={2} />
      <mesh position={[11.2, 1.8, -14.75]} castShadow><boxGeometry args={[0.18, 3.6, 8.5]} /><meshStandardMaterial color="#e7e5e4" roughness={0.75} /></mesh>
      <Text position={[7.85, 3.85, -10.42]} fontSize={0.22} color="#6b21a8" anchorX="center">
        HR CABIN • ELENA
      </Text>

      {/* 4B. CABIN 2: PROJECT MANAGER CABIN (X: +11.5..+18.2, Z: -19..-10.5) — Rohan Mehta */}
      <GlassWall position={[13.7, 1.8, -10.5]} size={[4.4, 3.6, 0.08]} />
      <WindowMullions start={[11.5, 0, -10.5]} end={[15.9, 0, -10.5]} height={3.6} bays={2} />
      <mesh position={[18.2, 1.8, -14.75]} castShadow><boxGeometry args={[0.2, 3.6, 8.5]} /><meshStandardMaterial color="#e2e8f0" roughness={0.72} /></mesh>
      <Text position={[14.85, 3.85, -10.42]} fontSize={0.22} color="#0369a1" anchorX="center">
        MANAGER CABIN • ROHAN
      </Text>

      {/* 5. FULLY ENCLOSED, SOLID-WALLED, ROOFED RESTROOM BLOCK (X: +19.0..+28.0, Z: -19..-11.2) */}
      {/* Completely private — NO see-through glass, NO open top, NO empty interior visible! */}
      <group>
        {/* Solid West wall */}
        <mesh position={[19.0, 2.0, -15.1]} castShadow receiveShadow>
          <boxGeometry args={[0.28, 4.0, 7.9]} />
          <meshStandardMaterial color="#e7e5e4" roughness={0.78} />
        </mesh>
        {/* Solid East exterior wall (replaces panoramic glass behind restroom!) */}
        <mesh position={[27.9, 2.0, -15.1]} castShadow receiveShadow>
          <boxGeometry args={[0.28, 4.0, 7.9]} />
          <meshStandardMaterial color="#dfe3e8" roughness={0.72} />
        </mesh>
        {/* Solid North wall */}
        <mesh position={[23.5, 2.0, -18.95]} castShadow receiveShadow>
          <boxGeometry args={[9.0, 4.0, 0.28]} />
          <meshStandardMaterial color="#e7e5e4" roughness={0.78} />
        </mesh>
        {/* Solid South front wall */}
        <mesh position={[23.5, 2.0, -11.2]} castShadow receiveShadow>
          <boxGeometry args={[9.0, 4.0, 0.28]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.74} />
        </mesh>
        {/* Solid opaque roof cap closing top-down visibility completely */}
        <mesh position={[23.5, 3.92, -15.1]} castShadow receiveShadow>
          <boxGeometry args={[9.2, 0.22, 8.05]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
        </mesh>
        {/* Subtle dark parapet rim around closed restroom roof */}
        <mesh position={[23.5, 4.08, -11.15]}>
          <boxGeometry args={[9.25, 0.14, 0.22]} />
          <meshStandardMaterial color="#334155" roughness={0.55} />
        </mesh>
        {/* Roof architectural label */}
        <Text
          position={[23.5, 4.06, -15.1]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.55}
          color="#475569"
          anchorX="center"
          anchorY="middle"
        >
          RESTROOMS
        </Text>

        {/* Solid opaque Men's & Women's privacy doors + chrome handles + signs */}
        <mesh position={[21.4, 1.32, -11.04]} castShadow>
          <boxGeometry args={[1.32, 2.64, 0.08]} />
          <meshStandardMaterial color="#64748b" roughness={0.55} />
        </mesh>
        <mesh position={[21.92, 1.25, -10.97]}>
          <boxGeometry args={[0.05, 0.26, 0.05]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[25.6, 1.32, -11.04]} castShadow>
          <boxGeometry args={[1.32, 2.64, 0.08]} />
          <meshStandardMaterial color="#64748b" roughness={0.55} />
        </mesh>
        <mesh position={[25.08, 1.25, -10.97]}>
          <boxGeometry args={[0.05, 0.26, 0.05]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.22} />
        </mesh>

        {/* Crisp MEN / WOMEN doorway plaques */}
        <mesh position={[21.4, 2.95, -11.03]}><boxGeometry args={[1.45, 0.42, 0.06]} /><meshStandardMaterial color="#0f172a" /></mesh>
        <mesh position={[25.6, 2.95, -11.03]}><boxGeometry args={[1.45, 0.42, 0.06]} /><meshStandardMaterial color="#0f172a" /></mesh>
        <Text position={[21.4, 2.95, -10.98]} fontSize={0.18} color="#38bdf8" anchorX="center" anchorY="middle">
          MEN
        </Text>
        <Text position={[25.6, 2.95, -10.98]} fontSize={0.18} color="#f472b6" anchorX="center" anchorY="middle">
          WOMEN
        </Text>
      </group>

      {/* 6. Reception Feature Partition Wall with Backlit "OneSoftwareOffice" Logo */}
      <mesh position={[0, 1.65, 10.0]} castShadow receiveShadow>
        <boxGeometry args={[8.4, 3.3, 0.24]} />
        <meshStandardMaterial map={slatTex} roughness={0.68} />
      </mesh>
      <mesh position={[0, 2.1, 10.16]}>
        <planeGeometry args={[6.4, 1.6]} />
        <meshStandardMaterial
          map={brandLogoTex}
          emissive="#38bdf8"
          emissiveMap={brandLogoTex}
          emissiveIntensity={0.45}
          roughness={0.32}
        />
      </mesh>

      {/* ---- REAL-TIME DIGITAL LED CLOCK + WALL ART (centered cleanly in X:-15.6..+3.4) ---- */}
      <group position={[-5.8, 3.9, -18.7]}>
        <mesh castShadow>
          <boxGeometry args={[4.6, 1.55, 0.16]} />
          <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.09]}>
          <planeGeometry args={[4.35, 1.38]} />
          <meshStandardMaterial
            map={clockTex}
            emissive="#38bdf8"
            emissiveMap={clockTex}
            emissiveIntensity={0.8}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Prominent Minecraft-Inspired Voxel Landscape Painting */}
      <group position={[-11.8, 2.45, -18.7]}>
        <mesh castShadow>
          <boxGeometry args={[4.9, 3.15, 0.12]} />
          <meshStandardMaterial color="#3b2618" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.075]}>
          <planeGeometry args={[4.58, 2.86]} />
          <meshStandardMaterial map={minecraftTex} roughness={0.45} />
        </mesh>
      </group>

      {/* Glass Kanban Whiteboard covered in colorful sticky notes */}
      <group position={[0.2, 2.3, -18.7]}>
        <mesh castShadow>
          <boxGeometry args={[4.8, 2.6, 0.09]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.35} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[4.6, 2.4]} />
          <meshStandardMaterial map={kanbanTex} roughness={0.22} />
        </mesh>
      </group>

      {/* Tech prints & company values posters */}
      <group position={[-16.1, 2.5, -18.78]}>
        <mesh><boxGeometry args={[0.9, 1.2, 0.04]} /><meshStandardMaterial color="#18181b" /></mesh>
      </group>
      <group position={[-22.2, 2.6, -18.78]}>
        <mesh><boxGeometry args={[1.9, 2.5, 0.06]} /><meshStandardMaterial color="#3b2618" /></mesh>
        <mesh position={[0, 0, 0.04]}><planeGeometry args={[1.72, 2.3]} /><meshStandardMaterial map={bauhausTex} /></mesh>
      </group>
      <group position={[-25.1, 2.6, -18.78]}>
        <mesh><boxGeometry args={[1.9, 2.5, 0.06]} /><meshStandardMaterial color="#18181b" /></mesh>
        <mesh position={[0, 0, 0.04]}><planeGeometry args={[1.72, 2.3]} /><meshStandardMaterial map={valuesTex} /></mesh>
      </group>
      <group position={[11.08, 2.5, -14.7]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh><boxGeometry args={[1.75, 2.3, 0.06]} /><meshStandardMaterial color="#18181b" /></mesh>
        <mesh position={[0, 0, 0.04]}><planeGeometry args={[1.58, 2.1]} /><meshStandardMaterial map={codePrintTex} /></mesh>
      </group>

      {/* Soft warm interior illumination ONLY in Golden/Evening modes — ZERO floating lamp geometry! */}
      {lighting.pendantLightIntensity > 0.35 && (
        <>
          <pointLight position={[-6.0, 3.8, -0.8]} intensity={lighting.pendantLightIntensity * 9} distance={26} color="#ffe8c2" />
          <pointLight position={[6.0, 3.8, -0.8]} intensity={lighting.pendantLightIntensity * 9} distance={26} color="#ffe8c2" />
          <pointLight position={[-22.2, 3.4, -13.0]} intensity={lighting.pendantLightIntensity * 5.5} distance={16} color="#ffe8c2" />
          <pointLight position={[21.8, 3.6, 5.0]} intensity={lighting.pendantLightIntensity * 6} distance={20} color="#ffedd5" />
          <pointLight position={[0.0, 3.4, 13.0]} intensity={lighting.pendantLightIntensity * 5} distance={16} color="#e0f2fe" />
        </>
      )}
    </group>
  );
};
