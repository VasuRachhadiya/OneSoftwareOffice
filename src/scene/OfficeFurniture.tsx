import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  BUILDER_EMPLOYEES,
  DESK_DIMENSIONS,
  EMPLOYEES,
  EXTRA_DESK_SLOTS,
  type ExtraDeskSlot,
} from '../data/employees';
import { CONFERENCE_SCREEN_POS, POD_GRID } from '../data/rooms';
import { useOfficeStore } from '../store/useOfficeStore';
import type { EmployeeStaticProfile } from '../types/office';
import { AmbientSeatedEmployee } from './AmbientTeam';
import {
  drawConferenceScreen,
  drawMonitorScreen,
  getAmbientMonitorTexture,
  getArcadeScreenTexture,
  getGamingTvTexture,
  getRugTexture,
  getSprintBoardTexture,
} from './textures';

/** True hollow curved reception desk geometry (gives receptionist legroom inside the arc) */
function createCurvedDeskGeometry(innerR: number, outerR: number, height: number, halfAngle = Math.PI * 0.44) {
  const shape = new THREE.Shape();
  const start = Math.PI / 2 - halfAngle;
  const end = Math.PI / 2 + halfAngle;
  shape.absarc(0, 0, outerR, start, end, false);
  shape.absarc(0, 0, innerR, end, start, true);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 22,
  });
  geo.rotateX(-Math.PI / 2);
  geo.rotateY(Math.PI);
  return geo;
}

/** Grounded modern corner floor lamp */
const FloorLamp: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.03, 0]}>
      <cylinderGeometry args={[0.24, 0.26, 0.06, 12]} />
      <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
    </mesh>
    <mesh position={[0, 1.0, 0]}>
      <cylinderGeometry args={[0.025, 0.025, 1.94, 6]} />
      <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
    </mesh>
    <mesh position={[0, 1.98, 0]}>
      <cylinderGeometry args={[0.19, 0.28, 0.34, 12]} />
      <meshStandardMaterial color="#fff7ed" emissive="#fde68a" emissiveIntensity={0.72} roughness={0.45} />
    </mesh>
  </group>
);

/** Low-profile grounded desk task lamp */
const DeskLamp: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.015, 0]}>
      <cylinderGeometry args={[0.08, 0.09, 0.03, 10]} />
      <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
    </mesh>
    <mesh position={[0, 0.18, 0]} rotation={[0.15, 0, -0.1]}>
      <cylinderGeometry args={[0.012, 0.012, 0.34, 6]} />
      <meshStandardMaterial color="#b45309" metalness={0.7} roughness={0.3} />
    </mesh>
    <mesh position={[0.04, 0.33, 0.05]} rotation={[0.45, 0, 0]}>
      <coneGeometry args={[0.085, 0.11, 10]} />
      <meshStandardMaterial color="#fef3c7" emissive="#fde68a" emissiveIntensity={0.75} roughness={0.35} />
    </mesh>
  </group>
);

/**
 * Lush, properly connected indoor architectural planters — ZERO floating paddles!
 * Every leaf connects via a real stem straight down into the soil inside a lipped ceramic pot.
 */
const Plant: React.FC<{
  position: [number, number, number];
  variant?: 'fiddle' | 'snake' | 'monstera';
  scale?: number;
}> = ({ position, variant = 'fiddle', scale = 1 }) => (
  <group position={position} scale={scale}>
    {/* Ceramic tapered pot + rim lip + dark soil */}
    <mesh position={[0, 0.23, 0]}>
      <cylinderGeometry args={[0.25, 0.18, 0.46, 12]} />
      <meshStandardMaterial color={variant === 'snake' ? '#e7e5e4' : variant === 'monstera' ? '#f8fafc' : '#d6d3d1'} roughness={0.55} />
    </mesh>
    <mesh position={[0, 0.46, 0]}>
      <torusGeometry args={[0.245, 0.022, 6, 16]} />
      <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
    </mesh>
    <mesh position={[0, 0.44, 0]}>
      <cylinderGeometry args={[0.225, 0.225, 0.03, 12]} />
      <meshStandardMaterial color="#3b2618" roughness={0.96} />
    </mesh>

    {variant === 'snake' ? (
      /* Rosette of 7 tapered upright snake-plant blades seated directly into soil */
      <>
        {[
          { x: 0, z: 0, h: 0.72, ry: 0.1, rx: 0.04, c: '#15803d' },
          { x: -0.09, z: 0.05, h: 0.62, ry: 0.7, rx: 0.14, c: '#166534' },
          { x: 0.09, z: 0.05, h: 0.58, ry: -0.8, rx: 0.12, c: '#22c55e' },
          { x: -0.07, z: -0.07, h: 0.66, ry: 2.3, rx: -0.1, c: '#15803d' },
          { x: 0.08, z: -0.06, h: 0.54, ry: -2.2, rx: -0.14, c: '#166534' },
          { x: 0.01, z: 0.1, h: 0.48, ry: 0.0, rx: 0.2, c: '#4ade80' },
          { x: -0.02, z: -0.11, h: 0.52, ry: 3.1, rx: -0.18, c: '#15803d' },
        ].map((b, i) => (
          <mesh key={i} position={[b.x, 0.44 + b.h / 2, b.z]} rotation={[b.rx, b.ry, 0]} scale={[1, 1, 0.28]}>
            <coneGeometry args={[0.07, b.h, 6]} />
            <meshStandardMaterial color={b.c} roughness={0.55} />
          </mesh>
        ))}
      </>
    ) : variant === 'monstera' ? (
      /* 7 connected stems arching smoothly out of soil into wide heart-rounded glossy leaves */
      <>
        {[0, 0.9, 1.85, 2.75, 3.65, 4.55, 5.45].map((angle, i) => {
          const tier = i % 2;
          const stemH = tier === 0 ? 0.52 : 0.36;
          return (
            <group key={i} position={[0, 0.44, 0]} rotation={[0, angle, 0]}>
              <mesh position={[0, stemH * 0.46, 0.08 + tier * 0.03]} rotation={[0.42 + tier * 0.18, 0, 0]}>
                <cylinderGeometry args={[0.014, 0.02, stemH, 5]} />
                <meshStandardMaterial color="#166534" roughness={0.6} />
              </mesh>
              <mesh
                position={[0, stemH * 0.88, 0.22 + tier * 0.07]}
                rotation={[0.62 + tier * 0.2, 0, 0]}
                scale={[0.95, 0.14, 1.25]}
              >
                <sphereGeometry args={[tier === 0 ? 0.18 : 0.145, 8, 6]} />
                <meshStandardMaterial color={tier === 0 ? '#15803d' : '#22a055'} roughness={0.48} />
              </mesh>
            </group>
          );
        })}
      </>
    ) : (
      /* Fiddle-leaf fig with woody stem, branches & lush rounded leaf fan */
      <>
        <mesh position={[0, 0.88, 0]}>
          <cylinderGeometry args={[0.032, 0.052, 0.92, 7]} />
          <meshStandardMaterial color="#5c3a21" roughness={0.88} />
        </mesh>
        {[
          { ry: 0.2, y: 1.05, r: 0.22, tilt: 0.48, c: '#166534' },
          { ry: 1.5, y: 1.12, r: 0.23, tilt: 0.52, c: '#15803d' },
          { ry: 2.8, y: 1.02, r: 0.21, tilt: 0.55, c: '#1e7a43' },
          { ry: 4.1, y: 1.18, r: 0.24, tilt: 0.45, c: '#15803d' },
          { ry: 5.3, y: 1.08, r: 0.22, tilt: 0.5, c: '#22a055' },
          { ry: 0.9, y: 1.32, r: 0.19, tilt: 0.35, c: '#28b463' },
          { ry: 3.4, y: 1.36, r: 0.18, tilt: 0.3, c: '#22a055' },
        ].map((l, i) => (
          <group key={i} position={[0, l.y, 0]} rotation={[0, l.ry, 0]}>
            <mesh position={[0, 0.04, 0.11]} rotation={[0.9, 0, 0]}>
              <cylinderGeometry args={[0.012, 0.016, 0.24, 5]} />
              <meshStandardMaterial color="#4a3121" />
            </mesh>
            <mesh position={[0, 0.12, 0.24]} rotation={[l.tilt, 0, 0]} scale={[0.9, 0.16, 1.28]}>
              <sphereGeometry args={[l.r, 8, 6]} />
              <meshStandardMaterial color={l.c} roughness={0.46} />
            </mesh>
          </group>
        ))}
      </>
    )}
  </group>
);

