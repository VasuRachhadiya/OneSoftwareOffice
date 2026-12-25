import React, { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GraphicsQuality } from '../types/office';
import type { LightingProfile } from '../utils/timeLighting';

interface RealisticOceanProps {
  lighting: LightingProfile;
  quality: GraphicsQuality;
  shoreZ: number;
  baseY: number;
}

/**
 * Natural GLSL Coastal Ocean Shader:
 * - Subtle rolling multi-directional swells (vertex + fragment wave normals)
 * - Natural depth gradient (shallow translucent turquoise near beach → cerulean → deep sapphire horizon)
 * - Fresnel sky reflection + sparkling specular sun glints reflecting current time-of-day
 * - Organic curved animated whitewater surf foam lapping up the wet beach sand!
 */
export const RealisticOcean: React.FC<RealisticOceanProps> = ({ lighting, quality, shoreZ, baseY }) => {
  const isEvening = lighting.effectiveMode === 'evening';
  const isGolden = lighting.effectiveMode === 'golden';

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uShoreZ: { value: shoreZ },
        uShallow: { value: new THREE.Color('#2cbec9') },
        uMid: { value: new THREE.Color('#0284c7') },
        uDeep: { value: new THREE.Color('#0b4168') },
        uSkyHorizon: { value: new THREE.Color('#bae6fd') },
        uSunColor: { value: new THREE.Color('#fffbeb') },
        uSunDir: { value: new THREE.Vector3(0.32, 0.42, -0.84).normalize() },
        uFoamAlpha: { value: 0.85 },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uShoreZ;
        varying vec3 vWorldPos;
        varying float vWaveH;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          float dist = max(0.0, uShoreZ - wp.z);
          float damp = smoothstep(0.0, 12.0, dist);
          float w1 = sin(wp.x * 0.11 + wp.z * 0.24 + uTime * 1.15) * 0.14;
          float w2 = sin(wp.x * 0.21 - wp.z * 0.16 + uTime * 0.85) * 0.08;
          float w3 = sin(wp.z * 0.42 + uTime * 1.5) * 0.06;
          float h = (w1 + w2 + w3) * damp;
          wp.y += h;
          vWaveH = h;
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uShoreZ;
        uniform vec3 uShallow;
        uniform vec3 uMid;
        uniform vec3 uDeep;
        uniform vec3 uSkyHorizon;
        uniform vec3 uSunColor;
        uniform vec3 uSunDir;
        uniform float uFoamAlpha;
        varying vec3 vWorldPos;
        varying float vWaveH;

        float waveHeight(vec2 p, float t) {
          float a = sin(p.x * 0.18 + p.y * 0.34 + t * 1.25) * 0.5;
          float b = sin(p.x * 0.31 - p.y * 0.22 + t * 0.92) * 0.35;
          float c = sin(p.x * 0.58 + p.y * 0.62 - t * 1.7) * 0.18;
          float d = sin(p.x * 1.12 - p.y * 0.95 + t * 2.15) * 0.09;
          return a + b + c + d;
        }

        void main() {
          vec2 p = vWorldPos.xz;
          float distFromShore = uShoreZ - p.y;

          // Organic shoreline curve
          float shoreCurve = sin(p.x * 0.055) * 1.8 + sin(p.x * 0.13 + 1.2) * 0.7;
          float dShore = distFromShore + shoreCurve;

          // Discard dry sand edge cleanly with feathered transition
          if (dShore < -1.5) discard;

          // Compute crisp analytical normal from multi-octave ripples
          float eps = 0.28;
          float h0 = waveHeight(p, uTime);
          float hx = waveHeight(p + vec2(eps, 0.0), uTime);
          float hz = waveHeight(p + vec2(0.0, eps), uTime);
          vec3 N = normalize(vec3(-(hx - h0) * 0.95, 1.0, -(hz - h0) * 0.95));

          vec3 V = normalize(cameraPosition - vWorldPos);
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);

          // Natural depth color gradient
          vec3 waterCol = mix(uShallow, uMid, smoothstep(0.0, 26.0, dShore));
          waterCol = mix(waterCol, uDeep, smoothstep(22.0, 115.0, dShore));

          // Blend Fresnel sky reflection
          vec3 col = mix(waterCol, uSkyHorizon, clamp(fresnel * 0.58 + 0.06, 0.0, 0.72));

          // Sparkling specular sun / moon glint path
          vec3 H = normalize(uSunDir + V);
          float specBroad = pow(max(dot(N, H), 0.0), 48.0) * 0.55;
          float specSparkle = pow(max(dot(N, H), 0.0), 220.0) * 1.45;
          col += uSunColor * (specBroad + specSparkle);

          // Soft organic white crest sparkles on choppy swells
          float chop = smoothstep(0.75, 1.08, h0);
          col = mix(col, vec3(0.92, 0.97, 1.0), chop * 0.18 * uFoamAlpha);

          // Rolling layered surf foam lines right near beach shore
          float surfRun = sin(p.x * 0.14 + uTime * 1.1) * 0.8 + sin(dShore * 1.1 + uTime * 2.1) * 0.55;
          float foamEdge = (1.0 - smoothstep(-0.2, 2.8, dShore + surfRun * 0.6)) * uFoamAlpha;
          float waveBand2 = smoothstep(0.72, 0.96, sin(dShore * 0.68 + uTime * 1.85 + sin(p.x * 0.09) * 1.4)) *
            (1.0 - smoothstep(2.0, 16.0, dShore)) * 0.65 * uFoamAlpha;
          float foam = clamp(foamEdge + waveBand2, 0.0, 0.92);
          col = mix(col, vec3(0.94, 0.98, 1.0), foam);

          float alpha = smoothstep(-1.4, 2.4, dShore);
          alpha = mix(alpha, 1.0, smoothstep(4.0, 18.0, dShore));
          gl_FragColor = vec4(col, alpha * 0.96);
        }
      `,
    });
  }, []);

  // Update palette smoothly per lighting mode
  material.uniforms.uShoreZ.value = shoreZ;
  if (isEvening) {
    material.uniforms.uShallow.value.set('#0f4c64');
    material.uniforms.uMid.value.set('#0b2c4f');
    material.uniforms.uDeep.value.set('#07192f');
    material.uniforms.uSkyHorizon.value.set('#1e3a5f');
    material.uniforms.uSunColor.value.set('#cbd5e1');
    material.uniforms.uSunDir.value.set(-0.42, 0.34, -0.84).normalize();
    material.uniforms.uFoamAlpha.value = 0.42;
  } else if (isGolden) {
    material.uniforms.uShallow.value.set('#22959c');
    material.uniforms.uMid.value.set('#145d82');
    material.uniforms.uDeep.value.set('#0e3252');
    material.uniforms.uSkyHorizon.value.set('#f5c39b');
    material.uniforms.uSunColor.value.set('#fde68a');
    material.uniforms.uSunDir.value.set(0.24, 0.16, -0.95).normalize();
    material.uniforms.uFoamAlpha.value = 0.78;
  } else {
    material.uniforms.uShallow.value.set('#26b9c7');
    material.uniforms.uMid.value.set('#0284c7');
    material.uniforms.uDeep.value.set('#0b426a');
    material.uniforms.uSkyHorizon.value.set('#c4e7ff');
    material.uniforms.uSunColor.value.set('#fffbeb');
    material.uniforms.uSunDir.value.set(0.34, 0.46, -0.82).normalize();
    material.uniforms.uFoamAlpha.value = 0.88;
  }

  useFrame((_, delta) => {
    if (quality === 'performance') return;
    material.uniforms.uTime.value += Math.min(delta, 0.05);
  });

  const segs = quality === 'performance' ? 24 : 56;

  return (
    <group>
      {/* Subtle darkened wet tidal sand band hugging the waterline beneath the transparent surf */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, baseY - 0.02, shoreZ - 2.4]}>
        <planeGeometry args={[420, 12]} />
        <meshStandardMaterial color="#b39a6e" roughness={0.55} metalness={0.08} />
      </mesh>
      {/* Main animated GLSL coastal ocean plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, baseY + 0.02, shoreZ - 92]}
        material={material}
      >
        <planeGeometry args={[440, 190, segs, segs]} />
      </mesh>
    </group>
  );
};
