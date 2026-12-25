import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface WorldOceanCruiseShipProps {
  evening: boolean;
  waterY: number;
  quality: 'performance' | 'balanced' | 'ultra';
}

const LOOP_RX = 132;
const LOOP_RZ = 52;
const LOOP_CENTER_Z = -158;
const SHIP_SPEED = 4.9; // majestic slow serene cruise speed (~123s full 264m×104m loop!)
const TRAIL_SAMPLES = 44;
const WAKE_HALF_START = 1.9;
const WAKE_HALF_END = 10.5;
const PUFF_COUNT = 26;

/** Sculpted raked-bow luxury ship hull (+X bow, -X stern) */
function createShipHullGeo(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-8.8, -2.55);
  s.lineTo(-8.8, 2.55);
  s.lineTo(1.8, 2.88);
  s.quadraticCurveTo(6.9, 2.75, 10.0, 0);
  s.quadraticCurveTo(6.9, -2.75, 1.8, -2.88);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 2.05,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.16,
    bevelThickness: 0.18,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

/** Sample exact world position, heading & port normal along the giant ellipse loop */
function sampleLoop(angle: number) {
  const x = Math.cos(angle) * LOOP_RX;
  const z = LOOP_CENTER_Z + Math.sin(angle) * LOOP_RZ;
  const vx = -Math.sin(angle) * LOOP_RX;
  const vz = Math.cos(angle) * LOOP_RZ;
  const len = Math.max(0.001, Math.hypot(vx, vz));
  const tx = vx / len;
  const tz = vz / len;
  // Perpendicular left/port normal on XZ plane
  const nx = -tz;
  const nz = tx;
  const rotY = Math.atan2(-tz, tx);
  return { x, z, tx, tz, nx, nz, rotY, speedScale: len };
}

/**
 * Self-contained Grand Luxury Coastal Cruise Ship + WORLD-SPACE Curved Wake Ribbon:
 * - Huge slow serene 264m × 104m round-trip voyage at constant speed (NEVER disappears/teleports!)
 * - Curved world-space GLSL Kelvin V-wake ribbon ALWAYS flat on sea level (never dips under waves or swings stiffly!)
 * - World-space drifting stern whitewater foam puffs + animated bow spray plumes!
 * - Rich nautical details: wrap-around railings, twin lifeboats on davits, upper infinity pool,
 *   panoramic glass decks, dual exhaust funnels, radar domes, evening string & nav lights!
 */
