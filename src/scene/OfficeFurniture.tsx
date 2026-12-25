import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BUILDER_EMPLOYEES, DESK_DIMENSIONS, EMPLOYEES } from '../data/employees';
import { CONFERENCE_SCREEN_POS } from '../data/rooms';
import { useOfficeStore } from '../store/useOfficeStore';
import type { EmployeeStaticProfile } from '../types/office';
import {
  drawConferenceScreen,
  drawMonitorScreen,
  getArcadeScreenTexture,
  getRugTexture,
  getSprintBoardTexture,
} from './textures';

/** True hollow curved reception desk geometry (gives receptionist legroom inside the arc) */
function createCurvedDeskGeometry(innerR: number, outerR: number, height: number, halfAngle = Math.PI * 0.44) {
  const shape = new THREE.Shape();
  // Start along +X/+Z arc mapped onto XY shape, then rotated flat into XZ plane
  const start = Math.PI / 2 - halfAngle;
  const end = Math.PI / 2 + halfAngle;
  shape.absarc(0, 0, outerR, start, end, false);
  shape.absarc(0, 0, innerR, end, start, true);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 24,
  });
  // Rotate so extrusion depth goes upward along +Y and arc bows toward +Z (South entrance)
  geo.rotateX(-Math.PI / 2);
  geo.rotateY(Math.PI);
  return geo;
}

/** Potted indoor plants: monstera / fiddle-leaf / snake plant variants */
const Plant: React.FC<{ position: [number, number, number]; variant?: 'fiddle' | 'snake' | 'monstera'; scale?: number }> = ({
  position,
  variant = 'fiddle',
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.24, 0]} castShadow>
      <cylinderGeometry args={[0.24, 0.18, 0.48, 12]} />
      <meshStandardMaterial color={variant === 'snake' ? '#e7e5e4' : '#cbd5e1'} roughness={0.65} />
    </mesh>
    <mesh position={[0, 0.46, 0]}>
      <cylinderGeometry args={[0.21, 0.21, 0.04, 12]} />
      <meshStandardMaterial color="#3f2e21" roughness={0.95} />
    </mesh>
    {variant === 'snake' ? (
      <>
        {[-0.08, 0, 0.08, -0.04, 0.05].map((ox, i) => (
          <mesh key={i} position={[ox, 0.78 + (i % 2) * 0.1, (i - 2) * 0.03]} rotation={[0, i * 0.5, (i - 2) * 0.06]}>
            <boxGeometry args={[0.08, 0.65 + (i % 3) * 0.1, 0.02]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#15803d' : '#166534'} roughness={0.6} />
          </mesh>
        ))}
      </>
    ) : variant === 'monstera' ? (
      <>
        {[0, 1.2, 2.4, 3.6, 4.8].map((a, i) => (
          <group key={i} rotation={[0.42, a, 0]} position={[0, 0.65, 0]}>
            <mesh position={[0, 0.25, 0.18]}>
              <boxGeometry args={[0.26, 0.02, 0.34]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#16a34a' : '#15803d'} roughness={0.58} />
            </mesh>
          </group>
        ))}
      </>
    ) : (
      <>
        <mesh position={[0, 0.75, 0]}>
          <cylinderGeometry args={[0.04, 0.05, 0.65, 6]} />
          <meshStandardMaterial color="#5c3a21" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.2, 0]} castShadow>
          <dodecahedronGeometry args={[0.38, 1]} />
          <meshStandardMaterial color="#2f7a3e" roughness={0.75} />
        </mesh>
        <mesh position={[0.18, 1.4, 0.1]} castShadow>
          <dodecahedronGeometry args={[0.25, 1]} />
          <meshStandardMaterial color="#3ea14f" roughness={0.72} />
        </mesh>
      </>
    )}
  </group>
);

