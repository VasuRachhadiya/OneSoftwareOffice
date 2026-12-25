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
 * Complete, exact 2D physical collision map of EVERY object in OneSoftwareOffice:
 * desks, glass partitions, solid cabin walls, closed doors, restroom block, privacy screen,
 * coffee bar & fridge, reception desk & wall, lunch tables, gaming sofa/table/TV/arcade/foosball,
 * beanbags, floor lamps, printer station, and ALL potted plants!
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

  // 5. Restroom Block Solid Walls (hallway South of Z=-11.0 remains open & walkable!)
  { minX: 18.75, maxX: 28.0, minZ: -19.0, maxZ: -10.95, label: 'restroom-block' },

  // 6. Coffee Bar Wood-Slat Privacy Screen (walk around West end X < 19.1)
  { minX: 19.15, maxX: 27.9, minZ: -6.08, maxZ: -5.52, label: 'privacy-screen' },

  // 7. Coffee Bar Counter + Tall Fridge
  { minX: 19.8, maxX: 27.2, minZ: -5.65, maxZ: -4.25, label: 'coffee-counter' },

  // 8. Reception Feature Wall & Curved Front Desk
  { minX: -4.4, maxX: 4.4, minZ: 9.65, maxZ: 10.35, label: 'reception-wall' },
  { minX: -3.05, maxX: 3.05, minZ: 12.6, maxZ: 14.3, label: 'reception-desk' },

  // 9. Reception Visitor Lounge Sofa & Table
  { minX: -15.05, maxX: -10.95, minZ: 13.45, maxZ: 16.3, label: 'visitor-lounge' },

  // 10. Gaming Lounge Furniture (sofa back & armrests, coffee table, TV console, arcades, foosball)
  { minX: 20.92, maxX: 21.52, minZ: 12.35, maxZ: 16.85, label: 'gaming-sofa-back' },
  { minX: 20.92, maxX: 22.32, minZ: 12.3, maxZ: 12.62, label: 'gaming-sofa-arm-n' },
  { minX: 20.92, maxX: 22.32, minZ: 16.58, maxZ: 16.9, label: 'gaming-sofa-arm-s' },
  { minX: 23.45, maxX: 24.55, minZ: 13.55, maxZ: 15.65, label: 'gaming-coffee-table' },
  { minX: 26.2, maxX: 27.45, minZ: 12.5, maxZ: 16.7, label: 'gaming-tv-console' },
  { minX: 26.08, maxX: 27.45, minZ: 8.58, maxZ: 11.62, label: 'arcade-cabinets' },
  { minX: 18.4, maxX: 20.4, minZ: 8.95, maxZ: 10.25, label: 'foosball-table' },

  // 11. Printer Station & Water Cooler
  { minX: -26.25, maxX: -23.65, minZ: -5.45, maxZ: -4.35, label: 'printer-station' },
];

export const OBSTACLE_CIRCLES: ObstacleCircle[] = [
  // 3 Sunlit Lunch Bistro Round Tables
  { cx: 20.2, cz: 1.4, r: 0.99, label: 'lunch-table-1' },
  { cx: 24.6, cz: 0.2, r: 0.99, label: 'lunch-table-2' },
  { cx: 24.2, cz: 3.6, r: 0.99, label: 'lunch-table-3' },

  // Gaming Lounge Plush Beanbags
  { cx: 23.8, cz: 12.1, r: 0.68, label: 'beanbag-n' },
  { cx: 23.8, cz: 17.1, r: 0.68, label: 'beanbag-s' },

  // All Potted Indoor Plants
  { cx: 6.5, cz: 17.2, r: 0.56, label: 'plant-lobby-e' },
  { cx: -6.8, cz: 17.2, r: 0.56, label: 'plant-lobby-w' },
  { cx: 19.7, cz: -9.5, r: 0.52, label: 'plant-restroom-w' },
  { cx: 26.9, cz: -9.5, r: 0.52, label: 'plant-restroom-e' },
  { cx: 18.2, cz: 17.2, r: 0.56, label: 'plant-gaming' },
  { cx: -12.6, cz: -7.8, r: 0.54, label: 'plant-atrium-nw' },
  { cx: 12.6, cz: -7.8, r: 0.54, label: 'plant-atrium-ne' },
  { cx: -12.6, cz: 6.2, r: 0.54, label: 'plant-atrium-sw' },
  { cx: 12.6, cz: 6.2, r: 0.54, label: 'plant-atrium-se' },
  { cx: -12.6, cz: -0.8, r: 0.54, label: 'plant-atrium-mw' },
  { cx: 12.6, cz: -0.8, r: 0.54, label: 'plant-atrium-me' },

  // Grounded Floor Lamps
  { cx: -10.1, cz: 16.5, r: 0.36, label: 'lamp-lobby' },
  { cx: 18.2, cz: 14.4, r: 0.36, label: 'lamp-gaming' },
];

