import * as THREE from 'three';
import type { EmployeeId, EmployeeStatus, FacialExpression, ProjectRecord } from '../types/office';

const textureCache = new Map<string, THREE.CanvasTexture>();

const configureRepeat = (tex: THREE.CanvasTexture, rx: number, ry: number) => {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
};

/** Sunlit warm engineered oak wood planks */
export function getWoodFloorTexture(): THREE.CanvasTexture {
  const key = 'wood-floor';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d4b38b';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const rowH = 512 / rows;
  const tones = ['#d9bc96', '#cfa97e', '#dcc19d', '#c9a176', '#d6b68d'];

  for (let r = 0; r < rows; r += 1) {
    const offset = (r % 2) * 128 + ((r * 53) % 90);
    for (let x = -256; x < 640; x += 256) {
      const tone = tones[(r + Math.abs(Math.floor(x / 256))) % tones.length];
      ctx.fillStyle = tone;
      ctx.fillRect(x + offset, r * rowH, 255, rowH - 2);

      // subtle grain lines
      ctx.strokeStyle = 'rgba(120, 78, 38, 0.08)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 6; g += 1) {
        const gy = r * rowH + 6 + g * 9.5;
        ctx.beginPath();
        ctx.moveTo(x + offset, gy);
        ctx.bezierCurveTo(x + offset + 80, gy + 2, x + offset + 170, gy - 2, x + offset + 254, gy);
        ctx.stroke();
      }
      // seam
      ctx.fillStyle = 'rgba(110, 76, 44, 0.22)';
      ctx.fillRect(x + offset + 254, r * rowH, 2, rowH);
    }
    ctx.fillStyle = 'rgba(110, 76, 44, 0.22)';
    ctx.fillRect(0, (r + 1) * rowH - 2, 512, 2);
  }

  const tex = configureRepeat(new THREE.CanvasTexture(canvas), 9, 6);
  textureCache.set(key, tex);
  return tex;
}

/** Polished architectural concrete floor */
export function getConcreteFloorTexture(): THREE.CanvasTexture {
  const key = 'concrete-floor';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#dfe3e8';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle terrazzo / mineral speckles
  for (let i = 0; i < 1600; i += 1) {
    const x = (i * 97) % 512;
    const y = (i * 193) % 512;
    const alpha = 0.03 + (i % 5) * 0.012;
    ctx.fillStyle = i % 2 === 0 ? `rgba(100,116,139,${alpha})` : `rgba(255,255,255,${alpha})`;
    ctx.fillRect(x, y, 2 + (i % 3), 2 + (i % 2));
  }

  // Large architectural slab joints
  ctx.strokeStyle = 'rgba(148,163,184,0.32)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 256, 256);
  ctx.strokeRect(256, 0, 256, 256);
  ctx.strokeRect(0, 256, 256, 256);
  ctx.strokeRect(256, 256, 256, 256);

  const tex = configureRepeat(new THREE.CanvasTexture(canvas), 4, 4);
  textureCache.set(key, tex);
  return tex;
}

/** Clean ceramic restroom tile */
export function getTileFloorTexture(): THREE.CanvasTexture {
  const key = 'tile-floor';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y += 1) {
    for (let x = 0; x < 4; x += 1) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#eef2f6' : '#e2e8f0';
      ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
    }
  }
  const tex = configureRepeat(new THREE.CanvasTexture(canvas), 3, 2);
  textureCache.set(key, tex);
  return tex;
}

/** Vertical acoustic wooden slats wall panel */
export function getWoodSlatTexture(): THREE.CanvasTexture {
  const key = 'wood-slats';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1f2937'; // dark acoustic felt backing
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) {
    const grad = ctx.createLinearGradient(x, 0, x + 10, 0);
    grad.addColorStop(0, '#a17347');
    grad.addColorStop(0.5, '#c69767');
    grad.addColorStop(1, '#8c6139');
    ctx.fillStyle = grad;
    ctx.fillRect(x + 2, 0, 10, 256);
  }
  const tex = configureRepeat(new THREE.CanvasTexture(canvas), 2.5, 1.2);
  textureCache.set(key, tex);
  return tex;
}

