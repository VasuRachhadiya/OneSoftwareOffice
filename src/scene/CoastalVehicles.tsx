import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

type CarVariant = 'sedan' | 'suv' | 'hatchback';

/** Extruded side-profile automotive body shell so cars have realistic sloped windshields & hoods! */
function createCarBodyGeometry(variant: CarVariant): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  if (variant === 'suv') {
    s.moveTo(-2.15, 0.24);
    s.lineTo(2.15, 0.24);
    s.quadraticCurveTo(2.26, 0.32, 2.22, 0.62);
    s.lineTo(2.05, 0.88);
    s.lineTo(1.22, 0.96);
    s.lineTo(0.62, 1.56);
    s.lineTo(-1.42, 1.56);
    s.lineTo(-1.98, 1.12);
    s.lineTo(-2.12, 0.72);
    s.quadraticCurveTo(-2.24, 0.42, -2.15, 0.24);
  } else if (variant === 'hatchback') {
    s.moveTo(-1.88, 0.22);
    s.lineTo(1.88, 0.22);
    s.quadraticCurveTo(2.0, 0.3, 1.96, 0.56);
    s.lineTo(1.78, 0.78);
    s.lineTo(1.0, 0.86);
    s.lineTo(0.38, 1.38);
    s.lineTo(-1.18, 1.38);
    s.lineTo(-1.75, 0.92);
    s.lineTo(-1.92, 0.58);
    s.quadraticCurveTo(-1.96, 0.32, -1.88, 0.22);
  } else {
    // Sleek modern sedan
    s.moveTo(-2.12, 0.22);
    s.lineTo(2.12, 0.22);
    s.quadraticCurveTo(2.26, 0.3, 2.2, 0.54);
    s.lineTo(2.04, 0.74);
    s.lineTo(1.16, 0.84);
    s.lineTo(0.46, 1.34);
    s.lineTo(-0.88, 1.34);
    s.lineTo(-1.54, 0.88);
    s.lineTo(-2.08, 0.82);
    s.lineTo(-2.18, 0.54);
    s.quadraticCurveTo(-2.22, 0.3, -2.12, 0.22);
  }
  const width = variant === 'suv' ? 1.84 : 1.74;
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.055,
    bevelThickness: 0.055,
  });
  geo.center();
  // Rotate so car faces +Z! (Original profile nose is +X, extrusion along Z)
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Realistic alloy wheel with dark tire, recessed rim, 5 spokes & hub cap */
const CarWheel: React.FC<{ position: [number, number, number]; radius?: number; width?: number }> = ({
  position,
  radius = 0.31,
  width = 0.23,
}) => (
  <group position={position} rotation={[0, 0, Math.PI / 2]}>
    <mesh castShadow>
      <cylinderGeometry args={[radius, radius, width, 16]} />
      <meshStandardMaterial color="#111827" roughness={0.88} />
    </mesh>
    <mesh>
      <cylinderGeometry args={[radius * 0.64, radius * 0.64, width + 0.015, 14]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.22} />
    </mesh>
    <mesh>
      <cylinderGeometry args={[radius * 0.18, radius * 0.18, width + 0.025, 10]} />
      <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
    </mesh>
  </group>
);

const CAR_GEOS = {
  sedan: null as THREE.ExtrudeGeometry | null,
  suv: null as THREE.ExtrudeGeometry | null,
  hatchback: null as THREE.ExtrudeGeometry | null,
};

function getCarGeo(variant: CarVariant): THREE.ExtrudeGeometry {
  if (!CAR_GEOS[variant]) CAR_GEOS[variant] = createCarBodyGeometry(variant);
  return CAR_GEOS[variant]!;
}

