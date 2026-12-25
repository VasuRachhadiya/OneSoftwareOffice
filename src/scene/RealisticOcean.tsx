import React, { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GraphicsQuality } from '../types/office';
import type { LightingProfile } from '../utils/timeLighting';

interface RealisticOceanProps {
  lighting: LightingProfile;
  quality: GraphicsQuality;
  /** Z where the seawall ends and the dry sandy beach begins (e.g. -46.6) */
  beachStartZ: number;
  /** Mean sea level height Y (e.g. -0.72) */
  waterY: number;
  /** Actual world position of the visible sun/moon sphere so wave reflections align with it! */
  sunPos: [number, number, number];
}

/**
 * Exact elevation of the gently sloping sandy beach & submerged seabed.
 * Shared identically by the 3D beach mesh AND the GLSL water depth gradient
 * so waves lap smoothly over wet sand with ZERO hard slab ever covering water!
 */
function sampleBeachElevation(z: number, beachStartZ: number): number {
  const dist = Math.max(0, beachStartZ - z); // 0 at seawall, increases going North toward ocean
  if (dist < 22) {
    // Dry gentle sunlit sunbathing beach (-0.40 at seawall -> -0.56)
    return -0.40 - (dist / 22) * 0.16;
  }
  if (dist < 32) {
    // Smooth tidal wet-sand swash slope crossing sea level -0.72 right around dist ~27 (Z ~ -73.6)!
    const t = (dist - 22) / 10;
    return -0.56 - t * 0.44;
  }
  // Submerged sandy seafloor smoothly deepening into the bay
  const t = Math.min(1, (dist - 32) / 36);
  return -1.0 - t * 2.2;
}

/**
 * Real-world Coastal Beach Slope + Animated GLSL Ocean Shader:
 * - Zero flat sand slabs intersecting or hiding water waves
 * - True sloping golden beach → damp swash band → wet dark sand → submerged sandy seabed
 * - Real-world specular solar glitter road & horizon Fresnel reflections aligned to the ACTUAL sun position!
 * - Multi-directional non-grid ocean wave normals + organic rolling translucent whitewater surf foam
 */
