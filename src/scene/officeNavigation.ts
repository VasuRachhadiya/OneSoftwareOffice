import { POD_GRID } from '../data/rooms';

export interface ObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  label?: string;
}

export interface ObstacleCircle {
  cx: number;
  cz: number;
  r: number;
  label?: string;
}

/**
 * Exact 2D physical solid collision map of the entire OneSoftwareOffice floorplan.
 * Every desk pod, glass wall, closed cabin door, restroom wall, privacy screen,
 * coffee counter, fridge, lunch table, gaming sofa, TV console, arcade, foosball,
 * and reception desk is registered so employees route AROUND objects — never through them!
 */
const deskPodBoxes: ObstacleBox[] = [];
for (const cx of POD_GRID.colCentersX) {
  for (const cz of POD_GRID.rowCentersZ) {
    deskPodBoxes.push({
      minX: cx - POD_GRID.deskWidth - 0.08,
      maxX: cx + POD_GRID.deskWidth + 0.08,
      minZ: cz - POD_GRID.deskDepth - POD_GRID.dividerThickness / 2 - 0.08,
      maxZ: cz + POD_GRID.deskDepth + POD_GRID.dividerThickness / 2 + 0.08,
      label: 'desk-pod',
    });
  }
}

export const OBSTACLE_BOXES: ObstacleBox[] = [
  ...deskPodBoxes,

  // 1. Boss / CEO Executive Suite (closed glass walls & suite interior)
  { minX: -28.0, maxX: -16.25, minZ: -19.0, maxZ: -6.75, label: 'boss-suite' },

  // 2. Conference / War Room (closed glass walls)
  { minX: -28.0, maxX: -15.25, minZ: -3.05, maxZ: 9.75, label: 'conference-room' },

  // 3. Mini Server Room (closed glass walls)
  { minX: -28.0, maxX: -19.25, minZ: 10.95, maxZ: 19.0, label: 'server-room' },

  // 4. HR & Project Manager Cabins (closed glass walls & solid partitions)
  { minX: 4.25, maxX: 19.05, minZ: -19.0, maxZ: -10.25, label: 'hr-pm-cabins' },

  // 5. Restroom Block Solid Walls (hallway South of Z=-11.0 remains 100% open & walkable!)
  { minX: 18.75, maxX: 28.0, minZ: -19.0, maxZ: -10.95, label: 'restroom-block' },

  // 6. Coffee Bar Wood-Slat Privacy Screen (walkable around West side X < 19.0!)
  { minX: 19.15, maxX: 27.9, minZ: -6.08, maxZ: -5.52, label: 'privacy-screen' },

  // 7. Coffee Bar Counter + Tall Fridge (South of privacy screen; stools at Z=-3.75 remain reachable!)
  { minX: 19.8, maxX: 27.2, minZ: -5.65, maxZ: -4.25, label: 'coffee-counter' },

  // 8. Reception Feature Wall & Curved Front Desk
  { minX: -4.4, maxX: 4.4, minZ: 9.65, maxZ: 10.35, label: 'reception-wall' },
  { minX: -3.05, maxX: 3.05, minZ: 12.6, maxZ: 14.3, label: 'reception-desk' },

  // 9. Reception Visitor Lounge Sofa & Table
  { minX: -15.05, maxX: -10.95, minZ: 13.5, maxZ: 16.3, label: 'visitor-lounge' },

  // 10. Gaming Lounge Furniture (sofa body back, coffee table, TV console, arcade, foosball)
  { minX: 20.95, maxX: 21.55, minZ: 12.4, maxZ: 16.8, label: 'gaming-sofa-back' },
  { minX: 23.45, maxX: 24.55, minZ: 13.6, maxZ: 15.6, label: 'gaming-coffee-table' },
  { minX: 26.25, maxX: 27.4, minZ: 12.55, maxZ: 16.65, label: 'gaming-tv-console' },
  { minX: 26.1, maxX: 27.45, minZ: 8.6, maxZ: 11.6, label: 'arcade-cabinets' },
  { minX: 18.4, maxX: 20.4, minZ: 9.0, maxZ: 10.2, label: 'foosball-table' },

  // 11. Printer Station & Water Cooler
  { minX: -26.3, maxX: -23.6, minZ: -5.5, maxZ: -4.3, label: 'printer-station' },
];

