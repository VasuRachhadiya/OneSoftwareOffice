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
  getEntranceFasciaTexture,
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

/**
 * Fast, crisp corporate glass partition using lightweight meshStandardMaterial
 * (eliminates expensive meshPhysicalMaterial overdraw lag!) with top/bottom aluminum
 * tracks, corner mullions, and a sleek mid-height frosted privacy film band.
 */
const GlassPartition: React.FC<{
  position: [number, number, number];
  length: number;
  height?: number;
  axis?: 'x' | 'z';
  privacyBand?: boolean;
  tint?: string;
  bays?: number;
}> = ({
  position,
  length,
  height = 3.6,
  axis = 'x',
  privacyBand = true,
  tint = '#bae6fd',
  bays = 2,
}) => {
  const isX = axis === 'x';
  const size: [number, number, number] = isX ? [length, height, 0.06] : [0.06, height, length];
  const frameSize: [number, number, number] = isX ? [length + 0.08, 0.1, 0.12] : [0.12, 0.1, length + 0.08];
  const bandSize: [number, number, number] = isX ? [length - 0.04, 0.56, 0.068] : [0.068, 0.56, length - 0.04];

  const posts = [];
  for (let i = 0; i <= bays; i += 1) {
    const offset = -length / 2 + (length * i) / bays;
    posts.push(offset);
  }

  return (
    <group position={position}>
      {/* Main clear reflective glass */}
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={tint}
          transparent
          opacity={0.18}
          roughness={0.1}
          metalness={0.35}
          depthWrite={false}
        />
      </mesh>
      {/* Mid-height frosted privacy band so glass cabins read crisply from every angle */}
      {privacyBand && (
        <mesh position={[0, 1.24, 0]}>
          <boxGeometry args={bandSize} />
          <meshStandardMaterial
            color="#f8fafc"
            transparent
            opacity={0.44}
            roughness={0.75}
            depthWrite={false}
          />
        </mesh>
      )}
      {/* Anodized dark aluminum bottom track & top rail */}
      <mesh position={[0, 0.05, 0]}><boxGeometry args={frameSize} /><meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.38} /></mesh>
      <mesh position={[0, height - 0.05, 0]}><boxGeometry args={frameSize} /><meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.38} /></mesh>
      {/* Vertical mullions */}
      {posts.map((off, i) => (
        <mesh key={i} position={isX ? [off, height / 2, 0] : [0, height / 2, off]}>
          <boxGeometry args={[0.09, height, 0.09]} />
          <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.38} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Real framed architectural glass cabin door with dark aluminum stile frame,
 * brushed steel vertical pull handle, top header transom, and stylish open swing!
 */
const GlassCabinDoor: React.FC<{
  position: [number, number, number];
  axis?: 'x' | 'z';
  width?: number;
  height?: number;
  swingAngle?: number;
  label?: string;
  labelColor?: string;
}> = ({
  position,
  axis = 'x',
  width = 1.5,
  height = 3.6,
  swingAngle = 0.3,
  label,
  labelColor = '#f8fafc',
}) => {
  const doorH = 2.65;
  const rotY = axis === 'z' ? Math.PI / 2 : 0;

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Door frame jambs & header */}
      <mesh position={[-width / 2, height / 2, 0]}><boxGeometry args={[0.1, height, 0.13]} /><meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.35} /></mesh>
      <mesh position={[width / 2, height / 2, 0]}><boxGeometry args={[0.1, height, 0.13]} /><meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.35} /></mesh>
      <mesh position={[0, doorH + (height - doorH) / 2, 0]}><boxGeometry args={[width + 0.1, height - doorH, 0.11]} /><meshStandardMaterial color="#0f172a" metalness={0.45} roughness={0.4} /></mesh>

      {/* Wall-mounted header plaque right above the door */}
      {label && (
        <group position={[0, doorH + (height - doorH) / 2, 0.07]}>
          <Text fontSize={0.18} color={labelColor} anchorX="center" anchorY="middle">
            {label}
          </Text>
        </group>
      )}

      {/* Hinged framed glass door leaf slightly ajar */}
      <group position={[-width / 2 + 0.05, 0, 0]} rotation={[0, swingAngle, 0]}>
        <mesh position={[width / 2 - 0.05, doorH / 2, 0]}>
          <boxGeometry args={[width - 0.12, doorH - 0.08, 0.04]} />
          <meshStandardMaterial color="#e0f2fe" transparent opacity={0.28} roughness={0.1} metalness={0.3} depthWrite={false} />
        </mesh>
        {/* Frost band on door */}
        <mesh position={[width / 2 - 0.05, 1.24, 0]}>
          <boxGeometry args={[width - 0.14, 0.56, 0.046]} />
          <meshStandardMaterial color="#f8fafc" transparent opacity={0.5} depthWrite={false} />
        </mesh>
        {/* Brushed chrome vertical pull handles (both sides) */}
        <mesh position={[width - 0.24, 1.15, 0.065]}><cylinderGeometry args={[0.02, 0.02, 0.72, 8]} /><meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.18} /></mesh>
        <mesh position={[width - 0.24, 1.15, -0.065]}><cylinderGeometry args={[0.02, 0.02, 0.72, 8]} /><meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.18} /></mesh>
      </group>
    </group>
  );
};