// ---- Fast 2D A* Navigation Grid (0.5m resolution, generous full-shoulder clearance!) ----
const GRID_MIN_X = -27.5;
const GRID_MAX_X = 27.5;
const GRID_MIN_Z = -18.5;
const GRID_MAX_Z = 18.5;
const CELL = 0.5;
const COLS = Math.round((GRID_MAX_X - GRID_MIN_X) / CELL) + 1;
const ROWS = Math.round((GRID_MAX_Z - GRID_MIN_Z) / CELL) + 1;
const CHAR_RADIUS = 0.36; // Full shoulder radius so walkers keep generous clearance around every object!

function isPointBlocked(x: number, z: number, pad = CHAR_RADIUS): boolean {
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

const walkable = new Uint8Array(COLS * ROWS);
for (let r = 0; r < ROWS; r += 1) {
  const z = GRID_MIN_Z + r * CELL;
  for (let c = 0; c < COLS; c += 1) {
    const x = GRID_MIN_X + c * CELL;
    walkable[r * COLS + c] = isPointBlocked(x, z, CHAR_RADIUS) ? 0 : 1;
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
  for (let rad = 1; rad <= 10; rad += 1) {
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
  const steps = Math.max(2, Math.ceil(dist / 0.25));
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    // Full CHAR_RADIUS check prevents corner-skimming shortcuts across desks/tables!
    if (isPointBlocked(x1 + (x2 - x1) * t, z1 + (z2 - z1) * t, CHAR_RADIUS)) return false;
  }
  return true;
}

/**
 * Computes a clean open-aisle stand-up / approach point directly behind a chair, stool, or sofa
 * so employees NEVER clip diagonally across desks, round lunch tables, or armrests when sitting/standing!
 */
export function getSeatApproachPoint(x: number, z: number): [number, number] {
  // 1. Pod desk chairs (sit at rowCenterZ ± 1.85 -> pull straight back into aisle ± 2.48)
  for (const cx of POD_GRID.colCentersX) {
    if (Math.abs(x - cx) <= 2.05) {
      for (const cz of POD_GRID.rowCentersZ) {
        if (Math.abs(Math.abs(z - cz) - 1.85) < 0.35) {
          return [x, z > cz ? cz + 2.48 : cz - 2.48];
        }
      }
    }
  }
  // 2. Coffee Bar Stools (Z = -3.75 -> step straight South to -2.95)
  if (x >= 20.3 && x <= 25.0 && Math.abs(z - -3.75) < 0.3) {
    return [x, -2.95];
  }
  // 3. Lunch Bistro Chairs (tx ± 1.12 -> step straight outward to ± 1.66 clear of round table!)
  const lunchTables: Array<[number, number]> = [
    [20.2, 1.4],
    [24.6, 0.2],
    [24.2, 3.6],
  ];
  for (const [tx, tz] of lunchTables) {
    if (Math.abs(z - tz) < 0.35 && Math.abs(Math.abs(x - tx) - 1.12) < 0.25) {
      return [x > tx ? tx + 1.66 : tx - 1.66, tz];
    }
  }
  // 4. Gaming Sofa cushions (X = 21.65 -> step straight East into open walkway at 22.75!)
  if (Math.abs(x - 21.65) < 0.35 && z >= 12.8 && z <= 16.4) {
    return [22.75, z];
  }
  return [x, z];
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
 * 2-stage obstacle-free A* pathfinding:
 *   start -> standUpPoint -> open-aisle A* route (full 0.36m shoulder clearance!) -> goalApproachPoint -> goal
 */
export function findOfficePath(
  startX: number,
  startZ: number,
  goalX: number,
  goalZ: number
): Array<[number, number]> {
  if (Math.hypot(goalX - startX, goalZ - startZ) < 0.25) {
    return [[goalX, goalZ]];
  }

  const [sxA, szA] = getSeatApproachPoint(startX, startZ);
  const [gxA, gzA] = getSeatApproachPoint(goalX, goalZ);

  const prefix: Array<[number, number]> = [];
  if (Math.hypot(sxA - startX, szA - startZ) > 0.12) {
    prefix.push([sxA, szA]);
  }

  if (hasLineOfSight(sxA, szA, gxA, gzA)) {
    const out: Array<[number, number]> = [...prefix, [gxA, gzA]];
    if (Math.hypot(goalX - gxA, goalZ - gzA) > 0.12) out.push([goalX, goalZ]);
    return out;
  }

  const [sc0, sr0] = toCell(sxA, szA);
  const [gc0, gr0] = toCell(gxA, gzA);
  const [sc, sr] = nearestWalkableCell(sc0, sr0);
  const [gc, gr] = nearestWalkableCell(gc0, gr0);

  const startIdx = sr * COLS + sc;
  const goalIdx = gr * COLS + gc;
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
  while (open.length > 0 && iter < 5000) {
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
      // Strict corner check prevents clipping diagonal wall/desk corners!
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
    return [...prefix, [sxA, -0.8], [gxA, -0.8], [gxA, gzA], [goalX, goalZ]];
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

  // Line-of-sight string-pull smoothing with full CHAR_RADIUS clearance
  const smooth: Array<[number, number]> = [];
  let anchorX = sxA;
  let anchorZ = szA;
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

  const result = [...prefix, ...smooth];
  if (Math.hypot(goalX - gxA, goalZ - gzA) > 0.12) {
    result.push([gxA, gzA]);
  }
  result.push([goalX, goalZ]);
  return result;
}

// ---- Live Solid People Registry & Right-Handed Avoidance ----
interface LivePerson {
  x: number;
  z: number;
  vx: number;
  vz: number;
  seated: boolean;
}

const livePeople = new Map<string, LivePerson>();

export function updateLivePerson(
  id: string,
  x: number,
  z: number,
  seated: boolean,
  vx = 0,
  vz = 0
) {
  livePeople.set(id, { x, z, vx, vz, seated });
}

export function removeLivePerson(id: string) {
  livePeople.delete(id);
}

function clampAgainstSolidObstacles(x: number, z: number, pad: number): [number, number] {
  let ox = Math.max(GRID_MIN_X + pad, Math.min(GRID_MAX_X - pad, x));
  let oz = Math.max(GRID_MIN_Z + pad, Math.min(GRID_MAX_Z - pad, z));

  for (let i = 0; i < OBSTACLE_BOXES.length; i += 1) {
    const b = OBSTACLE_BOXES[i];
    if (ox > b.minX - pad && ox < b.maxX + pad && oz > b.minZ - pad && oz < b.maxZ + pad) {
      const dLeft = Math.abs(ox - (b.minX - pad));
      const dRight = Math.abs(b.maxX + pad - ox);
      const dTop = Math.abs(oz - (b.minZ - pad));
      const dBot = Math.abs(b.maxZ + pad - oz);
      const m = Math.min(dLeft, dRight, dTop, dBot);
      if (m === dLeft) ox = b.minX - pad;
      else if (m === dRight) ox = b.maxX + pad;
      else if (m === dTop) oz = b.minZ - pad;
      else oz = b.maxZ + pad;
    }
  }
  for (let i = 0; i < OBSTACLE_CIRCLES.length; i += 1) {
    const c = OBSTACLE_CIRCLES[i];
    const dx = ox - c.cx;
    const dz = oz - c.cz;
    const d = Math.hypot(dx, dz);
    const minR = c.r + pad;
    if (d > 0.001 && d < minR) {
      ox = c.cx + (dx / d) * minR;
      oz = c.cz + (dz / d) * minR;
    }
  }
  return [ox, oz];
}

/**
 * Resolve one movement step with:
 * - Right-hand passing tangent when two coworkers approach head-on (ZERO chest collisions!)
 * - Hard solid personal-space radius (0.78m between walking/standing people, 0.72m near seated)
 * - Automatic slow/yield if someone is blocking straight ahead
 * - 2-pass strict solid obstacle re-clamping (NEVER pushes a person through a desk, wall, or table!)
 */
export function resolveStepWithCollisions(
  selfId: string,
  curX: number,
  curZ: number,
  nextX: number,
  nextZ: number,
  slidingIntoChair: boolean
): [number, number] {
  const stepX = nextX - curX;
  const stepZ = nextZ - curZ;
  const stepLen = Math.hypot(stepX, stepZ);
  const dirX = stepLen > 0.0001 ? stepX / stepLen : 0;
  const dirZ = stepLen > 0.0001 ? stepZ / stepLen : 0;
  // Right-hand perpendicular vector for polite hallway passing!
  const rightX = -dirZ;
  const rightZ = dirX;

  let x = nextX;
  let z = nextZ;

  // Yield / sidestep anticipation for oncoming or blocking coworkers
  if (!slidingIntoChair && stepLen > 0.0001) {
    livePeople.forEach((other, id) => {
      if (id === selfId) return;
      const toOx = other.x - curX;
      const toOz = other.z - curZ;
      const d = Math.hypot(toOx, toOz);
      if (d < 1.35 && d > 0.01) {
        const fwdDot = (toOx / d) * dirX + (toOz / d) * dirZ;
        if (fwdDot > 0.45) {
          // Coworker is directly ahead -> smoothly sidestep RIGHT (or yield speed if very close!)
          const sideMag = (1.35 - d) * 0.14;
          x += rightX * sideMag;
          z += rightZ * sideMag;
          if (d < 0.85 && other.seated) {
            x -= stepX * 0.35;
            z -= stepZ * 0.35;
          }
        }
      }
    });
  }

  // 2 relaxation passes enforce BOTH people separation AND solid object boundaries strictly!
  const obsPad = slidingIntoChair ? 0.1 : 0.32;
  for (let pass = 0; pass < 2; pass += 1) {
    livePeople.forEach((other, id) => {
      if (id === selfId) return;
      // When sliding straight into own chair, still keep full shoulder margin from other people!
      const minSpacing = other.seated ? 0.72 : 0.8;
      const dx = x - other.x;
      const dz = z - other.z;
      const d = Math.hypot(dx, dz);
      if (d < minSpacing) {
        const safeD = Math.max(0.001, d);
        const nx = d > 0.001 ? dx / safeD : rightX;
        const nz = d > 0.001 ? dz / safeD : rightZ;
        const push = (minSpacing - d) * (other.seated ? 0.96 : 0.58);
        x += nx * push;
        z += nz * push;
      }
    });

    if (!slidingIntoChair) {
      [x, z] = clampAgainstSolidObstacles(x, z, obsPad);
    }
  }

  // Smooth step limiter so collision resolution never snaps violently across frames
  const moveDist = Math.hypot(x - curX, z - curZ);
  const maxAllowed = Math.max(0.09, stepLen * 1.45);
  if (moveDist > maxAllowed) {
    const k = maxAllowed / moveDist;
    x = curX + (x - curX) * k;
    z = curZ + (z - curZ) * k;
    if (!slidingIntoChair) {
      [x, z] = clampAgainstSolidObstacles(x, z, obsPad);
    }
  }

  return [x, z];
}