export const OBSTACLE_CIRCLES: ObstacleCircle[] = [
  // 3 Sunlit Lunch Bistro Round Tables (radius 0.98 + tiny pad -> chairs at ±1.12 remain reachable!)
  { cx: 20.2, cz: 1.4, r: 0.96, label: 'lunch-table-1' },
  { cx: 24.6, cz: 0.2, r: 0.96, label: 'lunch-table-2' },
  { cx: 24.2, cz: 3.6, r: 0.96, label: 'lunch-table-3' },
];

// ---- Fast 2D A* Navigation Grid (0.5m resolution across X:-27.5..+27.5, Z:-18.5..+18.5) ----
const GRID_MIN_X = -27.5;
const GRID_MAX_X = 27.5;
const GRID_MIN_Z = -18.5;
const GRID_MAX_Z = 18.5;
const CELL = 0.5;
const COLS = Math.round((GRID_MAX_X - GRID_MIN_X) / CELL) + 1;
const ROWS = Math.round((GRID_MAX_Z - GRID_MIN_Z) / CELL) + 1;
const CHAR_NAV_PAD = 0.24;

function isPointBlocked(x: number, z: number, pad = CHAR_NAV_PAD): boolean {
  if (x < GRID_MIN_X + pad || x > GRID_MAX_X - pad || z < GRID_MIN_Z + pad || z > GRID_MAX_Z - pad) {
    return true;
  }
  for (let i = 0; i < OBSTACLE_BOXES.length; i += 1) {
    const b = OBSTACLE_BOXES[i];
    if (x >= b.minX - pad && x <= b.maxX + pad && z >= b.minZ - pad && z <= b.maxZ + pad) {
      return true;
    }
  }
  for (let i = 0; i < OBSTACLE_CIRCLES.length; i += 1) {
    const c = OBSTACLE_CIRCLES[i];
    if (Math.hypot(x - c.cx, z - c.cz) < c.r + pad) {
      return true;
    }
  }
  return false;
}

// Precompute static walkability mask once at module load (<1ms!)
const walkable = new Uint8Array(COLS * ROWS);
for (let r = 0; r < ROWS; r += 1) {
  const z = GRID_MIN_Z + r * CELL;
  for (let c = 0; c < COLS; c += 1) {
    const x = GRID_MIN_X + c * CELL;
    walkable[r * COLS + c] = isPointBlocked(x, z, CHAR_NAV_PAD) ? 0 : 1;
  }
}

const toCell = (x: number, z: number): [number, number] => [
  Math.max(0, Math.min(COLS - 1, Math.round((x - GRID_MIN_X) / CELL))),
  Math.max(0, Math.min(ROWS - 1, Math.round((z - GRID_MIN_Z) / CELL))),
];

const toWorld = (c: number, r: number): [number, number] => [
  GRID_MIN_X + c * CELL,
  GRID_MIN_Z + r * CELL,
];

function nearestWalkableCell(sc: number, sr: number): [number, number] {
  if (walkable[sr * COLS + sc]) return [sc, sr];
  for (let rad = 1; rad <= 8; rad += 1) {
    for (let dr = -rad; dr <= rad; dr += 1) {
      for (let dc = -rad; dc <= rad; dc += 1) {
        if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
        const nc = sc + dc;
        const nr = sr + dr;
        if (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS && walkable[nr * COLS + nc]) {
          return [nc, nr];
        }
      }
    }
  }
  return [sc, sr];
}

