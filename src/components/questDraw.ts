import { SWORD_COLORS } from '../data/optionsData';

export interface LevelUpStar {
  offsetX: number;
  startY: number;
  speedY: number;
  size: number;
  phase: number;
}

const OUTLINE = '#263D12';

function lerpHex(hexA: string, hexB: string, t: number): string {
  const k = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const rr = Math.round(ar + (br - ar) * k);
  const rg = Math.round(ag + (bg - ag) * k);
  const rb = Math.round(ab + (bb - ab) * k);
  return `#${((1 << 24) + (rr << 16) + (rg << 8) + rb).toString(16).slice(1)}`;
}

/** Crisp integer-snapped pixel rectangle */
function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** Outlined chunky voxel box */
function pbox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = OUTLINE,
  b = 3
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  ctx.fillStyle = outline;
  ctx.fillRect(rx - b, ry - b, rw + b * 2, rh + b * 2);
  ctx.fillStyle = fill;
  ctx.fillRect(rx, ry, rw, rh);
}

/** Draws a stepped diagonal pixel sword centered at handle (0,0) pointing up-right / up */
function drawPixelSword(
  ctx: CanvasRenderingContext2D,
  lvl: number,
  t: number,
  stormAlpha: number
) {
  const isGold = lvl >= 4;
  const mainCol = SWORD_COLORS[lvl];
  const hiCol =
    lvl === 0
      ? '#A98153'
      : lvl === 1
        ? '#C99658'
        : lvl === 2
          ? '#DCE6ED'
          : lvl === 3
            ? '#FFFFFF'
            : '#FFF3D1';
  const shadeCol =
    lvl === 0
      ? '#6B4626'
      : lvl === 1
        ? '#7D5427'
        : lvl === 2
          ? '#6E8394'
          : lvl === 3
            ? '#93A8B8'
            : '#C98100';

  const u = 4; // pixel unit size
  const bladeUnits = 6 + lvl; // Lv.0 stick = 6, Lv.4 Golden Sword = 10

  // Enchantment / golden square glow behind Lv.4 Golden Sword (or in dark storm)
  if (isGold || stormAlpha > 0.08) {
    const pulse = (Math.sin(t * 7) > 0 ? 1 : 0) * 2;
    const gCol = isGold
      ? `rgba(255, 224, 102, ${0.26 + stormAlpha * 0.2})`
      : `rgba(255, 200, 90, ${0.18 * stormAlpha})`;
    px(
      ctx,
      -u * 2 - pulse,
      -u * (bladeUnits + 2) - pulse,
      u * 4 + pulse * 2,
      u * (bladeUnits + 2) + pulse * 2,
      gCol
    );
  }

  if (lvl === 0) {
    // Lv.0 Blocky Starter Stick (no crossguard!)
    pbox(ctx, -2, -u * bladeUnits, 4, u * (bladeUnits + 1), mainCol, OUTLINE, 2);
    px(ctx, -1, -u * bladeUnits + 2, 2, u * (bladeUnits - 1), hiCol);
    // Tiny wood notch pixel
    px(ctx, 2, -u * 4, 3, 3, shadeCol);
    return;
  }

  // Pommel & grip
  pbox(ctx, -3, 2, 6, 8, '#6B4626', OUTLINE, 2);
  px(ctx, -4, 9, 8, 4, OUTLINE);
  px(ctx, -2, 10, 4, 2, isGold ? '#FFA900' : '#A5753C');

  // Stepped chunky crossguard
  const gw = lvl >= 3 ? 22 : 18;
  pbox(ctx, -gw / 2, -3, gw, 5, isGold ? '#FFF3D1' : '#FFA900', OUTLINE, 2);
  px(ctx, -gw / 2 + 2, -2, gw - 4, 2, isGold ? '#FFFFFF' : '#FFE066');

  // Blocky stepped blade
  const bw = lvl >= 3 ? 9 : 7;
  const bh = bladeUnits * u;
  pbox(ctx, -bw / 2, -3 - bh, bw, bh, mainCol, OUTLINE, 2);
  // Crisp pixel tip step
  pbox(ctx, -2.5, -3 - bh - 4, 5, 4, hiCol, OUTLINE, 2);

  // Two-tone pixel bevel shading
  px(ctx, -bw / 2, -3 - bh + 2, Math.floor(bw / 2), bh - 3, hiCol);
  px(ctx, 0, -3 - bh + 2, Math.ceil(bw / 2), bh - 3, shadeCol);

  // Enchantment pixel glint traveling up the blade for Lv.3 & Lv.4!
  if (lvl >= 3) {
    const glintPos = ((t * 28) % (bh - 6)) + 3;
    px(ctx, -bw / 2 + 1, -3 - glintPos, bw - 2, 3, '#FFFFFF');
  }
}

export function drawSun(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  const pulse = Math.round(Math.sin(t * 2.4) * 3);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Outer blocky amber halo squares
  px(ctx, -38 - pulse, -38 - pulse, 76 + pulse * 2, 76 + pulse * 2, 'rgba(255, 224, 102, 0.22)');
  px(ctx, -30 - pulse / 2, -30 - pulse / 2, 60 + pulse, 60 + pulse, 'rgba(255, 169, 0, 0.34)');

  // Chunky pixel sun rays (N/S/E/W + diagonal square corners)
  const ray = '#FFA900';
  const rayOff = 28 + Math.round(Math.sin(t * 3.5) * 2);
  px(ctx, -6, -rayOff - 10, 12, 8, ray);
  px(ctx, -6, rayOff + 2, 12, 8, ray);
  px(ctx, -rayOff - 10, -6, 8, 12, ray);
  px(ctx, rayOff + 2, -6, 8, 12, ray);

  // Diagonal corner pips
  px(ctx, -rayOff - 2, -rayOff - 2, 7, 7, '#FFE066');
  px(ctx, rayOff - 5, -rayOff - 2, 7, 7, '#FFE066');
  px(ctx, -rayOff - 2, rayOff - 5, 7, 7, '#FFE066');
  px(ctx, rayOff - 5, rayOff - 5, 7, 7, '#FFE066');

  // Chunky square sun body
  pbox(ctx, -22, -22, 44, 44, '#FFA900', '#C98100', 3);
  px(ctx, -18, -18, 36, 36, '#FFD24D');
  px(ctx, -12, -12, 24, 24, '#FFF3D1');
  px(ctx, -12, -12, 10, 10, '#FFFFFF');
  ctx.restore();
}

export function drawMoon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  alpha: number
) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(Math.round(x), Math.round(y));

  // Blocky moonlight square halos
  px(ctx, -40, -40, 80, 80, 'rgba(217, 242, 255, 0.14)');
  px(ctx, -30, -30, 60, 60, 'rgba(255, 243, 209, 0.2)');

  // Chunky square crescent moon built on pixel grid
  px(ctx, -18, -22, 36, 44, '#DCE6ED');
  px(ctx, -22, -14, 4, 28, '#DCE6ED');
  px(ctx, -14, -18, 28, 36, '#FFF3D1');
  // Cut out right-inner square to form a crisp voxel crescent!
  px(ctx, -4, -14, 22, 28, '#36545E');
  px(ctx, 2, -18, 18, 36, '#36545E');

  // Tiny twinkling square pixel stars
  const stars = [
    [-46, -24, 4],
    [32, -28, 4],
    [44, 6, 3],
    [-34, 26, 3],
    [22, 28, 4],
    [-58, 4, 3],
  ];
  stars.forEach(([sx, sy, sz], i) => {
    const on = Math.sin(t * 3.4 + i * 1.9) > -0.25;
    if (!on) return;
    px(ctx, sx, sy, sz, sz, i % 2 === 0 ? '#FFF3D1' : '#D9F2FF');
  });

  ctx.restore();
}