export const RealisticOcean: React.FC<RealisticOceanProps> = ({
  lighting,
  quality,
  beachStartZ,
  waterY,
  sunPos,
}) => {
  const isEvening = lighting.effectiveMode === 'evening';
  const isGolden = lighting.effectiveMode === 'golden';

  // Sculpted 3D sloping beach & seabed geometry with vertex color moisture gradient
  const beachGeo = useMemo(() => {
    const width = 420;
    const depth = 64; // runs from beachStartZ (-46.6) North to -110.6 under the ocean!
    const geo = new THREE.PlaneGeometry(width, depth, 64, 48);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cDry = new THREE.Color('#ebd5a7');
    const cDamp = new THREE.Color('#caa974');
    const cWet = new THREE.Color('#8e754f');
    const cBed = new THREE.Color('#3b7c84');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i += 1) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i); // -depth/2 (far North) .. +depth/2 (seawall)
      const worldZ = beachStartZ - depth / 2 + lz;
      // Subtle organic coastline dune undulation
      const dune = Math.sin(lx * 0.04) * 0.06 + Math.sin(lx * 0.09 + 1.3) * 0.03;
      const shoreCurve = Math.sin(lx * 0.035) * 1.4 + Math.cos(lx * 0.075) * 0.6;
      const elev = sampleBeachElevation(worldZ + shoreCurve, beachStartZ) + (worldZ > beachStartZ - 18 ? dune : 0);
      pos.setY(i, elev);

      const relToWater = elev - waterY; // >0 dry, ~0 wet waterline, <0 submerged seabed
      if (relToWater > 0.16) {
        tmp.copy(cDry);
      } else if (relToWater > 0.04) {
        tmp.lerpColors(cDamp, cDry, (relToWater - 0.04) / 0.12);
      } else if (relToWater > -0.1) {
        tmp.lerpColors(cWet, cDamp, (relToWater + 0.1) / 0.14);
      } else {
        tmp.lerpColors(cBed, cWet, THREE.MathUtils.clamp((relToWater + 0.9) / 0.8, 0, 1));
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, [beachStartZ, waterY]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      uniforms: {
        uTime: { value: 0 },
        uBeachStartZ: { value: beachStartZ },
        uWaterY: { value: waterY },
        uShallow: { value: new THREE.Color('#28b9c6') },
        uMid: { value: new THREE.Color('#0284c7') },
        uDeep: { value: new THREE.Color('#08385f') },
        uSkyTop: { value: new THREE.Color('#2563eb') },
        uSkyMid: { value: new THREE.Color('#60a5fa') },
        uSkyHorizon: { value: new THREE.Color('#c4e7ff') },
        uSunColor: { value: new THREE.Color('#fffbeb') },
        uSunDir: { value: new THREE.Vector3(0.32, 0.34, -0.88).normalize() },
        uGlintPower: { value: 2.2 },
        uFoamAlpha: { value: 0.9 },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uBeachStartZ;
        varying vec3 vWorldPos;
        varying float vDepth;

        float approxBedY(float worldZ, float lx) {
          float sc = sin(lx * 0.035) * 1.4 + cos(lx * 0.075) * 0.6;
          float d = max(0.0, uBeachStartZ - (worldZ + sc));
          if (d < 22.0) return -0.40 - (d / 22.0) * 0.16;
          if (d < 32.0) return -0.56 - ((d - 22.0) / 10.0) * 0.44;
          return -1.0 - min(1.0, (d - 32.0) / 36.0) * 2.2;
        }

        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          float depth = max(0.0, wp.y - approxBedY(wp.z, wp.x));
          // Smooth swell amplitude damped near the wet sand edge so waves never snap harshly
          float amp = smoothstep(0.04, 1.25, depth);
          float w1 = sin(wp.x * 0.08 + wp.z * 0.19 + uTime * 1.15) * 0.16;
          float w2 = sin(-wp.x * 0.13 + wp.z * 0.25 + uTime * 0.92) * 0.10;
          float w3 = sin(wp.x * 0.24 - wp.z * 0.11 + uTime * 1.45) * 0.055;
          wp.y += (w1 + w2 + w3) * amp;
          vDepth = depth;
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uBeachStartZ;
        uniform float uWaterY;
        uniform vec3 uShallow;
        uniform vec3 uMid;
        uniform vec3 uDeep;
        uniform vec3 uSkyTop;
        uniform vec3 uSkyMid;
        uniform vec3 uSkyHorizon;
        uniform vec3 uSunColor;
        uniform vec3 uSunDir;
        uniform float uGlintPower;
        uniform float uFoamAlpha;
        varying vec3 vWorldPos;
        varying float vDepth;

        // 5 rotated non-axis-aligned wave octaves -> silky natural ocean surface, zero grid striping!
        float waveHeight(vec2 p, float t) {
          float h = 0.0;
          h += sin(dot(p, vec2(0.14, 0.24)) + t * 1.22) * 0.42;
          h += sin(dot(p, vec2(-0.22, 0.19)) + t * 0.96) * 0.30;
          h += sin(dot(p, vec2(0.41, -0.31)) + t * 1.65) * 0.16;
          h += sin(dot(p, vec2(-0.68, 0.54)) - t * 2.15) * 0.09;
          h += sin(dot(p, vec2(1.18, 0.92)) + t * 2.75) * 0.045;
          return h;
        }

        // Real sky-dome + soft drifting cloud reflection sampled along reflected view vector R
        vec3 sampleSkyReflection(vec3 R, float t) {
          float elev = clamp(R.y, 0.0, 1.0);
          vec3 sky = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.26, elev));
          sky = mix(sky, uSkyTop, smoothstep(0.24, 0.78, elev));
          // Drifting wispy soft cloud bands mirrored across the water surface
          vec2 cuv = R.xz / max(0.14, elev + 0.14);
          float c1 = sin(cuv.x * 1.15 - t * 0.045) * cos(cuv.y * 0.85 + 0.6);
          float c2 = sin(cuv.x * 2.3 + cuv.y * 1.7 - t * 0.06);
          float cloudMask = smoothstep(0.32, 0.82, c1 * 0.65 + c2 * 0.35) * (1.0 - smoothstep(0.55, 0.95, elev));
          sky = mix(sky, vec3(0.98, 0.99, 1.0), cloudMask * 0.38 * uFoamAlpha);
          return sky;
        }

        void main() {
          vec2 p = vWorldPos.xz;
          float sc = sin(p.x * 0.035) * 1.4 + cos(p.x * 0.075) * 0.6;
          float dFromWall = uBeachStartZ - (p.y + sc);
          float bedY = dFromWall < 22.0
            ? -0.40 - (dFromWall / 22.0) * 0.16
            : dFromWall < 32.0
              ? -0.56 - ((dFromWall - 22.0) / 10.0) * 0.44
              : -1.0 - min(1.0, (dFromWall - 32.0) / 36.0) * 2.2;

          // Subtle animated swash run-up pushing translucent sheet water up onto wet sand
          float swashPush = (sin(p.x * 0.12 + uTime * 1.05) * 0.035 + sin(uTime * 1.35 + p.x * 0.05) * 0.045);
          float depth = (uWaterY + swashPush) - bedY;
          if (depth < 0.0) discard;

          // Crisp analytical normal from rotated wave octaves
          float eps = 0.24;
          float h0 = waveHeight(p, uTime);
          float hx = waveHeight(p + vec2(eps, 0.0), uTime);
          float hz = waveHeight(p + vec2(0.0, eps), uTime);
          vec3 N = normalize(vec3(-(hx - h0) * 0.95, 1.0, -(hz - h0) * 0.95));

          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 R = reflect(-V, N);

          // Real-world Schlick Fresnel reflecting exact sky dome, horizon haze & drifting clouds
          float ndotv = clamp(dot(N, V), 0.0, 1.0);
          float fresnel = 0.04 + 0.96 * pow(1.0 - ndotv, 3.6);
          vec3 skyRefl = sampleSkyReflection(R, uTime);

          // Natural Beer-Lambert shallow-to-deep ocean absorption + subtle shallow sun caustics shimmer
          vec3 waterCol = mix(uShallow, uMid, smoothstep(0.05, 0.95, depth));
          waterCol = mix(waterCol, uDeep, smoothstep(0.85, 2.8, depth));
          float caustic = pow(max(0.0, sin(dot(p, vec2(0.95, 0.72)) + uTime * 1.8) * sin(dot(p, vec2(-0.78, 1.12)) - uTime * 1.4)), 3.0);
          waterCol += uShallow * caustic * 0.34 * (1.0 - smoothstep(0.25, 1.15, depth));

          vec3 col = mix(waterCol, skyRefl, clamp(fresnel * 0.78 + 0.05, 0.0, 0.86));

          // Real-world parallel-ray directional sun reflection & stretched shimmering glitter road!
          vec3 L = normalize(uSunDir);
          vec3 H = normalize(L + V);
          float ndoth = max(dot(N, H), 0.0);
          float sunReflAlign = max(dot(R, L), 0.0);
          float sunBroad = pow(sunReflAlign, 10.0) * 0.28 * uGlintPower;
          float sunPath = pow(ndoth, 36.0) * 0.55 * uGlintPower;
          float sunGlint = pow(ndoth, 180.0) * 1.65 * uGlintPower;
          float sunSpark = pow(ndoth, 640.0) * 3.1 * uGlintPower;
          col += uSunColor * (sunBroad + sunPath + sunGlint + sunSpark);

          // Subtle natural whitecap shimmer on taller offshore wave crests
          float crest = smoothstep(0.68, 0.98, h0) * smoothstep(0.45, 1.5, depth);
          col = mix(col, vec3(0.95, 0.99, 1.0), crest * 0.22 * uFoamAlpha);

          // Layered lacy organic shoreline surf & receding whitewater foam bands
          float noise = sin(p.x * 0.26 + p.y * 0.18 + uTime * 0.8) * 0.5 + 0.5;
          float shoreLip = (1.0 - smoothstep(0.0, 0.16, depth)) * (0.65 + 0.35 * noise) * uFoamAlpha;
          float rollerWave = smoothstep(0.76, 0.96, sin(depth * 14.0 + uTime * 2.3 + sin(p.x * 0.11) * 1.5))
            * smoothstep(0.03, 0.12, depth) * (1.0 - smoothstep(0.28, 0.82, depth))
            * (0.5 + 0.5 * noise) * 0.78 * uFoamAlpha;
          float foam = clamp(shoreLip + rollerWave, 0.0, 0.92);
          col = mix(col, vec3(0.95, 0.98, 1.0), foam);

          float alpha = smoothstep(0.0, 0.22, depth);
          alpha = mix(alpha, 0.98, smoothstep(0.25, 1.0, depth));
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  material.uniforms.uBeachStartZ.value = beachStartZ;
  material.uniforms.uWaterY.value = waterY;
  // Use true parallel sun/moon direction matching azimuth of visible sun sphere,
  // with realistic optical grazing elevation for visible sparkling reflections across the sea!
  material.uniforms.uSunDir.value
    .set(sunPos[0], Math.max(24, sunPos[1] * 0.42), sunPos[2])
    .normalize();
  material.uniforms.uSkyTop.value.set(lighting.skyTop);
  material.uniforms.uSkyMid.value.set(lighting.skyMid);
  material.uniforms.uSkyHorizon.value.set(lighting.skyHorizon);

  if (isEvening) {
    material.uniforms.uShallow.value.set('#145a73');
    material.uniforms.uMid.value.set('#0b2c4f');
    material.uniforms.uDeep.value.set('#061529');
    material.uniforms.uSunColor.value.set('#e2e8f0');
    material.uniforms.uGlintPower.value = 1.1;
    material.uniforms.uFoamAlpha.value = 0.48;
  } else if (isGolden) {
    material.uniforms.uShallow.value.set('#22989e');
    material.uniforms.uMid.value.set('#145d82');
    material.uniforms.uDeep.value.set('#0c2f4d');
    material.uniforms.uSunColor.value.set('#fde68a');
    material.uniforms.uGlintPower.value = 2.4;
    material.uniforms.uFoamAlpha.value = 0.8;
  } else {
    material.uniforms.uShallow.value.set('#27c1ce');
    material.uniforms.uMid.value.set('#0284c7');
    material.uniforms.uDeep.value.set('#083961');
    material.uniforms.uSunColor.value.set('#fffbe6');
    material.uniforms.uGlintPower.value = 2.05;
    material.uniforms.uFoamAlpha.value = 0.9;
  }

  useFrame((_, delta) => {
    if (quality === 'performance') return;
    material.uniforms.uTime.value += Math.min(delta, 0.05);
  });

  const segs = quality === 'performance' ? 28 : 68;

  return (
    <group>
      {/* True gently sloping 3D golden sandy beach descending seamlessly beneath sea level */}
      <mesh
        geometry={beachGeo}
        position={[0, 0, beachStartZ - 32]}
        receiveShadow
      >
        <meshStandardMaterial vertexColors roughness={0.94} metalness={0.02} />
      </mesh>

      {/* Main animated GLSL coastal ocean plane covering Z = -58..-318 over the submerged slope & grand ship loop */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, waterY, beachStartZ - 134]}
        material={material}
      >
        <planeGeometry args={[580, 260, segs, segs]} />
      </mesh>
    </group>
  );
};