/** Realistic modern car (sedan / SUV / hatchback), front pointing +Z, bottom tires flush at y = 0 */
export const RealisticCar: React.FC<{
  position?: [number, number, number];
  rotY?: number;
  color: string;
  variant?: CarVariant;
  evening?: boolean;
  braking?: boolean;
}> = ({ position = [0, 0, 0], rotY = 0, color, variant = 'sedan', evening = false, braking = false }) => {
  const bodyGeo = useMemo(() => getCarGeo(variant), [variant]);
  const isSuv = variant === 'suv';
  const isHatch = variant === 'hatchback';
  const wheelR = isSuv ? 0.34 : 0.3;
  const wheelZ = isHatch ? 1.24 : 1.42;
  const wheelX = isSuv ? 0.88 : 0.83;
  const bodyY = isSuv ? 0.94 : isHatch ? 0.82 : 0.8;
  const halfLen = isHatch ? 1.98 : 2.22;

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Sculpted glossy metallic body shell */}
      <mesh geometry={bodyGeo} position={[0, bodyY, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={color} metalness={0.58} roughness={0.22} />
      </mesh>

      {/* Dark lower rocker trim & wheel-arch shadow skirt */}
      <mesh position={[0, wheelR * 0.9, 0]}>
        <boxGeometry args={[isSuv ? 1.9 : 1.8, 0.16, halfLen * 1.9]} />
        <meshStandardMaterial color="#0f172a" roughness={0.78} />
      </mesh>

      {/* Front & Rear Tinted Glass Windshields */}
      <mesh position={[0, isSuv ? 1.26 : 1.11, isSuv ? 0.88 : isHatch ? 0.64 : 0.78]} rotation={[-0.78, 0, 0]}>
        <boxGeometry args={[isSuv ? 1.62 : 1.54, 0.72, 0.04]} />
        <meshStandardMaterial color="#0f172a" metalness={0.82} roughness={0.1} />
      </mesh>
      <mesh
        position={[0, isSuv ? 1.28 : 1.11, isSuv ? -1.68 : isHatch ? -1.42 : -1.24]}
        rotation={[isSuv ? 0.42 : 0.96, 0, 0]}
      >
        <boxGeometry args={[isSuv ? 1.56 : 1.48, isSuv ? 0.56 : 0.68, 0.04]} />
        <meshStandardMaterial color="#0f172a" metalness={0.82} roughness={0.1} />
      </mesh>
      {/* Side greenhouse window glass strips */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * (isSuv ? 0.935 : 0.885), isSuv ? 1.27 : 1.09, isSuv ? -0.35 : -0.22]}
        >
          <boxGeometry args={[0.04, isSuv ? 0.4 : 0.34, isSuv ? 2.15 : isHatch ? 1.6 : 1.72]} />
          <meshStandardMaterial color="#0f172a" metalness={0.84} roughness={0.1} />
        </mesh>
      ))}
      {/* Side mirrors */}
      {[-1, 1].map((side) => (
        <mesh key={`m-${side}`} position={[side * (isSuv ? 1.02 : 0.96), isSuv ? 1.04 : 0.92, 0.62]}>
          <boxGeometry args={[0.16, 0.1, 0.14]} />
          <meshStandardMaterial color={color} metalness={0.5} roughness={0.28} />
        </mesh>
      ))}
      {/* SUV roof rails */}
      {isSuv && [-0.62, 0.62].map((rx) => (
        <mesh key={`rr-${rx}`} position={[rx, 1.66, -0.32]}>
          <boxGeometry args={[0.05, 0.06, 2.05]} />
          <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}

      {/* Front Grille + Chrome trim + LED Headlights + License Plate */}
      <mesh position={[0, 0.56, halfLen + 0.02]}>
        <boxGeometry args={[0.92, 0.22, 0.05]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.4, halfLen + 0.03]}>
        <boxGeometry args={[0.46, 0.11, 0.03]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>
      {[-0.64, 0.64].map((hx) => (
        <mesh key={`hl-${hx}`} position={[hx, 0.64, halfLen + 0.01]}>
          <boxGeometry args={[0.38, 0.13, 0.06]} />
          <meshStandardMaterial
            color="#fef9c3"
            emissive="#fef08a"
            emissiveIntensity={evening ? 2.4 : 0.35}
          />
        </mesh>
      ))}

      {/* Rear LED Taillights + License Plate */}
      {[-0.64, 0.64].map((tx) => (
        <mesh key={`tl-${tx}`} position={[tx, isSuv ? 0.88 : 0.72, -halfLen + 0.01]}>
          <boxGeometry args={[0.4, 0.12, 0.06]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={braking ? 3.2 : evening ? 1.8 : 0.35}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.5, -halfLen - 0.02]}>
        <boxGeometry args={[0.46, 0.11, 0.03]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>

      {/* 4 Alloy Wheels flush on y = 0 */}
      <CarWheel position={[-wheelX, wheelR, wheelZ]} radius={wheelR} />
      <CarWheel position={[wheelX, wheelR, wheelZ]} radius={wheelR} />
      <CarWheel position={[-wheelX, wheelR, -wheelZ]} radius={wheelR} />
      <CarWheel position={[wheelX, wheelR, -wheelZ]} radius={wheelR} />
    </group>
  );
};

/** Realistic commuter / sport motorcycle (front pointing +Z, bottom tires flush at y = 0) */
export const RealisticMotorcycle: React.FC<{
  position?: [number, number, number];
  rotY?: number;
  color: string;
}> = ({ position = [0, 0, 0], rotY = 0, color }) => (
  <group position={position} rotation={[0, rotY, 0.06]}>
    {/* Front & Rear tires + alloy hubs */}
    {[-0.72, 0.72].map((wz) => (
      <group key={wz} position={[0, 0.31, wz]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow>
          <torusGeometry args={[0.24, 0.072, 10, 18]} />
          <meshStandardMaterial color="#111827" roughness={0.86} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.17, 0.022, 6, 14]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.86} roughness={0.22} />
        </mesh>
      </group>
    ))}
    {/* Telescopic front fork */}
    {[-0.08, 0.08].map((fx) => (
      <mesh key={fx} position={[fx, 0.63, 0.56]} rotation={[-0.36, 0, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.022, 0.72, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
      </mesh>
    ))}
    {/* Frame & Engine block */}
    <mesh position={[0, 0.48, -0.05]} castShadow>
      <boxGeometry args={[0.28, 0.34, 0.62]} />
      <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.42} />
    </mesh>
    {/* Chrome exhaust silencer */}
    <mesh position={[0.18, 0.36, -0.48]} rotation={[1.38, 0, 0]}>
      <cylinderGeometry args={[0.042, 0.05, 0.74, 8]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} />
    </mesh>
    {/* Sculpted fuel tank */}
    <mesh position={[0, 0.86, 0.16]} scale={[0.92, 0.75, 1.35]} castShadow>
      <sphereGeometry args={[0.21, 12, 10]} />
      <meshStandardMaterial color={color} metalness={0.62} roughness={0.22} />
    </mesh>
    {/* Padded rider seat */}
    <mesh position={[0, 0.78, -0.34]} rotation={[-0.08, 0, 0]} castShadow>
      <boxGeometry args={[0.25, 0.11, 0.58]} />
      <meshStandardMaterial color="#0f172a" roughness={0.85} />
    </mesh>
    {/* Sporty tail cowl + LED taillight */}
    <mesh position={[0, 0.87, -0.72]} rotation={[0.32, 0, 0]}>
      <boxGeometry args={[0.21, 0.12, 0.36]} />
      <meshStandardMaterial color={color} metalness={0.55} roughness={0.26} />
    </mesh>
    <mesh position={[0, 0.88, -0.9]}>
      <boxGeometry args={[0.12, 0.05, 0.04]} />
      <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.6} />
    </mesh>
    {/* Front fairing + headlight + handlebars */}
    <mesh position={[0, 0.94, 0.48]} rotation={[0.25, 0, 0]}>
      <boxGeometry args={[0.24, 0.24, 0.26]} />
      <meshStandardMaterial color={color} metalness={0.55} roughness={0.26} />
    </mesh>
    <mesh position={[0, 0.94, 0.62]}>
      <boxGeometry args={[0.16, 0.1, 0.04]} />
      <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={0.4} />
    </mesh>
    <mesh position={[0, 1.04, 0.38]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.018, 0.018, 0.7, 8]} />
      <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
    </mesh>
    {/* Mirrors */}
    {[-0.31, 0.31].map((mx) => (
      <mesh key={mx} position={[mx, 1.13, 0.38]}>
        <boxGeometry args={[0.1, 0.06, 0.03]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
    ))}
    {/* Side kickstand */}
    <mesh position={[-0.14, 0.14, -0.05]} rotation={[0, 0, 0.38]}>
      <cylinderGeometry args={[0.012, 0.012, 0.32, 6]} />
      <meshStandardMaterial color="#334155" />
    </mesh>
  </group>
);

/** Realistic tubular diamond-frame bicycle (front pointing +Z, bottom tires flush at y = 0) */
export const RealisticBicycle: React.FC<{
  position?: [number, number, number];
  rotY?: number;
  color: string;
}> = ({ position = [0, 0, 0], rotY = 0, color }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {/* Front & Rear spoked wheels */}
    {[-0.56, 0.56].map((wz) => (
      <group key={wz} position={[0, 0.34, wz]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow>
          <torusGeometry args={[0.31, 0.026, 8, 22]} />
          <meshStandardMaterial color="#18181b" roughness={0.85} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.285, 0.01, 6, 18]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.06, 8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.85} />
        </mesh>
      </group>
    ))}
    {/* Diamond frame tubes */}
    <mesh position={[0, 0.78, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.018, 0.018, 0.56, 6]} />
      <meshStandardMaterial color={color} metalness={0.5} roughness={0.32} />
    </mesh>
    <mesh position={[0, 0.56, 0.14]} rotation={[-0.78, 0, 0]}>
      <cylinderGeometry args={[0.02, 0.02, 0.64, 6]} />
      <meshStandardMaterial color={color} metalness={0.5} roughness={0.32} />
    </mesh>
    <mesh position={[0, 0.6, -0.18]} rotation={[0.24, 0, 0]}>
      <cylinderGeometry args={[0.018, 0.018, 0.58, 6]} />
      <meshStandardMaterial color={color} metalness={0.5} roughness={0.32} />
    </mesh>
    {/* Rear stays */}
    <mesh position={[0, 0.56, -0.39]} rotation={[0.62, 0, 0]}>
      <cylinderGeometry args={[0.012, 0.012, 0.52, 6]} />
      <meshStandardMaterial color={color} metalness={0.5} roughness={0.32} />
    </mesh>
    {/* Front fork + stem + handlebars */}
    <mesh position={[0, 0.62, 0.45]} rotation={[-0.32, 0, 0]}>
      <cylinderGeometry args={[0.017, 0.015, 0.68, 6]} />
      <meshStandardMaterial color={color} metalness={0.5} roughness={0.32} />
    </mesh>
    <mesh position={[0, 0.94, 0.34]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.015, 0.015, 0.52, 6]} />
      <meshStandardMaterial color="#1e293b" metalness={0.6} />
    </mesh>
    {/* Padded saddle */}
    <mesh position={[0, 0.91, -0.26]}>
      <boxGeometry args={[0.12, 0.05, 0.24]} />
      <meshStandardMaterial color="#3b2618" roughness={0.78} />
    </mesh>
  </group>
);