export function drawVoxelCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  color: string,
  shadeColor: string
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const u = Math.round(8 * scale);
  // Crisp flat rectangular layered Minecraft-style cloud
  px(ctx, rx, ry, u * 10, u * 2, color);
  px(ctx, rx + u * 2, ry - u, u * 5, u, color);
  px(ctx, rx, ry + u * 2, u * 10, Math.max(3, Math.round(u * 0.55)), shadeColor);
}

export function drawRainbow(
  ctx: CanvasRenderingContext2D,
  W: number,
  horizonY: number,
  alpha: number
) {
  if (alpha <= 0.02) return;
  // Strictly NO pink! Coral, Amber, Cream-Gold, Fresh Olive, Sky Blue, Periwinkle
  const bands = ['#D84F2A', '#FFA900', '#FBE06B', '#8FB547', '#6EC1F0', '#7D9FC9'];
  const cell = 8;
  const cx = Math.round(W * 0.5);
  const baseY = Math.round(horizonY);
  const outerR = Math.round(Math.min(W * 0.34, Math.max(150, horizonY * 1.12)));
  const bandW = 9;
  const innerR = outerR - bands.length * bandW;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(0.76, alpha * 0.76));

  // Sample on a clean voxel grid so steep arches have zero gaps and sit flush on horizonY
  for (let rowY = baseY - cell; rowY + cell > baseY - outerR - cell; rowY -= cell) {
    if (rowY < -cell) break;
    const dy = baseY - (rowY + cell * 0.5);
    for (let dx = -Math.ceil(outerR / cell) * cell; dx <= outerR; dx += cell) {
      const dist = Math.hypot(dx + cell * 0.5, dy);
      if (dist > outerR || dist <= innerR) continue;
      const bi = Math.floor((outerR - dist) / bandW);
      if (bi < 0 || bi >= bands.length) continue;
      ctx.fillStyle = bands[bi];
      const drawH = Math.min(cell, baseY - rowY);
      ctx.fillRect(cx + dx, rowY, cell, drawH);
    }
  }
  ctx.restore();
}

export function drawLightningBolt(
  ctx: CanvasRenderingContext2D,
  points: Array<{ x: number; y: number }>,
  intensity: number
) {
  if (points.length < 2 || intensity <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, intensity * 1.15);

  // Draw crisp orthogonal stepped pixel segments (horizontal + vertical blocks)
  const drawStepped = (thickness: number, color: string) => {
    ctx.fillStyle = color;
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const x1 = Math.round(a.x);
      const y1 = Math.round(a.y);
      const x2 = Math.round(b.x);
      const y2 = Math.round(b.y);
      const midY = Math.round((y1 + y2) / 2);

      // Vertical leg 1
      ctx.fillRect(x1 - thickness / 2, Math.min(y1, midY), thickness, Math.abs(midY - y1) + thickness / 2);
      // Horizontal jog
      ctx.fillRect(Math.min(x1, x2) - thickness / 2, midY - thickness / 2, Math.abs(x2 - x1) + thickness, thickness);
      // Vertical leg 2
      ctx.fillRect(x2 - thickness / 2, Math.min(midY, y2), thickness, Math.abs(y2 - midY) + thickness / 2);
    }
  };

  drawStepped(14, 'rgba(255, 224, 130, 0.45)');
  drawStepped(6, '#FFF8D6');
  drawStepped(2, '#FFFFFF');
  ctx.restore();
}

/** Renders the full Minecraft-style checkerboard grass block meadow + cobblestone path trail */
export function drawVoxelMeadow(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  skyH: number,
  stormAlpha: number
) {
  const tile = 40;
  const gA = lerpHex('#9CC653', '#587738', stormAlpha);
  const gB = lerpHex('#8FB547', '#4C692F', stormAlpha);
  const gC = lerpHex('#7BA416', '#3F5B24', stormAlpha);
  const spLight = lerpHex('#CBE68C', '#698A46', stormAlpha);
  const spDark = lerpHex('#628B2A', '#344C1E', stormAlpha);

  const cobA = lerpHex('#C8CFBF', '#6A7B7A', stormAlpha);
  const cobB = lerpHex('#B3BCAA', '#5A6B69', stormAlpha);
  const cobSeam = lerpHex('#8D9884', '#3E4E4C', stormAlpha);

  // Grass block top cliff horizon edge (classic Minecraft dirt + grass lip!)
  const dirtTop = lerpHex('#8E633A', '#4D3824', stormAlpha);
  const dirtShade = lerpHex('#734D2A', '#3A2919', stormAlpha);
  px(ctx, 0, skyH, W, 16, dirtTop);
  for (let x = 0; x < W; x += 16) {
    if (((x / 16) | 0) % 2 === 0) px(ctx, x, skyH + 6, 8, 8, dirtShade);
    px(ctx, x, skyH - 2, 16, 6, ((x / 16) | 0) % 2 === 0 ? gA : gB);
    // Overhanging grass pixel teeth
    if (((x / 16) | 0) % 3 === 0) px(ctx, x + 4, skyH + 4, 4, 4, gB);
  }

  const startY = Math.round(skyH + 14);
  const arenaCx = W * 0.5;
  const arenaCy = startY + (H - startY) * 0.5;
  const rxOuter = W * 0.36;
  const ryOuter = (H - startY) * 0.38;

  for (let y = startY; y < H; y += tile) {
    const row = Math.floor((y - startY) / tile);
    for (let x = 0; x < W; x += tile) {
      const col = Math.floor(x / tile);
      const hash = Math.abs(Math.sin(row * 12.9898 + col * 78.233) * 43758.5453) % 1;

      // Check if tile sits on the blocky cobblestone arena ring
      const tcx = x + tile / 2;
      const tcy = y + tile / 2;
      const normDist = Math.hypot((tcx - arenaCx) / rxOuter, (tcy - arenaCy) / ryOuter);
      const isCobble = normDist >= 0.88 && normDist <= 1.1;

      if (isCobble) {
        px(ctx, x, y, tile, tile, cobSeam);
        px(ctx, x + 2, y + 2, tile - 4, tile - 4, (row + col) % 2 === 0 ? cobA : cobB);
        // Inner blocky cobble stones
        px(ctx, x + 4, y + 4, 14, 12, cobA);
        px(ctx, x + 21, y + 5, 13, 10, cobSeam);
        px(ctx, x + 22, y + 6, 11, 8, cobB);
        px(ctx, x + 5, y + 21, 16, 12, cobSeam);
        px(ctx, x + 6, y + 22, 14, 10, cobB);
        px(ctx, x + 24, y + 20, 10, 13, cobA);
      } else {
        const base =
          (row + col) % 2 === 0
            ? hash > 0.72
              ? gC
              : gA
            : hash > 0.65
              ? gC
              : gB;
        px(ctx, x, y, tile, tile, base);
        // Crisp Minecraft-style pixel speckles (subtle, never busy)
        if (hash < 0.38) {
          px(ctx, x + 6, y + 8, 4, 4, spLight);
          px(ctx, x + 24, y + 26, 4, 4, spDark);
        } else if (hash > 0.62) {
          px(ctx, x + 26, y + 10, 4, 4, spDark);
          px(ctx, x + 10, y + 28, 4, 4, spLight);
        }
      }
    }
  }
}