export const OfficeArchitecture: React.FC<OfficeArchitectureProps> = ({ lighting }) => {
  const doorOpen = useOfficeStore((s) => s.doorOpen);
  const triggerDoor = useOfficeStore((s) => s.triggerDoorAutoCycle);
  const setOpenDoorman = useOfficeStore((s) => s.setOpenDoormanPopover);

  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);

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
  const fasciaTex = useMemo(() => getEntranceFasciaTexture(), []);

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
      leftDoorRef.current.position.x = THREE.MathUtils.lerp(leftDoorRef.current.position.x, -1.35 - targetOffset, step);
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.position.x = THREE.MathUtils.lerp(rightDoorRef.current.position.x, 1.35 + targetOffset, step);
    }
  });

  const H = OFFICE_BOUNDS.wallHeight;
  const W = OFFICE_BOUNDS.width; // 56
  const D = OFFICE_BOUNDS.depth; // 38

  return (
    <group>
      {/* ---- SOLID ARCHITECTURAL FOUNDATION SLAB (Strictly below y=0 — zero z-fighting) ---- */}
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <boxGeometry args={[W + 0.8, 0.4, D + 0.8]} />
        <meshStandardMaterial color="#334155" roughness={0.62} />
      </mesh>
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[W + 0.3, 0.08, D + 0.3]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} />
      </mesh>

      {/* ---- FLOORING ZONES ---- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={woodTex} roughness={0.62} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.008, -0.8]} receiveShadow>
        <boxGeometry args={[26.2, 0.016, 15.6]} />
        <meshStandardMaterial color="#d5dae2" roughness={0.94} />
      </mesh>
      <mesh position={[0, 0.019, -0.8]}>
        <boxGeometry args={[25.8, 0.004, 0.14]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.01, 14.5]} receiveShadow>
        <boxGeometry args={[18.8, 0.02, 8.9]} />
        <meshStandardMaterial map={concreteTex} roughness={0.46} metalness={0.06} />
      </mesh>
      <mesh position={[-23.75, 0.012, 15.1]} receiveShadow>
        <boxGeometry args={[8.4, 0.024, 7.7]} />
        <meshStandardMaterial color="#273244" roughness={0.42} metalness={0.22} />
      </mesh>
      <mesh position={[23.5, 0.012, -10.3]} receiveShadow>
        <boxGeometry args={[9.0, 0.024, 1.8]} />
        <meshStandardMaterial map={tileTex} roughness={0.38} metalness={0.08} />
      </mesh>

      {/* ---- EXTERIOR WALLS & PANORAMIC GLASS (lightweight meshStandardMaterial!) ---- */}
      <mesh position={[0, H / 2, -19]} receiveShadow castShadow>
        <boxGeometry args={[W, H, 0.28]} />
        <meshStandardMaterial color="#f5f3ef" roughness={0.85} />
      </mesh>
      <mesh position={[-6.1, H / 2, -18.8]}>
        <boxGeometry args={[19.0, H - 0.16, 0.1]} />
        <meshStandardMaterial map={slatTex} roughness={0.72} />
      </mesh>

      <GlassPartition position={[28, 0, 3.9]} length={30.2} height={H} axis="z" bays={8} privacyBand={false} tint={lighting.windowTint} />
      <GlassPartition position={[-28, 0, 0]} length={D} height={H} axis="z" bays={10} privacyBand={false} tint={lighting.windowTint} />
      <mesh position={[-27.8, 2.5, 3.3]} castShadow>
        <boxGeometry args={[0.16, 3.7, 7.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.68} />
      </mesh>
      <GlassPartition position={[-15.35, 0, 19]} length={25.3} height={H} axis="x" bays={6} privacyBand={false} tint={lighting.windowTint} />
      <GlassPartition position={[15.35, 0, 19]} length={25.3} height={H} axis="x" bays={6} privacyBand={false} tint={lighting.windowTint} />

      {/* ---- ARCHITECTURAL TIMBER-AND-GLASS ENTRANCE PORTICO & EXECUTIVE NAME BOARD ---- */}
      {/* Open skylight glass roof with brushed slate aluminum fascia & warm oak soffit */}
      <group>
        {/* Perimeter aluminum fascia beams (open hollow center lets sunlight & camera see right inside!) */}
        <mesh position={[0, 3.56, 21.1]} castShadow>
          <boxGeometry args={[10.8, 0.24, 0.26]} />
          <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[-5.28, 3.56, 20.05]}>
          <boxGeometry args={[0.24, 0.24, 2.34]} />
          <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[5.28, 3.56, 20.05]}>
          <boxGeometry args={[0.24, 0.24, 2.34]} />
          <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.35} />
        </mesh>
        {/* Warm natural oak side louver rafters */}
        {[-3.6, -1.8, 0, 1.8, 3.6].map((rx) => (
          <mesh key={rx} position={[rx, 3.54, 20.05]}>
            <boxGeometry args={[0.14, 0.14, 2.02]} />
            <meshStandardMaterial color="#b08962" roughness={0.62} />
          </mesh>
        ))}
        {/* Clear tinted glass skylight pane over entrance */}
        <mesh position={[0, 3.64, 20.05]}>
          <boxGeometry args={[10.35, 0.04, 1.98]} />
          <meshStandardMaterial color="#bae6fd" transparent opacity={0.2} roughness={0.08} metalness={0.35} depthWrite={false} />
        </mesh>

        {/* Two architectural stone-clad support columns OUTSIDE the steps on travertine plinths */}
        {[-5.25, 5.25].map((cx) => (
          <group key={cx} position={[cx, 0, 21.05]}>
            {/* Stone base plinth sitting flush on plaza (-0.23) */}
            <mesh position={[0, -0.02, 0]}>
              <boxGeometry args={[0.62, 0.42, 0.62]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.68} />
            </mesh>
            {/* Dark bronze/slate architectural column shaft */}
            <mesh position={[0, 1.86, 0]} castShadow>
              <boxGeometry args={[0.34, 3.34, 0.34]} />
              <meshStandardMaterial color="#334155" metalness={0.48} roughness={0.4} />
            </mesh>
            {/* Warm wood accent inlay strip facing outward */}
            <mesh position={[0, 1.86, 0.176]}>
              <boxGeometry args={[0.14, 3.0, 0.02]} />
              <meshStandardMaterial color="#b08962" roughness={0.6} />
            </mesh>
          </group>
        ))}

        {/* Executive Backlit Company Name Board mounted prominently ABOVE the entrance fascia */}
        <group position={[0, 4.46, 19.12]}>
          {/* Brushed aluminum outer frame */}
          <mesh castShadow>
            <boxGeometry args={[7.4, 1.62, 0.24]} />
            <meshStandardMaterial color="#64748b" metalness={0.65} roughness={0.3} />
          </mesh>
          {/* Dark chamfered inner backing */}
          <mesh position={[0, 0, 0.03]}>
            <boxGeometry args={[7.14, 1.38, 0.2]} />
            <meshStandardMaterial color="#1e293b" roughness={0.42} />
          </mesh>
          {/* Crisp high-resolution executive fascia sign graphic */}
          <mesh position={[0, 0, 0.14]}>
            <planeGeometry args={[7.05, 1.54]} />
            <meshStandardMaterial
              map={fasciaTex}
              emissive="#bae6fd"
              emissiveMap={fasciaTex}
              emissiveIntensity={0.36}
              roughness={0.34}
              metalness={0.22}
            />
          </mesh>
          {/* Subtle glowing edge accent strip on bottom edge */}
          <mesh position={[0, -0.82, 0.14]}>
            <boxGeometry args={[7.2, 0.04, 0.06]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.1} />
          </mesh>
        </group>

        {/* Subtle wall transom header linking doors neatly to signboard */}
        <mesh position={[0, 3.44, 19]}>
          <boxGeometry args={[5.56, 0.44, 0.16]} />
          <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.38} />
        </mesh>
      </group>

      {/* Solid brushed-aluminum main door threshold sill bridging lobby floor & exterior landing cleanly */}
      <mesh position={[0, 0.016, 19.16]} receiveShadow>
        <boxGeometry args={[5.56, 0.032, 0.56]} />
        <meshStandardMaterial color="#64748b" metalness={0.55} roughness={0.36} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
      <mesh position={[0, 0.034, 19.0]}>
        <boxGeometry args={[5.42, 0.012, 0.08]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Interactive framed sliding glass main entrance doors (clear sharp glass, no double-blur distortion!) */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          triggerDoor();
          setOpenDoorman(true);
        }}
      >
        <group ref={leftDoorRef} position={[-1.35, 1.56, 19]}>
          <mesh>
            <boxGeometry args={[2.56, 3.04, 0.05]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.18} roughness={0.06} metalness={0.3} depthWrite={false} />
          </mesh>
          <mesh position={[0, -1.49, 0]}><boxGeometry args={[2.56, 0.06, 0.07]} /><meshStandardMaterial color="#334155" metalness={0.5} /></mesh>
          <mesh position={[1.24, 0, 0]}><boxGeometry args={[0.08, 3.04, 0.09]} /><meshStandardMaterial color="#334155" metalness={0.5} /></mesh>
          <mesh position={[1.05, -0.15, 0.055]}><cylinderGeometry args={[0.022, 0.022, 0.78, 8]} /><meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.18} /></mesh>
        </group>
        <group ref={rightDoorRef} position={[1.35, 1.56, 19]}>
          <mesh>
            <boxGeometry args={[2.56, 3.04, 0.05]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.18} roughness={0.06} metalness={0.3} depthWrite={false} />
          </mesh>
          <mesh position={[0, -1.49, 0]}><boxGeometry args={[2.56, 0.06, 0.07]} /><meshStandardMaterial color="#334155" metalness={0.5} /></mesh>
          <mesh position={[-1.24, 0, 0]}><boxGeometry args={[0.08, 3.04, 0.09]} /><meshStandardMaterial color="#334155" metalness={0.5} /></mesh>
          <mesh position={[-1.05, -0.15, 0.055]}><cylinderGeometry args={[0.022, 0.022, 0.78, 8]} /><meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.18} /></mesh>
        </group>
      </group>
      <mesh position={[-2.7, 1.6, 19]}><boxGeometry args={[0.16, 3.2, 0.22]} /><meshStandardMaterial color="#1e293b" metalness={0.5} /></mesh>
      <mesh position={[2.7, 1.6, 19]}><boxGeometry args={[0.16, 3.2, 0.22]} /><meshStandardMaterial color="#1e293b" metalness={0.5} /></mesh>

      {/* ---- 1. BOSS / CEO EXECUTIVE SUITE (X: -28..-16.5, Z: -19..-7.0) ---- */}
      <GlassPartition position={[-22.25, 0, -7.0]} length={11.5} axis="x" bays={4} />
      <GlassPartition position={[-16.5, 0, -14.2]} length={9.6} axis="z" bays={3} />
      <GlassCabinDoor
        position={[-16.5, 0, -8.2]}
        axis="z"
        width={2.4}
        swingAngle={-0.35}
        label="CEO SUITE"
        labelColor="#fbbf24"
      />

      {/* ---- 2. CONFERENCE / WAR ROOM (X: -28..-15.5, Z: -2.8..+9.5) ---- */}
      <GlassPartition position={[-21.75, 0, -2.8]} length={12.5} axis="x" bays={4} />
      <GlassPartition position={[-21.75, 0, 9.5]} length={12.5} axis="x" bays={4} />
      <GlassPartition position={[-15.5, 0, -0.4]} length={4.8} axis="z" bays={2} />
      <GlassPartition position={[-15.5, 0, 6.8]} length={5.4} axis="z" bays={2} />
      <GlassCabinDoor
        position={[-15.5, 0, 3.05]}
        axis="z"
        width={2.1}
        swingAngle={-0.28}
        label="WAR ROOM"
        labelColor="#38bdf8"
      />

      {/* ---- 3. MINI SERVER ROOM CORNER (X: -28..-19.5, Z: +11.2..+19) ---- */}
      <GlassPartition position={[-23.75, 0, 11.2]} length={8.5} axis="x" bays={3} privacyBand={false} tint="#67e8f9" />
      <GlassPartition position={[-19.5, 0, 13.9]} length={5.4} axis="z" bays={2} privacyBand={false} tint="#67e8f9" />
      <GlassCabinDoor
        position={[-19.5, 0, 17.8]}
        axis="z"
        width={2.2}
        swingAngle={0}
        label="SERVER CORE"
        labelColor="#38bdf8"
      />

      {/* ---- 4A. HR CABIN (X: +4.5..+11.2, Z: -19..-10.5) — Elena Novak (SEAMLESS!) ---- */}
      <mesh position={[4.5, 1.8, -16.8]} castShadow><boxGeometry args={[0.16, 3.6, 4.4]} /><meshStandardMaterial color="#c69767" roughness={0.65} /></mesh>
      <GlassPartition position={[4.5, 0, -12.55]} length={4.1} axis="z" bays={2} />
      <GlassPartition position={[6.95, 0, -10.5]} length={4.9} axis="x" bays={2} />
      <GlassCabinDoor
        position={[10.3, 0, -10.5]}
        axis="x"
        width={1.8}
        swingAngle={0.28}
        label="HR • ELENA"
        labelColor="#e9d5ff"
      />
      {/* Seamless shared solid wall dividing HR Cabin & Manager Cabin (ZERO gap!) */}
      <mesh position={[11.2, 1.8, -14.75]} castShadow><boxGeometry args={[0.2, 3.6, 8.6]} /><meshStandardMaterial color="#e7e5e4" roughness={0.75} /></mesh>

      {/* ---- 4B. PROJECT MANAGER CABIN (X: +11.2..+18.9, Z: -19..-10.5) — Rohan Mehta ---- */}
      <GlassPartition position={[14.1, 0, -10.5]} length={5.8} axis="x" bays={2} />
      <GlassCabinDoor
        position={[17.95, 0, -10.5]}
        axis="x"
        width={1.9}
        swingAngle={0.26}
        label="MANAGER"
        labelColor="#bae6fd"
      />

      {/* ---- 5. FULLY ENCLOSED, SOLID-WALLED, ROOFED RESTROOM BLOCK (X: +19.0..+28.0, Z: -19..-11.2) ---- */}
      <group>
        <mesh position={[19.0, 2.0, -15.1]} castShadow receiveShadow><boxGeometry args={[0.28, 4.0, 7.9]} /><meshStandardMaterial color="#e7e5e4" roughness={0.78} /></mesh>
        <mesh position={[27.9, 2.0, -15.1]} castShadow receiveShadow><boxGeometry args={[0.28, 4.0, 7.9]} /><meshStandardMaterial color="#dfe3e8" roughness={0.72} /></mesh>
        <mesh position={[23.5, 2.0, -18.95]} castShadow receiveShadow><boxGeometry args={[9.0, 4.0, 0.28]} /><meshStandardMaterial color="#e7e5e4" roughness={0.78} /></mesh>
        <mesh position={[23.5, 2.0, -11.2]} castShadow receiveShadow><boxGeometry args={[9.0, 4.0, 0.28]} /><meshStandardMaterial color="#f1f5f9" roughness={0.74} /></mesh>
        <mesh position={[23.5, 3.92, -15.1]} receiveShadow><boxGeometry args={[9.2, 0.22, 8.05]} /><meshStandardMaterial color="#cbd5e1" roughness={0.65} /></mesh>
        <mesh position={[23.5, 4.08, -11.15]}><boxGeometry args={[9.25, 0.14, 0.22]} /><meshStandardMaterial color="#334155" roughness={0.55} /></mesh>
        <Text position={[23.5, 4.06, -15.1]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.55} color="#475569" anchorX="center" anchorY="middle">
          RESTROOMS
        </Text>
        {/* Solid opaque Men's & Women's privacy doors + chrome handles + plaques */}
        <mesh position={[21.4, 1.32, -11.04]}><boxGeometry args={[1.32, 2.64, 0.08]} /><meshStandardMaterial color="#64748b" roughness={0.55} /></mesh>
        <mesh position={[21.92, 1.25, -10.97]}><boxGeometry args={[0.05, 0.26, 0.05]} /><meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.22} /></mesh>
        <mesh position={[25.6, 1.32, -11.04]}><boxGeometry args={[1.32, 2.64, 0.08]} /><meshStandardMaterial color="#64748b" roughness={0.55} /></mesh>
        <mesh position={[25.08, 1.25, -10.97]}><boxGeometry args={[0.05, 0.26, 0.05]} /><meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.22} /></mesh>
        <mesh position={[21.4, 2.95, -11.03]}><boxGeometry args={[1.45, 0.42, 0.06]} /><meshStandardMaterial color="#0f172a" /></mesh>
        <mesh position={[25.6, 2.95, -11.03]}><boxGeometry args={[1.45, 0.42, 0.06]} /><meshStandardMaterial color="#0f172a" /></mesh>
        <Text position={[21.4, 2.95, -10.98]} fontSize={0.18} color="#38bdf8" anchorX="center" anchorY="middle">MEN</Text>
        <Text position={[25.6, 2.95, -10.98]} fontSize={0.18} color="#f472b6" anchorX="center" anchorY="middle">WOMEN</Text>
      </group>

      {/* ---- 6. Reception Feature Wall with Backlit "OneSoftwareOffice" Logo ---- */}
      <mesh position={[0, 1.65, 10.0]} castShadow receiveShadow>
        <boxGeometry args={[8.4, 3.3, 0.24]} />
        <meshStandardMaterial map={slatTex} roughness={0.68} />
      </mesh>
      <mesh position={[0, 2.1, 10.16]}>
        <planeGeometry args={[6.4, 1.6]} />
        <meshStandardMaterial map={brandLogoTex} emissive="#38bdf8" emissiveMap={brandLogoTex} emissiveIntensity={0.45} roughness={0.32} />
      </mesh>

      {/* ---- REAL-TIME DIGITAL LED CLOCK + MINECRAFT PAINTING + KANBAN ---- */}
      <group position={[-5.8, 3.9, -18.7]}>
        <mesh><boxGeometry args={[4.6, 1.55, 0.16]} /><meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.4} /></mesh>
        <mesh position={[0, 0, 0.09]}>
          <planeGeometry args={[4.35, 1.38]} />
          <meshStandardMaterial map={clockTex} emissive="#38bdf8" emissiveMap={clockTex} emissiveIntensity={0.8} roughness={0.2} />
        </mesh>
      </group>
      <group position={[-11.8, 2.45, -18.7]}>
        <mesh><boxGeometry args={[4.9, 3.15, 0.12]} /><meshStandardMaterial color="#3b2618" roughness={0.55} /></mesh>
        <mesh position={[0, 0, 0.075]}><planeGeometry args={[4.58, 2.86]} /><meshStandardMaterial map={minecraftTex} roughness={0.45} /></mesh>
      </group>
      <group position={[0.2, 2.3, -18.7]}>
        <mesh><boxGeometry args={[4.8, 2.6, 0.09]} /><meshStandardMaterial color="#cbd5e1" metalness={0.35} roughness={0.3} /></mesh>
        <mesh position={[0, 0, 0.06]}><planeGeometry args={[4.6, 2.4]} /><meshStandardMaterial map={kanbanTex} roughness={0.22} /></mesh>
      </group>

      {/* Framed prints */}
      <group position={[-22.2, 2.6, -18.78]}>
        <mesh><boxGeometry args={[1.9, 2.5, 0.06]} /><meshStandardMaterial color="#3b2618" /></mesh>
        <mesh position={[0, 0, 0.04]}><planeGeometry args={[1.72, 2.3]} /><meshStandardMaterial map={bauhausTex} /></mesh>
      </group>
      <group position={[-25.1, 2.6, -18.78]}>
        <mesh><boxGeometry args={[1.9, 2.5, 0.06]} /><meshStandardMaterial color="#18181b" /></mesh>
        <mesh position={[0, 0, 0.04]}><planeGeometry args={[1.72, 2.3]} /><meshStandardMaterial map={valuesTex} /></mesh>
      </group>
      <group position={[11.06, 2.5, -14.7]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh><boxGeometry args={[1.75, 2.3, 0.06]} /><meshStandardMaterial color="#18181b" /></mesh>
        <mesh position={[0, 0, 0.04]}><planeGeometry args={[1.58, 2.1]} /><meshStandardMaterial map={codePrintTex} /></mesh>
      </group>

      {/* Soft evening fill lights only (no floating lamp geometry!) */}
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