/** Create a sleek pointed-bow coastal yacht hull ExtrudeGeometry */
function createYachtHullGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Plan view: stern transom (-X) to pointed bow (+X)
  s.moveTo(-4.1, -1.22);
  s.lineTo(-4.1, 1.22);
  s.quadraticCurveTo(0.8, 1.56, 4.4, 0);
  s.quadraticCurveTo(0.8, -1.56, -4.1, -1.22);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 1.05,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.14,
    bevelThickness: 0.16,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

/** Realistic curved triangular sail shape */
function createSailGeometry(width: number, height: number, camber: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(-width, 0.15);
  s.quadraticCurveTo(-width * 0.45, height * 0.55, 0, height);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.05,
    bevelEnabled: false,
  });
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const belly = Math.sin(Math.min(1, Math.abs(x) / Math.max(0.1, width)) * Math.PI) *
      Math.sin(Math.min(1, y / Math.max(0.1, height)) * Math.PI);
    pos.setZ(i, pos.getZ(i) + belly * camber);
  }
  geo.computeVertexNormals();
  return geo;
}

let cachedHullGeo: THREE.ExtrudeGeometry | null = null;
let cachedMainSailGeo: THREE.BufferGeometry | null = null;
let cachedJibSailGeo: THREE.BufferGeometry | null = null;