/** Chunky blocky Minecraft-style oak tree framing the edges of the meadow */
export function drawVoxelTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  stormAlpha: number
) {
  const u = Math.round(6 * scale);
  const bark = lerpHex('#7B542E', '#4A331D', stormAlpha);
  const barkShade = lerpHex('#5E3E20', '#362413', stormAlpha);
  const leafLight = lerpHex('#8FB547', '#4E6B32', stormAlpha);
  const leafMid = lerpHex('#628B2A', '#3B5624', stormAlpha);
  const leafDark = lerpHex('#4B711C', '#2A4018', stormAlpha);

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Square ground shadow
  px(ctx, -u * 3.5, -u * 0.4, u * 7, u * 1.8, 'rgba(38, 61, 18, 0.24)');

  // Chunky bark trunk
  pbox(ctx, -u, -u * 5, u * 2, u * 5.2, bark, OUTLINE, 2);
  px(ctx, u * 0.2, -u * 5, u * 0.8, u * 5.2, barkShade);

  // Stepped 3D voxel leaf canopy
  pbox(ctx, -u * 3.5, -u * 8.5, u * 7, u * 4, leafMid, OUTLINE, 2);
  px(ctx, -u * 3.5, -u * 5.6, u * 7, u * 1.1, leafDark);
  px(ctx, -u * 3.2, -u * 8.2, u * 2.2, u * 1.2, leafLight);

  pbox(ctx, -u * 2.5, -u * 10.8, u * 5, u * 2.6, leafMid, OUTLINE, 2);
  px(ctx, -u * 2.2, -u * 10.5, u * 2.8, u * 1.2, leafLight);
  px(ctx, u * 0.8, -u * 9.3, u * 1.6, u * 1.0, leafDark);

  pbox(ctx, -u * 1.3, -u * 12.2, u * 2.6, u * 1.5, leafLight, OUTLINE, 2);
  ctx.restore();
}

/** Static wooden torch post (baked into offscreen bgNightCanvas for zero per-frame cost) */
export function drawVoxelTorchPost(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  // Square ground shadow
  px(ctx, rx - 8, ry + 2, 16, 6, 'rgba(38, 61, 18, 0.26)');
  // Wooden fence/torch stick
  pbox(ctx, rx - 4, ry - 26, 8, 28, '#7B542E', OUTLINE, 2);
  px(ctx, rx, ry - 26, 4, 28, '#5E3E20');
}

/** Dynamic flickering torch flame & warm translucent amber pool (zero gradients/shadowBlur) */
export function drawVoxelTorchFlame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  stormAlpha: number
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const flicker = Math.sin(t * 14 + rx) > 0 ? 1 : 0;

  const glowBoost = 0.22 + stormAlpha * 0.78;
  const rOuter = (66 + flicker * 8) * (0.68 + stormAlpha * 0.42);
  const rMid = (40 + flicker * 5) * (0.72 + stormAlpha * 0.35);
  px(
    ctx,
    rx - rOuter,
    ry - rOuter * 0.65 - 10,
    rOuter * 2,
    rOuter * 1.3,
    `rgba(255, 169, 0, ${0.14 * glowBoost})`
  );
  px(
    ctx,
    rx - rMid,
    ry - rMid * 0.65 - 14,
    rMid * 2,
    rMid * 1.3,
    `rgba(255, 224, 102, ${0.22 * glowBoost})`
  );

  // Blocky glowing flame head
  pbox(ctx, rx - 5, ry - 36, 10, 10, '#D84F2A', OUTLINE, 2);
  px(ctx, rx - 4, ry - 35 - flicker * 2, 8, 8 + flicker * 2, '#FFA900');
  px(ctx, rx - 2, ry - 33 - flicker, 4, 5, '#FFF3D1');

  // Rising tiny square ember pixel
  const embY = ry - 40 - Math.round((t * 28 + rx * 0.3) % 18);
  px(ctx, rx + (flicker ? 3 : -4), embY, 3, 3, flicker ? '#FFA900' : '#FFE066');
}

/** Glowing blocky corner torch (post + dynamic flame) */
export function drawVoxelTorch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  stormAlpha: number
) {
  drawVoxelTorchPost(ctx, x, y);
  drawVoxelTorchFlame(ctx, x, y, t, stormAlpha);
}

export function drawGrassTuft(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  phase: number,
  scale = 1
) {
  const sway = Math.round(Math.sin(t * 2.8 + phase) * 1.5);
  const rx = Math.round(x);
  const ry = Math.round(y);
  const u = Math.max(3, Math.round(3.5 * scale));
  px(ctx, rx - u * 2 + sway, ry - u * 2, u, u * 2, '#628B2A');
  px(ctx, rx - u * 0.5, ry - u * 3, u, u * 3, '#4E741E');
  px(ctx, rx + u + sway, ry - u * 2, u, u * 2, '#628B2A');
}

export function drawFlower(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  phase: number,
  petalColor: string
) {
  const sway = Math.round(Math.sin(t * 3 + phase) * 1);
  const rx = Math.round(x);
  const ry = Math.round(y);
  // Square pixel stem
  px(ctx, rx - 1, ry - 8, 3, 8, '#4E741E');
  // Cross-shaped blocky pixel blossom (NO round circles!)
  const fx = rx + sway;
  const fy = ry - 12;
  px(ctx, fx - 5, fy - 2, 11, 5, petalColor);
  px(ctx, fx - 2, fy - 5, 5, 11, petalColor);
  px(ctx, fx - 2, fy - 2, 5, 5, '#FFA900');
}

export function drawCoin(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  bob: number
) {
  const cy = Math.round(y + Math.sin(t * 4.5 + bob) * 5);
  const rx = Math.round(x);
  const spin = Math.abs(Math.cos(t * 4.2 + bob));
  const w = Math.max(6, Math.round(18 * spin));

  px(ctx, rx - 8, Math.round(y) + 18, 16, 4, 'rgba(38, 61, 18, 0.22)');

  // Chunky spinning pixel-art gold coin
  pbox(ctx, rx - w / 2, cy - 9, w, 18, '#FFA900', OUTLINE, 2);
  if (w >= 10) {
    px(ctx, rx - w / 2 + 2, cy - 7, w - 4, 14, '#FFE066');
    px(ctx, rx - 2, cy - 5, 4, 10, '#C98100');
    px(ctx, rx - w / 2 + 2, cy - 7, 3, 3, '#FFFFFF');
  }
}

export function drawGuideArrow(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  tx: number,
  ty: number,
  t: number,
  isBoss: boolean
) {
  const dx = tx - hx;
  const dy = ty - hy;
  const dist = Math.hypot(dx, dy);
  if (dist < 72) return;

  const ang = Math.atan2(dy, dx);
  const mainCol = isBoss ? '#D84F2A' : '#FFA900';

  // Stepped square pixel trail dots toward objective
  ctx.save();
  for (let d = 72; d < dist - 44; d += 26) {
    const pxX = Math.round(hx + Math.cos(ang) * d);
    const pxY = Math.round(hy + Math.sin(ang) * d);
    px(ctx, pxX - 2, pxY - 2, 5, 5, isBoss ? 'rgba(216,79,42,0.48)' : 'rgba(38,61,18,0.28)');
  }

  // Bouncing chunky pixel pointer arrow near hero
  const r = 46 + Math.round(Math.sin(t * 7) * 5);
  const ax = Math.round(hx + Math.cos(ang) * r);
  const ay = Math.round(hy + Math.sin(ang) * r);
  ctx.translate(ax, ay);
  ctx.rotate(ang);
  px(ctx, -10, -8, 6, 16, OUTLINE);
  px(ctx, -4, -6, 6, 12, OUTLINE);
  px(ctx, 2, -4, 6, 8, OUTLINE);
  px(ctx, 8, -2, 4, 4, OUTLINE);
  px(ctx, -8, -5, 4, 10, mainCol);
  px(ctx, -4, -3, 6, 6, mainCol);
  px(ctx, 2, -1, 4, 2, '#FFF3D1');
  ctx.restore();
}