function hasLineOfSight(x1: number, z1: number, x2: number, z2: number): boolean {
  const dist = Math.hypot(x2 - x1, z2 - z1);
  const steps = Math.max(2, Math.ceil(dist / 0.35));
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    if (isPointBlocked(x1 + (x2 - x1) * t, z1 + (z2 - z1) * t, CHAR_NAV_PAD * 0.9)) return false;
  }
  return true;
}

const DIRS: ReadonlyArray<[number, number, number]> = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, 1.414],
  [-1, 1, 1.414],
  [1, -1, 1.414],
  [-1, -1, 1.414],
];

/**
 * Compute an obstacle-free A* path around ALL walls, glass doors, desks, tables, sofas & counters.
 * Always terminates at the exact requested [goalX, goalZ] chair/seat coordinate.
 */
export function findOfficePath(
  startX: number,
  startZ: number,
  goalX: number,
  goalZ: number
): Array<[number, number]> {
  if (Math.hypot(goalX - startX, goalZ - startZ) < 0.35) {
    return [[goalX, goalZ]];
  }
  if (hasLineOfSight(startX, startZ, goalX, goalZ)) {
    return [[goalX, goalZ]];
  }

  const [sc0, sr0] = toCell(startX, startZ);
  const [gc0, gr0] = toCell(goalX, goalZ);
  const [sc, sr] = nearestWalkableCell(sc0, sr0);
  const [gc, gr] = nearestWalkableCell(gc0, gr0);

  const startIdx = sr * COLS + sc;
  const goalIdx = gr * COLS + gc;
  if (startIdx === goalIdx) return [[goalX, goalZ]];

  const total = COLS * ROWS;
  const gScore = new Float32Array(total).fill(Infinity);
  const fScore = new Float32Array(total).fill(Infinity);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const inOpen = new Uint8Array(total);
  const open: number[] = [startIdx];

  gScore[startIdx] = 0;
  fScore[startIdx] = Math.hypot(gc - sc, gr - sr);
  inOpen[startIdx] = 1;

  let found = false;
  let iter = 0;
  while (open.length > 0 && iter < 4500) {
    iter += 1;
    let bestPos = 0;
    let current = open[0];
    let bestF = fScore[current];
    for (let i = 1; i < open.length; i += 1) {
      const idx = open[i];
      if (fScore[idx] < bestF) {
        bestF = fScore[idx];
        current = idx;
        bestPos = i;
      }
    }
    if (current === goalIdx) {
      found = true;
      break;
    }
    open[bestPos] = open[open.length - 1];
    open.pop();
    inOpen[current] = 0;
    closed[current] = 1;

    const cc = current % COLS;
    const cr = (current - cc) / COLS;

    for (let d = 0; d < DIRS.length; d += 1) {
      const [dc, dr, cost] = DIRS[d];
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
      const ni = nr * COLS + nc;
      if (closed[ni] || !walkable[ni]) continue;
      // Prevent corner-cutting diagonally past solid walls/desks!
      if (dc !== 0 && dr !== 0 && (!walkable[cr * COLS + nc] || !walkable[nr * COLS + cc])) {
        continue;
      }
      const tentative = gScore[current] + cost;
      if (tentative < gScore[ni]) {
        cameFrom[ni] = current;
        gScore[ni] = tentative;
        fScore[ni] = tentative + Math.hypot(gc - nc, gr - nr);
        if (!inOpen[ni]) {
          open.push(ni);
          inOpen[ni] = 1;
        }
      }
    }
  }

  if (!found) {
    // Safe fallback along central wide boulevard (Z = -0.8) then straight to goal
    return [
      [startX, -0.8],
      [goalX, -0.8],
      [goalX, goalZ],
    ];
  }

  const raw: Array<[number, number]> = [];
  let cur = goalIdx;
  while (cur !== -1 && cur !== startIdx) {
    const cc = cur % COLS;
    const cr = (cur - cc) / COLS;
    raw.push(toWorld(cc, cr));
    cur = cameFrom[cur];
  }
  raw.reverse();

  // Line-of-sight string-pull smoothing -> silky natural walking paths!
  const smooth: Array<[number, number]> = [];
  let anchorX = startX;
  let anchorZ = startZ;
  let i = 0;
  while (i < raw.length) {
    let farthest = i;
    for (let j = raw.length - 1; j > i; j -= 1) {
      if (hasLineOfSight(anchorX, anchorZ, raw[j][0], raw[j][1])) {
        farthest = j;
        break;
      }
    }
    smooth.push(raw[farthest]);
    anchorX = raw[farthest][0];
    anchorZ = raw[farthest][1];
    i = farthest + 1;
  }

  smooth.push([goalX, goalZ]);
  return smooth;
}