/** Realistic luxury coastal sailing yacht with cabin, teak deck, mast, rigging & billowed sails */
export const RealisticYacht: React.FC<{
  position: [number, number, number];
  rotY: number;
  stripeColor?: string;
  scale?: number;
}> = ({ position, rotY, stripeColor = '#0284c7', scale = 1 }) => {
  const { hullGeo, mainSailGeo, jibSailGeo } = useMemo(() => {
    if (!cachedHullGeo) cachedHullGeo = createYachtHullGeometry();
    if (!cachedMainSailGeo) cachedMainSailGeo = createSailGeometry(3.5, 8.2, 0.52);
    if (!cachedJibSailGeo) cachedJibSailGeo = createSailGeometry(2.8, 7.2, 0.38);
    return {
      hullGeo: cachedHullGeo,
      mainSailGeo: cachedMainSailGeo,
      jibSailGeo: cachedJibSailGeo,
    };
  }, []);

  return (
    <group position={position} rotation={[0, rotY, 0]} scale={scale}>
      {/* Sculpted glossy white hull */}
      <mesh geometry={hullGeo} position={[0, 0.36, 0]} castShadow>
        <meshStandardMaterial color="#f8fafc" roughness={0.28} metalness={0.12} />
      </mesh>
      {/* Accent waterline sheer stripe */}
      <mesh geometry={hullGeo} position={[0, 0.14, 0]} scale={[1.01, 0.24, 1.01]}>
        <meshStandardMaterial color={stripeColor} roughness={0.35} />
      </mesh>
      {/* Teak wood deck top */}
      <mesh position={[-0.35, 0.96, 0]}>
        <boxGeometry args={[5.4, 0.08, 2.1]} />
        <meshStandardMaterial color="#b08962" roughness={0.78} />
      </mesh>
      {/* Sleek streamlined cabin coachroof + tinted panoramic strip window */}
      <mesh position={[-0.1, 1.24, 0]} castShadow>
        <boxGeometry args={[3.4, 0.52, 1.65]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.32} />
      </mesh>
      <mesh position={[-0.1, 1.3, 0]}>
        <boxGeometry args={[2.9, 0.22, 1.72]} />
        <meshStandardMaterial color="#0f172a" metalness={0.82} roughness={0.12} />
      </mesh>
      {/* Aluminum mast & boom */}
      <mesh position={[0.45, 5.45, 0]}>
        <cylinderGeometry args={[0.075, 0.105, 9.2, 10]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.28} />
      </mesh>
      <mesh position={[-1.35, 1.95, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 3.6, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.28} />
      </mesh>
      {/* Billowed triangular mainsail & forward jib */}
      <mesh geometry={mainSailGeo} position={[0.42, 1.95, 0.04]}>
        <meshStandardMaterial color="#ffffff" roughness={0.62} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={jibSailGeo} position={[0.55, 1.45, -0.04]} rotation={[0, Math.PI, 0]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.65} side={THREE.DoubleSide} />
      </mesh>
      {/* Subtle taut steel forestay wire */}
      <mesh position={[2.22, 5.3, 0]} rotation={[0, 0, 0.38]}>
        <cylinderGeometry args={[0.015, 0.015, 9.1, 4]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} />
      </mesh>
    </group>
  );
};

/** Sculpted raked-bow multi-deck coastal cruise yacht / ship hull (+X bow, -X stern) */
function createShipHullGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-8.2, -2.35);
  s.lineTo(-8.2, 2.35);
  s.lineTo(1.8, 2.68);
  s.quadraticCurveTo(6.6, 2.55, 9.4, 0);
  s.quadraticCurveTo(6.6, -2.55, 1.8, -2.68);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 1.95,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.16,
    bevelThickness: 0.18,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