/** Minecraft-inspired blocky voxel Hero with Lv.0–Lv.4 armor & pixel sword evolution */
export function drawHero(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: number,
  walkPhase: number,
  isMoving: boolean,
  dashTimer: number,
  swordLvl: number,
  t: number,
  victoryDance = false,
  stormAlpha = 0
) {
  const lvl = Math.max(0, Math.min(4, Math.floor(swordLvl)));
  const swingLeg = victoryDance ? Math.round(Math.sin(t * 14) * 5) : isMoving ? Math.round(Math.sin(walkPhase) * 6) : 0;
  const bob = victoryDance
    ? -Math.round(Math.abs(Math.sin(t * 7.5)) * 26)
    : isMoving
      ? -Math.round(Math.abs(Math.sin(walkPhase)) * 4)
      : Math.round(Math.sin(t * 3) * 1.5);
  const blinking = !victoryDance && Math.sin(t * 1.15) > 0.965;
  const rx = Math.round(x);
  const ry = Math.round(y);

  // Soft blocky golden aura for Lv.4 Golden Knight (extra bright in Boss night storm!)
  if (lvl >= 4 || stormAlpha > 0.04) {
    const isKnight = lvl >= 4;
    const boost = isKnight ? 0.58 + stormAlpha * 0.5 : stormAlpha * 0.6;
    const pulse = Math.round(Math.sin(t * 5.2) * 5);
    const aw = (isKnight ? 50 : 44) + pulse;
    px(
      ctx,
      rx - aw,
      ry + bob - aw + 6,
      aw * 2,
      aw * 2 - 4,
      `rgba(255, 169, 0, ${0.14 * boost})`
    );
    px(
      ctx,
      rx - aw * 0.72,
      ry + bob - aw * 0.72 + 4,
      aw * 1.44,
      aw * 1.44 - 2,
      `rgba(255, 243, 209, ${0.22 * boost})`
    );

    // Orbiting enchantment diamond pixel glints for Lv.4 Golden Knight!
    if (isKnight) {
      for (let i = 0; i < 4; i++) {
        const ang = t * 2.5 + (i * Math.PI) / 2;
        const gx = Math.round(rx + Math.cos(ang) * 34);
        const gy = Math.round(ry + bob - 8 + Math.sin(ang) * 20);
        const sz = Math.sin(t * 7 + i) > 0 ? 5 : 3;
        px(ctx, gx - sz / 2, gy - sz / 2, sz, sz, i % 2 === 0 ? '#FFF3D1' : '#FFA900');
      }
    }
  }

  // Blocky square ground shadow
  const shW = victoryDance ? 30 : 36;
  px(ctx, rx - shW / 2, ry + 21, shW, 8, 'rgba(38, 61, 18, 0.25)');

  // Flowing blocky cape (Lv.3 Warm Coral Cape | Lv.4 Gold-Trimmed Royal Coral Cape) or amber scarf (Lv.1–Lv.2)
  if (lvl >= 3) {
    const wave = Math.round(Math.sin(t * (isMoving || victoryDance ? 10 : 4.2)) * 5);
    const dir = -facing;
    const cx0 = rx + dir * 10;
    const cy0 = ry - 6 + bob;
    // Stepped voxel cape segments
    pbox(ctx, dir > 0 ? cx0 - 2 : cx0 - 12, cy0, 14, 22, '#D84F2A', OUTLINE, 2);
    pbox(ctx, dir > 0 ? cx0 + 8 : cx0 - 22, cy0 + 8 + wave, 14, 18, '#D84F2A', OUTLINE, 2);
    if (lvl >= 4) {
      px(ctx, dir > 0 ? cx0 + 8 : cx0 - 22, cy0 + 8 + wave, 14, 3, '#FFA900');
      px(ctx, dir > 0 ? cx0 + 8 : cx0 - 22, cy0 + 23 + wave, 14, 3, '#FFA900');
    } else {
      px(ctx, dir > 0 ? cx0 + 8 : cx0 - 22, cy0 + 22 + wave, 14, 4, '#B33E20');
    }
  } else if (lvl >= 1) {
    // Stepped blocky Sunny Amber scarf trailing behind Lv.1 & Lv.2
    const wave = Math.round(Math.sin(t * (isMoving ? 10.5 : 6)) * 3);
    const dir = -facing;
    pbox(ctx, dir > 0 ? rx + 8 : rx - 20, ry - 4 + bob, 12, 6, '#FFA900', OUTLINE, 2);
    pbox(ctx, dir > 0 ? rx + 18 : rx - 30, ry - 2 + bob + wave, 12, 6, '#FFA900', OUTLINE, 2);
    px(ctx, dir > 0 ? rx + 19 : rx - 28, ry - 1 + bob + wave, 8, 2, '#FFF3D1');
  }

  ctx.save();
  ctx.translate(rx, ry + bob);

  // Swinging blocky legs & boots
  const legCol = lvl >= 4 ? '#FFA900' : lvl >= 2 ? '#3F5B24' : '#7B542E';
  const bootHi = lvl >= 4 ? '#FFF3D1' : lvl === 3 ? '#DCE6ED' : '#6B4626';
  pbox(ctx, -10, 12 + swingLeg, 9, 10, legCol, OUTLINE, 2);
  pbox(ctx, 1, 12 - swingLeg, 9, 10, legCol, OUTLINE, 2);
  px(ctx, -9, 13 + swingLeg, 3, 7, bootHi);
  px(ctx, 2, 13 - swingLeg, 3, 7, bootHi);

  // Blocky Torso Armor Evolution
  if (lvl === 0) {
    // Lv.0 Olive explorer tunic + cream collar
    pbox(ctx, -12, -8, 24, 21, '#8FB547', OUTLINE, 2.5);
    px(ctx, -8, -8, 16, 6, '#FFF3D1');
    px(ctx, -12, 6, 24, 4, '#8B6540');
  } else if (lvl === 1) {
    // Lv.1 Field Scout tunic + diagonal leather strap + amber scarf knot
    pbox(ctx, -12, -8, 24, 21, '#628B2A', OUTLINE, 2.5);
    px(ctx, -12, -8, 5, 5, '#6B4626');
    px(ctx, -7, -3, 5, 5, '#6B4626');
    px(ctx, -2, 2, 5, 5, '#6B4626');
    px(ctx, 3, 6, 5, 5, '#6B4626');
    px(ctx, -12, 7, 24, 4, '#6B4626');
    px(ctx, -3, 6, 6, 6, '#FFA900');
    px(ctx, -10, -8, 20, 4, '#FFA900');
  } else if (lvl === 2) {
    // Lv.2 Layered Bull Ranger vest + golden bull-crest buckle
    pbox(ctx, -12, -8, 24, 21, '#628B2A', OUTLINE, 2.5);
    px(ctx, -10, -7, 20, 14, '#4B711C');
    px(ctx, -2, -7, 4, 14, '#6B4626');
    px(ctx, -12, 7, 24, 4, '#6B4626');
    pbox(ctx, -4, 5, 8, 7, '#FFA900', OUTLINE, 1.5);
    px(ctx, -2, 6, 4, 2, '#FFF3D1');
    px(ctx, -10, -8, 20, 4, '#FFA900');
  } else if (lvl === 3) {
    // Lv.3 Gleaming blocky Silver chestplate & shoulder blocks
    pbox(ctx, -12, -8, 24, 21, '#DCE6ED', OUTLINE, 2.5);
    px(ctx, 2, -6, 9, 13, '#93A8B8');
    px(ctx, -10, -6, 4, 10, '#FFFFFF');
    px(ctx, -12, 7, 24, 6, '#628B2A');
    px(ctx, -12, 7, 24, 3, '#6B4626');
    px(ctx, -3, 6, 6, 5, '#DCE6ED');
    // Warm coral cape clasp
    px(ctx, -3, -7, 6, 4, '#D84F2A');
    // Blocky silver shoulder blocks
    pbox(ctx, -18, -8, 6, 9, '#DCE6ED', OUTLINE, 2);
    px(ctx, -17, -7, 4, 3, '#FFFFFF');
    pbox(ctx, 12, -8, 6, 9, '#DCE6ED', OUTLINE, 2);
    px(ctx, 13, -7, 4, 3, '#FFFFFF');
  } else {
    // Lv.4 FULL SHINY BLOCKY GOLDEN KNIGHT ARMOR
    pbox(ctx, -13, -8, 26, 21, '#FFA900', OUTLINE, 2.5);
    // Sculpted ivory chest ridge
    px(ctx, -6, -7, 12, 16, '#FFF3D1');
    px(ctx, 4, -5, 8, 12, '#D98E00');
    // Coral & gold emblem diamond
    px(ctx, -4, -3, 8, 6, '#FFA900');
    px(ctx, -2, -1, 4, 3, '#D84F2A');
    // Royal coral clasp & fauld belt
    px(ctx, -3, -8, 6, 3, '#D84F2A');
    px(ctx, -13, 8, 26, 5, '#FFF3D1');
    px(ctx, -4, 8, 8, 5, '#D84F2A');
    // Blocky golden shoulder pauldrons & gauntlets
    pbox(ctx, -20, -9, 7, 10, '#FFA900', OUTLINE, 2);
    px(ctx, -19, -8, 5, 3, '#FFF3D1');
    pbox(ctx, 13, -9, 7, 10, '#FFA900', OUTLINE, 2);
    px(ctx, 14, -8, 5, 3, '#FFF3D1');
  }

  // Blocky voxel arms (left side tucked behind/beside)
  if (lvl < 3) {
    pbox(ctx, -17, -5 - swingLeg * 0.4, 5, 13, lvl >= 2 ? '#4B711C' : '#8FB547', OUTLINE, 2);
    px(ctx, -17, 4 - swingLeg * 0.4, 5, 4, lvl === 2 ? '#6B4626' : '#FFF3D1');
  } else {
    pbox(ctx, -18, 1 - swingLeg * 0.4, 5, 8, lvl >= 4 ? '#FFF3D1' : '#93A8B8', OUTLINE, 2);
  }

  // Square Voxel Head (expressive square face ALWAYS clearly visible!)
  pbox(ctx, -13, -34, 26, 24, '#FFF3D1', OUTLINE, 2.5);

  // Warm peach-amber cheek pixel (strictly NO pink!)
  px(ctx, facing * 2 - 2, -17, 4, 3, 'rgba(255, 169, 0, 0.34)');

  // Headgear evolution (Lv.0–Lv.4)
  if (lvl === 0) {
    // Green headband + blocky sprout leaf
    px(ctx, -13, -34, 26, 7, '#628B2A');
    px(ctx, -13, -27, 26, 2, OUTLINE);
    pbox(ctx, facing * 2 - 2, -41, 6, 5, '#8FB547', OUTLINE, 2);
  } else if (lvl === 1 || lvl === 2) {
    // Blocky scout cap + pixel amber feather
    px(ctx, -13, -34, 26, 9, lvl === 2 ? '#4B711C' : '#8FB547');
    px(ctx, -13, -27, 26, 3, '#628B2A');
    pbox(ctx, -facing * 12 - 2, -43, 6, 9, '#FFA900', OUTLINE, 2);
    if (lvl === 2) px(ctx, facing * 4 - 2, -31, 4, 4, '#FFA900');
  } else if (lvl === 3) {
    // Silver half-helm + coral pixel plume
    px(ctx, -13, -34, 26, 9, '#DCE6ED');
    px(ctx, -13, -28, 26, 4, '#93A8B8');
    px(ctx, -13, -33, 10, 3, '#FFFFFF');
    pbox(ctx, -facing * 9 - 4, -42, 10, 7, '#D84F2A', OUTLINE, 2);
  } else {
    // Lv.4 OPEN-FACE GOLDEN VOXEL HELMET + stepped butterfly-wing crests!
    // Side cheek guards framing the cute face
    px(ctx, -13, -27, 4, 15, '#FFA900');
    px(ctx, 9, -27, 4, 15, '#FFA900');
    // Butterfly-wing crests fanning out on both sides
    pbox(ctx, -23, -38, 10, 7, '#FFA900', OUTLINE, 2);
    px(ctx, -21, -36, 5, 3, '#FFF3D1');
    pbox(ctx, 13, -38, 10, 7, '#FFA900', OUTLINE, 2);
    px(ctx, 16, -36, 5, 3, '#FFF3D1');
    // Top golden helm crown bar
    px(ctx, -13, -35, 26, 9, '#FFA900');
    px(ctx, -13, -28, 26, 3, '#FFF3D1');
    pbox(ctx, -3, -39, 6, 6, '#D84F2A', OUTLINE, 1.5);
  }

  // Expressive square Minecraft-style eyes & tiny pixel smile
  if (blinking) {
    px(ctx, facing * 4 - 2, -21, 6, 2, OUTLINE);
  } else {
    px(ctx, facing * 4 - 1, -23, 5, 6, OUTLINE);
    px(ctx, facing * 4, -22, 2, 2, '#FFFFFF');
    // Slight left companion eye for cute 3/4 voxel look
    px(ctx, facing * -4 - 1, -23, 4, 6, OUTLINE);
    px(ctx, facing * -4, -22, 2, 2, '#FFFFFF');
  }
  px(ctx, facing * 2 - 2, -14, 5, 2, OUTLINE);

  // Sword hand + stepped pixel sword (raised overhead in victoryDance!)
  ctx.save();
  ctx.translate(victoryDance ? 0 : facing * 17, victoryDance ? -46 : 3);
  const rot = victoryDance
    ? Math.sin(t * 9) * 0.14
    : dashTimer > 0
      ? facing * 1.25
      : facing * (0.48 + (isMoving ? Math.sin(walkPhase) * 0.14 : Math.sin(t * 2.4) * 0.05));
  ctx.rotate(rot);
  drawPixelSword(ctx, lvl, t, stormAlpha);
  ctx.restore();

  ctx.restore();

  // Stepped square Dash-Slash burst
  if (dashTimer > 0) {
    const progress = 1 - dashTimer / 0.26;
    const bx = Math.round(rx + facing * (28 + progress * 20));
    const by = Math.round(ry - 14);
    const col = lvl >= 4 ? '#FFA900' : '#FFF3D1';
    px(ctx, bx - 4, by - 10, 10, 26, col);
    px(ctx, bx + facing * 6, by - 2, 8, 16, '#628B2A');
  }
}