/** Rolling ergonomic office chair */
const OfficeChair: React.FC<{ position: [number, number, number]; rotationY: number; color?: string }> = ({
  position,
  rotationY,
  color = '#1e293b',
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* 5-star caster base */}
    <mesh position={[0, 0.08, 0]}>
      <cylinderGeometry args={[0.28, 0.28, 0.04, 8]} />
      <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.45} />
    </mesh>
    <mesh position={[0, 0.27, 0]}>
      <cylinderGeometry args={[0.045, 0.045, 0.36, 8]} />
      <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.35} />
    </mesh>
    {/* Seat */}
    <mesh position={[0, 0.46, 0]} castShadow>
      <boxGeometry args={[0.5, 0.08, 0.48]} />
      <meshStandardMaterial color={color} roughness={0.72} />
    </mesh>
    {/* Backrest */}
    <mesh position={[0, 0.78, -0.21]} castShadow>
      <boxGeometry args={[0.46, 0.56, 0.08]} />
      <meshStandardMaterial color={color} roughness={0.72} />
    </mesh>
    {/* Armrests */}
    <mesh position={[-0.25, 0.62, 0]}><boxGeometry args={[0.05, 0.04, 0.32]} /><meshStandardMaterial color="#334155" /></mesh>
    <mesh position={[0.25, 0.62, 0]}><boxGeometry args={[0.05, 0.04, 0.32]} /><meshStandardMaterial color="#334155" /></mesh>
  </group>
);

/** Single employee desk monitor with live canvas texture + click-to-focus */
const LiveMonitor: React.FC<{ emp: EmployeeStaticProfile }> = ({ emp }) => {
  const focusMonitor = useOfficeStore((s) => s.focusEmployeeMonitor);
  const setWorkstationOpen = useOfficeStore((s) => s.setWorkstationOpenId);

  const { tex, ctx } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 160;
    const context = canvas.getContext('2d')!;
    drawMonitorScreen(context, emp.id, emp.accentColor, 'idle', 0, 0, 'Standby');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return { tex: texture, ctx: context };
  }, [emp.id, emp.accentColor]);

  const tickRef = useRef(0);
  const accumRef = useRef(0);

  useFrame((_, delta) => {
    accumRef.current += delta;
    if (accumRef.current < 0.25) return; // lightweight ~4fps canvas refresh per screen
    accumRef.current = 0;
    tickRef.current += 1;
    const rt = useOfficeStore.getState().employees[emp.id];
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
          window.setTimeout(() => setWorkstationOpen(emp.id), 520);
        }
      }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'default'; }}
    >
      {/* Stand */}
      <mesh position={[0, -0.27, 0]}>
        <boxGeometry args={[0.08, 0.22, 0.06]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.39, 0]}>
        <boxGeometry args={[0.28, 0.025, 0.2]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Bezel */}
      <mesh castShadow>
        <boxGeometry args={[0.88, 0.54, 0.04]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.35} />
      </mesh>
      {/* Live glowing display facing the seated employee */}
      <mesh position={[0, 0, 0.024]}>
        <planeGeometry args={[0.82, 0.48]} />
        <meshStandardMaterial
          map={tex}
          emissiveMap={tex}
          emissive="#ffffff"
          emissiveIntensity={0.58}
          roughness={0.18}
        />
      </mesh>
    </group>
  );
};