/** Cozy crisp woven geometric area rug (with high anisotropy for sharp grazing views) */
export function getRugTexture(baseColor: string, accentColor: string): THREE.CanvasTexture {
  const key = `rug-${baseColor}-${accentColor}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);
  // Subtle woven fabric grain lines
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let y = 0; y < 512; y += 6) ctx.fillRect(0, y, 512, 2);
  ctx.fillStyle = 'rgba(15,23,42,0.04)';
  for (let x = 0; x < 512; x += 6) ctx.fillRect(x, 0, 2, 512);
  // Crisp stitched double border
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, 464, 464);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, 428, 428);
  // Clean geometric chevron weave
  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(76, 108 + i * 58);
    ctx.lineTo(256, 76 + i * 58);
    ctx.lineTo(436, 108 + i * 58);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Prominent Minecraft-inspired voxel landscape painting!
 * Blocky sky, pixel sun, floating white voxel clouds, rolling green grass/dirt hills, voxel trees, and pond.
 */
export function getMinecraftPaintingTexture(): THREE.CanvasTexture {
  const key = 'minecraft-painting';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const canvas = document.createElement('canvas');
  const cols = 48;
  const rows = 30;
  const px = 12;
  canvas.width = cols * px;
  canvas.height = rows * px;
  const ctx = canvas.getContext('2d')!;

  const block = (x: number, y: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x * px, y * px, px, px);
    // subtle pixel bevel for authentic voxel charm
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(x * px, y * px, px, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(x * px, y * px + px - 2, px, 2);
  };

  // Sky gradient blocks
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const skyColor =
        y < 5 ? '#4fa8f5' : y < 10 ? '#6bbdf9' : y < 15 ? '#8ed0fb' : '#b7e3fd';
      block(x, y, skyColor);
    }
  }

  // Pixel sun
  for (let y = 2; y <= 6; y += 1) {
    for (let x = 37; x <= 41; x += 1) {
      block(x, y, y === 2 || x === 37 || x === 41 || y === 6 ? '#fde047' : '#fef9c3');
    }
  }

  // Blocky clouds
  const drawCloud = (cx: number, cy: number, w: number) => {
    for (let x = cx; x < cx + w; x += 1) {
      block(x, cy, '#ffffff');
      if (x > cx && x < cx + w - 1) block(x, cy - 1, '#f8fafc');
    }
  };
  drawCloud(5, 5, 9);
  drawCloud(19, 4, 11);
  drawCloud(28, 9, 7);

  // Distant voxel mountains
  const mountain = [
    22, 21, 20, 19, 18, 18, 17, 17, 18, 19, 19, 20, 21, 21, 20, 19, 18, 16, 15, 15, 16, 17, 18, 19,
    20, 19, 18, 17, 17, 16, 15, 14, 14, 15, 16, 17, 18, 19, 20, 21, 21, 20, 19, 18, 18, 19, 20, 21,
  ];
  for (let x = 0; x < cols; x += 1) {
    const top = mountain[x];
    for (let y = top; y < rows; y += 1) {
      if (y === top && top <= 15) block(x, y, '#f8fafc'); // snow cap
      else if (y === top) block(x, y, '#5b9c43');
      else if (y < top + 3) block(x, y, '#7c8a96');
      else block(x, y, '#64748b');
    }
  }

  // Foreground rolling grass/dirt hills
  const ground = [
    21, 21, 20, 20, 19, 19, 19, 20, 20, 21, 21, 22, 22, 22, 22, 22, 21, 21, 20, 20, 19, 19, 20, 20,
    21, 21, 22, 22, 22, 22, 22, 22, 21, 21, 20, 20, 19, 19, 19, 18, 18, 19, 19, 20, 20, 21, 21, 22,
  ];
  for (let x = 0; x < cols; x += 1) {
    const gy = ground[x];
    for (let y = gy; y < rows; y += 1) {
      if (y === gy) block(x, y, (x + y) % 3 === 0 ? '#65a30d' : '#4d9b2d');
      else if (y < gy + 3) block(x, y, (x * 7 + y) % 4 === 0 ? '#854d0e' : '#713f12');
      else if (y < gy + 6) block(x, y, '#6b3e1b');
      else block(x, y, (x + y) % 2 === 0 ? '#57534e' : '#44403c');
    }
  }

  // Little blue voxel pond
  for (let x = 25; x <= 32; x += 1) {
    block(x, 22, '#0284c7');
    block(x, 23, '#0369a1');
    if (x % 3 === 0) block(x, 22, '#38bdf8');
  }

  // Blocky voxel trees
  const drawTree = (tx: number, baseY: number) => {
    for (let h = 1; h <= 4; h += 1) block(tx, baseY - h, '#5c3a21');
    for (let ly = baseY - 7; ly <= baseY - 4; ly += 1) {
      for (let lx = tx - 2; lx <= tx + 2; lx += 1) {
        if (ly === baseY - 7 && (lx === tx - 2 || lx === tx + 2)) continue;
        block(lx, ly, (lx + ly) % 2 === 0 ? '#2f8527' : '#3ea335');
      }
    }
  };
  drawTree(5, 19);
  drawTree(13, 22);
  drawTree(20, 19);
  drawTree(40, 18);

  // Cute pixel flowers
  block(9, 19, '#facc15');
  block(16, 21, '#ef4444');
  block(35, 19, '#f472b6');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter; // razor-sharp pixel art feel!
  tex.minFilter = THREE.LinearFilter;
  textureCache.set(key, tex);
  return tex;
}

/** Modern minimalist geometric tech art print */
export function getTechPrintTexture(variant: 'code' | 'bauhaus' | 'values'): THREE.CanvasTexture {
  const key = `print-${variant}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (variant === 'values') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 384, 512);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(36, 48, 48, 6);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 32px Inter, sans-serif';
    ctx.fillText('STUDIO', 36, 108);
    ctx.fillText('PRINCIPLES', 36, 146);
    const items = [
      ['01', 'Ship With Clarity', '#38bdf8'],
      ['02', 'Design For Humans', '#f472b6'],
      ['03', 'Automate Boldly', '#a78bfa'],
      ['04', 'Measure Quality', '#34d399'],
    ];
    items.forEach(([num, text, color], idx) => {
      const y = 218 + idx * 66;
      ctx.fillStyle = color;
      ctx.font = '700 18px JetBrains Mono, monospace';
      ctx.fillText(num, 36, y);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 22px Inter, sans-serif';
      ctx.fillText(text, 84, y);
      ctx.fillStyle = 'rgba(148,163,184,0.2)';
      ctx.fillRect(36, y + 18, 312, 1);
    });
  } else if (variant === 'bauhaus') {
    ctx.fillStyle = '#fdf8f3';
    ctx.fillRect(0, 0, 384, 512);
    ctx.fillStyle = '#0f766e';
    ctx.beginPath();
    ctx.arc(192, 180, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(58, 280, 140, 150);
    ctx.fillStyle = '#4f46e5';
    ctx.beginPath();
    ctx.moveTo(210, 430);
    ctx.lineTo(328, 430);
    ctx.lineTo(269, 250);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 18px Inter, sans-serif';
    ctx.fillText('SYSTEMS & FORM  •  04', 58, 476);
  } else {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 384, 512);
    const grad = ctx.createLinearGradient(0, 0, 384, 512);
    grad.addColorStop(0, '#4f46e5');
    grad.addColorStop(1, '#06b6d4');
    ctx.fillStyle = grad;
    ctx.fillRect(32, 32, 320, 360);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    for (let i = 0; i < 9; i += 1) {
      ctx.fillRect(60, 74 + i * 32, 110 + ((i * 67) % 155), 14);
    }
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 24px Inter, sans-serif';
    ctx.fillText('THINK. BUILD. SHIP.', 32, 444);
    ctx.fillStyle = '#64748b';
    ctx.font = '500 15px JetBrains Mono, monospace';
    ctx.fillText('ONESOFTWAREOFFICE', 32, 474);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

/** Backlit "OneSoftwareOffice" Lobby Wall Logo */
export function getBrandLogoTexture(): THREE.CanvasTexture {
  const key = 'brand-logo';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 1024, 256);

  // Sleek dark slate panel backing with soft glow aura
  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.beginPath();
  ctx.roundRect(12, 16, 1000, 224, 28);
  ctx.fill();

  const aura = ctx.createRadialGradient(512, 128, 30, 512, 128, 440);
  aura.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
  aura.addColorStop(0.5, 'rgba(99, 102, 241, 0.14)');
  aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(12, 16, 1000, 224);

  // Geometric cube mark
  const iconGrad = ctx.createLinearGradient(74, 70, 168, 178);
  iconGrad.addColorStop(0, '#38bdf8');
  iconGrad.addColorStop(1, '#6366f1');
  ctx.fillStyle = iconGrad;
  ctx.beginPath();
  ctx.roundRect(74, 72, 104, 104, 24);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '800 58px Inter, sans-serif';
  ctx.fillText('1', 107, 146);

  // Crisp glowing typography
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 72px Inter, sans-serif';
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 18;
  ctx.fillText('OneSoftwareOffice', 206, 134);
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 22px JetBrains Mono, monospace';
  ctx.fillText('AGENTIC AI SOFTWARE STUDIO  •  GEMINI POWERED', 210, 178);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

/** Glass Kanban Whiteboard covered in colorful sticky notes */
export function getKanbanTexture(): THREE.CanvasTexture {
  const key = 'kanban-board';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 420;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 768, 420);

  // subtle grid
  ctx.strokeStyle = 'rgba(148,163,184,0.16)';
  ctx.lineWidth = 1;
  for (let x = 24; x < 768; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 420);
    ctx.stroke();
  }

  const cols = ['BACKLOG', 'IN PROGRESS', 'QA REVIEW', 'SHIPPED'];
  const colors = ['#fde68a', '#bae6fd', '#fbcfe8', '#bbf7d0'];
  cols.forEach((label, ci) => {
    const cx = 24 + ci * 184;
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 15px Inter, sans-serif';
    ctx.fillText(label, cx + 10, 40);
    ctx.fillStyle = colors[ci];
    ctx.fillRect(cx + 6, 48, 152, 4);
    if (ci < 3) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(cx + 174, 24, 2, 370);
    }

    const noteCount = ci === 1 ? 4 : ci === 3 ? 3 : 3;
    for (let n = 0; n < noteCount; n += 1) {
      const ny = 72 + n * 82;
      const tilt = ((ci + n) % 2 === 0 ? -1 : 1) * 0.025;
      ctx.save();
      ctx.translate(cx + 82, ny + 30);
      ctx.rotate(tilt);
      ctx.fillStyle = 'rgba(15,23,42,0.12)';
      ctx.fillRect(-66, -24, 134, 62);
      ctx.fillStyle = ['#fef08a', '#e0f2fe', '#fce7f3', '#dcfce7', '#ffedd5'][(ci * 2 + n) % 5];
      ctx.fillRect(-68, -28, 134, 62);
      ctx.fillStyle = 'rgba(15,23,42,0.55)';
      ctx.fillRect(-54, -14, 78, 6);
      ctx.fillStyle = 'rgba(15,23,42,0.3)';
      ctx.fillRect(-54, 0, 102, 5);
      ctx.fillRect(-54, 12, 64, 5);
      ctx.restore();
    }
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

/** Draw live digital LED clock onto a canvas */
export function drawClockCanvas(ctx: CanvasRenderingContext2D, date = new Date()) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#090f1a';
  ctx.fillRect(0, 0, w, h);

  // Inner bezel border
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  const timeStr = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  const dateStr = date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).toUpperCase();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#38bdf8';
  ctx.shadowColor = '#0ea5e9';
  ctx.shadowBlur = 18;
  ctx.font = '700 84px "JetBrains Mono", monospace';
  ctx.fillText(timeStr, w / 2, h * 0.56);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 26px Inter, sans-serif';
  ctx.fillText(dateStr, w / 2, h * 0.84);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(34, 34, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#64748b';
  ctx.font = '600 18px Inter, sans-serif';
  ctx.fillText('LOCAL STUDIO TIME', 50, 40);
}