/** Blocky wooden Training Dummy / Armor Stand on a fence post */
export function drawTrainingDummy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  wobble: number
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const angle = Math.sin(t * 28) * wobble * 0.28 + Math.sin(t * 2.2) * 0.025;

  px(ctx, rx - 20, ry + 24, 40, 8, 'rgba(38, 61, 18, 0.22)');

  ctx.save();
  ctx.translate(rx, ry + 24);
  ctx.rotate(angle);
  ctx.translate(0, -24);

  // Fence post & crossbar
  pbox(ctx, -5, 2, 10, 22, '#7B542E', OUTLINE, 2.5);
  pbox(ctx, -26, -10, 52, 8, '#A5753C', OUTLINE, 2);

  // Square target shield block
  pbox(ctx, -18, -28, 36, 36, '#FFFFFF', OUTLINE, 2.5);
  px(ctx, -12, -22, 24, 24, '#D84F2A');
  px(ctx, -7, -17, 14, 14, '#FFF3D1');
  px(ctx, -3, -13, 6, 6, '#FFA900');

  ctx.restore();
}

/** Chunky blocky Rising Bull (square head, stepped amber horns, boxy body, puffing dust cubes!) */
export function drawBull(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale = 1,
  isAlly = false,
  stormAlpha = 0
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const bounce = isAlly ? -Math.round(Math.abs(Math.sin(t * 7)) * 5) : Math.round(Math.sin(t * 3.5) * 3);

  if (isAlly && stormAlpha > 0.04) {
    px(ctx, rx - 30 * scale, ry + bounce - 30 * scale, 60 * scale, 60 * scale, `rgba(239, 248, 210, ${0.22 * stormAlpha})`);
  }

  px(ctx, rx - 22 * scale, ry + 20 * scale, 44 * scale, 8 * scale, 'rgba(38, 61, 18, 0.22)');

  ctx.save();
  ctx.translate(rx, ry + bounce);
  ctx.scale(scale, scale);

  // Boxy legs
  pbox(ctx, -16, 12, 8, 10, '#3F5B24', OUTLINE, 2);
  pbox(ctx, 8, 12, 8, 10, '#3F5B24', OUTLINE, 2);

  // Chunky square body
  pbox(ctx, -20, -10, 40, 24, '#628B2A', OUTLINE, 2.5);
  px(ctx, -18, -8, 14, 12, '#8FB547');

  // Stepped amber bull horns
  pbox(ctx, -22, -26, 7, 12, '#FFA900', OUTLINE, 2);
  pbox(ctx, -26, -32, 7, 8, '#FFF3D1', OUTLINE, 2);
  pbox(ctx, 15, -26, 7, 12, '#FFA900', OUTLINE, 2);
  pbox(ctx, 19, -32, 7, 8, '#FFF3D1', OUTLINE, 2);

  // Square bull head
  pbox(ctx, -15, -22, 30, 24, '#628B2A', OUTLINE, 2.5);
  // Square cream snout + nostrils
  pbox(ctx, -10, -8, 20, 10, '#EFF8D2', OUTLINE, 2);
  px(ctx, -6, -5, 4, 4, '#263D12');
  px(ctx, 2, -5, 4, 4, '#263D12');
  // Square golden ring
  px(ctx, -3, -1, 6, 4, '#FFA900');

  // Square eyes
  px(ctx, -10, -17, 5, 5, '#FFFFFF');
  px(ctx, -8, -16, 3, 3, OUTLINE);
  px(ctx, 5, -17, 5, 5, '#FFFFFF');
  px(ctx, 6, -16, 3, 3, OUTLINE);

  // Puffing square dust cubes (when wild!)
  if (!isAlly) {
    const puff = Math.round((t * 18) % 14);
    px(ctx, -28 - puff * 0.4, 8 - puff * 0.3, 6, 6, 'rgba(255, 243, 209, 0.85)');
    px(ctx, 22 + puff * 0.4, 6 - puff * 0.3, 6, 6, 'rgba(255, 243, 209, 0.85)');
  }

  ctx.restore();
}