let cachedShipHullGeo: THREE.ExtrudeGeometry | null = null;

/**
 * Animated GLSL Ship Wake & Bow Spray Water Shader:
 * - Churning turbulent whitewater bow mustache splitting outward from the raked bow
 * - Multi-arm scrolling Kelvin V-wake wave ridges rushing aft away from the ship
 * - Aerated turquoise/white twin-propeller stern rooster-tail wash dissolving organically into the sea!
 */
const AnimatedShipWake: React.FC = () => {
  const puffsRef = useRef<THREE.Group>(null);
  const sprayRef = useRef<THREE.Group>(null);

  const wakeMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;

        void main() {
          // vUv.x = 1.0 at BOW (+10), vUv.x = 0.0 far AFT (-28)
          // vUv.y = 0.5 center line, 0.0/1.0 outer port/starboard edges
          float fromBow = clamp(1.0 - vUv.x, 0.0, 1.0);
          float lat = abs(vUv.y - 0.5) * 2.0; // 0 centerline .. 1 outer

          // Kelvin V-wake outer ridge expanding smoothly behind bow
          float armPos = 0.04 + fromBow * 0.72;
          float ripple1 = sin(fromBow * 44.0 - uTime * 9.5 + lat * 6.0) * 0.5 + 0.5;
          float ripple2 = sin(fromBow * 28.0 - uTime * 6.8 - lat * 9.0) * 0.5 + 0.5;
          float turb = mix(ripple1, ripple2, 0.45);

          float kelvinArm = exp(-pow((lat - armPos) * 10.5, 2.0)) * (0.62 + 0.38 * turb);
          float kelvinOuter = exp(-pow((lat - (armPos + 0.14)) * 12.0, 2.0)) * 0.34 * ripple2;

          // Bow splash mustache right at raked bow entry (fromBow ~0.0..0.16)
          float bowSplash = exp(-pow(fromBow * 9.5, 2.0)) * exp(-pow((lat - 0.12) * 8.0, 2.0)) * (0.75 + 0.25 * ripple1);

          // Twin-propeller turbulent stern rooster-tail boil (aft of hull stern ~fromBow > 0.42)
          float aftMask = smoothstep(0.36, 0.48, fromBow);
          float propWidth = 0.09 + (fromBow - 0.36) * 0.36;
          float propBoil = exp(-pow(lat / max(0.06, propWidth), 2.2)) * aftMask * (0.58 + 0.42 * turb);
          // Aerated turquoise water churn under the white foam
          float turquoiseGlow = exp(-pow(lat / max(0.08, propWidth * 1.4), 2.0)) * aftMask * 0.5;

          float fadeTail = smoothstep(0.0, 0.18, vUv.x) * (1.0 - smoothstep(0.95, 1.0, vUv.x));
          float fadeSide = 1.0 - smoothstep(0.84, 1.0, lat);

          float foamAlpha = clamp((kelvinArm + kelvinOuter + bowSplash + propBoil) * fadeTail * fadeSide, 0.0, 0.92);
          float totalAlpha = clamp(foamAlpha + turquoiseGlow * fadeTail * fadeSide * 0.45, 0.0, 0.94);
          if (totalAlpha < 0.01) discard;

          vec3 col = mix(vec3(0.32, 0.85, 0.92), vec3(0.97, 0.99, 1.0), smoothstep(0.18, 0.72, foamAlpha));
          gl_FragColor = vec4(col, totalAlpha);
        }
      `,
    });
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    wakeMaterial.uniforms.uTime.value = t;
    // Animate drifting expanding stern whitewater foam puffs
    if (puffsRef.current) {
      puffsRef.current.children.forEach((child, idx) => {
        const phase = (t * 0.55 + idx * (1 / 12)) % 1; // 0 at stern -> 1 far aft
        const x = -8.6 - phase * 18.5;
        const spread = (idx % 2 === 0 ? 1 : -1) * (0.45 + phase * 3.1);
        const s = 0.75 + phase * 2.4;
        child.position.set(x, 0.09, spread);
        child.scale.set(s * 1.2, 0.16, s);
        const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - phase) * 0.55;
      });
    }
    // Animate delicate dynamic bow spray plumes kicking up port & starboard
    if (sprayRef.current) {
      sprayRef.current.children.forEach((plume, idx) => {
        const pulse = 0.82 + Math.sin(t * 7.2 + idx * 1.9) * 0.24;
        plume.scale.set(1.0 + Math.sin(t * 5.8 + idx) * 0.15, pulse, pulse);
      });
    }
  });

  return (
    <group>
      {/* Dynamic GLSL Kelvin V-wake + propwash + bow mustache plane */}
      <mesh position={[-9.2, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} material={wakeMaterial}>
        <planeGeometry args={[38, 17.5]} />
      </mesh>
      {/* Animated port & starboard bow spray mist plumes */}
      <group ref={sprayRef}>
        {[-1.55, 1.55].map((sz, i) => (
          <mesh key={i} position={[7.4, 0.42, sz]} rotation={[sz > 0 ? 0.42 : -0.42, 0, 0.3]}>
            <sphereGeometry args={[0.62, 8, 6]} />
            <meshBasicMaterial color="#f0f9ff" transparent opacity={0.52} depthWrite={false} />
          </mesh>
        ))}
        {[-2.2, 2.2].map((sz, i) => (
          <mesh key={`s2-${i}`} position={[5.6, 0.32, sz]} rotation={[sz > 0 ? 0.5 : -0.5, 0, 0.25]}>
            <sphereGeometry args={[0.52, 8, 6]} />
            <meshBasicMaterial color="#e0f2fe" transparent opacity={0.38} depthWrite={false} />
          </mesh>
        ))}
      </group>
      {/* 12 expanding drifting stern foam puff rings */}
      <group ref={puffsRef}>
        {Array.from({ length: 12 }).map((_, i) => (
          <mesh key={i} position={[-9 - i * 1.4, 0.09, 0]}>
            <sphereGeometry args={[0.65, 8, 6]} />
            <meshBasicMaterial color="#f8fafc" transparent opacity={0.4} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * High-craft Luxury Coastal Ship / Superyacht (bow facing +X):
 * - Raked navy hull + red anti-fouling boot stripe + white sheer + swim deck stern
 * - Panoramic hull portholes, 2 superstructure decks with wrap-around dark glass
 * - Teak wood aft deck, sundeck loungers, stainless guardrails, radar arch & nav lights
 * - Dynamic GLSL Kelvin V-wake, bow spray plumes & animated trailing foam puffs!
 */
export const RealisticCruiseShip: React.FC<{
  position?: [number, number, number];
  rotY?: number;
  evening?: boolean;
}> = ({ position = [0, 0, 0], rotY = 0, evening = false }) => {
  const hullGeo = useMemo(() => {
    if (!cachedShipHullGeo) cachedShipHullGeo = createShipHullGeometry();
    return cachedShipHullGeo;
  }, []);

  const cabinGlow = evening ? 1.5 : 0.12;
  const cabinEmissive = evening ? '#fde68a' : '#000000';

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Main white flared upper hull */}
      <mesh geometry={hullGeo} position={[0, 0.72, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#f8fafc" roughness={0.28} metalness={0.14} />
      </mesh>
      {/* Navy blue lower hull band */}
      <mesh geometry={hullGeo} position={[0, 0.18, 0]} scale={[1.005, 0.42, 1.005]}>
        <meshStandardMaterial color="#0f2942" roughness={0.34} metalness={0.22} />
      </mesh>
      {/* Subtle classic maritime crimson waterline boot stripe */}
      <mesh geometry={hullGeo} position={[0, -0.02, 0]} scale={[1.01, 0.08, 1.01]}>
        <meshStandardMaterial color="#be123c" roughness={0.4} />
      </mesh>

      {/* Panoramic tinted hull portholes along both port & starboard sides */}
      {[-5.2, -3.4, -1.6, 0.2, 2.0, 3.8].map((px) => (
        <mesh key={`ph-${px}`} position={[px, 0.85, 0]}>
          <boxGeometry args={[1.08, 0.34, 5.42]} />
          <meshStandardMaterial
            color="#0f172a"
            emissive={cabinEmissive}
            emissiveIntensity={cabinGlow * 0.7}
            metalness={0.85}
            roughness={0.12}
          />
        </mesh>
      ))}

      {/* Stern teak swim platform */}
      <mesh position={[-8.6, 0.18, 0]}>
        <boxGeometry args={[1.45, 0.22, 4.3]} />
        <meshStandardMaterial color="#9c754d" roughness={0.78} />
      </mesh>

      {/* Main Teak Promenade Deck Surface */}
      <mesh position={[-0.6, 1.72, 0]}>
        <boxGeometry args={[14.8, 0.12, 4.85]} />
        <meshStandardMaterial color="#b08962" roughness={0.76} />
      </mesh>
      {/* Foredeck Sunpad Cushion */}
      <mesh position={[5.6, 1.86, 0]}>
        <boxGeometry args={[2.2, 0.2, 2.1]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.78} />
      </mesh>

      {/* Main Deck Saloon Superstructure + Wrap-Around Panoramic Glass */}
      <mesh position={[-1.4, 2.52, 0]} castShadow>
        <boxGeometry args={[9.8, 1.5, 4.28]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.12} />
      </mesh>
      <mesh position={[-1.35, 2.56, 0]}>
        <boxGeometry args={[8.9, 0.82, 4.36]} />
        <meshStandardMaterial
          color="#0f172a"
          emissive={cabinEmissive}
          emissiveIntensity={cabinGlow}
          metalness={0.86}
          roughness={0.1}
        />
      </mesh>
      {/* Aft shaded overhang deck roof */}
      <mesh position={[-6.4, 3.24, 0]}>
        <boxGeometry args={[2.6, 0.14, 4.2]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      {[-1.75, 1.75].map((pz) => (
        <mesh key={`st-${pz}`} position={[-7.35, 2.48, pz]}>
          <cylinderGeometry args={[0.065, 0.065, 1.5, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}

      {/* Upper Wheelhouse / Captain's Bridge + Raked Tinted Windshield */}
      <mesh position={[0.4, 3.92, 0]} castShadow>
        <boxGeometry args={[5.8, 1.32, 3.62]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
      </mesh>
      {/* Front sloped dark bridge glass */}
      <mesh position={[3.35, 3.98, 0]} rotation={[0, 0, 0.34]}>
        <boxGeometry args={[0.24, 1.0, 3.32]} />
        <meshStandardMaterial
          color="#0f172a"
          emissive={cabinEmissive}
          emissiveIntensity={cabinGlow * 0.55}
          metalness={0.88}
          roughness={0.08}
        />
      </mesh>
      {/* Side bridge windows */}
      <mesh position={[0.5, 3.98, 0]}>
        <boxGeometry args={[4.8, 0.62, 3.7]} />
        <meshStandardMaterial
          color="#0f172a"
          emissive={cabinEmissive}
          emissiveIntensity={cabinGlow * 0.8}
          metalness={0.85}
          roughness={0.1}
        />
      </mesh>

      {/* Upper Sundeck / Flybridge Canopy + Loungers + Slim Railings */}
      <mesh position={[-1.0, 4.62, 0]}>
        <boxGeometry args={[7.4, 0.14, 3.55]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
      </mesh>
      {[-3.4, -2.0].map((lx) =>
        [-0.9, 0.9].map((lz) => (
          <mesh key={`lg-${lx}-${lz}`} position={[lx, 3.4, lz]}>
            <boxGeometry args={[1.1, 0.22, 0.55]} />
            <meshStandardMaterial color="#0284c7" roughness={0.68} />
          </mesh>
        ))
      )}

      {/* Sleek Swept Radar Arch, Dual Exhaust Stacks, Sat Domes & Mast */}
      <mesh position={[-1.4, 5.45, 0]} rotation={[0, 0, 0.25]} castShadow>
        <boxGeometry args={[1.25, 1.65, 3.1]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      <mesh position={[-1.55, 5.55, 0]}>
        <boxGeometry args={[0.95, 0.36, 3.18]} />
        <meshStandardMaterial color="#0f2942" roughness={0.4} />
      </mesh>
      {/* Radar Sat Domes */}
      {[-0.85, 0.85].map((dz) => (
        <mesh key={`rd-${dz}`} position={[-1.1, 6.48, dz]}>
          <sphereGeometry args={[0.38, 12, 10]} />
          <meshStandardMaterial color="#ffffff" roughness={0.28} />
        </mesh>
      ))}
      {/* Central Navigation Mast & Warm Masthead Light */}
      <mesh position={[-0.9, 7.1, 0]}>
        <cylinderGeometry args={[0.045, 0.08, 1.8, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[-0.9, 8.05, 0]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={evening ? 3.2 : 0.6} />
      </mesh>
      {/* Port (Red) & Starboard (Green) Maritime Navigation Lights */}
      <mesh position={[2.6, 4.1, 1.88]}>
        <sphereGeometry args={[0.09, 8, 8]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={evening ? 3.0 : 0.9} />
      </mesh>
      <mesh position={[2.6, 4.1, -1.88]}>
        <sphereGeometry args={[0.09, 8, 8]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={evening ? 3.0 : 0.9} />
      </mesh>

      {/* Bow Pulpit Guardrail */}
      {[-1.55, 1.55].map((rz) => (
        <mesh key={`br-${rz}`} position={[5.6, 2.1, rz]} rotation={[0, rz > 0 ? 0.34 : -0.34, Math.PI / 2]}>
          <cylinderGeometry args={[0.026, 0.026, 5.2, 6]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.2} />
        </mesh>
      ))}

      {/* Dynamic GLSL Kelvin V-wake, animated bow spray plumes & drifting stern foam puffs */}
      <AnimatedShipWake />
    </group>
  );
};
