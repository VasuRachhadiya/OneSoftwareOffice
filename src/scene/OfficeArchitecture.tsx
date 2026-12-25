import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { OFFICE_BOUNDS } from '../data/rooms';
import { useOfficeStore } from '../store/useOfficeStore';
import type { CabinId } from '../types/office';
import type { LightingProfile } from '../utils/timeLighting';
import { RestroomInterior } from './RestroomInterior';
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
 * Crisp corporate glass partition with zero overlapping corner faces:
 * top/bottom anodized tracks extend proud past vertical mullions so every seam is solid & clean.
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
  const glassLen = Math.max(0.1, length - 0.12);
  const size: [number, number, number] = isX ? [glassLen, height - 0.2, 0.05] : [0.05, height - 0.2, glassLen];
  const frameSize: [number, number, number] = isX ? [length, 0.1, 0.13] : [0.13, 0.1, length];
  const bandSize: [number, number, number] = isX ? [glassLen - 0.02, 0.56, 0.06] : [0.06, 0.56, glassLen - 0.02];

  const posts = [];
  for (let i = 0; i <= bays; i += 1) {
    const offset = -length / 2 + (length * i) / bays;
    posts.push(offset);
  }

  return (
    <group position={position}>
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
      {privacyBand && (
        <mesh position={[0, 1.24, 0]}>
          <boxGeometry args={bandSize} />
          <meshStandardMaterial color="#f8fafc" transparent opacity={0.44} roughness={0.75} depthWrite={false} />
        </mesh>
      )}
      <mesh position={[0, 0.05, 0]}><boxGeometry args={frameSize} /><meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.38} /></mesh>
      <mesh position={[0, height - 0.05, 0]}><boxGeometry args={frameSize} /><meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.38} /></mesh>
      {posts.map((off, i) => (
        <mesh key={i} position={isX ? [off, height / 2, 0] : [0, height / 2, off]}>
          <boxGeometry args={[0.09, height - 0.2, 0.09]} />
          <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.38} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Interactive framed architectural glass cabin door:
 * - Starts CLOSED (0 rad) — zero mysteriously open doors!
 * - Clicking any door smoothly swings it open AND flies the camera right inside that cabin/office!
 */
const GlassCabinDoor: React.FC<{
  cabinId: CabinId;
  position: [number, number, number];
  axis?: 'x' | 'z';
  width?: number;
  height?: number;
  openDir?: 1 | -1;
  label?: string;
  labelColor?: string;
}> = ({
  cabinId,
  position,
  axis = 'x',
  width = 1.5,
  height = 3.6,
  openDir = 1,
  label,
  labelColor = '#f8fafc',
}) => {
  const isOpen = useOfficeStore((s) => s.cabinDoors[cabinId]);
  const enterCabin = useOfficeStore((s) => s.enterCabinDoor);
  const leafRef = useRef<THREE.Group>(null);
  const doorH = 2.65;
  const rotY = axis === 'z' ? Math.PI / 2 : 0;

  useFrame((_, delta) => {
    if (!leafRef.current) return;
    const targetAngle = isOpen ? openDir * 1.18 : 0;
    leafRef.current.rotation.y = THREE.MathUtils.lerp(
      leafRef.current.rotation.y,
      targetAngle,
      Math.min(1, delta * 5.6)
    );
  });

  return (
    <group
      position={position}
      rotation={[0, rotY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        enterCabin(cabinId);
      }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'default'; }}
    >
      <mesh position={[-width / 2 + 0.05, height / 2, 0]}><boxGeometry args={[0.1, height, 0.14]} /><meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.35} /></mesh>
      <mesh position={[width / 2 - 0.05, height / 2, 0]}><boxGeometry args={[0.1, height, 0.14]} /><meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.35} /></mesh>
      <mesh position={[0, doorH + (height - doorH) / 2, 0]}><boxGeometry args={[width - 0.1, height - doorH, 0.12]} /><meshStandardMaterial color="#0f172a" metalness={0.45} roughness={0.4} /></mesh>

      {label && (
        <Text position={[0, doorH + (height - doorH) / 2, 0.075]} fontSize={0.17} color={labelColor} anchorX="center" anchorY="middle">
          {label}
        </Text>
      )}

      {/* Hinged framed glass door leaf — strictly closed at 0 rad until clicked! */}
      <group ref={leafRef} position={[-width / 2 + 0.1, 0, 0]}>
        <mesh position={[(width - 0.2) / 2, doorH / 2, 0]}>
          <boxGeometry args={[width - 0.24, doorH - 0.08, 0.04]} />
          <meshStandardMaterial color="#e0f2fe" transparent opacity={0.26} roughness={0.1} metalness={0.3} depthWrite={false} />
        </mesh>
        {/* Slim outer aluminum perimeter frame on door leaf */}
        <mesh position={[(width - 0.2) / 2, 0.05, 0]}><boxGeometry args={[width - 0.22, 0.08, 0.055]} /><meshStandardMaterial color="#334155" metalness={0.55} /></mesh>
        <mesh position={[(width - 0.2) / 2, doorH - 0.06, 0]}><boxGeometry args={[width - 0.22, 0.08, 0.055]} /><meshStandardMaterial color="#334155" metalness={0.55} /></mesh>
        <mesh position={[(width - 0.2) / 2, 1.24, 0]}>
          <boxGeometry args={[width - 0.26, 0.56, 0.048]} />
          <meshStandardMaterial color="#f8fafc" transparent opacity={0.48} depthWrite={false} />
        </mesh>
        <mesh position={[width - 0.34, 1.15, 0.065]}><cylinderGeometry args={[0.02, 0.02, 0.72, 8]} /><meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.18} /></mesh>
        <mesh position={[width - 0.34, 1.15, -0.065]}><cylinderGeometry args={[0.02, 0.02, 0.72, 8]} /><meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.18} /></mesh>
      </group>
    </group>
  );
};