/** Crisp rolling ergonomic office chair with 5-spoke star caster base */
const OfficeChair: React.FC<{ position: [number, number, number]; rotationY: number; color?: string }> = ({
  position,
  rotationY,
  color = '#1e293b',
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* 5-spoke star base */}
    {[0, 1.256, 2.513, 3.77, 5.026].map((a) => (
      <mesh key={a} position={[Math.sin(a) * 0.15, 0.06, Math.cos(a) * 0.15]} rotation={[0, a, 0]}>
        <boxGeometry args={[0.04, 0.03, 0.3]} />
        <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.4} />
      </mesh>
    ))}
    <mesh position={[0, 0.26, 0]}>
      <cylinderGeometry args={[0.042, 0.042, 0.38, 8]} />
      <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.35} />
    </mesh>
    <mesh position={[0, 0.46, 0]} castShadow>
      <boxGeometry args={[0.52, 0.08, 0.5]} />
      <meshStandardMaterial color={color} roughness={0.72} />
    </mesh>
    <mesh position={[0, 0.78, -0.22]} castShadow>
      <boxGeometry args={[0.48, 0.58, 0.08]} />
      <meshStandardMaterial color={color} roughness={0.72} />
    </mesh>
    <mesh position={[-0.26, 0.62, 0]}><boxGeometry args={[0.05, 0.04, 0.32]} /><meshStandardMaterial color="#334155" /></mesh>
    <mesh position={[0.26, 0.62, 0]}><boxGeometry args={[0.05, 0.04, 0.32]} /><meshStandardMaterial color="#334155" /></mesh>
  </group>
);

/** Open-front executive bookshelf with upright books, brass trophy & mini plant */
const ExecutiveBookshelf: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[-0.26, 1.3, 0]} receiveShadow><boxGeometry args={[0.06, 2.6, 4.2]} /><meshStandardMaterial color="#3b2618" roughness={0.65} /></mesh>
    <mesh position={[0, 1.3, -2.06]}><boxGeometry args={[0.56, 2.6, 0.08]} /><meshStandardMaterial color="#4a3121" roughness={0.58} /></mesh>
    <mesh position={[0, 1.3, 2.06]}><boxGeometry args={[0.56, 2.6, 0.08]} /><meshStandardMaterial color="#4a3121" roughness={0.58} /></mesh>
    {[0.06, 0.68, 1.3, 1.92, 2.56].map((sy) => (
      <mesh key={sy} position={[0, sy, 0]}><boxGeometry args={[0.56, 0.06, 4.2]} /><meshStandardMaterial color="#5c3a21" roughness={0.52} /></mesh>
    ))}
    {[
      { y: 0.91, z: -1.6, h: 0.38, c: '#0284c7' },
      { y: 0.89, z: -1.42, h: 0.34, c: '#e11d48' },
      { y: 0.92, z: -1.24, h: 0.4, c: '#15803d' },
      { y: 0.9, z: -1.06, h: 0.36, c: '#d97706' },
      { y: 0.89, z: 0.6, h: 0.34, c: '#4f46e5' },
      { y: 0.91, z: 0.78, h: 0.38, c: '#334155' },
      { y: 0.92, z: 0.96, h: 0.4, c: '#0f766e' },
      { y: 1.53, z: -1.5, h: 0.38, c: '#7c3aed' },
      { y: 1.51, z: -1.32, h: 0.34, c: '#f59e0b' },
      { y: 1.54, z: 1.2, h: 0.4, c: '#be123c' },
      { y: 1.51, z: 1.38, h: 0.34, c: '#0284c7' },
    ].map((b, i) => (
      <mesh key={i} position={[0.02, b.y, b.z]}><boxGeometry args={[0.32, b.h, 0.14]} /><meshStandardMaterial color={b.c} roughness={0.65} /></mesh>
    ))}
    <group position={[0.02, 1.33, 0]}>
      <mesh position={[0, 0.06, 0]}><boxGeometry args={[0.18, 0.12, 0.18]} /><meshStandardMaterial color="#1e293b" /></mesh>
      <mesh position={[0, 0.24, 0]}><cylinderGeometry args={[0.07, 0.03, 0.24, 10]} /><meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.18} /></mesh>
    </group>
    <group position={[0.02, 1.95, -0.2]}>
      <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.09, 0.07, 0.16, 8]} /><meshStandardMaterial color="#f1f5f9" /></mesh>
      <mesh position={[0, 0.22, 0]}><sphereGeometry args={[0.11, 8, 6]} /><meshStandardMaterial color="#16a34a" /></mesh>
    </group>
  </group>
);