/** Chunky blocky Falling Bear (square ears, boxy snout, tiny green bill) */
export function drawBear(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale = 1,
  isAlly = false,
  stormAlpha = 0
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const bounce = isAlly ? -Math.round(Math.abs(Math.sin(t * 6.5 + 1)) * 5) : Math.round(Math.sin(t * 3 + 1) * 3);

  if (isAlly && stormAlpha > 0.04) {
    px(ctx, rx - 30 * scale, ry + bounce - 30 * scale, 60 * scale, 60 * scale, `rgba(255, 243, 209, ${0.24 * stormAlpha})`);
  }

  px(ctx, rx - 20 * scale, ry + 20 * scale, 40 * scale, 8 * scale, 'rgba(38, 61, 18, 0.22)');

  ctx.save();
  ctx.translate(rx, ry + bounce);
  ctx.scale(scale, scale);

  // Boxy paws
  pbox(ctx, -14, 12, 8, 9, '#5E3E20', OUTLINE, 2);
  pbox(ctx, 6, 12, 8, 9, '#5E3E20', OUTLINE, 2);

  // Chunky bear body
  pbox(ctx, -17, -8, 34, 22, '#7B542E', OUTLINE, 2.5);
  px(ctx, -9, -3, 18, 13, '#A5753C');

  // Square bear ears
  pbox(ctx, -18, -28, 9, 9, '#7B542E', OUTLINE, 2);
  px(ctx, -16, -26, 5, 5, '#FFF3D1');
  pbox(ctx, 9, -28, 9, 9, '#7B542E', OUTLINE, 2);
  px(ctx, 11, -26, 5, 5, '#FFF3D1');

  // Square bear head
  pbox(ctx, -15, -22, 30, 22, '#7B542E', OUTLINE, 2.5);
  // Boxy cream snout
  pbox(ctx, -8, -11, 16, 10, '#FFF3D1', OUTLINE, 2);
  px(ctx, -3, -9, 6, 4, OUTLINE);
  // Square eyes
  px(ctx, -10, -18, 4, 4, OUTLINE);
  px(ctx, -9, -18, 2, 2, '#FFFFFF');
  px(ctx, 6, -18, 4, 4, OUTLINE);
  px(ctx, 7, -18, 2, 2, '#FFFFFF');

  // Little blocky dollar bill tucked beside bear
  pbox(ctx, 12, -2, 8, 12, '#628B2A', OUTLINE, 1.5);
  px(ctx, 14, 1, 4, 6, '#EFF8D2');

  ctx.restore();
}