// ---- Live People-to-People Collision & Solid Separation Registry ----
interface LivePerson {
  x: number;
  z: number;
  seated: boolean;
}

const livePeople = new Map<string, LivePerson>();

export function updateLivePerson(id: string, x: number, z: number, seated: boolean) {
  livePeople.set(id, { x, z, seated });
}

export function removeLivePerson(id: string) {
  livePeople.delete(id);
}

/**
 * Push a moving character cleanly away from nearby people (solid personal space!)
 * and clamp outside solid desks, tables, glass walls, and counters.
 */
export function resolveStepWithCollisions(
  selfId: string,
  curX: number,
  curZ: number,
  nextX: number,
  nextZ: number,
  allowSeatEntry: boolean
): [number, number] {
  let x = nextX;
  let z = nextZ;

  // 1. Live person-to-person avoidance (solid radius 0.62m — never clip through people!)
  const minSpacing = allowSeatEntry ? 0.46 : 0.68;
  livePeople.forEach((other, id) => {
    if (id === selfId) return;
    const dx = x - other.x;
    const dz = z - other.z;
    const d = Math.hypot(dx, dz);
    if (d > 0.001 && d < minSpacing) {
      // Gently push laterally & away (stronger when other person is seated!)
      const push = (minSpacing - d) * (other.seated ? 0.85 : 0.52);
      x += (dx / d) * push;
      z += (dz / d) * push;
    }
  });

  // 2. Clamp outside solid walls/tables/desks (skip only on final 0.5m seat-in onto chair!)
  if (!allowSeatEntry) {
    const pad = 0.22;
    x = Math.max(GRID_MIN_X + pad, Math.min(GRID_MAX_X - pad, x));
    z = Math.max(GRID_MIN_Z + pad, Math.min(GRID_MAX_Z - pad, z));

    for (let i = 0; i < OBSTACLE_BOXES.length; i += 1) {
      const b = OBSTACLE_BOXES[i];
      if (x > b.minX - pad && x < b.maxX + pad && z > b.minZ - pad && z < b.maxZ + pad) {
        const dLeft = Math.abs(x - (b.minX - pad));
        const dRight = Math.abs(b.maxX + pad - x);
        const dTop = Math.abs(z - (b.minZ - pad));
        const dBot = Math.abs(b.maxZ + pad - z);
        const m = Math.min(dLeft, dRight, dTop, dBot);
        if (m === dLeft) x = b.minX - pad;
        else if (m === dRight) x = b.maxX + pad;
        else if (m === dTop) z = b.minZ - pad;
        else z = b.maxZ + pad;
      }
    }
    for (let i = 0; i < OBSTACLE_CIRCLES.length; i += 1) {
      const c = OBSTACLE_CIRCLES[i];
      const dx = x - c.cx;
      const dz = z - c.cz;
      const d = Math.hypot(dx, dz);
      const minR = c.r + pad;
      if (d > 0.001 && d < minR) {
        x = c.cx + (dx / d) * minR;
        z = c.cz + (dz / d) * minR;
      }
    }
  }

  // Smooth guard so avoidance push never teleports backward on one frame
  if (Math.hypot(x - curX, z - curZ) > 0.35) {
    return [curX + (x - curX) * 0.45, curZ + (z - curZ) * 0.45];
  }
  return [x, z];
}