/**
 * Optimized LiveMonitor: ONLY re-uploads canvas texture to GPU when status/progress/task changes
 * (or at ~0.9s intervals ONLY while actively working) — huge 60fps boost!
 */
const LiveMonitor: React.FC<{ emp: EmployeeStaticProfile }> = ({ emp }) => {
  const focusMonitor = useOfficeStore((s) => s.focusEmployeeMonitor);
  const setWorkstationOpen = useOfficeStore((s) => s.setWorkstationOpenId);

  const { tex, ctx } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 224;
    canvas.height = 140;
    const context = canvas.getContext('2d')!;
    drawMonitorScreen(context, emp.id, emp.accentColor, 'idle', 0, 0, 'Standby');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return { tex: texture, ctx: context };
  }, [emp.id, emp.accentColor]);

  const tickRef = useRef(0);
  const accumRef = useRef(0);
  const lastSigRef = useRef('');

  useFrame((_, delta) => {
    accumRef.current += delta;
    const rt = useOfficeStore.getState().employees[emp.id];
    const sig = `${rt.status}|${rt.progress}|${rt.currentTask}`;
    const changed = sig !== lastSigRef.current;
    const dueWorkingTick = rt.status === 'working' && accumRef.current > 0.9;
    if (!changed && !dueWorkingTick) return;
    lastSigRef.current = sig;
    accumRef.current = 0;
    tickRef.current += 1;
    drawMonitorScreen(ctx, emp.id, emp.accentColor, rt.status, rt.progress, tickRef.current, rt.currentTask);
    tex.needsUpdate = true;
  });

  if (!emp.monitorPosition) return null;
  const facingAngle = emp.monitorNormal && emp.monitorNormal[2] > 0 ? 0 : Math.PI;

  return (
    <group
      position={emp.monitorPosition}
      rotation={[0, facingAngle, 0]}
      onClick={(e) => {
        e.stopPropagation();
        focusMonitor(emp.id);
        if (emp.isBuilder) {
          window.setTimeout(() => setWorkstationOpen(emp.id), 450);
        }
      }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'default'; }}
    >
      <mesh position={[0, -0.27, 0]}><boxGeometry args={[0.08, 0.22, 0.06]} /><meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} /></mesh>
      <mesh position={[0, -0.39, 0]}><boxGeometry args={[0.3, 0.025, 0.2]} /><meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} /></mesh>
      <mesh><boxGeometry args={[0.92, 0.56, 0.04]} /><meshStandardMaterial color="#0f172a" roughness={0.4} /></mesh>
      <mesh position={[0, 0, 0.024]}>
        <planeGeometry args={[0.85, 0.5]} />
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.55} roughness={0.18} />
      </mesh>
    </group>
  );
};

const ConnectedBuilderDesk: React.FC<{ emp: EmployeeStaticProfile }> = ({ emp }) => {
  if (!emp.deskPosition || !emp.chairPosition) return null;
  const [dx, , dz] = emp.deskPosition;
  const facing = emp.homeRotationY === 0 ? 1 : -1;
  const mugColors = ['#f43f5e', '#38bdf8', '#f59e0b', '#22c55e', '#a855f7', '#ffffff'];
  const mugColor = mugColors[emp.deskLabel.charCodeAt(1) % mugColors.length];

  return (
    <group>
      <mesh position={[dx, DESK_DIMENSIONS.topHeight, dz]} castShadow receiveShadow>
        <boxGeometry args={[DESK_DIMENSIONS.width - 0.02, 0.05, DESK_DIMENSIONS.depth]} />
        <meshStandardMaterial color="#eee7da" roughness={0.52} />
      </mesh>
      <mesh position={[dx - 0.88, 0.36, dz]}><boxGeometry args={[0.05, 0.72, 0.82]} /><meshStandardMaterial color="#334155" metalness={0.45} roughness={0.45} /></mesh>
      <mesh position={[dx + 0.88, 0.36, dz]}><boxGeometry args={[0.05, 0.72, 0.82]} /><meshStandardMaterial color="#334155" metalness={0.45} roughness={0.45} /></mesh>
      <mesh position={[dx, DESK_DIMENSIONS.topHeight + 0.032, dz - facing * 0.18]}><boxGeometry args={[0.6, 0.01, 0.25]} /><meshStandardMaterial color="#334155" roughness={0.85} /></mesh>
      <mesh position={[dx - 0.06, DESK_DIMENSIONS.topHeight + 0.044, dz - facing * 0.18]}><boxGeometry args={[0.36, 0.016, 0.12]} /><meshStandardMaterial color="#e2e8f0" roughness={0.5} /></mesh>
      <mesh position={[dx + 0.21, DESK_DIMENSIONS.topHeight + 0.044, dz - facing * 0.18]}><boxGeometry args={[0.06, 0.022, 0.09]} /><meshStandardMaterial color="#1e293b" /></mesh>
      <mesh position={[dx + 0.64, DESK_DIMENSIONS.topHeight + 0.075, dz - facing * 0.08]}>
        <cylinderGeometry args={[0.044, 0.039, 0.1, 8]} />
        <meshStandardMaterial color={mugColor} roughness={0.35} />
      </mesh>
      <OfficeChair position={emp.chairPosition} rotationY={emp.homeRotationY} color="#1e293b" />
      <LiveMonitor emp={emp} />
    </group>
  );
};

