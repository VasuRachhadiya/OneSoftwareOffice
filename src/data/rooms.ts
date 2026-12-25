import type { RoomPreset, WalkWaypoint } from '../types/office';

export const OFFICE_BOUNDS = {
  width: 36, // X: -18 to +18
  depth: 26, // Z: -13 to +13
  halfW: 18,
  halfD: 13,
  wallHeight: 4.6,
  wallThickness: 0.24,
} as const;

export const ROOM_PRESETS: RoomPreset[] = [
  {
    id: 'full',
    label: 'Full Office',
    shortLabel: 'Full Office',
    position: [15.5, 19.5, 25.5],
    target: [-0.5, 0.8, -0.5],
    description: 'Bird-eye architectural view of the entire sunlit studio',
  },
  {
    id: 'boss',
    label: 'Boss Office (POV)',
    shortLabel: 'Boss POV',
    position: [-14.2, 1.85, -10.65],
    target: [-0.8, 1.05, -0.8],
    description: 'Sit inside the executive suite overlooking your AI engineering floor',
  },
  {
    id: 'workstations',
    label: 'Workstation Floor',
    shortLabel: 'Desks',
    position: [6.8, 6.8, 8.2],
    target: [-0.8, 0.9, -0.8],
    description: 'Connected builder desk pods with live monitors and data pulses',
  },
  {
    id: 'hr',
    label: 'HR & Manager Cabin',
    shortLabel: 'HR Cabin',
    position: [7.8, 3.8, -1.5],
    target: [8.0, 1.25, -9.8],
    description: 'Enclosed glass-and-wood cabin for sprint tracking and team rules',
  },
  {
    id: 'reception',
    label: 'Reception & Entrance',
    shortLabel: 'Reception',
    position: [1.8, 2.55, 16.5],
    target: [0.0, 1.3, 8.2],
    description: 'Main glass doors, Doorman, curved reception desk, and backlit logo',
  },
  {
    id: 'conference',
    label: 'Conference Room',
    shortLabel: 'War Room',
    position: [-8.2, 2.6, 2.4],
    target: [-15.2, 1.75, 2.2],
    description: 'Glass war room with live blueprint & completion pipeline display',
  },
  {
    id: 'lounge',
    label: 'Cafe & Gaming Lounge',
    shortLabel: 'Lounge',
    position: [6.2, 5.8, 13.8],
    target: [13.2, 1.15, 2.8],
    description: 'Coffee bar, lunch tables, arcade cabinet, foosball, and TV sofa',
  },
];

export const ROOM_PRESET_MAP = Object.fromEntries(
  ROOM_PRESETS.map((p) => [p.id, p])
) as Record<RoomPreset['id'], RoomPreset>;

/** Waypoints where idle / completed builders autonomously stroll to hang out */
export const BREAK_WAYPOINTS: WalkWaypoint[] = [
  // Coffee Bar
  { id: 'coffee-1', zone: 'coffee', position: [12.3, 0, -2.5], facingY: Math.PI * 0.5, seated: false },
  { id: 'coffee-2', zone: 'coffee', position: [12.4, 0, -1.2], facingY: Math.PI * 0.45, seated: false },
  { id: 'coffee-3', zone: 'coffee', position: [13.6, 0, -3.5], facingY: 0, seated: false },
  // Lunch Cafeteria
  { id: 'lunch-1', zone: 'lunch', position: [12.3, 0, 1.4], facingY: Math.PI * 0.5, seated: true },
  { id: 'lunch-2', zone: 'lunch', position: [14.4, 0, 1.4], facingY: -Math.PI * 0.5, seated: true },
  { id: 'lunch-3', zone: 'lunch', position: [15.5, 0, -1.1], facingY: -Math.PI * 0.75, seated: true },
  // Gaming & Relaxation Lounge
  { id: 'gaming-1', zone: 'gaming', position: [11.9, 0, 9.5], facingY: 0, seated: true },
  { id: 'gaming-2', zone: 'gaming', position: [13.3, 0, 9.5], facingY: 0, seated: true },
  { id: 'gaming-3', zone: 'gaming', position: [15.9, 0, 7.2], facingY: Math.PI * 0.5, seated: false }, // arcade
  { id: 'gaming-4', zone: 'gaming', position: [12.5, 0, 6.2], facingY: Math.PI, seated: false }, // foosball
];

export const CONFERENCE_SCREEN_POS: [number, number, number] = [-17.68, 2.25, 2.2];
export const SERVER_RACK_POS: [number, number, number] = [-15.8, 1.4, 11.4];