/** Pixel-art Calm Butterfly (stepped flapping amber & moss wings trailing tiny square sparkles) */
export function drawButterfly(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale = 1,
  stormAlpha = 0
) {
  const rx = Math.round(x);
  const ry = Math.round(y + Math.sin(t * 5.2) * 7);
  const flap = 0.55 + Math.abs(Math.sin(t * 10.5)) * 0.45;

  if (stormAlpha > 0.04) {
    px(ctx, rx - 30 * scale, ry - 26 * scale, 60 * scale, 52 * scale, `rgba(255, 224, 102, ${0.26 * stormAlpha})`);
  }

  px(ctx, rx - 14 * scale, Math.round(y) + 20 * scale, 28 * scale, 6 * scale, 'rgba(38, 61, 18, 0.16)');

  ctx.save();
  ctx.translate(rx, ry);
  ctx.scale(scale, scale);

  // Trailing tiny square sparkles
  const sp = Math.round(Math.sin(t * 8) * 3);
  px(ctx, -26, 8 + sp, 4, 4, '#FFF3D1');
  px(ctx, 22, -12 - sp, 4, 4, '#FFA900');

  // Stepped flapping wings (LEFT & RIGHT)
  const drawWing = (side: -1 | 1) => {
    ctx.save();
    ctx.scale(side * flap, 1);
    // Upper amber wing
    pbox(ctx, 3, -18, 18, 15, '#FFA900', OUTLINE, 2);
    px(ctx, 7, -15, 10, 8, '#FFE066');
    px(ctx, 13, -14, 4, 4, '#FFF3D1');
    // Lower moss wing
    pbox(ctx, 3, -1, 13, 12, '#8FB547', OUTLINE, 2);
    px(ctx, 6, 2, 6, 5, '#EFF8D2');
    ctx.restore();
  };
  drawWing(-1);
  drawWing(1);

  // Blocky body + pixel antennae
  pbox(ctx, -3, -12, 6, 22, '#263D12', OUTLINE, 1.5);
  px(ctx, -6, -18, 3, 6, '#263D12');
  px(ctx, 3, -18, 3, 6, '#263D12');
  px(ctx, -8, -20, 4, 4, '#FFA900');
  px(ctx, 4, -20, 4, 4, '#FFA900');
  // Tiny cute pixel eyes
  px(ctx, -2, -9, 2, 2, '#FFF3D1');
  px(ctx, 1, -9, 2, 2, '#FFF3D1');

  ctx.restore();
}

/** Dramatic blocky voxel Final Boss: Expiry Storm Dragon (#2F4F58 slate-teal, #D84F2A coral spines, #FFA900 amber eyes) */
export function drawDragon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  hitFlash: number,
  stormAlpha = 0,
  chargeProgress = 0
) {
  const rx = Math.round(x);
  const ry = Math.round(y + Math.sin(t * 3.8) * 6);
  const flap = Math.sin(t * 8.5) * 0.28;
  const flash = hitFlash > 0;
  const body = flash ? '#FFFFFF' : '#2F4F58';
  const bodyHi = flash ? '#FFF3D1' : '#4E7480';
  const wingMem = flash ? '#FCEAE4' : '#3B5F69';
  const spine = flash ? '#FFF3D1' : '#D84F2A';
  const belly = flash ? '#FFFFFF' : '#5A7F8A';

  // Stormy coral-amber voxel boss aura
  if (stormAlpha > 0.04) {
    px(ctx, rx - 76, ry - 64, 152, 132, `rgba(216, 79, 42, ${0.14 * stormAlpha})`);
    px(ctx, rx - 56, ry - 46, 112, 94, `rgba(255, 169, 0, ${0.12 * stormAlpha})`);
  }

  // Blocky square shadow
  px(ctx, rx - 52, Math.round(y) + 46, 104, 14, 'rgba(38, 61, 18, 0.3)');

  ctx.save();
  ctx.translate(rx, ry);
  ctx.scale(1.22, 1.22);

  // Animated segmented cube tail sweeping behind
  for (let i = 0; i < 4; i++) {
    const tx = 26 + i * 10;
    const ty = 14 + Math.round(Math.sin(t * 7 + i * 0.8) * 6) - i * 2;
    pbox(ctx, tx, ty, 10, 10, body, OUTLINE, 2);
    px(ctx, tx + 2, ty - 3, 4, 4, spine);
  }
  pbox(ctx, 64, 6 + Math.round(Math.sin(t * 7 + 3.2) * 6), 8, 8, spine, OUTLINE, 2);

  // Flapping chunky blocky voxel wings
  const drawWing = (side: -1 | 1) => {
    ctx.save();
    ctx.translate(side * 22, -6);
    ctx.rotate(side * flap);
    if (side < 0) {
      pbox(ctx, -46, -24, 44, 24, wingMem, OUTLINE, 2.5);
      px(ctx, -44, -22, 40, 5, spine);
      px(ctx, -38, -28, 12, 6, body);
      px(ctx, -20, -28, 12, 6, body);
      px(ctx, -40, -14, 6, 12, bodyHi);
      px(ctx, -22, -14, 6, 12, bodyHi);
    } else {
      pbox(ctx, 2, -24, 44, 24, wingMem, OUTLINE, 2.5);
      px(ctx, 4, -22, 40, 5, spine);
      px(ctx, 26, -28, 12, 6, body);
      px(ctx, 8, -28, 12, 6, body);
      px(ctx, 34, -14, 6, 12, bodyHi);
      px(ctx, 16, -14, 6, 12, bodyHi);
    }
    ctx.restore();
  };
  drawWing(-1);
  drawWing(1);

  // Blocky body cube + belly plates
  pbox(ctx, -26, -12, 52, 44, body, OUTLINE, 3);
  px(ctx, -16, 2, 32, 26, belly);
  px(ctx, -16, 10, 32, 3, body);
  px(ctx, -16, 19, 32, 3, body);
  px(ctx, -24, -10, 10, 38, bodyHi);

  // Coral back spines peaking above shoulders
  pbox(ctx, -14, -20, 7, 8, spine, OUTLINE, 2);
  pbox(ctx, 7, -20, 7, 8, spine, OUTLINE, 2);

  // Boxy horned voxel head & fierce amber pixel eyes!
  pbox(ctx, -22, -38, 44, 30, body, OUTLINE, 3);
  px(ctx, -20, -36, 14, 14, bodyHi);

  // Stepped Warm Coral dragon horns
  pbox(ctx, -22, -52, 8, 14, spine, OUTLINE, 2);
  pbox(ctx, -26, -58, 6, 8, '#FFA900', OUTLINE, 2);
  pbox(ctx, 14, -52, 8, 14, spine, OUTLINE, 2);
  pbox(ctx, 20, -58, 6, 8, '#FFA900', OUTLINE, 2);

  // Boxy snout & pixel teeth
  pbox(ctx, -14, -20, 28, 12, bodyHi, OUTLINE, 2);
  px(ctx, -8, -10, 5, 5, '#FFF3D1');
  px(ctx, 3, -10, 5, 5, '#FFF3D1');
  px(ctx, -8, -17, 4, 3, '#D84F2A');
  px(ctx, 4, -17, 4, 3, '#D84F2A');

  // Glowing Sunny Amber pixel eyes
  pbox(ctx, -16, -32, 10, 7, '#FFA900', OUTLINE, 1.5);
  px(ctx, -12, -30, 4, 4, '#FFF3D1');
  pbox(ctx, 6, -32, 10, 7, '#FFA900', OUTLINE, 1.5);
  px(ctx, 8, -30, 4, 4, '#FFF3D1');

  // Telegraphed Fire-Breath charge glow & gathering amber pixel sparks (0.7s wind-up!)
  if (chargeProgress > 0.01) {
    const k = Math.max(0, Math.min(1, chargeProgress));
    const pulse = Math.sin(t * 28) * 2;
    const outer = Math.round(14 + k * 24 + pulse);
    const mid = Math.round(9 + k * 15);
    const core = Math.round(5 + k * 9);
    // Mouth center in Dragon's local coordinates
    const mx = 0;
    const my = -13;
    px(ctx, mx - outer, my - outer, outer * 2, outer * 2, `rgba(216, 79, 42, ${0.26 + k * 0.25})`);
    px(ctx, mx - mid, my - mid, mid * 2, mid * 2, `rgba(255, 169, 0, ${0.55 + k * 0.35})`);
    px(ctx, mx - core, my - core, core * 2, core * 2, '#FFF3D1');
    // Gathering pixel sparks spiraling inward toward the mouth
    for (let i = 0; i < 6; i++) {
      const ang = t * 8 + (i * Math.PI) / 3;
      const dist = (1 - k * 0.72) * 44;
      const sx = Math.round(mx + Math.cos(ang) * dist);
      const sy = Math.round(my + Math.sin(ang) * dist);
      const sz = i % 2 === 0 ? 5 : 4;
      px(ctx, sx - sz / 2, sy - sz / 2, sz, sz, i % 2 === 0 ? '#FFA900' : '#FFF3D1');
    }
  } else if (Math.sin(t * 7.5) > 0.6) {
    // Occasional blocky amber spark pixel
    px(ctx, -40, 12, 6, 6, '#FFA900');
    px(ctx, -46, 18, 5, 5, '#FFF3D1');
  }

  ctx.restore();
}