const ExpansionDeskUnit: React.FC<{ slot: ExtraDeskSlot; idx: number }> = ({ slot, idx }) => {
  const tex = useMemo(() => getAmbientMonitorTexture(idx), [idx]);
  const [dx, , dz] = slot.deskPosition;
  const facing = slot.facingSignZ;
  const screenRotY = facing === 1 ? Math.PI : 0;

  return (
    <group>
      <mesh position={[dx, DESK_DIMENSIONS.topHeight, dz]} receiveShadow>
        <boxGeometry args={[DESK_DIMENSIONS.width - 0.02, 0.05, DESK_DIMENSIONS.depth]} />
        <meshStandardMaterial color="#ece5d7" roughness={0.54} />
      </mesh>
      <mesh position={[dx - 0.88, 0.36, dz]}><boxGeometry args={[0.05, 0.72, 0.82]} /><meshStandardMaterial color="#475569" /></mesh>
      <mesh position={[dx + 0.88, 0.36, dz]}><boxGeometry args={[0.05, 0.72, 0.82]} /><meshStandardMaterial color="#475569" /></mesh>
      <mesh position={[dx, DESK_DIMENSIONS.topHeight + 0.032, dz - facing * 0.18]}><boxGeometry args={[0.56, 0.01, 0.24]} /><meshStandardMaterial color="#334155" /></mesh>
      <mesh position={[dx - 0.05, DESK_DIMENSIONS.topHeight + 0.044, dz - facing * 0.18]}><boxGeometry args={[0.32, 0.015, 0.11]} /><meshStandardMaterial color="#cbd5e1" /></mesh>

      <group position={slot.monitorPosition} rotation={[0, screenRotY, 0]}>
        <mesh position={[0, -0.27, 0]}><boxGeometry args={[0.08, 0.22, 0.06]} /><meshStandardMaterial color="#334155" /></mesh>
        <mesh position={[0, -0.39, 0]}><boxGeometry args={[0.28, 0.025, 0.2]} /><meshStandardMaterial color="#1e293b" /></mesh>
        <mesh><boxGeometry args={[0.88, 0.54, 0.04]} /><meshStandardMaterial color="#0f172a" /></mesh>
        {!slot.onLeave && (
          <mesh position={[0, 0, 0.023]}>
            <planeGeometry args={[0.82, 0.48]} />
            <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#38bdf8" emissiveIntensity={0.28} />
          </mesh>
        )}
      </group>

      {slot.onLeave ? (
        <>
          <OfficeChair position={[dx, 0, dz - facing * 0.62]} rotationY={slot.homeRotationY} color="#475569" />
          <group position={[dx + 0.52, DESK_DIMENSIONS.topHeight + 0.11, dz - facing * 0.12]} rotation={[0, screenRotY, 0]}>
            <mesh><boxGeometry args={[0.42, 0.16, 0.06]} /><meshStandardMaterial color="#f59e0b" roughness={0.45} /></mesh>
            <Text position={[0, 0.01, 0.036]} fontSize={0.072} color="#0f172a" anchorX="center" anchorY="middle">
              ON LEAVE
            </Text>
          </group>
        </>
      ) : (
        <>
          <OfficeChair position={slot.chairPosition} rotationY={slot.homeRotationY} color="#334155" />
          <AmbientSeatedEmployee slot={slot} index={idx} />
        </>
      )}

      {idx % 5 === 0 && (
        <DeskLamp position={[dx - 0.68, DESK_DIMENSIONS.topHeight + 0.025, dz + facing * 0.18]} />
      )}
    </group>
  );
};

