import type { RoomPreset, WalkWaypoint } from '../types/office';

export const OFFICE_BOUNDS = {
  width: 56, // X: -28 to +28
  depth: 38, // Z: -19 to +19
  halfW: 28,
  halfD: 19,
  wallHeight: 5.2,
  wallThickness: 0.28,
  slabTopY: 0,
  slabThickness: 0.44,
  plazaY: -0.26,
  grassY: -0.38,
} as const;

/**
 * Corporate Workstation Pod Grid:
 * 2 Rows x 4 Columns = 8 connected 2x2 back-to-back desk pods (32 total desks!)
 * Wide walking aisles:
 *   - Between columns (X): 2.40m clear aisle
 *   - Between rows (Z): ~3.70m central boulevard between chair backs
 *   - Outer ring walkway: 2.8m+ around entire floor
 */
export const POD_GRID = {
  colCentersX: [-9.3, -3.1, 3.1, 9.3] as const,
  rowCentersZ: [-4.3, 2.7] as const,
  deskWidth: 1.9,
  deskDepth: 0.95,
  dividerThickness: 0.08,
  deskTopHeight: 0.74,
} as const;

export const ROOM_PRESETS: RoomPreset[] = [
  {
    id: 'full',
    label: 'Full Office',
    shortLabel: 'Full Office',
    position: [28, 32, 62],
    target: [-6, 0.8, 4],
    description: 'Bird-eye architectural view of the grand campus, parking lot, 4-lane roads, and oceanfront',
  },
  {
    id: 'boss',
    label: 'Boss Office (POV)',
    shortLabel: 'Boss POV',
    position: [-23.4, 2.15, -14.8],
    target: [1.5, 1.0, -0.5],
    description: 'Executive suite overlooking all 8 connected desk pods across the floor',
  },
  {
    id: 'workstations',
    label: 'Workstation Floor',
    shortLabel: 'Desks',
    position: [14.5, 10.5, 13.5],
    target: [-0.5, 0.8, -0.8],
    description: '2 rows × 4 columns of back-to-back connected team desk pods with wide aisles',
  },
  {
    id: 'hr',
    label: 'HR & Manager Cabins',
    shortLabel: 'HR / PM',
    position: [11.2, 5.2, -3.2],
    target: [11.4, 1.35, -14.8],
    description: 'Separate glass-and-wood cabins for HR Lead (Elena) and Project Manager (Rohan)',
  },
  {
    id: 'reception',
    label: 'Reception & Entrance',
    shortLabel: 'Reception',
    position: [2.8, 3.2, 24.5],
    target: [0.0, 1.4, 12.2],
    description: 'Main plaza steps, sliding glass doors, Doorman, curved reception desk, and backlit logo',
  },
  {
    id: 'conference',
    label: 'Conference Room',
    shortLabel: 'War Room',
    position: [-13.2, 3.2, 4.0],
    target: [-23.5, 1.9, 3.3],
    description: 'Large glass war room with live blueprint & completion pipeline display',
  },
  {
    id: 'lounge',
    label: 'Cafe & Gaming Lounge',
    shortLabel: 'Lounge',
    position: [11.5, 7.6, 17.5],
    target: [21.5, 1.15, 2.5],
    description: 'Sunlit coffee bar, lunch tables, dual arcade cabinets, foosball, and TV sofa',
  },
];

export const ROOM_PRESET_MAP = Object.fromEntries(
  ROOM_PRESETS.map((p) => [p.id, p])
) as Record<RoomPreset['id'], RoomPreset>;

/**
 * Exact furniture-aligned break waypoints (verified millimeter-by-millimeter against OfficeFurniture.tsx!).
 * Every seated spot matches its real chair / sofa cushion / bar stool height & facing angle.
 */