/** Chunky spinning blocky voxel fireball (Warm Coral + Sunny Amber + Cream core; NO pink/black!) */
export function drawFireball(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rot: number,
  t: number
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const pulse = Math.sin(t * 18) > 0 ? 2 : 0;

  ctx.save();
  ctx.translate(rx, ry);

  // Soft blocky outer heat aura
  const aura = 20 + pulse;
  px(ctx, -aura, -aura, aura * 2, aura * 2, 'rgba(216, 79, 42, 0.24)');

  // Spinning outer Warm Coral cube
  ctx.save();
  ctx.rotate(rot);
  pbox(ctx, -11, -11, 22, 22, '#D84F2A', OUTLINE, 2);
  ctx.restore();

  // Counter-spinning Sunny Amber mid cube
  ctx.save();
  ctx.rotate(-rot * 1.45);
  px(ctx, -9, -9, 18, 18, '#FFA900');
  ctx.restore();

  // Hot glowing Warm Cream core square
  px(ctx, -5, -5, 10, 10, '#FFF3D1');
  px(ctx, -2, -2, 4, 4, '#FFFFFF');

  ctx.restore();
}

/** Glowing blocky Minecraft-style Pixel Heart pickup (Warm Coral #D84F2A + Cream highlight, NO pink!) */
export function drawHeartPickup(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  bobOffset: number
) {
  const rx = Math.round(x);
  const bob = Math.round(Math.sin(t * 4.2 + bobOffset) * 5);
  const ry = Math.round(y + bob);
  const pulse = Math.round(Math.sin(t * 5.2 + bobOffset) * 4);

  // Ground shadow beneath bobbing heart
  px(ctx, rx - 14, Math.round(y) + 20, 28, 6, 'rgba(38, 61, 18, 0.26)');

  // Soft golden sparkle halo so it stands out brightly in the night storm
  const h1 = 26 + pulse;
  const h2 = 19 + Math.round(pulse * 0.5);
  px(ctx, rx - h1, ry - h1, h1 * 2, h1 * 2, 'rgba(255, 169, 0, 0.2)');
  px(ctx, rx - h2, ry - h2, h2 * 2, h2 * 2, 'rgba(255, 243, 209, 0.3)');

  // 11x9 crisp voxel heart grid (each pixel = 3px square)
  const u = 3;
  const ox = rx - Math.round((11 * u) / 2);
  const oy = ry - Math.round((9 * u) / 2);
  const rows = [
    '..###.###..',
    '.#CC###CC#.',
    '#CWW###C###',
    '#CW#######.',
    '#C########.',
    '.#########.',
    '..#######..',
    '...#####...',
    '....###....',
  ];
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      const ch = rows[r][c];
      if (ch === '.') continue;
      // Crisp 1px-block outline ring around filled heart pixels
      px(ctx, ox + c * u - 2, oy + r * u - 2, u + 4, u + 4, OUTLINE);
    }
  }
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      const ch = rows[r][c];
      if (ch === '.') continue;
      const col = ch === 'W' ? '#FFFFFF' : ch === 'C' ? '#FFF3D1' : '#D84F2A';
      px(ctx, ox + c * u, oy + r * u, u, u, col);
    }
  }

  // Orbiting tiny golden square sparkles
  for (let i = 0; i < 3; i++) {
    const ang = t * 2.8 + bobOffset + (i * Math.PI * 2) / 3;
    const sx = Math.round(rx + Math.cos(ang) * 24);
    const sy = Math.round(ry + Math.sin(ang) * 16);
    const sz = Math.sin(t * 7 + i) > 0 ? 4 : 3;
    px(ctx, sx - 1, sy - 1, sz, sz, i === 0 ? '#FFFFFF' : '#FFA900');
  }
}

/** Vertical golden voxel light pillar + rising square sparkle pixels on every level-up! */
export function drawLevelUpPillar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  progress: number,
  stars: LevelUpStar[]
) {
  const clamped = Math.max(0, Math.min(1, progress));
  const envelope = Math.sin(clamped * Math.PI);
  if (envelope <= 0.01) return;

  const rx = Math.round(x);
  const baseY = Math.round(y + 24);
  const halfW = Math.round(22 + envelope * 26);

  ctx.save();
  // Outer stepped golden voxel bands (zero per-frame gradient allocation!)
  const bandH = Math.ceil(baseY / 3);
  ctx.fillStyle = `rgba(255, 169, 0, ${0.14 * envelope})`;
  ctx.fillRect(rx - halfW, 0, halfW * 2, bandH);
  ctx.fillStyle = `rgba(255, 169, 0, ${0.32 * envelope})`;
  ctx.fillRect(rx - halfW, bandH, halfW * 2, bandH);
  ctx.fillStyle = `rgba(255, 243, 209, ${0.56 * envelope})`;
  ctx.fillRect(rx - halfW, bandH * 2, halfW * 2, baseY - bandH * 2);

  // Inner bright ivory pixel core
  const innerW = Math.round(halfW * 0.48);
  ctx.fillStyle = `rgba(255, 243, 209, ${0.46 * envelope})`;
  ctx.fillRect(rx - innerW, 0, innerW * 2, baseY);

  // Expanding square ground shockwave ring
  const ringHalf = Math.round(16 + clamped * 54);
  ctx.strokeStyle = `rgba(255, 243, 209, ${0.9 * (1 - clamped)})`;
  ctx.lineWidth = 4;
  ctx.strokeRect(rx - ringHalf, baseY - Math.round(ringHalf * 0.3), ringHalf * 2, Math.round(ringHalf * 0.6));

  // Rising chunky square sparkle pixels
  stars.forEach((st, idx) => {
    const sx = Math.round(rx + st.offsetX + Math.sin(clamped * 8 + st.phase) * 6);
    const sy = Math.round(y + st.startY - clamped * st.speedY);
    const sz = Math.max(4, Math.round(st.size * 2.2));
    ctx.globalAlpha = Math.min(1, envelope * 1.25);
    pbox(ctx, sx - sz / 2, sy - sz / 2, sz, sz, idx % 2 === 0 ? '#FFF3D1' : '#FFA900', OUTLINE, 1.5);
  });

  ctx.restore();
}