/** Individual connected builder workstation desk */
const ConnectedBuilderDesk: React.FC<{ emp: EmployeeStaticProfile }> = ({ emp }) => {
  if (!emp.deskPosition || !emp.chairPosition) return null;
  const [dx, , dz] = emp.deskPosition;
  const facing = emp.homeRotationY === 0 ? 1 : -1;
  const mugColors = ['#f43f5e', '#38bdf8', '#f59e0b', '#22c55e', '#a855f7', '#ffffff'];
  const mugColor = mugColors[emp.deskLabel.charCodeAt(1) % mugColors.length];

  return (
    <group>
      {/* Desk tabletop */}
      <mesh position={[dx, DESK_DIMENSIONS.topHeight, dz]} castShadow receiveShadow>
        <boxGeometry args={[DESK_DIMENSIONS.width - 0.02, 0.05, DESK_DIMENSIONS.depth]} />
        <meshStandardMaterial color="#ede5d8" roughness={0.55} />
      </mesh>
      {/* Side frame legs */}
      <mesh position={[dx - 0.84, 0.36, dz]} castShadow>
        <boxGeometry args={[0.05, 0.72, 0.78]} />
        <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.45} />
      </mesh>
      <mesh position={[dx + 0.84, 0.36, dz]} castShadow>
        <boxGeometry args={[0.05, 0.72, 0.78]} />
        <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.45} />
      </mesh>
      {/* Under-desk cable tray */}
      <mesh position={[dx, 0.58, dz + facing * 0.25]}>
        <boxGeometry args={[1.2, 0.06, 0.14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
      {/* Keyboard + Mousepad + Mouse */}
      <mesh position={[dx, DESK_DIMENSIONS.topHeight + 0.032, dz - facing * 0.18]}>
        <boxGeometry args={[0.56, 0.01, 0.24]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>
      <mesh position={[dx - 0.06, DESK_DIMENSIONS.topHeight + 0.044, dz - facing * 0.18]}>
        <boxGeometry args={[0.34, 0.016, 0.12]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
      </mesh>
      <mesh position={[dx + 0.2, DESK_DIMENSIONS.topHeight + 0.044, dz - facing * 0.18]}>
        <boxGeometry args={[0.06, 0.022, 0.09]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} />
      </mesh>
      {/* Personal coffee mug */}
      <mesh position={[dx + 0.58, DESK_DIMENSIONS.topHeight + 0.075, dz - facing * 0.08]} castShadow>
        <cylinderGeometry args={[0.042, 0.038, 0.1, 10]} />
        <meshStandardMaterial color={mugColor} roughness={0.35} />
      </mesh>
      {/* Chair */}
      <OfficeChair position={emp.chairPosition} rotationY={emp.homeRotationY} color="#1e293b" />
      {/* Live Monitor */}
      <LiveMonitor emp={emp} />
    </group>
  );
};

export const OfficeFurniture: React.FC = () => {
  const arcadeTex = useMemo(() => getArcadeScreenTexture(), []);
  const gamingRugTex = useMemo(() => getRugTexture('#e2e8f0', '#6366f1'), []);
  const bossRugTex = useMemo(() => getRugTexture('#cbd5e1', '#334155'), []);
  const sprintBoardTex = useMemo(() => getSprintBoardTexture(), []);
  const receptionBaseGeo = useMemo(() => createCurvedDeskGeometry(1.18, 1.72, 1.08), []);
  const receptionTopGeo = useMemo(() => createCurvedDeskGeometry(1.08, 1.82, 0.08), []);

  useEffect(() => {
    return () => {
      receptionBaseGeo.dispose();
      receptionTopGeo.dispose();
    };
  }, [receptionBaseGeo, receptionTopGeo]);

  // Conference Room live display texture
  const { confTex, confCtx } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 500;
    const ctx = canvas.getContext('2d')!;
    drawConferenceScreen(ctx, null, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { confTex: tex, confCtx: ctx };
  }, []);

  const confAccumRef = useRef(0);
  const serverLedsRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    confAccumRef.current += delta;
    if (confAccumRef.current > 0.6) {
      confAccumRef.current = 0;
      const st = useOfficeStore.getState();
      const builders = BUILDER_EMPLOYEES.map((b) => st.employees[b.id]);
      const active = builders.filter((b) => b.status === 'working').length;
      const done = builders.filter((b) => b.status === 'done').length;
      drawConferenceScreen(confCtx, st.currentProject, active, done);
      confTex.needsUpdate = true;
    }

    // Blinking server rack LEDs reflecting live Gemini API traffic & build status
    if (serverLedsRef.current) {
      const st = useOfficeStore.getState();
      const fast = st.isBuilding ? 12 : 2.5;
      const t = state.clock.elapsedTime;
      serverLedsRef.current.children.forEach((child, i) => {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        const on = Math.sin(t * fast + i * 1.9) > -0.1;
        mat.emissiveIntensity = on ? (st.isBuilding ? 2.2 : 1.0) : 0.15;
      });
    }
  });

  const openHR = useOfficeStore((s) => s.setOpenHRPanel);
  const openReception = useOfficeStore((s) => s.setOpenReceptionPanel);

  return (
    <group>
      {/* ---- 1. OPEN WORKSTATION FLOOR: CONNECTED DESK PODS ---- */}
      {/* Cluster 1: 3 side-by-side × 2 back-to-back = 6 connected desks */}
      {/* Low acoustic felt divider between North & South rows */}
      <mesh position={[-0.8, 0.96, -2.8]} castShadow>
        <boxGeometry args={[5.54, 0.44, 0.06]} />
        <meshStandardMaterial color="#64748b" roughness={0.92} />
      </mesh>
      {/* Cluster 2: 2 side-by-side × 2 back-to-back = 4 connected desks */}
      <mesh position={[-0.8, 0.96, 1.7]} castShadow>
        <boxGeometry args={[3.7, 0.44, 0.06]} />
        <meshStandardMaterial color="#475569" roughness={0.92} />
      </mesh>

      {BUILDER_EMPLOYEES.map((emp) => (
        <ConnectedBuilderDesk key={emp.id} emp={emp} />
      ))}

      {/* Subtle floor area mat beneath workstation pods */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.8, 0.005, -0.55]} receiveShadow>
        <planeGeometry args={[8.8, 9.6]} />
        <meshStandardMaterial color="#d8dde4" roughness={0.95} />
      </mesh>

      {/* ---- 2. BOSS'S PERSONAL OFFICE (Executive Suite: X: -18..-10.5, Z: -13..-5.0) ---- */}
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-14.2, 0.007, -9.2]} receiveShadow>
          <planeGeometry args={[5.2, 4.8]} />
          <meshStandardMaterial map={bossRugTex} roughness={0.95} />
        </mesh>
        {/* Executive walnut desk */}
        <mesh position={[-14.2, 0.76, -9.2]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.08, 1.1]} />
          <meshStandardMaterial color="#5c3a21" roughness={0.4} />
        </mesh>
        <mesh position={[-15.3, 0.37, -9.2]} castShadow><boxGeometry args={[0.18, 0.74, 0.98]} /><meshStandardMaterial color="#3f2716" /></mesh>
        <mesh position={[-13.1, 0.37, -9.2]} castShadow><boxGeometry args={[0.18, 0.74, 0.98]} /><meshStandardMaterial color="#3f2716" /></mesh>
        <mesh position={[-14.2, 0.42, -8.72]}><boxGeometry args={[2.1, 0.65, 0.06]} /><meshStandardMaterial color="#4a2e1a" /></mesh>
        {/* Dual monitors on CEO desk */}
        <mesh position={[-14.65, 1.12, -9.02]} rotation={[0, 0.14, 0]}>
          <boxGeometry args={[0.78, 0.48, 0.04]} />
          <meshStandardMaterial color="#0f172a" emissive="#1d4ed8" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[-13.75, 1.12, -9.02]} rotation={[0, -0.14, 0]}>
          <boxGeometry args={[0.78, 0.48, 0.04]} />
          <meshStandardMaterial color="#0f172a" emissive="#0ea5e9" emissiveIntensity={0.4} />
        </mesh>
        {/* Leather executive chair */}
        <OfficeChair position={[-14.2, 0, -10.25]} rotationY={0} color="#271c19" />
        {/* Two visitor chairs */}
        <OfficeChair position={[-14.9, 0, -7.85]} rotationY={Math.PI} color="#475569" />
        <OfficeChair position={[-13.5, 0, -7.85]} rotationY={Math.PI} color="#475569" />
        {/* Wall Bookshelf on West side */}
        <group position={[-17.35, 1.15, -9.6]}>
          <mesh castShadow><boxGeometry args={[0.55, 2.3, 2.6]} /><meshStandardMaterial color="#4a3121" roughness={0.6} /></mesh>
          {[0.45, 1.0, 1.55].map((sy, idx) => (
            <group key={idx}>
              <mesh position={[0.16, sy - 1.05, -0.6]}><boxGeometry args={[0.22, 0.34, 0.4]} /><meshStandardMaterial color={['#0284c7', '#e11d48', '#15803d'][idx]} /></mesh>
              <mesh position={[0.16, sy - 1.05, 0.25]}><boxGeometry args={[0.22, 0.3, 0.55]} /><meshStandardMaterial color={['#d97706', '#4f46e5', '#f59e0b'][idx]} /></mesh>
              <mesh position={[0.16, sy - 1.05, 0.85]}><boxGeometry args={[0.22, 0.36, 0.32]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
            </group>
          ))}
        </group>
        <Plant position={[-11.3, 0, -11.9]} variant="fiddle" scale={1.15} />
      </group>

      {/* ---- 3. HR & MANAGER CABIN (X: +4.8..+11.2, Z: -13..-6.8) ---- */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          openHR(true);
        }}
      >
        <mesh position={[8.0, 0.74, -9.7]} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.06, 0.92]} />
          <meshStandardMaterial color="#d6b892" roughness={0.5} />
        </mesh>
        <mesh position={[7.15, 0.36, -9.7]}><boxGeometry args={[0.08, 0.72, 0.82]} /><meshStandardMaterial color="#334155" /></mesh>
        <mesh position={[8.85, 0.36, -9.7]}><boxGeometry args={[0.08, 0.72, 0.82]} /><meshStandardMaterial color="#334155" /></mesh>
        <OfficeChair position={[8.0, 0, -10.55]} rotationY={0} color="#581c87" />
        <OfficeChair position={[7.35, 0, -8.55]} rotationY={Math.PI} color="#64748b" />
        <OfficeChair position={[8.65, 0, -8.55]} rotationY={Math.PI} color="#64748b" />
        {/* Filing cabinets */}
        <mesh position={[10.45, 0.65, -11.6]} castShadow>
          <boxGeometry args={[0.75, 1.3, 0.6]} />
          <meshStandardMaterial color="#475569" roughness={0.45} metalness={0.3} />
        </mesh>
        {/* HR Monitor */}
        <LiveMonitor emp={EMPLOYEES.find((e) => e.id === 'hr')!} />
        {/* Sprint progress whiteboard */}
        <mesh position={[8.0, 2.0, -12.78]}>
          <boxGeometry args={[2.75, 1.48, 0.06]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.3} roughness={0.35} />
        </mesh>
        <mesh position={[8.0, 2.0, -12.74]}>
          <planeGeometry args={[2.62, 1.36]} />
          <meshStandardMaterial map={sprintBoardTex} roughness={0.28} />
        </mesh>
      </group>

      {/* ---- 4. MAIN ENTRANCE & RECEPTION LOBBY ---- */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          openReception(true);
        }}
      >
        {/* True hollow curved modern reception desk */}
        <mesh geometry={receptionBaseGeo} position={[0, 0, 7.65]} castShadow receiveShadow>
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        <mesh geometry={receptionTopGeo} position={[0, 1.08, 7.65]} castShadow receiveShadow>
          <meshStandardMaterial color="#a17347" roughness={0.42} />
        </mesh>
        <OfficeChair position={[0, 0, 7.65]} rotationY={0} color="#9f1239" />
        <LiveMonitor emp={EMPLOYEES.find((e) => e.id === 'receptionist')!} />

        {/* Visitor Lounge Seating (West of Reception) */}
        <group position={[-8.2, 0, 10.2]}>
          <mesh position={[0, 0.36, 0]} castShadow><boxGeometry args={[2.6, 0.4, 0.95]} /><meshStandardMaterial color="#475569" roughness={0.85} /></mesh>
          <mesh position={[0, 0.72, 0.36]} castShadow><boxGeometry args={[2.6, 0.55, 0.24]} /><meshStandardMaterial color="#334155" roughness={0.85} /></mesh>
          <mesh position={[0, 0.32, -1.25]} castShadow><boxGeometry args={[1.35, 0.08, 0.7]} /><meshStandardMaterial color="#d6b892" roughness={0.4} /></mesh>
          <mesh position={[0, 0.14, -1.25]}><boxGeometry args={[1.0, 0.28, 0.4]} /><meshStandardMaterial color="#1e293b" /></mesh>
        </group>
        <Plant position={[4.2, 0, 11.4]} variant="monstera" scale={1.1} />
        <Plant position={[-4.5, 0, 11.4]} variant="snake" scale={1.1} />
      </group>

      {/* ---- 5. CONFERENCE / WAR ROOM ---- */}
      <group>
        {/* Conference Table */}
        <mesh position={[-13.6, 0.74, 2.2]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.08, 4.6]} />
          <meshStandardMaterial color="#c9a176" roughness={0.42} />
        </mesh>
        <mesh position={[-13.6, 0.36, 0.6]}><boxGeometry args={[0.9, 0.72, 0.16]} /><meshStandardMaterial color="#1e293b" /></mesh>
        <mesh position={[-13.6, 0.36, 3.8]}><boxGeometry args={[0.9, 0.72, 0.16]} /><meshStandardMaterial color="#1e293b" /></mesh>
        {[0.8, 2.2, 3.6].map((cz) => (
          <React.Fragment key={cz}>
            <OfficeChair position={[-15.2, 0, cz]} rotationY={Math.PI / 2} color="#334155" />
            <OfficeChair position={[-12.0, 0, cz]} rotationY={-Math.PI / 2} color="#334155" />
          </React.Fragment>
        ))}
        {/* Live wall display showing active project blueprint & completion pipeline */}
        <mesh position={[CONFERENCE_SCREEN_POS[0], CONFERENCE_SCREEN_POS[1], CONFERENCE_SCREEN_POS[2]]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[4.6, 2.3]} />
          <meshStandardMaterial map={confTex} emissiveMap={confTex} emissive="#ffffff" emissiveIntensity={0.42} roughness={0.22} />
        </mesh>
      </group>

      {/* ---- 6. PRINTER STATION & WATER COOLER NOOK (between Boss & War Room) ---- */}
      <group position={[-16.4, 0, -3.4]}>
        <mesh position={[0, 0.48, 0]} castShadow><boxGeometry args={[1.1, 0.96, 0.7]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
        <mesh position={[0, 1.12, 0]} castShadow><boxGeometry args={[0.68, 0.36, 0.52]} /><meshStandardMaterial color="#334155" /></mesh>
        {/* Water cooler */}
        <mesh position={[0, 0.5, 0.95]} castShadow><boxGeometry args={[0.38, 1.0, 0.38]} /><meshStandardMaterial color="#f8fafc" /></mesh>
        <mesh position={[0, 1.22, 0.95]}><cylinderGeometry args={[0.16, 0.16, 0.45, 12]} /><meshPhysicalMaterial color="#38bdf8" transparent opacity={0.65} /></mesh>
      </group>

      {/* ---- 7. COFFEE BAR & LUNCH CAFETERIA (X: +9.0..+18, Z: -5.0..+3.5) ---- */}
      <group>
        {/* Coffee Bar Counter */}
        <mesh position={[15.2, 0.5, -3.6]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 1.0, 1.1]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
        <mesh position={[15.2, 1.02, -3.6]}>
          <boxGeometry args={[4.5, 0.06, 1.18]} />
          <meshStandardMaterial color="#5c3a21" roughness={0.35} />
        </mesh>
        {/* Espresso Machine */}
        <mesh position={[14.0, 1.28, -3.6]} castShadow>
          <boxGeometry args={[0.68, 0.46, 0.45]} />
          <meshStandardMaterial color="#1f2937" metalness={0.7} roughness={0.28} />
        </mesh>
        {/* Microwave */}
        <mesh position={[15.5, 1.22, -3.6]} castShadow>
          <boxGeometry args={[0.58, 0.34, 0.4]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.3} />
        </mesh>
        {/* Tall Refrigerator */}
        <mesh position={[16.8, 1.05, -3.7]} castShadow>
          <boxGeometry args={[0.92, 2.1, 0.85]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.28} />
        </mesh>
        {/* Bar Stools */}
        {[13.6, 14.6, 15.6].map((sx) => (
          <group key={sx} position={[sx, 0, -2.65]}>
            <mesh position={[0, 0.34, 0]}><cylinderGeometry args={[0.04, 0.04, 0.68, 8]} /><meshStandardMaterial color="#334155" /></mesh>
            <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.2, 0.2, 0.06, 12]} /><meshStandardMaterial color="#b45309" /></mesh>
          </group>
        ))}
        {/* Lunch Tables */}
        {[
          [13.3, 1.4],
          [15.7, 0.4],
        ].map(([tx, tz], i) => (
          <group key={i} position={[tx, 0, tz]}>
            <mesh position={[0, 0.74, 0]} castShadow><cylinderGeometry args={[0.85, 0.85, 0.06, 18]} /><meshStandardMaterial color="#e5d5be" roughness={0.45} /></mesh>
            <mesh position={[0, 0.37, 0]}><cylinderGeometry args={[0.08, 0.22, 0.72, 10]} /><meshStandardMaterial color="#334155" /></mesh>
            <OfficeChair position={[-0.95, 0, 0]} rotationY={Math.PI / 2} color="#0d9488" />
            <OfficeChair position={[0.95, 0, 0]} rotationY={-Math.PI / 2} color="#0d9488" />
          </group>
        ))}
      </group>

      {/* ---- 8. GAMING & RELAXATION AREA (X: +7.5..+18, Z: +4.0..+13) ---- */}
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[12.8, 0.009, 8.6]} receiveShadow>
          <planeGeometry args={[7.8, 6.2]} />
          <meshStandardMaterial map={gamingRugTex} roughness={0.95} />
        </mesh>
        {/* Cozy Sofa facing TV */}
        <mesh position={[12.6, 0.36, 9.6]} castShadow><boxGeometry args={[3.2, 0.42, 1.0]} /><meshStandardMaterial color="#4f46e5" roughness={0.85} /></mesh>
        <mesh position={[12.6, 0.72, 10.02]} castShadow><boxGeometry args={[3.2, 0.56, 0.24]} /><meshStandardMaterial color="#4338ca" roughness={0.85} /></mesh>
        {/* Beanbag Chairs */}
        <mesh position={[10.0, 0.36, 8.2]} scale={[1.2, 0.72, 1.1]} castShadow>
          <sphereGeometry args={[0.52, 14, 12]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.9} />
        </mesh>
        <mesh position={[15.2, 0.36, 9.4]} scale={[1.2, 0.72, 1.1]} castShadow>
          <sphereGeometry args={[0.52, 14, 12]} />
          <meshStandardMaterial color="#ec4899" roughness={0.9} />
        </mesh>
        {/* Console & TV Stand */}
        <mesh position={[12.6, 0.34, 12.1]} castShadow><boxGeometry args={[2.8, 0.56, 0.52]} /><meshStandardMaterial color="#1e293b" /></mesh>
        <mesh position={[12.6, 1.48, 12.35]} castShadow><boxGeometry args={[2.4, 1.35, 0.08]} /><meshStandardMaterial color="#0f172a" /></mesh>
        <mesh position={[12.6, 1.48, 12.29]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[2.22, 1.18]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#4f46e5" emissiveIntensity={0.55} />
        </mesh>
        {/* Retro Arcade Cabinet */}
        <group position={[16.8, 0, 7.2]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh position={[0, 0.95, 0]} castShadow><boxGeometry args={[0.85, 1.9, 0.8]} /><meshStandardMaterial color="#581c87" roughness={0.45} /></mesh>
          <mesh position={[0, 1.28, 0.42]}>
            <planeGeometry args={[0.66, 0.52]} />
            <meshStandardMaterial map={arcadeTex} emissiveMap={arcadeTex} emissive="#ffffff" emissiveIntensity={0.8} />
          </mesh>
          <mesh position={[0, 0.92, 0.48]}><boxGeometry args={[0.78, 0.08, 0.32]} /><meshStandardMaterial color="#18181b" /></mesh>
        </group>
        {/* Foosball Table */}
        <group position={[12.6, 0, 5.6]}>
          <mesh position={[0, 0.8, 0]} castShadow><boxGeometry args={[1.5, 0.24, 0.88]} /><meshStandardMaterial color="#1e293b" /></mesh>
          <mesh position={[0, 0.93, 0]}><boxGeometry args={[1.38, 0.02, 0.76]} /><meshStandardMaterial color="#15803d" roughness={0.7} /></mesh>
          {[-0.6, 0.6].map((lx) => (
            <React.Fragment key={lx}>
              <mesh position={[lx, 0.38, -0.36]}><boxGeometry args={[0.08, 0.76, 0.08]} /><meshStandardMaterial color="#0f172a" /></mesh>
              <mesh position={[lx, 0.38, 0.36]}><boxGeometry args={[0.08, 0.76, 0.08]} /><meshStandardMaterial color="#0f172a" /></mesh>
            </React.Fragment>
          ))}
          {[-0.45, -0.15, 0.15, 0.45].map((rx) => (
            <mesh key={rx} position={[rx, 0.98, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 1.15, 6]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
            </mesh>
          ))}
        </group>
        <Plant position={[17.0, 0, 11.4]} variant="monstera" scale={1.15} />
      </group>

      {/* ---- 9. MINI SERVER ROOM CORNER (X: -18..-12.8, Z: +8.2..+13) ---- */}
      <group position={[-15.6, 0, 11.4]}>
        {[-1.3, 0, 1.3].map((rx, i) => (
          <mesh key={i} position={[rx, 1.25, 0]} castShadow>
            <boxGeometry args={[0.92, 2.5, 0.9]} />
            <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.35} />
          </mesh>
        ))}
        <group ref={serverLedsRef}>
          {Array.from({ length: 18 }).map((_, idx) => {
            const rack = Math.floor(idx / 6);
            const row = idx % 6;
            const color = row % 3 === 0 ? '#22c55e' : row % 3 === 1 ? '#38bdf8' : '#a855f7';
            return (
              <mesh key={idx} position={[-1.3 + rack * 1.3 + (row % 2 ? 0.22 : -0.18), 0.55 + row * 0.3, -0.46]}>
                <boxGeometry args={[0.14, 0.045, 0.02]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* Accent plants around the open floor walkways */}
      <Plant position={[-6.8, 0, -5.2]} variant="monstera" scale={1.15} />
      <Plant position={[3.8, 0, -5.0]} variant="fiddle" scale={1.05} />
      <Plant position={[5.6, 0, 2.6]} variant="snake" scale={1.1} />
    </group>
  );
};
