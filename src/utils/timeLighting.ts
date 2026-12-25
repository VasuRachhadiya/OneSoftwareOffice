import type { TimeOfDayMode } from '../types/office';

export interface LightingProfile {
  label: string;
  effectiveMode: 'day' | 'golden' | 'evening';
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  sunColor: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  ambientIntensity: number;
  pendantEmissive: number;
  pendantLightIntensity: number;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  windowTint: string;
  skylineColor: string;
  cloudColor: string;
}

export function resolveEffectiveTimeMode(mode: TimeOfDayMode, date = new Date()): 'day' | 'golden' | 'evening' {
  if (mode !== 'auto') return mode;
  const hour = date.getHours() + date.getMinutes() / 60;
  if (hour >= 7 && hour < 16.5) return 'day';
  if ((hour >= 5.5 && hour < 7) || (hour >= 16.5 && hour < 19.5)) return 'golden';
  return 'evening';
}

export function getLightingProfile(mode: TimeOfDayMode, date = new Date()): LightingProfile {
  const effectiveMode = resolveEffectiveTimeMode(mode, date);

  if (effectiveMode === 'golden') {
    return {
      label: 'Golden Hour',
      effectiveMode,
      skyTop: '#4f7cac',
      skyMid: '#f2b880',
      skyHorizon: '#ffd9a0',
      sunColor: '#ffcf96',
      sunIntensity: 2.35,
      sunPosition: [28, 12, 22],
      hemiSky: '#ffe3bd',
      hemiGround: '#8b7355',
      hemiIntensity: 0.9,
      ambientIntensity: 0.35,
      pendantEmissive: 0.85,
      pendantLightIntensity: 0.85,
      fogColor: '#f7d8b5',
      fogNear: 58,
      fogFar: 175,
      windowTint: '#fff1db',
      skylineColor: '#8d8ca3',
      cloudColor: '#ffedd5',
    };
  }

  if (effectiveMode === 'evening') {
    return {
      label: 'Evening Studio',
      effectiveMode,
      skyTop: '#162447',
      skyMid: '#243b6b',
      skyHorizon: '#4f5d75',
      sunColor: '#a5b4fc',
      sunIntensity: 0.65,
      sunPosition: [-20, 18, 22],
      hemiSky: '#6366f1',
      hemiGround: '#292524',
      hemiIntensity: 0.48,
      ambientIntensity: 0.32,
      pendantEmissive: 1.85,
      pendantLightIntensity: 1.85,
      fogColor: '#243354',
      fogNear: 52,
      fogFar: 165,
      windowTint: '#c7d2fe',
      skylineColor: '#1e293b',
      cloudColor: '#64748b',
    };
  }

  return {
    label: 'Crisp Daylight',
    effectiveMode: 'day',
    skyTop: '#4ea8de',
    skyMid: '#90d1f5',
    skyHorizon: '#dff4ff',
    sunColor: '#fff8ea',
    sunIntensity: 2.55,
    sunPosition: [22, 28, 18],
    hemiSky: '#dff4ff',
    hemiGround: '#c4b59d',
    hemiIntensity: 1.05,
    ambientIntensity: 0.4,
    pendantEmissive: 0.25,
    pendantLightIntensity: 0.2,
    fogColor: '#dff2fb',
    fogNear: 68,
    fogFar: 190,
    windowTint: '#e0f2fe',
    skylineColor: '#94a3b8',
    cloudColor: '#ffffff',
  };
}