/**
 * Real solid opaque restroom door (complete privacy when closed!):
 * 1st click swings door INWARD and glides camera smoothly inside the tiled restroom;
 * 2nd click swings door closed and returns smoothly to the corridor!
 */
const SolidRestroomDoor: React.FC<{
  cabinId: 'restroom_men' | 'restroom_women';
  position: [number, number, number];
  label: string;
  accent: string;
}> = ({ cabinId, position, label, accent }) => {
  const isOpen = useOfficeStore((s) => s.cabinDoors[cabinId]);
  const enterCabin = useOfficeStore((s) => s.enterCabinDoor);
  const leafRef = useRef<THREE.Group>(null);
  const width = 1.5;
  const doorH = 2.65;

  useFrame((_, delta) => {
    if (!leafRef.current) return;
    const targetAngle = isOpen ? 1.32 : 0; // swings cleanly inward (-Z)
    leafRef.current.rotation.y = THREE.MathUtils.lerp(
      leafRef.current.rotation.y,
      targetAngle,
      Math.min(1, delta * 5.6)
    );
  });

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        enterCabin(cabinId);
      }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'default'; }}
    >
      {/* Door jamb frame */}
      <mesh position={[-width / 2 + 0.04, doorH / 2, 0]}><boxGeometry args={[0.09, doorH, 0.32]} /><meshStandardMaterial color="#1e293b" metalness={0.45} /></mesh>
      <mesh position={[width / 2 - 0.04, doorH / 2, 0]}><boxGeometry args={[0.09, doorH, 0.32]} /><meshStandardMaterial color="#1e293b" metalness={0.45} /></mesh>
      <mesh position={[0, doorH + 0.03, 0]}><boxGeometry args={[width, 0.08, 0.32]} /><meshStandardMaterial color="#1e293b" metalness={0.45} /></mesh>

      {/* Overhead LED Sign Plaque */}
      <mesh position={[0, 3.05, 0.16]}><boxGeometry args={[1.48, 0.42, 0.06]} /><meshStandardMaterial color="#0f172a" /></mesh>
      <Text position={[0, 3.05, 0.21]} fontSize={0.18} color={accent} anchorX="center" anchorY="middle">
        {label}
      </Text>

      {/* Hinged opaque door leaf with metallic kickplate & dual push/pull handles */}
      <group ref={leafRef} position={[-width / 2 + 0.09, 0, 0]}>
        <mesh position={[(width - 0.18) / 2, doorH / 2, 0]} castShadow>
          <boxGeometry args={[width - 0.18, doorH - 0.04, 0.08]} />
          <meshStandardMaterial color="#475569" roughness={0.48} metalness={0.15} />
        </mesh>
        {/* Brushed stainless bottom kickplate */}
        <mesh position={[(width - 0.18) / 2, 0.14, 0.046]}>
          <boxGeometry args={[width - 0.22, 0.22, 0.01]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.28} />
        </mesh>
        {/* Frosted opaque occupancy accent bar */}
        <mesh position={[(width - 0.18) / 2, 1.56, 0.046]}>
          <boxGeometry args={[0.38, 0.08, 0.01]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.45} />
        </mesh>
        {/* Pull/push vertical handles on BOTH outside & inside faces */}
        <mesh position={[width - 0.34, 1.15, 0.075]}><cylinderGeometry args={[0.02, 0.02, 0.56, 8]} /><meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} /></mesh>
        <mesh position={[width - 0.34, 1.15, -0.075]}><cylinderGeometry args={[0.02, 0.02, 0.56, 8]} /><meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} /></mesh>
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

  const H = OFFICE_BOUNDS.wallHeight; // 5.2
  const W = OFFICE_BOUNDS.width; // 56 (X: -28..+28)
  const D = OFFICE_BOUNDS.depth; // 38 (Z: -19..+19)

  return (
    <group>
      {/* ---- NON-OVERLAPPING STEPPED FOUNDATION SLAB & PERIMETER BORDER ---- */}
      {/* Lower foundation plinth: Y = -0.42..-0.06 (36cm thick, ZERO overlap with rim or oak floor!) */}
      <mesh position={[0, -0.24, 0]} receiveShadow>
        <boxGeometry args={[W + 0.84, 0.36, D + 0.84]} />
        <meshStandardMaterial color="#334155" roughness={0.62} />
      </mesh>
      {/* Upper dark perimeter coping frame: Y = -0.06..-0.008 (5.2cm thick, cleanly separated from both slab & floor!) */}
      <mesh position={[0, -0.034, 0]} receiveShadow>
        <boxGeometry args={[W + 0.32, 0.052, D + 0.32]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} />
      </mesh>

      {/* ---- SOLID ZERO-BLUR FLOORING ZONES (strict Y separation, zero coplanar underside!) ---- */}
      <mesh position={[0, -0.025, 0]} receiveShadow>
        <boxGeometry args={[W - 0.02, 0.05, D - 0.02]} />
        <meshStandardMaterial map={woodTex} roughness={0.62} metalness={0.04} />
      </mesh>
      {/* Atrium architectural mat: Y = 0.008..0.036 */}
      <mesh position={[0, 0.022, -0.8]} receiveShadow>
        <boxGeometry args={[26.2, 0.028, 15.6]} />
        <meshStandardMaterial color="#d5dae2" roughness={0.94} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh position={[0, 0.041, -0.8]}>
        <boxGeometry args={[25.8, 0.008, 0.14]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.85} />
      </mesh>
      {/* Reception concrete slab: Y = 0.008..0.038 */}
      <mesh position={[0, 0.023, 14.5]} receiveShadow>
        <boxGeometry args={[18.8, 0.03, 8.8]} />
        <meshStandardMaterial map={concreteTex} roughness={0.46} metalness={0.06} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      {/* Mini server anti-static floor: Y = 0.008..0.040 */}
      <mesh position={[-23.75, 0.024, 15.1]} receiveShadow>
        <boxGeometry args={[8.3, 0.032, 7.6]} />
        <meshStandardMaterial color="#273244" roughness={0.42} metalness={0.22} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      {/* Restroom corridor tiled apron: Y = 0.008..0.040 */}
      <mesh position={[23.5, 0.024, -10.3]} receiveShadow>
        <boxGeometry args={[8.8, 0.032, 1.7]} />
        <meshStandardMaterial map={tileTex} roughness={0.38} metalness={0.08} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>

      {/* ---- 4 SOLID ARCHITECTURAL CORNER COLUMNS (encasing every exterior wall/glass edge cleanly!) ---- */}
      {[
        [-28, -19],
        [28, -19],
        [-28, 19],
        [28, 19],
      ].map(([cx, cz]) => (
        <mesh key={`${cx}-${cz}`} position={[cx, H / 2, cz]} castShadow>
          <boxGeometry args={[0.42, H + 0.04, 0.42]} />
          <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.42} />
        </mesh>
      ))}

      {/* ---- EXTERIOR WALLS & PANORAMIC GLASS (strictly terminated inside corner columns!) ---- */}
      {/* North main gallery wall: X from -27.79 to +18.86 (stops BEFORE solid restroom wall — zero overlap!) */}
      <mesh position={[-4.46, H / 2, -19]} receiveShadow castShadow>
        <boxGeometry args={[46.66, H, 0.28]} />
        <meshStandardMaterial color="#f5f3ef" roughness={0.85} />
      </mesh>
      {/* Acoustic wooden slat feature wall */}
      <mesh position={[-6.1, H / 2, -18.8]}>
        <boxGeometry args={[19.0, H - 0.16, 0.1]} />
        <meshStandardMaterial map={slatTex} roughness={0.72} />
      </mesh>

      {/* East panoramic glass: Z from -11.06 to +18.79 (stops cleanly at restroom wall & SE column!) */}
      <GlassPartition position={[28, 0, 3.865]} length={29.85} height={H} axis="z" bays={8} privacyBand={false} tint={lighting.windowTint} />

      {/* West panoramic glass: Z from -18.79 to +18.79 (stops cleanly between NW & SW columns!) */}
      <GlassPartition position={[-28, 0, 0]} length={37.58} height={H} axis="z" bays={10} privacyBand={false} tint={lighting.windowTint} />
      <mesh position={[-27.8, 2.5, 3.3]} castShadow>
        <boxGeometry args={[0.16, 3.7, 7.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.68} />
      </mesh>

      {/* South panoramic glass: strictly between corner columns & entrance jambs */}
      <GlassPartition position={[-15.29, 0, 19]} length={25.0} height={H} axis="x" bays={6} privacyBand={false} tint={lighting.windowTint} />
      <GlassPartition position={[15.29, 0, 19]} length={25.0} height={H} axis="x" bays={6} privacyBand={false} tint={lighting.windowTint} />

      {/* ---- ARCHITECTURAL TIMBER-AND-GLASS ENTRANCE PORTICO & EXECUTIVE NAME BOARD ---- */}
      <group>
        <mesh position={[0, 3.56, 21.1]} castShadow><boxGeometry args={[10.8, 0.24, 0.26]} /><meshStandardMaterial color="#334155" metalness={0.55} roughness={0.35} /></mesh>
        <mesh position={[-5.28, 3.56, 20.02]}><boxGeometry args={[0.24, 0.24, 2.28]} /><meshStandardMaterial color="#334155" metalness={0.55} roughness={0.35} /></mesh>
        <mesh position={[5.28, 3.56, 20.02]}><boxGeometry args={[0.24, 0.24, 2.28]} /><meshStandardMaterial color="#334155" metalness={0.55} roughness={0.35} /></mesh>
        {[-3.6, -1.8, 0, 1.8, 3.6].map((rx) => (
          <mesh key={rx} position={[rx, 3.54, 20.02]}><boxGeometry args={[0.14, 0.14, 1.98]} /><meshStandardMaterial color="#b08962" roughness={0.62} /></mesh>
        ))}
        <mesh position={[0, 3.65, 20.02]}><boxGeometry args={[10.3, 0.04, 1.92]} /><meshStandardMaterial color="#bae6fd" transparent opacity={0.18} roughness={0.08} metalness={0.35} depthWrite={false} /></mesh>

        {[-5.25, 5.25].map((cx) => (
          <group key={cx} position={[cx, 0, 21.05]}>
            <mesh position={[0, -0.02, 0]}><boxGeometry args={[0.62, 0.42, 0.62]} /><meshStandardMaterial color="#cbd5e1" roughness={0.68} /></mesh>
            <mesh position={[0, 1.82, 0]} castShadow><boxGeometry args={[0.34, 3.26, 0.34]} /><meshStandardMaterial color="#334155" metalness={0.48} roughness={0.4} /></mesh>
            <mesh position={[0, 1.82, 0.178]}><boxGeometry args={[0.14, 2.96, 0.018]} /><meshStandardMaterial color="#b08962" roughness={0.6} /></mesh>
          </group>
        ))}

        {/* Executive Company Name Board */}
        <group position={[0, 4.48, 19.14]}>
          <mesh castShadow><boxGeometry args={[7.4, 1.62, 0.24]} /><meshStandardMaterial color="#64748b" metalness={0.65} roughness={0.3} /></mesh>
          <mesh position={[0, 0, 0.03]}><boxGeometry args={[7.14, 1.38, 0.2]} /><meshStandardMaterial color="#1e293b" roughness={0.42} /></mesh>
          <mesh position={[0, 0, 0.14]}>
            <planeGeometry args={[7.05, 1.54]} />
            <meshStandardMaterial map={fasciaTex} emissive="#bae6fd" emissiveMap={fasciaTex} emissiveIntensity={0.36} roughness={0.34} metalness={0.22} />
          </mesh>
          <mesh position={[0, -0.82, 0.14]}><boxGeometry args={[7.2, 0.04, 0.06]} /><meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.1} /></mesh>
        </group>

        <mesh position={[0, 3.44, 19]}><boxGeometry args={[5.56, 0.44, 0.18]} /><meshStandardMaterial color="#334155" metalness={0.5} roughness={0.38} /></mesh>
      </group>

      {/* Solid brushed-aluminum door threshold sill */}
      <mesh position={[0, 0.018, 19.18]} receiveShadow>
        <boxGeometry args={[5.58, 0.036, 0.56]} />
        <meshStandardMaterial color="#64748b" metalness={0.55} roughness={0.36} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
      <mesh position={[0, 0.039, 19.0]}>
        <boxGeometry args={[5.36, 0.012, 0.08]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Single clean entrance jamb pair (no duplicate overlap with South Glass end posts!) */}
      <mesh position={[-2.7, 1.6, 19]}><boxGeometry args={[0.18, 3.2, 0.22]} /><meshStandardMaterial color="#1e293b" metalness={0.5} /></mesh>
      <mesh position={[2.7, 1.6, 19]}><boxGeometry args={[0.18, 3.2, 0.22]} /><meshStandardMaterial color="#1e293b" metalness={0.5} /></mesh>

      <group
        onClick={(e) => {
          e.stopPropagation();
          triggerDoor();
          setOpenDoorman(true);
        }}
      >
        <group ref={leftDoorRef} position={[-1.35, 1.56, 19]}>
          <mesh><boxGeometry args={[2.56, 3.04, 0.05]} /><meshStandardMaterial color="#e0f2fe" transparent opacity={0.18} roughness={0.06} metalness={0.3} depthWrite={false} /></mesh>
          <mesh position={[0, -1.49, 0]}><boxGeometry args={[2.56, 0.06, 0.07]} /><meshStandardMaterial color="#334155" metalness={0.5} /></mesh>
          <mesh position={[1.24, 0, 0]}><boxGeometry args={[0.08, 3.04, 0.09]} /><meshStandardMaterial color="#334155" metalness={0.5} /></mesh>
          <mesh position={[1.05, -0.15, 0.055]}><cylinderGeometry args={[0.022, 0.022, 0.78, 8]} /><meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.18} /></mesh>
        </group>
        <group ref={rightDoorRef} position={[1.35, 1.56, 19]}>
          <mesh><boxGeometry args={[2.56, 3.04, 0.05]} /><meshStandardMaterial color="#e0f2fe" transparent opacity={0.18} roughness={0.06} metalness={0.3} depthWrite={false} /></mesh>
          <mesh position={[0, -1.49, 0]}><boxGeometry args={[2.56, 0.06, 0.07]} /><meshStandardMaterial color="#334155" metalness={0.5} /></mesh>
          <mesh position={[-1.24, 0, 0]}><boxGeometry args={[0.08, 3.04, 0.09]} /><meshStandardMaterial color="#334155" metalness={0.5} /></mesh>
          <mesh position={[-1.05, -0.15, 0.055]}><cylinderGeometry args={[0.022, 0.022, 0.78, 8]} /><meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.18} /></mesh>
        </group>
      </group>

      {/* ---- 1. BOSS / CEO EXECUTIVE SUITE (door closed by default; click to open & enter!) ---- */}
      <GlassPartition position={[-22.22, 0, -7.0]} length={11.24} axis="x" bays={4} />
      <GlassPartition position={[-16.5, 0, -14.12]} length={9.46} axis="z" bays={3} />
      <mesh position={[-16.5, 1.8, -7.0]}><boxGeometry args={[0.16, 3.6, 0.16]} /><meshStandardMaterial color="#0f172a" /></mesh>
      <GlassCabinDoor cabinId="boss" position={[-16.5, 0, -8.24]} axis="z" width={2.32} openDir={-1} label="CEO SUITE" labelColor="#fbbf24" />

      {/* ---- 2. CONFERENCE / WAR ROOM ---- */}
      <GlassPartition position={[-21.72, 0, -2.8]} length={12.24} axis="x" bays={4} />
      <GlassPartition position={[-21.72, 0, 9.5]} length={12.24} axis="x" bays={4} />
      <GlassPartition position={[-15.5, 0, -0.35]} length={4.7} axis="z" bays={2} />
      <GlassPartition position={[-15.5, 0, 6.75]} length={5.3} axis="z" bays={2} />
      <mesh position={[-15.5, 1.8, -2.8]}><boxGeometry args={[0.16, 3.6, 0.16]} /><meshStandardMaterial color="#0f172a" /></mesh>
      <mesh position={[-15.5, 1.8, 9.5]}><boxGeometry args={[0.16, 3.6, 0.16]} /><meshStandardMaterial color="#0f172a" /></mesh>
      <GlassCabinDoor cabinId="conference" position={[-15.5, 0, 3.05]} axis="z" width={2.1} openDir={-1} label="WAR ROOM" labelColor="#38bdf8" />

      {/* ---- 3. MINI SERVER ROOM CORNER ---- */}
      <GlassPartition position={[-23.72, 0, 11.2]} length={8.24} axis="x" bays={3} privacyBand={false} tint="#67e8f9" />
      <GlassPartition position={[-19.5, 0, 13.85]} length={5.1} axis="z" bays={2} privacyBand={false} tint="#67e8f9" />
      <mesh position={[-19.5, 1.8, 11.2]}><boxGeometry args={[0.16, 3.6, 0.16]} /><meshStandardMaterial color="#0f172a" /></mesh>
      <GlassCabinDoor cabinId="server" position={[-19.5, 0, 17.6]} axis="z" width={2.3} openDir={-1} label="SERVER CORE" labelColor="#38bdf8" />

      {/* ---- 4A. HR CABIN (X: +4.5..+11.2, Z: -18.86..-10.5) ---- */}
      <mesh position={[4.5, 1.8, -16.75]} castShadow><boxGeometry args={[0.16, 3.6, 4.22]} /><meshStandardMaterial color="#c69767" roughness={0.65} /></mesh>
      <GlassPartition position={[4.5, 0, -12.6]} length={4.06} axis="z" bays={2} />
      <mesh position={[4.5, 1.8, -10.5]}><boxGeometry args={[0.16, 3.6, 0.16]} /><meshStandardMaterial color="#0f172a" /></mesh>
      <GlassPartition position={[6.93, 0, -10.5]} length={4.7} axis="x" bays={2} />
      <GlassCabinDoor cabinId="hr" position={[10.19, 0, -10.5]} axis="x" width={1.8} openDir={1} label="HR • ELENA" labelColor="#e9d5ff" />
      <mesh position={[11.2, 1.8, -14.68]} castShadow><boxGeometry args={[0.2, 3.6, 8.36]} /><meshStandardMaterial color="#e7e5e4" roughness={0.75} /></mesh>

      {/* ---- 4B. PROJECT MANAGER CABIN (X: +11.2..+18.86, Z: -18.86..-10.5) ---- */}
      <GlassPartition position={[14.1, 0, -10.5]} length={5.6} axis="x" bays={2} />
      <GlassCabinDoor cabinId="manager" position={[17.88, 0, -10.5]} axis="x" width={1.96} openDir={1} label="MANAGER" labelColor="#bae6fd" />

      {/* ---- 5. FULLY ENCLOSED, SOLID-WALLED, ROOFED RESTROOM BLOCK (zero coplanar corner overlaps!) ---- */}
      <group>
        {/* West wall: Z = -18.86..-11.34 */}
        <mesh position={[19.0, 2.0, -15.1]} castShadow receiveShadow><boxGeometry args={[0.28, 4.0, 7.52]} /><meshStandardMaterial color="#e7e5e4" roughness={0.78} /></mesh>
        {/* East exterior wall: Z = -18.79..-11.34 (stops neatly at NE corner column & South wall!) */}
        <mesh position={[28.0, 2.0, -15.06]} castShadow receiveShadow><boxGeometry args={[0.28, 4.0, 7.45]} /><meshStandardMaterial color="#dfe3e8" roughness={0.72} /></mesh>
        {/* North exterior wall: X = 18.86..27.79 */}
        <mesh position={[23.325, 2.0, -19.0]} castShadow receiveShadow><boxGeometry args={[8.93, 4.0, 0.28]} /><meshStandardMaterial color="#e7e5e4" roughness={0.78} /></mesh>
        {/* South front wall split around real MEN (20.65..22.15) & WOMEN (24.85..26.35) door openings! */}
        <mesh position={[19.755, 2.0, -11.2]} castShadow receiveShadow><boxGeometry args={[1.79, 4.0, 0.28]} /><meshStandardMaterial color="#f1f5f9" roughness={0.74} /></mesh>
        <mesh position={[23.5, 2.0, -11.2]} castShadow receiveShadow><boxGeometry args={[2.7, 4.0, 0.28]} /><meshStandardMaterial color="#f1f5f9" roughness={0.74} /></mesh>
        <mesh position={[27.245, 2.0, -11.2]} castShadow receiveShadow><boxGeometry args={[1.79, 4.0, 0.28]} /><meshStandardMaterial color="#f1f5f9" roughness={0.74} /></mesh>
        {/* Upper lintels directly above both real doorways (Y = 2.65..4.00) */}
        <mesh position={[21.4, 3.325, -11.2]} castShadow receiveShadow><boxGeometry args={[1.5, 1.35, 0.28]} /><meshStandardMaterial color="#f1f5f9" roughness={0.74} /></mesh>
        <mesh position={[25.6, 3.325, -11.2]} castShadow receiveShadow><boxGeometry args={[1.5, 1.35, 0.28]} /><meshStandardMaterial color="#f1f5f9" roughness={0.74} /></mesh>

        {/* Real interactive hinged MEN & WOMEN doors (1st click enters inside, 2nd click exits & closes!) */}
        <SolidRestroomDoor cabinId="restroom_men" position={[21.4, 0, -11.2]} label="MEN" accent="#38bdf8" />
        <SolidRestroomDoor cabinId="restroom_women" position={[25.6, 0, -11.2]} label="WOMEN" accent="#f472b6" />

        {/* Fully furnished real tiled interiors (stalls, toilets, urinals, marble double vanities, LED mirrors!) */}
        <RestroomInterior tileTex={tileTex} />

        {/* Solid opaque roof cap resting cleanly on top of walls (Y = 4.00..4.22) */}
        <mesh position={[23.5, 4.11, -15.1]} receiveShadow><boxGeometry args={[9.32, 0.22, 8.12]} /><meshStandardMaterial color="#cbd5e1" roughness={0.65} /></mesh>
        {/* Parapet lip sitting cleanly on top of roof (bottom = 4.22) */}
        <mesh position={[23.5, 4.29, -11.15]}><boxGeometry args={[9.32, 0.14, 0.22]} /><meshStandardMaterial color="#334155" roughness={0.55} /></mesh>
        <Text position={[23.5, 4.24, -15.1]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.55} color="#475569" anchorX="center" anchorY="middle">
          RESTROOMS
        </Text>

        {/* Architectural wood-slat privacy screen cleanly separating Restroom corridor from Coffee Bar! */}
        <mesh position={[23.5, 1.35, -5.8]} castShadow receiveShadow>
          <boxGeometry args={[8.4, 2.7, 0.22]} />
          <meshStandardMaterial map={slatTex} roughness={0.7} />
        </mesh>
        <mesh position={[23.5, 2.72, -5.8]}>
          <boxGeometry args={[8.5, 0.08, 0.26]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.38} />
        </mesh>
        <Text position={[23.5, 2.28, -5.66]} fontSize={0.28} color="#f8fafc" anchorX="center" anchorY="middle">
          COFFEE &amp; BISTRO
        </Text>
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