export const WorldOceanCruiseShip: React.FC<WorldOceanCruiseShipProps> = ({
  evening,
  waterY,
  quality,
}) => {
  const shipRef = useRef<THREE.Group>(null);
  const sprayRef = useRef<THREE.Group>(null);
  const puffsRef = useRef<THREE.Group>(null);
  const angleRef = useRef(0.35);

  const hullGeo = useMemo(() => createShipHullGeo(), []);

  // Pre-seed curved history ribbon backwards along the actual ocean loop so wake looks gorgeous on frame 1!
  const trailRef = useRef<Array<{ x: number; z: number; nx: number; nz: number }>>([]);
  if (trailRef.current.length === 0) {
    for (let i = 0; i < TRAIL_SAMPLES; i += 1) {
      const a = angleRef.current - i * 0.014;
      const p = sampleLoop(a);
      trailRef.current.push({ x: p.x - p.tx * 7.8, z: p.z - p.tz * 7.8, nx: p.nx, nz: p.nz });
    }
  }

  // Dynamic world-space flat ribbon geometry recording the ship's REAL curved stern wake path
  const wakeGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(TRAIL_SAMPLES * 2 * 3);
    const uvs = new Float32Array(TRAIL_SAMPLES * 2 * 2);
    const indices: number[] = [];

    for (let i = 0; i < TRAIL_SAMPLES; i += 1) {
      const v = i / (TRAIL_SAMPLES - 1); // 0 right at stern -> 1 far behind along past path!
      uvs[i * 4] = 0;
      uvs[i * 4 + 1] = v;
      uvs[i * 4 + 2] = 1;
      uvs[i * 4 + 3] = v;
      if (i < TRAIL_SAMPLES - 1) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, c, b, b, c, d);
      }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }, []);

  const wakeMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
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
          // vUv.y = 0 at STERN, 1.0 far AFT along real curved wake!
          // vUv.x = 0 port edge .. 0.5 center .. 1.0 starboard edge
          float dist = vUv.y;
          float lat = abs(vUv.x - 0.5) * 2.0; // 0 center .. 1 edge

          float wave1 = sin(dist * 34.0 - uTime * 4.4 + lat * 7.5) * 0.5 + 0.5;
          float wave2 = sin(dist * 58.0 - uTime * 6.2 - lat * 12.0) * 0.5 + 0.5;
          float chop = mix(wave1, wave2, 0.45);

          // Twin curved Kelvin V-arms tracking outward along the real ribbon edges
          float armPos = 0.22 + dist * 0.54;
          float kelvinArm = exp(-pow((lat - armPos) * 8.5, 2.0)) * (0.68 + 0.32 * chop);
          float secondaryArm = exp(-pow((lat - (armPos + 0.16)) * 11.0, 2.0)) * 0.36 * wave2;

          // Aerated churning twin-propeller center whitewater & turquoise trail
          float propWidth = 0.24 + dist * 0.26;
          float centerFoam = exp(-pow(lat / propWidth, 2.0)) * (0.65 + 0.35 * chop);
          float turquoise = exp(-pow(lat / (propWidth * 1.45), 1.8)) * 0.55;

          float fadeTail = pow(1.0 - dist, 1.25);
          float fadeStart = smoothstep(0.0, 0.04, dist);
          float fadeEdge = 1.0 - smoothstep(0.82, 1.0, lat);

          float foam = clamp((kelvinArm + secondaryArm + centerFoam) * fadeTail * fadeStart * fadeEdge, 0.0, 0.92);
          float alpha = clamp((foam + turquoise * fadeTail * fadeEdge * 0.48), 0.0, 0.94);
          if (alpha < 0.01) discard;

          vec3 col = mix(vec3(0.24, 0.84, 0.92), vec3(0.97, 0.99, 1.0), smoothstep(0.16, 0.68, foam));
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  const trailTimerRef = useRef(0);
  const wakeY = waterY + 0.08;
  const cabinGlow = evening ? 1.55 : 0.12;
  const cabinEmissive = evening ? '#fde68a' : '#000000';

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    wakeMat.uniforms.uTime.value = t;

    if (quality !== 'performance') {
      // Constant uniform linear cruise speed around the entire ellipse!
      const cur = sampleLoop(angleRef.current);
      angleRef.current += (SHIP_SPEED * dt) / cur.speedScale;
    }

    const p = sampleLoop(angleRef.current);
    const sternX = p.x - p.tx * 7.8;
    const sternZ = p.z - p.tz * 7.8;

    // 1. Update ship position, smooth tangent heading & subtle wave bobbing (independent of wake!)
    if (shipRef.current) {
      shipRef.current.position.set(p.x, waterY + Math.sin(t * 1.1) * 0.075, p.z);
      shipRef.current.rotation.y = p.rotY;
      shipRef.current.rotation.x = Math.sin(angleRef.current) * 0.018 + Math.cos(t * 0.9) * 0.012;
      shipRef.current.rotation.z = Math.sin(t * 0.78) * 0.008;
    }

    // 2. Push new curved world-space wake sample cleanly behind stern (keeps wake ALWAYS flat on ocean!)
    trailTimerRef.current += dt;
    if (trailTimerRef.current >= 0.24 || quality === 'performance') {
      trailTimerRef.current = 0;
      trailRef.current.pop();
      trailRef.current.unshift({ x: sternX, z: sternZ, nx: p.nx, nz: p.nz });
    } else {
      trailRef.current[0] = { x: sternX, z: sternZ, nx: p.nx, nz: p.nz };
    }

    // Rebuild flat world-space ribbon vertices directly on waterY + 0.08
    const posAttr = wakeGeo.attributes.position as THREE.BufferAttribute;
    const trail = trailRef.current;
    for (let i = 0; i < TRAIL_SAMPLES; i += 1) {
      const s = trail[i];
      const frac = i / (TRAIL_SAMPLES - 1);
      const hw = THREE.MathUtils.lerp(WAKE_HALF_START, WAKE_HALF_END, Math.pow(frac, 0.85));
      posAttr.setXYZ(i * 2, s.x - s.nx * hw, wakeY, s.z - s.nz * hw);
      posAttr.setXYZ(i * 2 + 1, s.x + s.nx * hw, wakeY, s.z + s.nz * hw);
    }
    posAttr.needsUpdate = true;

    // 3. Animate world-space drifting expanding foam puffs along the curved wake path!
    if (puffsRef.current) {
      puffsRef.current.children.forEach((child, idx) => {
        const phase = (t * 0.2 + idx / PUFF_COUNT) % 1;
        const sampleIdx = Math.min(TRAIL_SAMPLES - 1, Math.floor(phase * (TRAIL_SAMPLES - 1)));
        const s = trail[sampleIdx];
        const side = idx % 2 === 0 ? 1 : -1;
        const spread = side * (0.45 + phase * 3.8);
        const sc = 0.72 + phase * 2.15;
        child.position.set(s.x + s.nx * spread, wakeY + 0.02, s.z + s.nz * spread);
        child.scale.set(sc * 1.15, 0.14, sc);
        const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - phase) * (1 - phase) * 0.48;
      });
    }

    // 4. Pulse delicate bow spray mist plumes right at the raked bow waterline
    if (sprayRef.current) {
      sprayRef.current.children.forEach((plume, idx) => {
        const pulse = 0.8 + Math.sin(t * 6.5 + idx * 1.8) * 0.24;
        plume.scale.set(1.0 + Math.sin(t * 5.2 + idx) * 0.14, pulse, pulse);
      });
    }
  });

  const init = sampleLoop(angleRef.current);

  return (
    <group>
      {/* ---- FLAT WORLD-SPACE CURVED WAKE RIBBON (never tilts underwater or swings sideways!) ---- */}
      <mesh geometry={wakeGeo} material={wakeMat} frustumCulled={false} />

      {/* ---- WORLD-SPACE DRIFTING STERN WHITEWATER FOAM PUFFS ---- */}
      <group ref={puffsRef}>
        {Array.from({ length: PUFF_COUNT }).map((_, i) => (
          <mesh key={i} position={[init.x, wakeY + 0.02, init.z]}>
            <sphereGeometry args={[0.72, 8, 6]} />
            <meshBasicMaterial color="#f0f9ff" transparent opacity={0.35} depthWrite={false} />
          </mesh>
        ))}
      </group>

      {/* ---- HIGH-CRAFT LUXURY COASTAL CRUISE SHIP ---- */}
      <group ref={shipRef} position={[init.x, waterY, init.z]} rotation={[0, init.rotY, 0]}>
        {/* White flared upper hull */}
        <mesh geometry={hullGeo} position={[0, 0.78, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#f8fafc" roughness={0.28} metalness={0.14} />
        </mesh>
        {/* Classic navy lower hull */}
        <mesh geometry={hullGeo} position={[0, 0.2, 0]} scale={[1.006, 0.44, 1.006]}>
          <meshStandardMaterial color="#0b2540" roughness={0.34} metalness={0.22} />
        </mesh>
        {/* Crimson maritime anti-fouling boot stripe */}
        <mesh geometry={hullGeo} position={[0, -0.02, 0]} scale={[1.012, 0.08, 1.012]}>
          <meshStandardMaterial color="#be123c" roughness={0.4} />
        </mesh>

        {/* Bow anchor hawseholes & subtle dark anchors */}
        {[-1.55, 1.55].map((az) => (
          <mesh key={`anc-${az}`} position={[7.4, 0.78, az]}>
            <boxGeometry args={[0.42, 0.34, 0.14]} />
            <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.3} />
          </mesh>
        ))}

        {/* Panoramic tinted hull portholes along port & starboard */}
        {[-5.8, -4.0, -2.2, -0.4, 1.4, 3.2, 5.0].map((px) => (
          <mesh key={`ph-${px}`} position={[px, 0.92, 0]}>
            <boxGeometry args={[1.18, 0.38, 5.82]} />
            <meshStandardMaterial
              color="#0f172a"
              emissive={cabinEmissive}
              emissiveIntensity={cabinGlow * 0.7}
              metalness={0.85}
              roughness={0.12}
            />
          </mesh>
        ))}

        {/* Stern teak swim platform & twin boarding steps */}
        <mesh position={[-9.2, 0.2, 0]}>
          <boxGeometry args={[1.6, 0.22, 4.7]} />
          <meshStandardMaterial color="#9c754d" roughness={0.78} />
        </mesh>

        {/* Main Teak Promenade Deck + Foredeck Sunpad */}
        <mesh position={[-0.5, 1.82, 0]}>
          <boxGeometry args={[16.2, 0.12, 5.2]} />
          <meshStandardMaterial color="#b08962" roughness={0.76} />
        </mesh>
        <mesh position={[6.1, 1.96, 0]}>
          <boxGeometry args={[2.4, 0.22, 2.3]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.78} />
        </mesh>

        {/* Main Deck Saloon + Wrap-Around Panoramic Glass */}
        <mesh position={[-1.4, 2.66, 0]} castShadow>
          <boxGeometry args={[10.8, 1.56, 4.62]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.12} />
        </mesh>
        <mesh position={[-1.35, 2.7, 0]}>
          <boxGeometry args={[9.8, 0.88, 4.72]} />
          <meshStandardMaterial
            color="#0f172a"
            emissive={cabinEmissive}
            emissiveIntensity={cabinGlow}
            metalness={0.86}
            roughness={0.1}
          />
        </mesh>

        {/* Twin Orange/White Lifeboats mounted on side davits! */}
        {[-2.48, 2.48].map((lz) => (
          <group key={`lb-${lz}`} position={[-3.2, 2.18, lz]}>
            <mesh scale={[1.4, 0.55, 0.55]}>
              <sphereGeometry args={[0.72, 10, 8]} />
              <meshStandardMaterial color="#f97316" roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.24, 0]} scale={[1.2, 0.25, 0.45]}>
              <sphereGeometry args={[0.68, 8, 6]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.35} />
            </mesh>
          </group>
        ))}

        {/* Aft Shaded Deck Overhang + Upper Sundeck Infinity Pool! */}
        <mesh position={[-6.8, 3.42, 0]}>
          <boxGeometry args={[3.2, 0.14, 4.5]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        {/* Glowing turquoise upper infinity pool inlaid in aft deck */}
        <mesh position={[-7.0, 1.9, 0]}>
          <boxGeometry args={[2.2, 0.12, 2.4]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
        </mesh>
        <mesh position={[-7.0, 1.98, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.95, 2.15]} />
          <meshStandardMaterial color="#22d3ee" emissive="#0ea5e9" emissiveIntensity={0.45} roughness={0.08} metalness={0.3} />
        </mesh>
        {[-1.95, 1.95].map((pz) => (
          <mesh key={`st-${pz}`} position={[-7.85, 2.6, pz]}>
            <cylinderGeometry args={[0.07, 0.07, 1.56, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
          </mesh>
        ))}

        {/* Wrap-Around Stainless Steel Upper Deck Guardrails */}
        {[-2.18, 2.18].map((rz) => (
          <mesh key={`rail-${rz}`} position={[-1.4, 3.82, rz]}>
            <boxGeometry args={[10.4, 0.06, 0.06]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.2} />
          </mesh>
        ))}

        {/* Upper Captain's Wheelhouse Bridge + Raked Glass */}
        <mesh position={[0.45, 4.14, 0]} castShadow>
          <boxGeometry args={[6.4, 1.38, 3.9]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
        </mesh>
        <mesh position={[3.68, 4.18, 0]} rotation={[0, 0, 0.34]}>
          <boxGeometry args={[0.24, 1.06, 3.56]} />
          <meshStandardMaterial
            color="#0f172a"
            emissive={cabinEmissive}
            emissiveIntensity={cabinGlow * 0.6}
            metalness={0.88}
            roughness={0.08}
          />
        </mesh>
        <mesh position={[0.55, 4.2, 0]}>
          <boxGeometry args={[5.2, 0.66, 3.98]} />
          <meshStandardMaterial
            color="#0f172a"
            emissive={cabinEmissive}
            emissiveIntensity={cabinGlow * 0.85}
            metalness={0.85}
            roughness={0.1}
          />
        </mesh>

        {/* Flybridge Canopy + Sun Loungers */}
        <mesh position={[-1.1, 4.9, 0]}>
          <boxGeometry args={[8.2, 0.14, 3.82]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
        </mesh>
        {[-4.0, -2.5, -1.0].map((lx) =>
          [-1.05, 1.05].map((lz) => (
            <mesh key={`lg-${lx}-${lz}`} position={[lx, 3.58, lz]}>
              <boxGeometry args={[1.15, 0.22, 0.56]} />
              <meshStandardMaterial color="#0284c7" roughness={0.68} />
            </mesh>
          ))
        )}

        {/* Dual Angled Maritime Funnels, Radar Arch, Sat Domes & Mast */}
        {[-0.95, 0.95].map((fz) => (
          <group key={`fn-${fz}`} position={[-1.65, 5.75, fz]} rotation={[0, 0, 0.24]}>
            <mesh castShadow><boxGeometry args={[1.2, 1.75, 0.72]} /><meshStandardMaterial color="#0b2540" roughness={0.38} /></mesh>
            <mesh position={[0, 0.6, 0]}><boxGeometry args={[1.24, 0.34, 0.76]} /><meshStandardMaterial color="#f8fafc" roughness={0.35} /></mesh>
            <mesh position={[0, 0.9, 0]}><boxGeometry args={[0.92, 0.18, 0.54]} /><meshStandardMaterial color="#be123c" roughness={0.4} /></mesh>
          </group>
        ))}
        {[-0.95, 0.95].map((dz) => (
          <mesh key={`rd-${dz}`} position={[-0.2, 5.45, dz]}>
            <sphereGeometry args={[0.42, 12, 10]} />
            <meshStandardMaterial color="#ffffff" roughness={0.28} />
          </mesh>
        ))}
        <mesh position={[0.4, 6.25, 0]}>
          <cylinderGeometry args={[0.05, 0.09, 2.2, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0.4, 7.42, 0]}>
          <sphereGeometry args={[0.11, 8, 8]} />
          <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={evening ? 3.2 : 0.7} />
        </mesh>
        {/* Port (Red) & Starboard (Green) Maritime Navigation Lights */}
        <mesh position={[2.8, 4.35, 2.04]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={evening ? 3.2 : 0.9} />
        </mesh>
        <mesh position={[2.8, 4.35, -2.04]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={evening ? 3.2 : 0.9} />
        </mesh>

        {/* Warm evening promenade deck strip accent lights */}
        {evening && [-1.8, 1.8].map((sz) => (
          <mesh key={`gl-${sz}`} position={[-1.4, 3.45, sz * 1.24]}>
            <boxGeometry args={[9.6, 0.06, 0.06]} />
            <meshStandardMaterial color="#fde68a" emissive="#fbbf24" emissiveIntensity={1.8} />
          </mesh>
        ))}

        {/* Dynamic bow spray mist plumes right at the raked bow waterline */}
        <group ref={sprayRef}>
          {[-1.7, 1.7].map((sz, i) => (
            <mesh key={i} position={[8.0, 0.42, sz]} rotation={[sz > 0 ? 0.42 : -0.42, 0, 0.25]}>
              <sphereGeometry args={[0.68, 8, 6]} />
              <meshBasicMaterial color="#f0f9ff" transparent opacity={0.5} depthWrite={false} />
            </mesh>
          ))}
          {[-2.4, 2.4].map((sz, i) => (
            <mesh key={`s2-${i}`} position={[6.1, 0.3, sz]} rotation={[sz > 0 ? 0.52 : -0.52, 0, 0.2]}>
              <sphereGeometry args={[0.56, 8, 6]} />
              <meshBasicMaterial color="#e0f2fe" transparent opacity={0.38} depthWrite={false} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};