/** Draw Conference Room live architecture blueprint & pipeline display */
export function drawConferenceScreen(
  ctx: CanvasRenderingContext2D,
  project: ProjectRecord | null,
  activeBuilders: number,
  doneBuilders: number
) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = '#0b1222';
  ctx.fillRect(0, 0, w, h);

  // Blueprint grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y < h; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 18px JetBrains Mono, monospace';
  ctx.fillText('WAR ROOM  •  ARCHITECTURE & DELIVERY PIPELINE', 34, 42);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 34px Inter, sans-serif';
  ctx.fillText(project ? project.name : 'Awaiting CEO Command', 34, 88);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 18px Inter, sans-serif';
  ctx.fillText(
    project
      ? `${project.mode === 'gemini' ? 'GEMINI API LIVE' : 'SIMULATION ENGINE'}  •  ${doneBuilders}/10 Deliverables Ready  •  ${activeBuilders} Active`
      : 'Issue a build command from the Boss Bar or Reception Desk to initiate all 10 AI engineers.',
    34,
    122
  );

  // 6 pipeline stage boxes
  const stages = ['Research', 'Architect', 'Design/DB/Copy', 'FE + BE', 'QA + Sec', 'Deploy'];
  const stageIdx = project?.pipelineStage ?? -1;
  stages.forEach((label, i) => {
    const bx = 34 + i * 158;
    const by = 165;
    const completed = project?.status === 'completed' || i < stageIdx;
    const active = project?.status === 'building' && i === stageIdx;

    ctx.fillStyle = completed ? '#065f46' : active ? '#312e81' : '#1e293b';
    ctx.strokeStyle = completed ? '#34d399' : active ? '#818cf8' : '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, by, 140, 88, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 16px Inter, sans-serif';
    ctx.fillText(label, bx + 14, by + 40);
    ctx.fillStyle = completed ? '#6ee7b7' : active ? '#a5b4fc' : '#64748b';
    ctx.font = '600 13px JetBrains Mono, monospace';
    ctx.fillText(completed ? 'DONE' : active ? 'RUNNING' : 'QUEUED', bx + 14, by + 68);

    if (i < stages.length - 1) {
      ctx.strokeStyle = completed ? '#34d399' : '#475569';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx + 140, by + 44);
      ctx.lineTo(bx + 158, by + 44);
      ctx.stroke();
    }
  });

  // Architecture blueprint node sketch
  ctx.fillStyle = 'rgba(15,23,42,0.75)';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(34, 286, 932, 186, 14);
  ctx.fill();
  ctx.stroke();

  const boxes = [
    { x: 64, y: 325, w: 170, h: 100, t: 'Client UI', s: 'React + Tailwind', c: '#14b8a6' },
    { x: 294, y: 325, w: 170, h: 100, t: 'API Gateway', s: 'REST + Validation', c: '#f59e0b' },
    { x: 524, y: 325, w: 170, h: 100, t: 'Database', s: 'SQL Schema + Seed', c: '#8b5cf6' },
    { x: 754, y: 325, w: 180, h: 100, t: 'Live Bundle', s: 'QA 12/12 • ZIP', c: '#06b6d4' },
  ];
  boxes.forEach((b, i) => {
    ctx.strokeStyle = b.c;
    ctx.lineWidth = 3;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 20px Inter, sans-serif';
    ctx.fillText(b.t, b.x + 18, b.y + 42);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 14px JetBrains Mono, monospace';
    ctx.fillText(b.s, b.x + 18, b.y + 72);
    if (i < boxes.length - 1) {
      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(b.x + b.w, b.y + 50);
      ctx.lineTo(b.x + b.w + 60, b.y + 50);
      ctx.stroke();
    }
  });
}