export const OfficeFurniture: React.FC = () => {
  const arcadeTex = useMemo(() => getArcadeScreenTexture(), []);
  const gamingTvTex = useMemo(() => getGamingTvTexture(), []);
  const gamingRugTex = useMemo(() => getRugTexture('#e2e8f0', '#6366f1'), []);
  const bossRugTex = useMemo(() => getRugTexture('#cbd5e1', '#334155'), []);
  const sprintBoardTex = useMemo(() => getSprintBoardTexture(), []);
  const bossScreenLeftTex = useMemo(() => getAmbientMonitorTexture(0), []);
  const bossScreenRightTex = useMemo(() => getAmbientMonitorTexture(2), []);
  const receptionBaseGeo = useMemo(() => createCurvedDeskGeometry(1.38, 1.98, 1.08), []);
  const receptionTopGeo = useMemo(() => createCurvedDeskGeometry(1.26, 2.08, 0.08), []);

  useEffect(() => {
    return () => {
      receptionBaseGeo.dispose();
      receptionTopGeo.dispose();
    };
  }, [receptionBaseGeo, receptionTopGeo]);

  const { confTex, confCtx } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 384;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(768 / 1000, 384 / 500);
    drawConferenceScreen(ctx, null, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { confTex: tex, confCtx: ctx };
  }, []);

  const lastConfSig = useRef('');
  const serverLedsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const st = useOfficeStore.getState();
    const builders = BUILDER_EMPLOYEES.map((b) => st.employees[b.id]);
    const active = builders.filter((b) => b.status === 'working').length;
    const done = builders.filter((b) => b.status === 'done').length;
    const sig = `${st.currentProject?.id ?? 'none'}|${st.currentProject?.pipelineStage ?? -1}|${active}|${done}|${st.currentProject?.status ?? 'idle'}`;
    if (sig !== lastConfSig.current) {
      lastConfSig.current = sig;
      confCtx.save();
      confCtx.setTransform(768 / 1000, 0, 0, 384 / 500, 0, 0);
      drawConferenceScreen(confCtx, st.currentProject, active, done);
      confCtx.restore();
      confTex.needsUpdate = true;
    }

    if (serverLedsRef.current) {
      const fast = st.isBuilding ? 10 : 2.2;
      const t = state.clock.elapsedTime;
      serverLedsRef.current.children.forEach((child, i) => {
        const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = Math.sin(t * fast + i * 1.9) > -0.1 ? (st.isBuilding ? 2.1 : 1.0) : 0.15;
      });
    }
  });

  const openHR = useOfficeStore((s) => s.setOpenHRPanel);
  const openReception = useOfficeStore((s) => s.setOpenReceptionPanel);

  return (
    <group>
      {/* ---- 1. GRAND 2×4 CONNECTED DESK POD FLOOR (32 DESKS) ---- */}
      {POD_GRID.rowCentersZ.map((rz, rIdx) =>
        POD_GRID.colCentersX.map((cx, cIdx) => {
          const podNum = rIdx * 4 + cIdx + 1;
          const podW = POD_GRID.deskWidth * 2 + 0.04;
          return (
            <group key={`pod-${podNum}`}>
              <mesh position={[cx, 0.98, rz]}>
                <boxGeometry args={[podW, 0.46, POD_GRID.dividerThickness]} />
                <meshStandardMaterial color={rIdx === 0 ? '#64748b' : '#475569'} roughness={0.92} />
              </mesh>
              <mesh position={[cx + podW / 2 + 0.02, 0.96, rz]}>
                <boxGeometry args={[0.04, 0.44, 1.98]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
              </mesh>
              <Text
                position={[cx + podW / 2 + 0.048, 1.0, rz]}
                rotation={[0, Math.PI / 2, 0]}
                fontSize={0.14}
                color="#334155"
                anchorX="center"
                anchorY="middle"
              >
                {`POD 0${podNum}`}
              </Text>
            </group>
          );
        })
      )}

      {BUILDER_EMPLOYEES.map((emp) => (
        <ConnectedBuilderDesk key={emp.id} emp={emp} />
      ))}
      {EXTRA_DESK_SLOTS.map((slot, idx) => (
        <ExpansionDeskUnit key={slot.id} slot={slot} idx={idx} />
      ))}

      {/* ---- 2. BOSS / CEO EXECUTIVE SUITE ---- */}
      <group>
        <mesh position={[-22.2, 0.014, -13.0]} receiveShadow><boxGeometry args={[7.4, 0.028, 6.8]} /><meshStandardMaterial map={bossRugTex} roughness={0.95} /></mesh>
        <mesh position={[-22.2, 0.76, -13.0]} castShadow receiveShadow><boxGeometry args={[3.2, 0.09, 1.3]} /><meshStandardMaterial color="#5c3a21" roughness={0.4} /></mesh>
        <mesh position={[-23.6, 0.37, -13.0]}><boxGeometry args={[0.22, 0.74, 1.15]} /><meshStandardMaterial color="#3f2716" /></mesh>
        <mesh position={[-20.8, 0.37, -13.0]}><boxGeometry args={[0.22, 0.74, 1.15]} /><meshStandardMaterial color="#3f2716" /></mesh>
        <mesh position={[-22.2, 0.42, -12.42]}><boxGeometry args={[2.7, 0.66, 0.07]} /><meshStandardMaterial color="#4a2e1a" /></mesh>
        <mesh position={[-22.2, 0.812, -13.28]}><boxGeometry args={[1.1, 0.012, 0.45]} /><meshStandardMaterial color="#1e293b" /></mesh>
        <mesh position={[-22.24, 0.825, -13.28]}><boxGeometry args={[0.42, 0.016, 0.14]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
        <mesh position={[-21.9, 0.825, -13.28]}><boxGeometry args={[0.065, 0.024, 0.1]} /><meshStandardMaterial color="#0f172a" /></mesh>
        <mesh position={[-21.1, 0.86, -13.2]}><cylinderGeometry args={[0.048, 0.042, 0.11, 10]} /><meshStandardMaterial color="#f8fafc" /></mesh>
        <DeskLamp position={[-23.45, 0.805, -12.9]} />
        {[
          { x: -22.74, rot: 0.18, tex: bossScreenLeftTex },
          { x: -21.66, rot: -0.18, tex: bossScreenRightTex },
        ].map((m, idx) => (
          <group key={idx} position={[m.x, 1.2, -12.76]} rotation={[0, Math.PI + m.rot, 0]}>
            <mesh position={[0, -0.27, 0]}><boxGeometry args={[0.08, 0.24, 0.06]} /><meshStandardMaterial color="#334155" metalness={0.6} /></mesh>
            <mesh position={[0, -0.382, 0]}><boxGeometry args={[0.3, 0.026, 0.22]} /><meshStandardMaterial color="#1e293b" /></mesh>
            <mesh><boxGeometry args={[0.92, 0.56, 0.04]} /><meshStandardMaterial color="#0f172a" /></mesh>
            <mesh position={[0, 0, 0.023]}><planeGeometry args={[0.85, 0.5]} /><meshStandardMaterial map={m.tex} emissiveMap={m.tex} emissive="#38bdf8" emissiveIntensity={0.48} /></mesh>
          </group>
        ))}
        <OfficeChair position={[-22.2, 0, -14.2]} rotationY={0} color="#271c19" />
        <OfficeChair position={[-23.1, 0, -11.3]} rotationY={Math.PI} color="#475569" />
        <OfficeChair position={[-21.3, 0, -11.3]} rotationY={Math.PI} color="#475569" />
        <ExecutiveBookshelf position={[-27.25, 0, -13.0]} />
        <Plant position={[-17.6, 0, -17.6]} variant="fiddle" scale={1.3} />
        <FloorLamp position={[-26.6, 0, -17.5]} />
      </group>

      {/* ---- 3A. HR CABIN (X: +4.5..+11.2) — Elena Novak ---- */}
      <group onClick={(e) => { e.stopPropagation(); openHR(true); }}>
        <mesh position={[7.85, 0.74, -14.7]} castShadow receiveShadow><boxGeometry args={[2.3, 0.06, 1.0]} /><meshStandardMaterial color="#d6b892" roughness={0.5} /></mesh>
        <mesh position={[6.82, 0.36, -14.7]}><boxGeometry args={[0.09, 0.72, 0.88]} /><meshStandardMaterial color="#334155" /></mesh>
        <mesh position={[8.88, 0.36, -14.7]}><boxGeometry args={[0.09, 0.72, 0.88]} /><meshStandardMaterial color="#334155" /></mesh>
        <OfficeChair position={[7.85, 0, -15.6]} rotationY={0} color="#581c87" />
        <OfficeChair position={[7.15, 0, -13.2]} rotationY={Math.PI} color="#64748b" />
        <OfficeChair position={[8.55, 0, -13.2]} rotationY={Math.PI} color="#64748b" />
        <mesh position={[10.35, 0.65, -17.4]}><boxGeometry args={[0.85, 1.3, 0.6]} /><meshStandardMaterial color="#475569" /></mesh>
        <DeskLamp position={[6.95, 0.77, -14.5]} />
        <LiveMonitor emp={EMPLOYEES.find((e) => e.id === 'hr')!} />
        <Plant position={[5.4, 0, -17.6]} variant="snake" scale={1.1} />
      </group>

      {/* ---- 3B. PROJECT MANAGER CABIN (X: +11.2..+18.9) — Rohan Mehta ---- */}
      <group onClick={(e) => { e.stopPropagation(); openHR(true); }}>
        <mesh position={[15.05, 0.74, -14.7]} castShadow receiveShadow><boxGeometry args={[2.3, 0.06, 1.0]} /><meshStandardMaterial color="#c9a176" roughness={0.5} /></mesh>
        <mesh position={[14.02, 0.36, -14.7]}><boxGeometry args={[0.09, 0.72, 0.88]} /><meshStandardMaterial color="#334155" /></mesh>
        <mesh position={[16.08, 0.36, -14.7]}><boxGeometry args={[0.09, 0.72, 0.88]} /><meshStandardMaterial color="#334155" /></mesh>
        <OfficeChair position={[15.05, 0, -15.6]} rotationY={0} color="#0f4c81" />
        <OfficeChair position={[14.35, 0, -13.2]} rotationY={Math.PI} color="#64748b" />
        <OfficeChair position={[15.75, 0, -13.2]} rotationY={Math.PI} color="#64748b" />
        <mesh position={[17.85, 0.65, -17.4]}><boxGeometry args={[0.85, 1.3, 0.6]} /><meshStandardMaterial color="#334155" /></mesh>
        <DeskLamp position={[14.15, 0.77, -14.5]} />
        <LiveMonitor emp={EMPLOYEES.find((e) => e.id === 'manager')!} />
        <mesh position={[15.05, 2.25, -18.75]}><boxGeometry args={[3.4, 1.85, 0.08]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
        <mesh position={[15.05, 2.25, -18.7]}><planeGeometry args={[3.24, 1.7]} /><meshStandardMaterial map={sprintBoardTex} roughness={0.28} /></mesh>
      </group>

      {/* ---- 4. MAIN ENTRANCE & RECEPTION LOBBY ---- */}
      <group onClick={(e) => { e.stopPropagation(); openReception(true); }}>
        <mesh geometry={receptionBaseGeo} position={[0, 0, 12.2]} castShadow receiveShadow><meshStandardMaterial color="#f8fafc" roughness={0.35} /></mesh>
        <mesh geometry={receptionTopGeo} position={[0, 1.08, 12.2]} castShadow receiveShadow><meshStandardMaterial color="#a17347" roughness={0.42} /></mesh>
        {/* Reception desk nameplate & check-in tablet */}
        <mesh position={[-0.75, 1.23, 13.78]}><boxGeometry args={[0.52, 0.14, 0.06]} /><meshStandardMaterial color="#0f172a" /></mesh>
        <Text position={[-0.75, 1.23, 13.82]} fontSize={0.06} color="#f8fafc" anchorX="center" anchorY="middle">RECEPTION</Text>
        <OfficeChair position={[0, 0, 12.2]} rotationY={0} color="#9f1239" />
        <LiveMonitor emp={EMPLOYEES.find((e) => e.id === 'receptionist')!} />

        {/* Visitor Lounge Seating */}
        <group position={[-13.0, 0, 15.2]}>
          <mesh position={[0, 0.36, 0]} castShadow><boxGeometry args={[3.6, 0.42, 1.1]} /><meshStandardMaterial color="#475569" roughness={0.85} /></mesh>
          <mesh position={[0, 0.75, 0.42]}><boxGeometry args={[3.6, 0.62, 0.28]} /><meshStandardMaterial color="#334155" roughness={0.85} /></mesh>
          <mesh position={[0, 0.34, -1.65]}><boxGeometry args={[1.9, 0.09, 0.85]} /><meshStandardMaterial color="#d6b892" /></mesh>
          <mesh position={[0, 0.15, -1.65]}><boxGeometry args={[1.4, 0.3, 0.5]} /><meshStandardMaterial color="#1e293b" /></mesh>
        </group>
        <Plant position={[6.5, 0, 17.2]} variant="monstera" scale={1.28} />
        <Plant position={[-6.8, 0, 17.2]} variant="snake" scale={1.25} />
        <FloorLamp position={[-10.4, 0, 16.5]} />
      </group>

      {/* ---- 5. CONFERENCE / WAR ROOM ---- */}
      <group>
        <mesh position={[-21.6, 0.74, 3.3]} castShadow receiveShadow><boxGeometry args={[3.0, 0.09, 6.8]} /><meshStandardMaterial color="#c9a176" roughness={0.42} /></mesh>
        <mesh position={[-21.6, 0.36, 1.1]}><boxGeometry args={[1.1, 0.72, 0.2]} /><meshStandardMaterial color="#1e293b" /></mesh>
        <mesh position={[-21.6, 0.36, 5.5]}><boxGeometry args={[1.1, 0.72, 0.2]} /><meshStandardMaterial color="#1e293b" /></mesh>
        {[0.8, 2.2, 3.6, 5.0].map((cz) => (
          <React.Fragment key={cz}>
            <OfficeChair position={[-23.6, 0, cz]} rotationY={Math.PI / 2} color="#334155" />
            <OfficeChair position={[-19.6, 0, cz]} rotationY={-Math.PI / 2} color="#334155" />
          </React.Fragment>
        ))}
        <mesh position={[CONFERENCE_SCREEN_POS[0], CONFERENCE_SCREEN_POS[1], CONFERENCE_SCREEN_POS[2]]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[6.6, 3.3]} />
          <meshStandardMaterial map={confTex} emissiveMap={confTex} emissive="#ffffff" emissiveIntensity={0.46} roughness={0.22} />
        </mesh>
        <FloorLamp position={[-26.5, 0, 8.2]} />
      </group>

      {/* ---- 6. PRINTER STATION & WATER COOLER ---- */}
      <group position={[-25.4, 0, -4.9]}>
        <mesh position={[0, 0.5, 0]}><boxGeometry args={[1.4, 1.0, 0.8]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
        <mesh position={[0, 1.2, 0]}><boxGeometry args={[0.85, 0.42, 0.6]} /><meshStandardMaterial color="#334155" /></mesh>
        <mesh position={[0, 1.05, 0.34]}><boxGeometry args={[0.52, 0.06, 0.22]} /><meshStandardMaterial color="#f8fafc" /></mesh>
        <mesh position={[0.32, 1.32, 0.31]}><boxGeometry args={[0.08, 0.04, 0.02]} /><meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.2} /></mesh>
        <mesh position={[1.4, 0.52, 0]}><boxGeometry args={[0.42, 1.04, 0.42]} /><meshStandardMaterial color="#f8fafc" /></mesh>
        <mesh position={[1.4, 0.82, 0.22]}><boxGeometry args={[0.16, 0.08, 0.04]} /><meshStandardMaterial color="#0284c7" /></mesh>
        <mesh position={[1.4, 1.28, 0]}><cylinderGeometry args={[0.17, 0.17, 0.48, 10]} /><meshStandardMaterial color="#38bdf8" transparent opacity={0.62} /></mesh>
      </group>

      {/* ---- 7. COFFEE BAR & LUNCH CAFETERIA ---- */}
      <group>
        <mesh position={[23.2, 0.52, -6.5]} castShadow receiveShadow><boxGeometry args={[6.8, 1.04, 1.25]} /><meshStandardMaterial color="#f8fafc" roughness={0.4} /></mesh>
        <mesh position={[23.2, 1.06, -6.5]}><boxGeometry args={[7.0, 0.07, 1.34]} /><meshStandardMaterial color="#5c3a21" roughness={0.35} /></mesh>
        {/* Detailed Espresso Machine + Drip Tray + Ceramic Cups */}
        <mesh position={[21.2, 1.32, -6.5]}><boxGeometry args={[0.88, 0.52, 0.52]} /><meshStandardMaterial color="#1f2937" metalness={0.7} roughness={0.28} /></mesh>
        <mesh position={[21.2, 1.12, -6.22]}><boxGeometry args={[0.72, 0.06, 0.18]} /><meshStandardMaterial color="#94a3b8" metalness={0.8} /></mesh>
        {[-0.22, 0, 0.22].map((cx) => (
          <mesh key={cx} position={[21.2 + cx, 1.63, -6.5]}><cylinderGeometry args={[0.055, 0.048, 0.11, 8]} /><meshStandardMaterial color="#f8fafc" /></mesh>
        ))}
        {/* Pastry Display Dome */}
        <mesh position={[22.45, 1.28, -6.45]}><cylinderGeometry args={[0.28, 0.28, 0.34, 12]} /><meshStandardMaterial color="#e0f2fe" transparent opacity={0.45} /></mesh>
        <mesh position={[22.45, 1.12, -6.45]}><cylinderGeometry args={[0.24, 0.24, 0.06, 12]} /><meshStandardMaterial color="#d97706" /></mesh>
        {/* Microwave */}
        <mesh position={[23.7, 1.26, -6.5]}><boxGeometry args={[0.68, 0.36, 0.44]} /><meshStandardMaterial color="#cbd5e1" metalness={0.5} /></mesh>
        {/* Tall Fridge with handles & freezer split */}
        <mesh position={[26.2, 1.12, -6.6]} castShadow><boxGeometry args={[1.05, 2.24, 0.95]} /><meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.28} /></mesh>
        <mesh position={[26.2, 1.48, -6.11]}><boxGeometry args={[1.02, 0.03, 0.03]} /><meshStandardMaterial color="#334155" /></mesh>
        <mesh position={[25.82, 1.1, -6.08]}><cylinderGeometry args={[0.02, 0.02, 0.48, 6]} /><meshStandardMaterial color="#f8fafc" metalness={0.9} /></mesh>
        <mesh position={[25.82, 1.82, -6.08]}><cylinderGeometry args={[0.02, 0.02, 0.32, 6]} /><meshStandardMaterial color="#f8fafc" metalness={0.9} /></mesh>
        {[20.6, 21.8, 23.0, 24.2].map((sx) => (
          <group key={sx} position={[sx, 0, -5.3]}>
            <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.04, 0.04, 0.7, 8]} /><meshStandardMaterial color="#334155" /></mesh>
            <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.15, 0.015, 6, 12]} /><meshStandardMaterial color="#475569" /></mesh>
            <mesh position={[0, 0.72, 0]}><cylinderGeometry args={[0.22, 0.22, 0.07, 12]} /><meshStandardMaterial color="#b45309" /></mesh>
          </group>
        ))}
        {[
          [20.2, 1.6],
          [24.4, -0.8],
          [24.4, 3.0],
        ].map(([tx, tz], i) => (
          <group key={i} position={[tx, 0, tz]}>
            <mesh position={[0, 0.74, 0]} castShadow><cylinderGeometry args={[0.98, 0.98, 0.06, 16]} /><meshStandardMaterial color="#e5d5be" /></mesh>
            <mesh position={[0, 0.37, 0]}><cylinderGeometry args={[0.09, 0.26, 0.72, 8]} /><meshStandardMaterial color="#334155" /></mesh>
            <OfficeChair position={[-1.12, 0, 0]} rotationY={Math.PI / 2} color="#0d9488" />
            <OfficeChair position={[1.12, 0, 0]} rotationY={-Math.PI / 2} color="#0d9488" />
          </group>
        ))}
      </group>

      {/* ---- 8. GAMING & RELAXATION LOUNGE ---- */}
      <group>
        <mesh position={[21.8, 0.015, 12.2]} receiveShadow><boxGeometry args={[10.5, 0.03, 9.6]} /><meshStandardMaterial map={gamingRugTex} roughness={0.95} /></mesh>
        <mesh position={[21.4, 0.38, 13.8]} castShadow><boxGeometry args={[4.4, 0.44, 1.15]} /><meshStandardMaterial color="#4f46e5" roughness={0.85} /></mesh>
        <mesh position={[21.4, 0.78, 14.28]}><boxGeometry args={[4.4, 0.62, 0.28]} /><meshStandardMaterial color="#4338ca" roughness={0.85} /></mesh>
        <mesh position={[17.8, 0.38, 12.0]} scale={[1.25, 0.74, 1.15]}><sphereGeometry args={[0.56, 10, 8]} /><meshStandardMaterial color="#f59e0b" roughness={0.9} /></mesh>
        <mesh position={[24.8, 0.38, 13.2]} scale={[1.25, 0.74, 1.15]}><sphereGeometry args={[0.56, 10, 8]} /><meshStandardMaterial color="#ec4899" roughness={0.9} /></mesh>
        {/* TV console + Game Console Box + 2 Controllers + Crisp Game Screen */}
        <mesh position={[21.4, 0.36, 17.6]}><boxGeometry args={[3.6, 0.6, 0.58]} /><meshStandardMaterial color="#1e293b" /></mesh>
        <mesh position={[20.5, 0.7, 17.55]}><boxGeometry args={[0.52, 0.1, 0.36]} /><meshStandardMaterial color="#0f172a" /></mesh>
        <mesh position={[21.9, 0.69, 17.5]}><boxGeometry args={[0.2, 0.05, 0.12]} /><meshStandardMaterial color="#f8fafc" /></mesh>
        <mesh position={[22.25, 0.69, 17.5]}><boxGeometry args={[0.2, 0.05, 0.12]} /><meshStandardMaterial color="#38bdf8" /></mesh>
        <mesh position={[21.4, 1.72, 17.92]}><boxGeometry args={[3.1, 1.7, 0.09]} /><meshStandardMaterial color="#0f172a" /></mesh>
        <mesh position={[21.4, 1.72, 17.86]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[2.86, 1.5]} />
          <meshStandardMaterial map={gamingTvTex} emissiveMap={gamingTvTex} emissive="#ffffff" emissiveIntensity={0.62} />
        </mesh>
        {[9.5, 11.4].map((az, idx) => (
          <group key={az} position={[26.7, 0, az]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh position={[0, 1.0, 0]}><boxGeometry args={[0.92, 2.0, 0.84]} /><meshStandardMaterial color={idx === 0 ? '#581c87' : '#0f766e'} /></mesh>
            <mesh position={[0, 1.35, 0.44]}><planeGeometry args={[0.7, 0.54]} /><meshStandardMaterial map={arcadeTex} emissiveMap={arcadeTex} emissive="#ffffff" emissiveIntensity={0.8} /></mesh>
            <mesh position={[0, 0.96, 0.5]}><boxGeometry args={[0.82, 0.09, 0.34]} /><meshStandardMaterial color="#18181b" /></mesh>
          </group>
        ))}
        {/* Detailed Foosball Table with white pitch lines, rubber handles & red/blue player pegs! */}
        <group position={[20.8, 0, 8.6]}>
          <mesh position={[0, 0.82, 0]} castShadow><boxGeometry args={[1.7, 0.26, 0.98]} /><meshStandardMaterial color="#1e293b" /></mesh>
          <mesh position={[0, 0.96, 0]}><boxGeometry args={[1.56, 0.02, 0.84]} /><meshStandardMaterial color="#15803d" roughness={0.7} /></mesh>
          <mesh position={[0, 0.974, 0]}><boxGeometry args={[0.02, 0.01, 0.82]} /><meshStandardMaterial color="#f8fafc" /></mesh>
          {[-0.7, 0.7].map((lx) => (
            <React.Fragment key={lx}>
              <mesh position={[lx, 0.39, -0.4]}><boxGeometry args={[0.09, 0.78, 0.09]} /><meshStandardMaterial color="#0f172a" /></mesh>
              <mesh position={[lx, 0.39, 0.4]}><boxGeometry args={[0.09, 0.78, 0.09]} /><meshStandardMaterial color="#0f172a" /></mesh>
            </React.Fragment>
          ))}
          {[-0.5, -0.17, 0.17, 0.5].map((rx, ri) => (
            <group key={rx} position={[rx, 1.03, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.016, 0.016, 1.32, 6]} /><meshStandardMaterial color="#cbd5e1" metalness={0.8} /></mesh>
              <mesh position={[0, 0, ri % 2 === 0 ? 0.68 : -0.68]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.032, 0.032, 0.14, 6]} /><meshStandardMaterial color="#0f172a" /></mesh>
              {[-0.22, 0.22].map((pz) => (
                <mesh key={pz} position={[0, -0.02, pz]}><boxGeometry args={[0.05, 0.09, 0.06]} /><meshStandardMaterial color={ri % 2 === 0 ? '#ef4444' : '#3b82f6'} /></mesh>
              ))}
            </group>
          ))}
        </group>
        <Plant position={[26.6, 0, 17.2]} variant="monstera" scale={1.3} />
        <FloorLamp position={[18.2, 0, 15.8]} />
      </group>

      {/* ---- 9. MINI SERVER ROOM ---- */}
      <group position={[-23.8, 0, 16.4]}>
        {[-2.1, -0.7, 0.7, 2.1].map((rx, i) => (
          <group key={i} position={[rx, 0, 0]}>
            <mesh position={[0, 1.35, 0]} castShadow><boxGeometry args={[1.05, 2.7, 1.0]} /><meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.35} /></mesh>
            <mesh position={[0, 1.35, -0.51]}><boxGeometry args={[0.96, 2.52, 0.02]} /><meshStandardMaterial color="#38bdf8" transparent opacity={0.15} depthWrite={false} /></mesh>
          </group>
        ))}
        <group ref={serverLedsRef}>
          {Array.from({ length: 24 }).map((_, idx) => {
            const rack = Math.floor(idx / 6);
            const row = idx % 6;
            const color = row % 3 === 0 ? '#22c55e' : row % 3 === 1 ? '#38bdf8' : '#a855f7';
            return (
              <mesh key={idx} position={[-2.1 + rack * 1.4 + (row % 2 ? 0.24 : -0.2), 0.6 + row * 0.34, -0.53]}>
                <boxGeometry args={[0.16, 0.05, 0.02]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* Flanking perimeter plants */}
      <Plant position={[-12.6, 0, -7.8]} variant="monstera" scale={1.22} />
      <Plant position={[12.6, 0, -7.8]} variant="fiddle" scale={1.22} />
      <Plant position={[-12.6, 0, 6.2]} variant="snake" scale={1.22} />
      <Plant position={[12.6, 0, 6.2]} variant="monstera" scale={1.22} />
      <Plant position={[-12.6, 0, -0.8]} variant="fiddle" scale={1.12} />
      <Plant position={[12.6, 0, -0.8]} variant="snake" scale={1.12} />
    </group>
  );
};