export const BREAK_WAYPOINTS: WalkWaypoint[] = [
  // Coffee Bar Stools (exact stool positions Z = -3.75, facing North -Z toward counter; y=+0.24 lifts hips onto tall stool!)
  { id: 'stool-1', zone: 'coffee', position: [20.8, 0.24, -3.75], facingY: Math.PI, seated: true },
  { id: 'stool-2', zone: 'coffee', position: [22.0, 0.24, -3.75], facingY: Math.PI, seated: true },
  { id: 'stool-3', zone: 'coffee', position: [23.2, 0.24, -3.75], facingY: Math.PI, seated: true },
  { id: 'stool-4', zone: 'coffee', position: [24.4, 0.24, -3.75], facingY: Math.PI, seated: true },
  // Lunch Bistro Chairs (Table 1: [20.2, 1.4], Table 2: [24.6, 0.2], Table 3: [24.2, 3.6]; chairs at ±1.12m!)
  { id: 'lunch-1l', zone: 'lunch', position: [19.08, 0, 1.4], facingY: Math.PI / 2, seated: true },
  { id: 'lunch-1r', zone: 'lunch', position: [21.32, 0, 1.4], facingY: -Math.PI / 2, seated: true },
  { id: 'lunch-2l', zone: 'lunch', position: [23.48, 0, 0.2], facingY: Math.PI / 2, seated: true },
  { id: 'lunch-2r', zone: 'lunch', position: [25.72, 0, 0.2], facingY: -Math.PI / 2, seated: true },
  { id: 'lunch-3l', zone: 'lunch', position: [23.08, 0, 3.6], facingY: Math.PI / 2, seated: true },
  { id: 'lunch-3r', zone: 'lunch', position: [25.32, 0, 3.6], facingY: -Math.PI / 2, seated: true },
  // Gaming Designer Sofa (at [21.6, 14.6] facing East +X straight toward TV!)
  { id: 'sofa-1', zone: 'gaming', position: [21.65, 0, 13.5], facingY: Math.PI / 2, seated: true },
  { id: 'sofa-2', zone: 'gaming', position: [21.65, 0, 15.65], facingY: Math.PI / 2, seated: true },
  // Arcade Cabinets (at X=26.7, Z=9.2 & 11.0 facing West; player stands clearly in front facing East!)
  { id: 'arcade-1', zone: 'gaming', position: [25.45, 0, 9.2], facingY: Math.PI / 2, seated: false },
  { id: 'arcade-2', zone: 'gaming', position: [25.45, 0, 11.0], facingY: Math.PI / 2, seated: false },
  // Foosball Table (at [19.4, 9.6], handles along Z=±0.68; players stand clearly outside handles!)
  { id: 'foosball-n', zone: 'gaming', position: [19.4, 0, 8.28], facingY: 0, seated: false },
  { id: 'foosball-s', zone: 'gaming', position: [19.4, 0, 10.92], facingY: Math.PI, seated: false },
  // Restroom Corridor (standing neatly in front of closed Men & Women doors)
  { id: 'restroom-1', zone: 'restroom', position: [21.4, 0, -9.4], facingY: Math.PI, seated: false },
  { id: 'restroom-2', zone: 'restroom', position: [25.6, 0, -9.4], facingY: Math.PI, seated: false },
  // Quiet Corridor / Patio Terrace strolls (max 1–2 at a time)
  { id: 'hall-1', zone: 'hallway', position: [-13.4, 0, -0.8], facingY: -Math.PI / 2, seated: false },
  // Quiet Oceanfront Window Overlook (inside East panoramic glass — zero clipping through exterior wall!)
  { id: 'patio-1', zone: 'patio', position: [26.5, 0, -2.0], facingY: Math.PI / 2, seated: false },
  { id: 'patio-2', zone: 'patio', position: [26.5, 0, 2.2], facingY: Math.PI / 2, seated: false },
];

export const CONFERENCE_SCREEN_POS: [number, number, number] = [-27.58, 2.5, 3.3];
export const SERVER_RACK_POS: [number, number, number] = [-23.8, 1.4, 16.4];
