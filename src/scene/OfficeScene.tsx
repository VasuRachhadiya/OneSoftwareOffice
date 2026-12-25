import React, { useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { useOfficeStore } from '../store/useOfficeStore';
import { getLightingProfile } from '../utils/timeLighting';
import { CameraController } from './CameraController';
import { DataPulses } from './DataPulses';
import { EmployeesLayer } from './EmployeesLayer';
import { LivingOfficeController } from './LivingOfficeController';
import { OfficeArchitecture } from './OfficeArchitecture';
import { OfficeEnvironment } from './OfficeEnvironment';
import { OfficeFurniture } from './OfficeFurniture';

export const OfficeScene: React.FC = () => {
  const quality = useOfficeStore((s) => s.graphicsQuality);
  const timeMode = useOfficeStore((s) => s.timeOfDayMode);
  const [contextLost, setContextLost] = useState(false);

  const lighting = useMemo(() => getLightingProfile(timeMode), [timeMode]);
  const dpr: [number, number] =
    quality === 'ultra' ? [1, 2] : quality === 'balanced' ? [1, 1.75] : [1, 1.2];

  if (contextLost) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-900 p-8 text-center text-white">
        <div className="max-w-md rounded-2xl border border-slate-700 bg-slate-800/80 p-6">
          <h2 className="text-lg font-bold">3D Graphics Context Paused</h2>
          <p className="mt-2 text-sm text-slate-300">
            WebGL lost context. Click below or switch to Performance mode to restore the 3D office.
          </p>
          <button
            className="mt-4 rounded-full bg-sky-500 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-400"
            onClick={() => setContextLost(false)}
          >
            Restore Office View
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows={quality !== 'performance'}
        dpr={dpr}
        camera={{ fov: 44, near: 0.4, far: 420, position: [26, 27, 45] }}
        gl={{
          antialias: quality !== 'performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <OfficeEnvironment lighting={lighting} quality={quality} />
        <OfficeArchitecture lighting={lighting} />
        <OfficeFurniture />
        <EmployeesLayer />
        <LivingOfficeController />
        <DataPulses />
        <CameraController />
      </Canvas>
    </div>
  );
};