/** Dynamic computer monitor screen texture updater */
export function drawMonitorScreen(
  ctx: CanvasRenderingContext2D,
  roleId: EmployeeId,
  accent: string,
  status: EmployeeStatus,
  progress: number,
  tick: number,
  taskLabel: string
) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = status === 'idle' ? '#0f172a' : '#090e1a';
  ctx.fillRect(0, 0, w, h);

  // Title bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, w, 24);
  ['#ef4444', '#f59e0b', '#22c55e'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(14 + i * 14, 12, 4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 11px JetBrains Mono, monospace';
  ctx.fillText(`${roleId.toUpperCase()} • ${status.toUpperCase()}`, 64, 16);

  if (status === 'idle') {
    // Cozy idle glowing screen graphic
    const pulse = 0.5 + 0.5 * Math.sin(tick * 0.08);
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.25 + pulse * 0.25;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 + 8, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 15px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STANDBY', w / 2, h / 2 + 12);
    ctx.textAlign = 'left';
    return;
  }

  // Simulated role-specific visuals
  if (roleId === 'designer') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(14, 34, 100, 96);
    ctx.fillStyle = accent;
    ctx.fillRect(124, 34, 118, 42);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(124, 84, 56, 46);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(186, 84, 56, 46);
  } else if (roleId === 'qa') {
    for (let i = 0; i < 6; i += 1) {
      const y = 38 + i * 16;
      const ok = progress > i * 15 || status === 'done';
      ctx.fillStyle = ok ? '#22c55e' : '#64748b';
      ctx.fillRect(14, y, 10, 10);
      ctx.fillStyle = ok ? '#dcfce7' : '#94a3b8';
      ctx.fillRect(30, y + 2, 120 + (i % 3) * 28, 6);
    }
  } else {
    // Scrolling glowing code / terminal lines
    const scroll = (tick * 2) % 24;
    for (let i = 0; i < 7; i += 1) {
      const y = 36 + i * 14 - (status === 'working' ? scroll % 14 : 0);
      if (y < 28 || y > h - 22) continue;
      ctx.fillStyle = i % 3 === 0 ? accent : '#38bdf8';
      ctx.fillRect(14, y, 28 + ((i * 19) % 34), 6);
      ctx.fillStyle = i % 2 === 0 ? '#cbd5e1' : '#64748b';
      ctx.fillRect(54 + ((i * 13) % 20), y, 65 + ((i * 37) % 105), 6);
    }
  }

  // Progress bar along bottom
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(14, h - 18, w - 28, 8);
  ctx.fillStyle = status === 'done' ? '#22c55e' : accent;
  ctx.fillRect(14, h - 18, ((w - 28) * Math.max(8, progress)) / 100, 8);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 9px Inter, sans-serif';
  ctx.fillText(taskLabel.slice(0, 32), 14, h - 24);
}

/** Stylized expressive character face canvas textures */
export function getFaceTexture(skinTone: string, expression: FacialExpression): THREE.CanvasTexture {
  const key = `face-${skinTone}-${expression}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = skinTone;
  ctx.fillRect(0, 0, 128, 128);

  // Subtle rosy cheeks
  ctx.fillStyle = 'rgba(244, 114, 182, 0.24)';
  ctx.beginPath();
  ctx.ellipse(30, 74, 12, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(98, 74, 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & eyebrows
  ctx.strokeStyle = '#1e1b18';
  ctx.fillStyle = '#1e1b18';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';

  if (expression === 'celebrating') {
    // Happy curved closed eyes ^ ^
    ctx.beginPath(); ctx.arc(40, 56, 10, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(88, 56, 10, Math.PI, 0); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(40, 56, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(88, 56, 6.5, 0, Math.PI * 2); ctx.fill();
    // Eye shine
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(42.5, 53.5, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(90.5, 53.5, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e1b18';
  }

  // Brows
  ctx.lineWidth = 4;
  if (expression === 'focused') {
    ctx.beginPath(); ctx.moveTo(28, 41); ctx.lineTo(50, 46); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(100, 41); ctx.lineTo(78, 46); ctx.stroke();
  } else if (expression === 'thinking') {
    ctx.beginPath(); ctx.moveTo(28, 43); ctx.lineTo(50, 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(78, 44); ctx.lineTo(100, 44); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(29, 41); ctx.quadraticCurveTo(40, 35, 51, 41); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(77, 41); ctx.quadraticCurveTo(88, 35, 99, 41); ctx.stroke();
  }

  // Mouth
  ctx.lineWidth = 4.5;
  if (expression === 'happy' || expression === 'celebrating') {
    ctx.beginPath();
    ctx.arc(64, 78, expression === 'celebrating' ? 16 : 13, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    if (expression === 'celebrating') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(64, 80, 12, 0, Math.PI);
      ctx.fill();
    }
  } else if (expression === 'focused') {
    ctx.beginPath();
    ctx.moveTo(52, 86);
    ctx.lineTo(76, 86);
    ctx.stroke();
  } else if (expression === 'thinking') {
    ctx.beginPath();
    ctx.arc(68, 88, 6, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // relaxed gentle smile
    ctx.beginPath();
    ctx.moveTo(50, 84);
    ctx.quadraticCurveTo(64, 92, 78, 84);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

/** Subtle TV / arcade screen textures */
export function getArcadeScreenTexture(): THREE.CanvasTexture {
  const key = 'arcade-screen';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#22d3ee';
  ctx.font = '800 22px JetBrains Mono, monospace';
  ctx.fillText('PIXEL RUN', 58, 56);
  ctx.fillStyle = '#f43f5e';
  for (let i = 0; i < 6; i += 1) {
    ctx.fillRect(36 + i * 32, 92, 20, 14);
  }
  ctx.fillStyle = '#facc15';
  ctx.fillRect(114, 188, 28, 20);
  ctx.fillStyle = '#a855f7';
  ctx.font = '700 14px Inter, sans-serif';
  ctx.fillText('HIGH SCORE 98400', 58, 232);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

/** HR & Manager Cabin sprint progress whiteboard texture */
export function getSprintBoardTexture(): THREE.CanvasTexture {
  const key = 'sprint-board';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 280;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 280);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, 492, 260);
  ctx.fillStyle = '#581c87';
  ctx.font = '800 18px Inter, sans-serif';
  ctx.fillText('SPRINT 14  •  TEAM VELOCITY & CAPACITY', 24, 38);

  const metrics = [
    ['RESEARCH & ARCH', 0.9, '#6366f1'],
    ['DESIGN & COPY', 0.85, '#ec4899'],
    ['FE / BE / DB', 0.72, '#0ea5e9'],
    ['QA & SECURITY', 0.8, '#22c55e'],
  ] as const;
  metrics.forEach(([label, pct, col], i) => {
    const y = 76 + i * 44;
    ctx.fillStyle = '#334155';
    ctx.font = '700 12px Inter, sans-serif';
    ctx.fillText(label, 24, y);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(160, y - 12, 220, 16);
    ctx.fillStyle = col;
    ctx.fillRect(160, y - 12, Math.round(220 * pct), 16);
    ctx.fillStyle = '#0f172a';
    ctx.fillText(`${Math.round(pct * 100)}%`, 392, y);
  });

  // Mini burndown sparkline card
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(425, 62, 62, 180);
  ctx.strokeStyle = '#7c3aed';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(432, 86);
  ctx.lineTo(448, 118);
  ctx.lineTo(464, 152);
  ctx.lineTo(480, 220);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

/** Lush manicured corporate campus grass lawn with subtle mowing stripes */
export function getGrassTexture(): THREE.CanvasTexture {
  const key = 'campus-grass';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#6ca856' : '#639c4e';
    ctx.fillRect(0, i * 64, 512, 64);
  }
  for (let i = 0; i < 2400; i += 1) {
    const x = (i * 137) % 512;
    const y = (i * 293) % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(134, 194, 102, 0.28)' : 'rgba(65, 114, 51, 0.22)';
    ctx.fillRect(x, y, 2, 4);
  }
  const tex = configureRepeat(new THREE.CanvasTexture(canvas), 20, 20);
  textureCache.set(key, tex);
  return tex;
}

/** Architectural travertine / stone paver plaza tiles */
export function getPlazaStoneTexture(): THREE.CanvasTexture {
  const key = 'plaza-stone';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#c5c0b5';
  ctx.fillRect(0, 0, 512, 512);
  const tones = ['#ded9cf', '#d7d1c6', '#e2ddd4', '#d1cbc0'];
  for (let r = 0; r < 8; r += 1) {
    const off = (r % 2) * 32;
    for (let c = -1; c < 9; c += 1) {
      ctx.fillStyle = tones[(r * 3 + Math.abs(c)) % tones.length];
      ctx.fillRect(c * 64 + off + 2, r * 64 + 2, 60, 60);
    }
  }
  const tex = configureRepeat(new THREE.CanvasTexture(canvas), 8, 6);
  textureCache.set(key, tex);
  return tex;
}

/** Clean corporate asphalt road / driveway texture */
export function getAsphaltTexture(): THREE.CanvasTexture {
  const key = 'asphalt';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#3f4652';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i += 1) {
    const x = (i * 89) % 256;
    const y = (i * 151) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.12)';
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = configureRepeat(new THREE.CanvasTexture(canvas), 14, 2);
  textureCache.set(key, tex);
  return tex;
}

/** Distant city glass-tower window facade texture */
export function getTowerWindowsTexture(isEvening: boolean): THREE.CanvasTexture {
  const key = `tower-win-${isEvening ? 'eve' : 'day'}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = isEvening ? '#1e293b' : '#7b94ad';
  ctx.fillRect(0, 0, 256, 512);
  for (let y = 12; y < 500; y += 22) {
    for (let x = 10; x < 246; x += 24) {
      const lit = (x * 7 + y * 13) % 5 !== 0;
      if (isEvening) {
        ctx.fillStyle = lit ? ((x + y) % 3 === 0 ? '#fde68a' : '#bae6fd') : '#0f172a';
      } else {
        ctx.fillStyle = lit ? '#d9eeff' : '#5e7a96';
      }
      ctx.fillRect(x, y, 16, 12);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

/** Subtle ambient standby screen for expansion corporate pod desks */
export function getAmbientMonitorTexture(variant: number): THREE.CanvasTexture {
  const key = `ambient-mon-${variant % 3}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 120;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 192, 120);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 192, 18);
  const accent = ['#38bdf8', '#6366f1', '#14b8a6'][variant % 3];
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? accent : '#475569';
    ctx.fillRect(14, 28 + i * 13, 36 + ((i * 29 + variant * 17) % 110), 6);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

/** Warm golden coastal beach sand with soft ripples */
export function getBeachSandTexture(): THREE.CanvasTexture {
  const key = 'beach-sand';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ead4a4';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 16) {
    ctx.fillStyle = y % 32 === 0 ? 'rgba(255, 248, 220, 0.25)' : 'rgba(194, 155, 92, 0.14)';
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 64) {
      ctx.quadraticCurveTo(x + 32, y + (y % 32 === 0 ? 5 : -5), x + 64, y);
    }
    ctx.lineTo(512, y + 10);
    ctx.lineTo(0, y + 10);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 1800; i += 1) {
    const x = (i * 173) % 512;
    const y = (i * 257) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(161,128,74,0.18)';
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = configureRepeat(new THREE.CanvasTexture(canvas), 16, 16);
  textureCache.set(key, tex);
  return tex;
}

/** Sparkling turquoise ocean water texture */
export function getOceanTexture(mode: 'day' | 'golden' | 'evening'): THREE.CanvasTexture {
  const key = `ocean-${mode}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const base = mode === 'evening' ? '#0b2545' : mode === 'golden' ? '#166088' : '#0284c7';
  const crest = mode === 'evening' ? '#38bdf8' : mode === 'golden' ? '#fcd34d' : '#bae6fd';
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 120; i += 1) {
    const x = (i * 97) % 512;
    const y = (i * 59) % 512;
    const w = 28 + (i % 5) * 14;
    ctx.fillStyle = crest;
    ctx.globalAlpha = mode === 'evening' ? 0.14 : 0.22;
    ctx.fillRect(x, y, w, 3);
  }
  ctx.globalAlpha = 1;
  const tex = configureRepeat(new THREE.CanvasTexture(canvas), 20, 20);
  textureCache.set(key, tex);
  return tex;
}

/** Crisp Gaming Lounge TV console display texture */
export function getGamingTvTexture(): THREE.CanvasTexture {
  const key = 'gaming-tv';
  if (textureCache.has(key)) return textureCache.get(key)!;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 288;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 512, 288);
  g.addColorStop(0, '#0f172a');
  g.addColorStop(0.6, '#1e1b4b');
  g.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 288);
  // Stylized sunset racing horizon
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(256, 138, 52, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#fb923c';
  ctx.fillRect(204, 138, 104, 12);
  // Grid perspective road
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(256, 150);
    ctx.lineTo(i * 102, 288);
    ctx.stroke();
  }
  for (let y = 166; y < 288; y += 22) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText('TURBO DRIFT 3D', 24, 42);
  ctx.fillStyle = '#22d3ee';
  ctx.font = '700 13px monospace';
  ctx.fillText('P1 READY  •  PRESS START', 24, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Executive architectural entrance fascia sign texture
 * Matching favicon.svg & lobby brand identity (brushed slate-navy, brushed aluminum trim,
 * rounded gradient "1" icon mark, crisp white wordmark & AI Software Studio subtitle).
 */
export function getEntranceFasciaTexture(): THREE.CanvasTexture {
  const key = 'entrance-fascia-sign';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 280;
  const ctx = canvas.getContext('2d')!;

  // Rich brushed slate-indigo metallic gradient (never flat pitch-black!)
  const bg = ctx.createLinearGradient(0, 0, 1280, 280);
  bg.addColorStop(0, '#1e293b');
  bg.addColorStop(0.5, '#0f172a');
  bg.addColorStop(1, '#1e293b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 280);

  // Subtle horizontal brushed metallic sheen streaks
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  for (let y = 0; y < 280; y += 6) {
    ctx.fillRect(0, y, 1280, 2);
  }

  // Soft overhead architectural glow halo
  const halo = ctx.createRadialGradient(640, 120, 40, 640, 140, 560);
  halo.addColorStop(0, 'rgba(56, 189, 248, 0.20)');
  halo.addColorStop(0.55, 'rgba(99, 102, 241, 0.10)');
  halo.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 1280, 280);

  // Crisp inner hairline accent frame
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(14, 14, 1252, 252, 18);
  ctx.stroke();

  // Signature cyan-to-indigo bottom accent bar
  const bar = ctx.createLinearGradient(120, 0, 1160, 0);
  bar.addColorStop(0, 'rgba(14, 165, 233, 0)');
  bar.addColorStop(0.2, '#38bdf8');
  bar.addColorStop(0.5, '#6366f1');
  bar.addColorStop(0.8, '#38bdf8');
  bar.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = bar;
  ctx.fillRect(120, 252, 1040, 6);

  // Matching squircle "1" icon mark (identical to favicon.svg & lobby wall!)
  const iconX = 118;
  const iconY = 66;
  const iconS = 148;
  const ig = ctx.createLinearGradient(iconX, iconY, iconX + iconS, iconY + iconS);
  ig.addColorStop(0, '#0ea5e9');
  ig.addColorStop(0.55, '#4f46e5');
  ig.addColorStop(1, '#312e81');
  ctx.fillStyle = ig;
  ctx.beginPath();
  ctx.roundRect(iconX, iconY, iconS, iconS, 36);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Bold geometric "1" inside badge
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 94px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('1', iconX + iconS / 2, iconY + iconS / 2 + 4);

  // Pulse dot accent on icon badge
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(iconX + iconS - 26, iconY + 30, 10, 0, Math.PI * 2);
  ctx.fill();

  // Crisp executive wordmark
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 88px system-ui, -apple-system, sans-serif';
  ctx.fillText('OneSoftwareOffice', 302, 146);

  // Refined spaced tagline underneath
  ctx.fillStyle = '#7dd3fc';
  ctx.font = '600 24px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText('A G E N T I C   A I   S O F T W A R E   S T U D I O', 308, 198);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}
