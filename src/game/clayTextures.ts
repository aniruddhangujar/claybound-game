import Phaser from 'phaser';

/**
 * Procedural Polymer-Clay Sculpting Engine for Phaser 3.
 * Generates matte-sculpted, fingerprint-stamped, speckled clay sprites and diorama tiles
 * onto HTML5 Canvas textures so every asset feels hand-molded rather than flat vector art.
 */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface ClayStyle {
  base: string;
  light: string;
  shadow: string;
  rim?: string;
  outline?: string;
  fingerprints?: number;
  speckles?: number;
  knit?: boolean;
  polkaDots?: string;
  noShadow?: boolean;
}

function createCanvasTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, width, height);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, width, height);
  draw(ctx, width, height);
  tex.refresh();
}

/**
 * Stamps ultra-subtle velvety matte plasticine thumb depressions inside the current clipped path.
 * Replaces painted cartoon spirals with authentic soft Aardman studio clay surface modulation.
 */
function stampFingerprints(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  count: number,
  rand: () => number
): void {
  if (count <= 0) return;
  ctx.save();
  const dimples = Math.min(count, 4);
  for (let i = 0; i < dimples; i++) {
    const px = cx + (rand() - 0.5) * radius * 0.95;
    const py = cy + (rand() - 0.5) * radius * 0.95;
    const dr = Math.max(4, radius * (0.18 + rand() * 0.16));
    const g = ctx.createRadialGradient(px - dr * 0.25, py - dr * 0.25, 0.5, px, py, dr);
    g.addColorStop(0, 'rgba(38, 22, 12, 0.045)');
    g.addColorStop(0.65, 'rgba(38, 22, 12, 0.015)');
    g.addColorStop(1, 'rgba(255, 248, 232, 0.035)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(px, py, dr * 1.15, dr * 0.85, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Stamps ultra-fine velvety matte plasticine grain (soft warm highlights & tiny pores, zero dirt).
 */
function stampClaySpeckles(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  count: number,
  rand: () => number
): void {
  if (count <= 0) return;
  ctx.save();
  const n = Math.min(Math.ceil(count * 0.45), 26);
  for (let i = 0; i < n; i++) {
    const sx = x + rand() * w;
    const sy = y + rand() * h;
    const sr = 0.7 + rand() * 1.1;
    const bright = rand() > 0.45;
    ctx.fillStyle = bright
      ? `rgba(255, 248, 232, ${0.045 + rand() * 0.055})`
      : `rgba(42, 26, 14, ${0.035 + rand() * 0.045})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Sculpts Wallace-style hand-pressed knitted clay diamond stitches inside the clipped area.
 */
function stampKnittedClayTexture(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  ctx.save();
  const stepX = 6.5;
  const stepY = 5.5;
  for (let row = 0; row * stepY < h + stepY; row++) {
    const py = y + row * stepY;
    const offset = (row % 2) * (stepX * 0.5);
    for (let col = -1; col * stepX < w + stepX; col++) {
      const px = x + col * stepX + offset;
      // Recessed sculpted knit groove
      ctx.strokeStyle = 'rgba(12, 32, 14, 0.38)';
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px - 2.1, py - 1.2);
      ctx.lineTo(px, py + 1.4);
      ctx.lineTo(px + 2.1, py - 1.2);
      ctx.stroke();

      // Warm lit yarn ridge crest right above groove
      ctx.strokeStyle = 'rgba(182, 224, 152, 0.28)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(px - 1.9, py - 2.0);
      ctx.lineTo(px, py + 0.5);
      ctx.lineTo(px + 1.9, py - 2.0);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Draws an authentic borderless 3D-lit Aardman physical plasticine form with warm tungsten
 * top-left key lighting, velvety subsurface wrap, deep underside ambient occlusion, and soft
 * studio contact shadow — zero flat cartoon outlines!
 */
function drawClayOval(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  style: ClayStyle,
  seed: number,
  wobble = 0.07
): void {
  const rand = mulberry32(seed);
  const steps = 18;
  const pts: { x: number; y: number }[] = [];

  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const jitter = 1 + (rand() - 0.5) * 2 * wobble;
    pts.push({
      x: cx + Math.cos(a) * rx * jitter,
      y: cy + Math.sin(a) * ry * jitter,
    });
  }

  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < steps; i++) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % steps];
    const mx = (p0.x + p1.x) / 2;
    const my = (p0.y + p1.y) / 2;
    if (i === 0) {
      const prev = pts[steps - 1];
      ctx.moveTo((prev.x + p0.x) / 2, (prev.y + p0.y) / 2);
    }
    ctx.quadraticCurveTo(p0.x, p0.y, mx, my);
  }
  ctx.closePath();

  // Real physical studio cast shadow onto underlying clay forms
  if (!style.noShadow) {
    ctx.shadowColor = 'rgba(26, 15, 7, 0.30)';
    ctx.shadowBlur = Math.max(2.5, Math.min(rx, ry) * 0.34);
    ctx.shadowOffsetX = Math.min(3, rx * 0.14);
    ctx.shadowOffsetY = Math.min(4, ry * 0.2);
  }

  // Warm tungsten 3D sculptural shading
  const grad = ctx.createRadialGradient(
    cx - rx * 0.36,
    cy - ry * 0.38,
    Math.min(rx, ry) * 0.08,
    cx + rx * 0.14,
    cy + ry * 0.16,
    Math.max(rx, ry) * 1.24
  );
  grad.addColorStop(0, style.light);
  grad.addColorStop(0.46, style.base);
  grad.addColorStop(0.86, style.shadow);
  grad.addColorStop(1, style.shadow);

  ctx.fillStyle = grad;
  ctx.fill();

  // Clear shadow before interior detail clipping
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  ctx.save();
  ctx.clip();

  if (style.knit) {
    stampKnittedClayTexture(ctx, cx - rx, cy - ry, rx * 2, ry * 2);
  }

  if (style.polkaDots) {
    ctx.fillStyle = style.polkaDots;
    const dotStep = Math.max(7, Math.min(rx, ry) * 0.55);
    for (let dy = -ry; dy <= ry; dy += dotStep) {
      for (let dx = -rx; dx <= rx; dx += dotStep) {
        ctx.beginPath();
        ctx.arc(cx + dx + ((Math.round(dy / dotStep) % 2) * dotStep) / 2, cy + dy, dotStep * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Soft broad tungsten studio bounce highlight (velvety matte plasticine glow)
  const specGrad = ctx.createRadialGradient(
    cx - rx * 0.32,
    cy - ry * 0.34,
    0.5,
    cx - rx * 0.28,
    cy - ry * 0.3,
    Math.max(rx, ry) * 0.58
  );
  specGrad.addColorStop(0, 'rgba(255, 250, 236, 0.28)');
  specGrad.addColorStop(1, 'rgba(255, 250, 236, 0)');
  ctx.fillStyle = specGrad;
  ctx.beginPath();
  ctx.ellipse(cx - rx * 0.28, cy - ry * 0.3, rx * 0.56, ry * 0.42, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Deep sculpted underside ambient occlusion crescent
  const aoGrad = ctx.createRadialGradient(
    cx - rx * 0.1,
    cy - ry * 0.16,
    Math.max(rx, ry) * 0.62,
    cx + rx * 0.12,
    cy + ry * 0.18,
    Math.max(rx, ry) * 1.15
  );
  aoGrad.addColorStop(0, 'rgba(22, 12, 6, 0)');
  aoGrad.addColorStop(1, 'rgba(22, 12, 6, 0.26)');
  ctx.fillStyle = aoGrad;
  ctx.fillRect(cx - rx * 1.2, cy - ry * 1.2, rx * 2.4, ry * 2.4);

  // Warm studio tabletop bounce rim light on lower-right curve
  ctx.strokeStyle = style.rim ?? 'rgba(255, 240, 206, 0.22)';
  ctx.lineWidth = Math.max(1.4, Math.min(rx, ry) * 0.11);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.88, ry * 0.88, 0, 0.35, 1.38);
  ctx.stroke();

  stampFingerprints(ctx, cx, cy, Math.max(rx, ry), style.fingerprints ?? 1, rand);
  stampClaySpeckles(ctx, cx - rx, cy - ry, rx * 2, ry * 2, style.speckles ?? 12, rand);
  ctx.restore();
  ctx.restore();
}

function drawClayRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  style: ClayStyle,
  seed: number
): void {
  const rand = mulberry32(seed);
  ctx.save();
  ctx.beginPath();
  const wob = () => (rand() - 0.5) * 2.6;

  ctx.moveTo(x + r, y + wob());
  ctx.quadraticCurveTo(x + w * 0.5, y + wob(), x + w - r, y + wob());
  ctx.quadraticCurveTo(x + w, y, x + w + wob() * 0.45, y + r);
  ctx.quadraticCurveTo(x + w + wob() * 0.45, y + h * 0.5, x + w + wob() * 0.45, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h + wob());
  ctx.quadraticCurveTo(x + w * 0.5, y + h + wob(), x + r, y + h + wob());
  ctx.quadraticCurveTo(x, y + h, x + wob() * 0.45, y + h - r);
  ctx.quadraticCurveTo(x + wob() * 0.45, y + h * 0.5, x + wob() * 0.45, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y + wob());
  ctx.closePath();

  if (!style.noShadow) {
    ctx.shadowColor = 'rgba(26, 15, 7, 0.28)';
    ctx.shadowBlur = Math.max(3, Math.min(w, h) * 0.22);
    ctx.shadowOffsetX = 1.8;
    ctx.shadowOffsetY = 3.2;
  }

  const grad = ctx.createLinearGradient(x, y, x + w * 0.22, y + h);
  grad.addColorStop(0, style.light);
  grad.addColorStop(0.45, style.base);
  grad.addColorStop(1, style.shadow);

  ctx.fillStyle = grad;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  ctx.save();
  ctx.clip();

  if (style.knit) {
    stampKnittedClayTexture(ctx, x, y, w, h);
  }

  // Soft warm top-left sculpted clay bevel highlight
  const topBevel = ctx.createLinearGradient(x, y, x, y + Math.min(18, h * 0.45));
  topBevel.addColorStop(0, 'rgba(255, 250, 236, 0.34)');
  topBevel.addColorStop(1, 'rgba(255, 250, 236, 0)');
  ctx.fillStyle = topBevel;
  ctx.fillRect(x, y, w, Math.min(18, h * 0.45));

  // Soft deep underside ambient occlusion
  const botAo = ctx.createLinearGradient(x, y + h - Math.min(16, h * 0.4), x, y + h);
  botAo.addColorStop(0, 'rgba(20, 10, 5, 0)');
  botAo.addColorStop(1, 'rgba(20, 10, 5, 0.28)');
  ctx.fillStyle = botAo;
  ctx.fillRect(x, y + h - Math.min(16, h * 0.4), w, Math.min(16, h * 0.4));

  stampFingerprints(ctx, x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.4, style.fingerprints ?? 2, rand);
  stampClaySpeckles(ctx, x, y, w, h, style.speckles ?? 20, rand);
  ctx.restore();
  ctx.restore();
}

/**
 * Generates Pip — our sculpted clay adventurer in multiple stop-motion animation poses.
 */
function generatePlayerSprites(scene: Phaser.Scene): void {
  interface PipPose {
    key: string;
    seed: number;
    bobY: number;
    lean: number;
    leftLegAngle: number;
    rightLegAngle: number;
    leftArmAngle: number;
    rightArmAngle: number;
    capTipY: number;
    scarfLift: number;
    squashX?: number;
    squashY?: number;
    headTilt?: number;
    blink?: boolean;
    wave?: boolean;
    expr?: 'cozy' | 'grin' | 'surprised' | 'squish' | 'joy';
    pupilDx?: number;
    pupilDy?: number;
  }

  const poses: PipPose[] = [
    // Idle (8 stop-motion frames — gentle breathing, natural blink, and curious head look-around)
    { key: 'pip_idle_0', seed: 101, bobY: 0, lean: 0, leftLegAngle: -0.03, rightLegAngle: 0.03, leftArmAngle: 0.18, rightArmAngle: -0.15, capTipY: 0, scarfLift: 0, squashX: 1, squashY: 1, headTilt: 0, expr: 'cozy', pupilDx: 0.8, pupilDy: 0 },
    { key: 'pip_idle_1', seed: 109, bobY: -0.9, lean: 0.015, leftLegAngle: -0.03, rightLegAngle: 0.03, leftArmAngle: 0.22, rightArmAngle: -0.2, capTipY: -1.8, scarfLift: 2.2, squashX: 0.985, squashY: 1.02, headTilt: 0.035, expr: 'cozy', pupilDx: 1.0, pupilDy: -0.3 },
    { key: 'pip_idle_2', seed: 113, bobY: -1.2, lean: 0.02, leftLegAngle: -0.03, rightLegAngle: 0.03, leftArmAngle: 0.24, rightArmAngle: -0.22, capTipY: -2.4, scarfLift: 2.8, squashX: 0.98, squashY: 1.028, headTilt: 0.05, expr: 'cozy', pupilDx: 1.2, pupilDy: -0.5 },
    { key: 'pip_idle_3', seed: 117, bobY: -0.6, lean: 0.01, leftLegAngle: -0.03, rightLegAngle: 0.03, leftArmAngle: 0.19, rightArmAngle: -0.16, capTipY: -1.2, scarfLift: 1.2, squashX: 1, squashY: 1, headTilt: 0.02, blink: true, expr: 'cozy', pupilDx: 0.8, pupilDy: 0 },
    { key: 'pip_idle_4', seed: 121, bobY: 0, lean: -0.01, leftLegAngle: -0.03, rightLegAngle: 0.03, leftArmAngle: 0.15, rightArmAngle: -0.13, capTipY: 0.4, scarfLift: -0.6, squashX: 1.015, squashY: 0.988, headTilt: -0.04, expr: 'cozy', pupilDx: 0.2, pupilDy: 0.2 },
    { key: 'pip_idle_5', seed: 125, bobY: -0.7, lean: -0.02, leftLegAngle: -0.03, rightLegAngle: 0.03, leftArmAngle: 0.12, rightArmAngle: -0.1, capTipY: 1.2, scarfLift: -1.4, squashX: 0.99, squashY: 1.015, headTilt: -0.075, expr: 'cozy', pupilDx: -0.3, pupilDy: -0.4 },
    { key: 'pip_idle_6', seed: 129, bobY: -0.4, lean: 0.01, leftLegAngle: -0.03, rightLegAngle: 0.03, leftArmAngle: 0.17, rightArmAngle: -0.14, capTipY: -0.6, scarfLift: 0.6, squashX: 1, squashY: 1.005, headTilt: 0.04, expr: 'grin', pupilDx: 1.1, pupilDy: 0.1 },
    { key: 'pip_idle_7', seed: 133, bobY: 0.2, lean: 0, leftLegAngle: -0.03, rightLegAngle: 0.03, leftArmAngle: 0.18, rightArmAngle: -0.15, capTipY: 0.2, scarfLift: 0, squashX: 1.012, squashY: 0.99, headTilt: 0.01, expr: 'grin', pupilDx: 0.8, pupilDy: 0 },

    // Walk (6 bouncy stop-motion frames with clear leg stride & cheeky Aardman waddle!)
    { key: 'pip_walk_0', seed: 201, bobY: -1.2, lean: 0.07, leftLegAngle: 0.56, rightLegAngle: -0.5, leftArmAngle: -0.46, rightArmAngle: 0.5, capTipY: -2.5, scarfLift: 5, headTilt: 0.03, expr: 'grin', pupilDx: 1.2, pupilDy: 0 },
    { key: 'pip_walk_1', seed: 211, bobY: -4.4, lean: 0.1, leftLegAngle: 0.28, rightLegAngle: -0.18, leftArmAngle: -0.22, rightArmAngle: 0.24, capTipY: -4.2, scarfLift: 7.5, headTilt: 0.05, expr: 'grin', pupilDx: 1.4, pupilDy: -0.5 },
    { key: 'pip_walk_2', seed: 221, bobY: -0.5, lean: 0.05, leftLegAngle: -0.08, rightLegAngle: 0.14, leftArmAngle: 0.08, rightArmAngle: -0.08, capTipY: -1, scarfLift: 3, headTilt: 0, expr: 'cozy', pupilDx: 1.0, pupilDy: 0.2 },
    { key: 'pip_walk_3', seed: 231, bobY: -1.2, lean: 0.08, leftLegAngle: -0.54, rightLegAngle: 0.56, leftArmAngle: 0.48, rightArmAngle: -0.46, capTipY: -2.5, scarfLift: 6, headTilt: 0.04, expr: 'grin', pupilDx: 1.3, pupilDy: 0 },
    { key: 'pip_walk_4', seed: 241, bobY: -4.4, lean: 0.1, leftLegAngle: -0.22, rightLegAngle: 0.26, leftArmAngle: 0.24, rightArmAngle: -0.22, capTipY: -3.8, scarfLift: 8, headTilt: 0.05, expr: 'grin', pupilDx: 1.4, pupilDy: -0.4 },
    { key: 'pip_walk_5', seed: 251, bobY: -0.5, lean: 0.05, leftLegAngle: 0.12, rightLegAngle: -0.1, leftArmAngle: -0.06, rightArmAngle: 0.06, capTipY: -1, scarfLift: 3, headTilt: 0, expr: 'cozy', pupilDx: 1.0, pupilDy: 0.2 },

    // Run (6 energetic goofy claymation trot frames)
    { key: 'pip_run_0', seed: 301, bobY: -2.4, lean: 0.17, leftLegAngle: 0.8, rightLegAngle: -0.74, leftArmAngle: -0.72, rightArmAngle: 0.76, capTipY: -4.8, scarfLift: 12, headTilt: 0.06, expr: 'grin', pupilDx: 1.6, pupilDy: -0.2 },
    { key: 'pip_run_1', seed: 311, bobY: -6.2, lean: 0.19, leftLegAngle: 0.36, rightLegAngle: -0.28, leftArmAngle: -0.32, rightArmAngle: 0.36, capTipY: -7.2, scarfLift: 15, headTilt: 0.08, expr: 'joy', pupilDx: 1.6, pupilDy: -0.5 },
    { key: 'pip_run_2', seed: 321, bobY: -1.5, lean: 0.13, leftLegAngle: -0.22, rightLegAngle: 0.28, leftArmAngle: 0.24, rightArmAngle: -0.26, capTipY: -3.2, scarfLift: 9.5, headTilt: 0.03, expr: 'grin', pupilDx: 1.5, pupilDy: 0 },
    { key: 'pip_run_3', seed: 331, bobY: -2.4, lean: 0.18, leftLegAngle: -0.78, rightLegAngle: 0.76, leftArmAngle: 0.74, rightArmAngle: -0.72, capTipY: -4.8, scarfLift: 13.5, headTilt: 0.06, expr: 'grin', pupilDx: 1.6, pupilDy: -0.2 },
    { key: 'pip_run_4', seed: 341, bobY: -6.2, lean: 0.2, leftLegAngle: -0.3, rightLegAngle: 0.34, leftArmAngle: 0.34, rightArmAngle: -0.32, capTipY: -7.2, scarfLift: 16, headTilt: 0.08, expr: 'joy', pupilDx: 1.6, pupilDy: -0.5 },
    { key: 'pip_run_5', seed: 351, bobY: -1.5, lean: 0.13, leftLegAngle: 0.26, rightLegAngle: -0.22, leftArmAngle: -0.24, rightArmAngle: 0.26, capTipY: -3.2, scarfLift: 10.5, headTilt: 0.03, expr: 'grin', pupilDx: 1.5, pupilDy: 0 },

    // Jump Rise (cute wide-eyed surprised "O" expression!)
    { key: 'pip_jump_0', seed: 401, bobY: -4.5, lean: 0.08, leftLegAngle: -0.48, rightLegAngle: 0.38, leftArmAngle: -1.05, rightArmAngle: -0.95, capTipY: 4, scarfLift: -6, squashX: 0.9, squashY: 1.11, headTilt: -0.05, expr: 'surprised', pupilDx: 1.0, pupilDy: -1.3 },
    { key: 'pip_jump_1', seed: 411, bobY: -5.5, lean: 0.11, leftLegAngle: -0.56, rightLegAngle: 0.45, leftArmAngle: -1.2, rightArmAngle: -1.05, capTipY: 5, scarfLift: -8, squashX: 0.92, squashY: 1.09, headTilt: -0.07, expr: 'surprised', pupilDx: 1.1, pupilDy: -1.4 },

    // Fall (flailing arms & wide eyes looking down!)
    { key: 'pip_fall_0', seed: 501, bobY: -2, lean: -0.05, leftLegAngle: 0.38, rightLegAngle: -0.28, leftArmAngle: -1.4, rightArmAngle: 1.25, capTipY: -9, scarfLift: 16, squashX: 0.95, squashY: 1.05, headTilt: 0.06, expr: 'surprised', pupilDx: 0.8, pupilDy: 1.4 },
    { key: 'pip_fall_1', seed: 511, bobY: -1, lean: -0.07, leftLegAngle: 0.45, rightLegAngle: -0.34, leftArmAngle: -1.5, rightArmAngle: 1.35, capTipY: -10, scarfLift: 18, squashX: 0.94, squashY: 1.06, headTilt: 0.08, expr: 'surprised', pupilDx: 0.8, pupilDy: 1.5 },

    // Land Squash (chunky clay plop with goofy squished face!)
    { key: 'pip_land_0', seed: 601, bobY: 5.5, lean: 0.07, leftLegAngle: -0.28, rightLegAngle: 0.28, leftArmAngle: 0.56, rightArmAngle: -0.52, capTipY: 6, scarfLift: 4, squashX: 1.18, squashY: 0.84, headTilt: 0.04, expr: 'squish', pupilDx: 0.6, pupilDy: 0.5 },
    { key: 'pip_land_1', seed: 611, bobY: 2.2, lean: 0.03, leftLegAngle: -0.12, rightLegAngle: 0.12, leftArmAngle: 0.3, rightArmAngle: -0.28, capTipY: 2.5, scarfLift: 2, squashX: 1.07, squashY: 0.93, headTilt: 0.01, expr: 'grin', pupilDx: 0.8, pupilDy: 0 },

    // Interact Wave (beaming joyful Aardman hello wave!)
    { key: 'pip_interact_0', seed: 701, bobY: -1, lean: 0.06, leftLegAngle: -0.05, rightLegAngle: 0.05, leftArmAngle: 0.15, rightArmAngle: -1.42, capTipY: -2, scarfLift: 3, wave: true, headTilt: -0.04, expr: 'joy', pupilDx: 1.0, pupilDy: -0.2 },
    { key: 'pip_interact_1', seed: 711, bobY: -2.4, lean: 0.09, leftLegAngle: -0.05, rightLegAngle: 0.05, leftArmAngle: 0.2, rightArmAngle: -1.78, capTipY: -3.5, scarfLift: 4.5, wave: true, headTilt: -0.08, expr: 'joy', pupilDx: 1.2, pupilDy: -0.4 },
    { key: 'pip_interact_2', seed: 721, bobY: -1, lean: 0.04, leftLegAngle: -0.05, rightLegAngle: 0.05, leftArmAngle: 0.14, rightArmAngle: -1.36, capTipY: -1, scarfLift: 2, wave: true, headTilt: -0.03, expr: 'joy', pupilDx: 1.0, pupilDy: -0.2 },

    // Collectible & Victory Celebration (joyful two-arm cheer hop with clay squash-and-stretch!)
    { key: 'pip_celebrate_0', seed: 801, bobY: 2.5, lean: -0.04, leftLegAngle: -0.22, rightLegAngle: 0.22, leftArmAngle: -0.8, rightArmAngle: -0.9, capTipY: 3, scarfLift: 2, squashX: 1.12, squashY: 0.9, headTilt: -0.04, expr: 'grin', pupilDx: 1.0, pupilDy: -0.5 },
    { key: 'pip_celebrate_1', seed: 811, bobY: -7.5, lean: 0.03, leftLegAngle: -0.35, rightLegAngle: 0.35, leftArmAngle: -2.35, rightArmAngle: -2.25, capTipY: -6.5, scarfLift: 12, squashX: 0.92, squashY: 1.1, headTilt: -0.1, expr: 'joy', pupilDx: 1.0, pupilDy: -0.8 },
    { key: 'pip_celebrate_2', seed: 821, bobY: -4.2, lean: -0.03, leftLegAngle: 0.18, rightLegAngle: -0.18, leftArmAngle: -2.1, rightArmAngle: -2.45, capTipY: -4, scarfLift: 9, squashX: 0.96, squashY: 1.05, headTilt: 0.08, expr: 'joy', pupilDx: 1.1, pupilDy: -0.6 },
    { key: 'pip_celebrate_3', seed: 831, bobY: 1.2, lean: 0.02, leftLegAngle: -0.08, rightLegAngle: 0.08, leftArmAngle: -1.65, rightArmAngle: -1.85, capTipY: -1, scarfLift: 4, squashX: 1.06, squashY: 0.95, headTilt: -0.02, expr: 'grin', pupilDx: 0.9, pupilDy: -0.2 },

    // Surprised / Startled Reaction (water splash or bumped locked gate recoil!)
    { key: 'pip_surprised_0', seed: 901, bobY: -3.8, lean: -0.14, leftLegAngle: 0.36, rightLegAngle: -0.3, leftArmAngle: -1.65, rightArmAngle: 1.55, capTipY: -8, scarfLift: 14, squashX: 0.9, squashY: 1.12, headTilt: -0.12, expr: 'surprised', pupilDx: 0.5, pupilDy: -0.9 },
    { key: 'pip_surprised_1', seed: 911, bobY: 1.8, lean: -0.09, leftLegAngle: -0.22, rightLegAngle: 0.24, leftArmAngle: -1.25, rightArmAngle: 1.15, capTipY: -4.5, scarfLift: 9, squashX: 1.12, squashY: 0.89, headTilt: -0.07, expr: 'surprised', pupilDx: 0.7, pupilDy: -0.4 },
    { key: 'pip_surprised_2', seed: 921, bobY: 0, lean: -0.03, leftLegAngle: -0.08, rightLegAngle: 0.08, leftArmAngle: -0.45, rightArmAngle: 0.42, capTipY: -1.5, scarfLift: 3, squashX: 1.03, squashY: 0.97, headTilt: -0.02, expr: 'squish', pupilDx: 0.8, pupilDy: 0 },
  ];

  // Wallace & Gromit inspired physical plasticine palette for Pip:
  // Knitted forest-green clay vest, cream shirt sleeves, baked crimson-terracotta neckerchief,
  // warm putty-cream clay face with sculpted eyelids & prominent pinched clay nose!
  const vestClay: ClayStyle = {
    base: '#2f6132',
    light: '#4f894d',
    shadow: '#19391c',
    rim: 'rgba(188, 226, 162, 0.34)',
    knit: true,
    fingerprints: 0,
    speckles: 0,
  };
  const sleeveClay: ClayStyle = {
    base: '#ece2cd',
    light: '#fffaf0',
    shadow: '#b8a78c',
    rim: 'rgba(255, 250, 236, 0.42)',
    fingerprints: 0,
    speckles: 0,
  };
  const headClay: ClayStyle = {
    base: '#f1dfc2',
    light: '#fff7e8',
    shadow: '#c4a682',
    rim: 'rgba(255, 246, 224, 0.48)',
    fingerprints: 0,
    speckles: 0,
  };
  const capClay: ClayStyle = {
    base: '#3b713d',
    light: '#649e5e',
    shadow: '#214524',
    rim: 'rgba(196, 232, 170, 0.34)',
    knit: true,
    fingerprints: 0,
    speckles: 0,
  };
  const bootClay: ClayStyle = {
    base: '#6f4b34',
    light: '#986c4e',
    shadow: '#412819',
    fingerprints: 0,
    speckles: 0,
  };
  const packClay: ClayStyle = {
    base: '#8a5d3f',
    light: '#b4825f',
    shadow: '#543420',
    fingerprints: 0,
    speckles: 0,
  };
  const scarfClay: ClayStyle = {
    base: '#c94932',
    light: '#eb7258',
    shadow: '#852718',
    rim: 'rgba(255, 210, 188, 0.36)',
    fingerprints: 0,
    speckles: 0,
  };
  const buckleClay: ClayStyle = {
    base: '#eab848',
    light: '#ffea96',
    shadow: '#a8781b',
    fingerprints: 0,
    speckles: 0,
  };

  for (const p of poses) {
    createCanvasTexture(scene, p.key, 80, 96, (ctx) => {
      const cx = 42;
      const baseY = 86;

      // Soft studio tabletop ambient-occlusion ground shadow
      const shGrad = ctx.createRadialGradient(cx, baseY + 2, 2, cx, baseY + 2, 20);
      shGrad.addColorStop(0, 'rgba(26, 15, 7, 0.42)');
      shGrad.addColorStop(1, 'rgba(26, 15, 7, 0)');
      ctx.fillStyle = shGrad;
      ctx.beginPath();
      ctx.ellipse(cx, baseY + 2, 20, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, baseY + p.bobY);
      ctx.scale(p.squashX ?? 1, p.squashY ?? 1);
      ctx.rotate(p.lean);

      // Back clay arm (cream rolled sleeve + plump sculpted putty clay hand)
      ctx.save();
      ctx.translate(-8, -38);
      ctx.rotate(p.leftArmAngle);
      drawClayOval(ctx, 0, 9, 5.6, 10, sleeveClay, p.seed + 1, 0.06);
      drawClayOval(ctx, 0, 17.5, 4.8, 4.8, headClay, p.seed + 2, 0.05);
      ctx.restore();

      // Sculpted leather clay backpack + Gromit sky-blue polka-dot bedroll!
      drawClayOval(ctx, -14, -36, 9, 13, packClay, p.seed + 3, 0.08);
      drawClayOval(ctx, -14, -47, 8.2, 4.8, {
        base: '#4b98c4',
        light: '#7cc4ea',
        shadow: '#2b6486',
        polkaDots: '#f2e89d',
        fingerprints: 0,
        speckles: 0,
      }, p.seed + 4, 0.05);

      // Back leg & chunky clay boot
      ctx.save();
      ctx.translate(-5, -18);
      ctx.rotate(p.leftLegAngle);
      drawClayOval(ctx, 0, 7, 5.2, 8.6, bootClay, p.seed + 5, 0.06);
      drawClayOval(ctx, 3, 14, 7.8, 5.2, bootClay, p.seed + 6, 0.06);
      ctx.restore();

      // Front leg & chunky clay boot
      ctx.save();
      ctx.translate(6, -18);
      ctx.rotate(p.rightLegAngle);
      drawClayOval(ctx, 0, 7, 5.4, 8.8, bootClay, p.seed + 7, 0.06);
      drawClayOval(ctx, 3.5, 14, 8.0, 5.4, bootClay, p.seed + 8, 0.06);
      ctx.restore();

      // Fluttering crimson-terracotta clay neckerchief tail
      ctx.save();
      ctx.translate(-9, -46);
      ctx.rotate(-0.22 - p.scarfLift * 0.03);
      drawClayOval(ctx, -8, 2, 10, 4.2, scarfClay, p.seed + 9, 0.08);
      ctx.restore();

      // Plump Wallace-style knitted forest-green clay vest body
      drawClayOval(ctx, 0, -32, 14.8, 17.2, vestClay, p.seed + 10, 0.06);

      // Hand-rolled leather clay belt & golden clay buckle
      drawClayRoundedRect(ctx, -13, -27, 26, 6.2, 3, bootClay, p.seed + 11);
      drawClayRoundedRect(ctx, 3, -28, 7, 8.2, 2.5, buckleClay, p.seed + 12);

      // Rolled crimson clay collar/neckerchief knot
      drawClayOval(ctx, 1, -46, 12.2, 4.8, scarfClay, p.seed + 13, 0.07);

      // Sculpted warm-putty clay head with independent stop-motion head tilt & pinched side ear
      ctx.save();
      ctx.translate(2, -48);
      ctx.rotate(p.headTilt ?? 0);
      ctx.translate(-2, 48);
      drawClayOval(ctx, -9.8, -58.5, 4.6, 5.0, headClay, p.seed + 13, 0.06);
      drawClayOval(ctx, 2, -59, 15.5, 14.5, headClay, p.seed + 14, 0.06);

      // Soft warm matte clay cheek blush
      const cheekL = ctx.createRadialGradient(3.2, -53.6, 0.5, 3.2, -53.6, 4.2);
      cheekL.addColorStop(0, 'rgba(226, 114, 96, 0.44)');
      cheekL.addColorStop(1, 'rgba(226, 114, 96, 0)');
      ctx.fillStyle = cheekL;
      ctx.beginPath();
      ctx.arc(3.2, -53.6, 4.2, 0, Math.PI * 2);
      ctx.fill();
      const cheekR = ctx.createRadialGradient(13.6, -54.0, 0.5, 13.6, -54.0, 3.6);
      cheekR.addColorStop(0, 'rgba(226, 114, 96, 0.42)');
      cheekR.addColorStop(1, 'rgba(226, 114, 96, 0)');
      ctx.fillStyle = cheekR;
      ctx.beginPath();
      ctx.arc(13.6, -54.0, 3.6, 0, Math.PI * 2);
      ctx.fill();

      // Authentic Wallace & Gromit borderless 3D-shaded close-set clay eyeballs!
      const expr = p.expr ?? 'cozy';
      const pdx = p.pupilDx ?? 0.9;
      const pdy = p.pupilDy ?? 0;
      const eyeLX = 6.2;
      const eyeRX = 12.0;
      const eyeY = -61.0;

      if (p.blink || expr === 'joy') {
        // Sculpted closed clay eyelid creases
        ctx.strokeStyle = '#5a3b28';
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (expr === 'joy') {
          ctx.arc(eyeLX, eyeY + 0.8, 3.0, Math.PI * 1.15, Math.PI * 1.88);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(eyeRX, eyeY + 0.8, 2.8, Math.PI * 1.15, Math.PI * 1.88);
        } else {
          ctx.moveTo(eyeLX - 2.6, eyeY + 0.4);
          ctx.quadraticCurveTo(eyeLX, eyeY + 1.8, eyeLX + 2.6, eyeY + 0.2);
          ctx.moveTo(eyeRX - 2.4, eyeY + 0.4);
          ctx.quadraticCurveTo(eyeRX, eyeY + 1.8, eyeRX + 2.4, eyeY + 0.2);
        }
        ctx.stroke();
      } else {
        const eyeRy = expr === 'surprised' ? 5.2 : expr === 'squish' ? 3.5 : 4.6;
        // Softly recessed clay eye-socket ambient shadow
        ctx.fillStyle = 'rgba(116, 86, 58, 0.28)';
        ctx.beginPath();
        ctx.ellipse((eyeLX + eyeRX) * 0.5, eyeY + 0.6, 7.6, eyeRy + 1.1, 0, 0, Math.PI * 2);
        ctx.fill();

        // Borderless 3D-lit glossy clay eyeball spheres
        for (const [ex, rx] of [[eyeLX, 3.6], [eyeRX, 3.4]] as const) {
          const eg = ctx.createRadialGradient(ex - 1.2, eyeY - 1.6, 0.4, ex + 0.4, eyeY + 0.8, rx * 1.5);
          eg.addColorStop(0, '#ffffff');
          eg.addColorStop(0.65, '#f6efe0');
          eg.addColorStop(1, '#c7b89f');
          ctx.fillStyle = eg;
          ctx.beginPath();
          ctx.ellipse(ex, eyeY, rx, eyeRy, 0, 0, Math.PI * 2);
          ctx.fill();

          // Glossy dark plasticine bead pupil
          ctx.fillStyle = '#1b110a';
          ctx.beginPath();
          ctx.arc(ex + pdx, eyeY + pdy, expr === 'surprised' ? 1.4 : 1.75, 0, Math.PI * 2);
          ctx.fill();
          // Warm tungsten studio lamp catchlight
          ctx.fillStyle = '#fffdf5';
          ctx.beginPath();
          ctx.arc(ex + pdx - 0.55, eyeY + pdy - 0.65, 0.72, 0, Math.PI * 2);
          ctx.fill();
        }

        // Thick sculpted matte putty clay upper half-eyelids (signature Gromit/Wallace look!)
        if (expr === 'cozy' || expr === 'squish') {
          for (const [ex, rx] of [[eyeLX, 3.8], [eyeRX, 3.6]] as const) {
            const lidG = ctx.createLinearGradient(ex, eyeY - eyeRy, ex, eyeY - 1);
            lidG.addColorStop(0, '#f4e3c8');
            lidG.addColorStop(1, '#c8ae8a');
            ctx.fillStyle = lidG;
            ctx.beginPath();
            ctx.ellipse(ex, eyeY - eyeRy * 0.52, rx, eyeRy * 0.52, 0, Math.PI, Math.PI * 2);
            ctx.closePath();
            ctx.fill();
            // Soft cast shadow beneath eyelid ridge
            ctx.strokeStyle = 'rgba(82, 54, 34, 0.42)';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(ex - rx + 0.4, eyeY - eyeRy * 0.52);
            ctx.lineTo(ex + rx - 0.4, eyeY - eyeRy * 0.52);
            ctx.stroke();
          }
        }
      }

      // Prominent Wallace-style pinched 3D matte clay nose casting soft shadow onto face!
      drawClayOval(ctx, 9.8, -56.4, 3.7, 2.8, {
        base: '#e8a589',
        light: '#ffd0ba',
        shadow: '#b46f53',
        fingerprints: 0,
        speckles: 0,
      }, p.seed + 19, 0.04);

      // Expressive sculpted clay mouth (no heavy ink outlines — recessed clay cavity + glossy clay teeth!)
      if (expr === 'surprised') {
        ctx.fillStyle = '#4a2419';
        ctx.beginPath();
        ctx.ellipse(9.4, -52.0, 2.5, 3.1, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (expr === 'grin' || expr === 'joy') {
        // Signature Wallace wide sculpted clay grin with ivory clay teeth!
        ctx.fillStyle = '#5c3122';
        ctx.beginPath();
        ctx.moveTo(4.6, -53.2);
        ctx.quadraticCurveTo(9.8, -51.4, 14.0, -53.6);
        ctx.quadraticCurveTo(10.0, -48.0, 4.6, -53.2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#f8f2e2';
        ctx.beginPath();
        ctx.moveTo(5.6, -53.0);
        ctx.quadraticCurveTo(9.8, -51.7, 13.0, -53.2);
        ctx.quadraticCurveTo(9.8, -49.5, 5.6, -53.0);
        ctx.closePath();
        ctx.fill();
      } else if (expr === 'squish') {
        ctx.strokeStyle = '#6c422c';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(5.6, -52.6);
        ctx.quadraticCurveTo(8.0, -51.0, 9.8, -52.6);
        ctx.quadraticCurveTo(11.6, -54.0, 13.4, -52.3);
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#6e452e';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(5.8, -52.6);
        ctx.quadraticCurveTo(9.8, -50.2, 13.4, -53.2);
        ctx.stroke();
      }

      // Hand-sculpted borderless knitted forest-green clay adventurer cap + cream wool pom-pom
      ctx.save();
      ctx.shadowColor = 'rgba(24, 14, 6, 0.30)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 1.5;
      ctx.shadowOffsetY = 2.8;
      ctx.beginPath();
      ctx.moveTo(-12, -65);
      ctx.quadraticCurveTo(-20, -77 + p.capTipY * 0.4, -22, -69 + p.capTipY);
      ctx.quadraticCurveTo(-14, -65 + p.capTipY * 0.5, -10, -73);
      ctx.quadraticCurveTo(2, -83, 16, -70);
      ctx.quadraticCurveTo(18, -65, 14, -64);
      ctx.quadraticCurveTo(2, -67, -12, -65);
      ctx.closePath();
      const capGrad = ctx.createRadialGradient(0, -76, 2, 0, -67, 22);
      capGrad.addColorStop(0, capClay.light);
      capGrad.addColorStop(0.55, capClay.base);
      capGrad.addColorStop(1, capClay.shadow);
      ctx.fillStyle = capGrad;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.save();
      ctx.clip();
      stampKnittedClayTexture(ctx, -22, -84, 42, 24);
      ctx.fillStyle = 'rgba(255, 250, 232, 0.20)';
      ctx.beginPath();
      ctx.ellipse(2, -74, 9, 4.2, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Fluffy hand-rolled matte cream clay wool pom-pom
      const pomClay: ClayStyle = {
        base: '#f5ecdc',
        light: '#ffffff',
        shadow: '#c8b89d',
        fingerprints: 0,
        speckles: 0,
      };
      drawClayOval(ctx, -22, -69 + p.capTipY, 5.0, 4.8, pomClay, p.seed + 25, 0.1);

      // Cap brim coil
      drawClayOval(ctx, 2, -66.5, 15.6, 4.4, {
        base: '#498249',
        light: '#74ad6c',
        shadow: '#274d28',
        fingerprints: 0,
        speckles: 0,
      }, p.seed + 16, 0.05);

      // Tiny golden clay button pin on cap
      drawClayOval(ctx, 10, -68, 3.2, 3.2, buckleClay, p.seed + 17, 0.03);
      ctx.restore();
      ctx.restore();

      // Front clay arm (cream rolled sleeve + chunky putty hand!)
      ctx.save();
      ctx.translate(9, -38);
      ctx.rotate(p.rightArmAngle);
      drawClayOval(ctx, 0, 9, 5.6, 10, sleeveClay, p.seed + 18, 0.06);
      drawClayOval(ctx, 0, 17.5, 4.9, 4.9, headClay, p.seed + 19, 0.05);
      ctx.restore();

      ctx.restore();
    });
  }
}

/**
 * Generates Bramble — friendly clay mushroom-elder NPC holding a tiny glowing lantern.
 */
function generateNpcSprites(scene: Phaser.Scene): void {
  for (let frame = 0; frame < 4; frame++) {
    const bob = frame === 1 ? -1.5 : frame === 2 ? -2.2 : frame === 3 ? -0.8 : 0;
    const lanternSwing = Math.sin((frame / 4) * Math.PI * 2) * 0.14;
    const blink = frame === 2;

    createCanvasTexture(scene, `npc_bramble_${frame}`, 92, 104, (ctx) => {
      const cx = 44;
      const baseY = 94;

      // Ground shadow
      ctx.fillStyle = 'rgba(32, 20, 12, 0.28)';
      ctx.beginPath();
      ctx.ellipse(cx, baseY + 1, 24, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, baseY + bob);

      // Plump knitted forest-green clay cloak
      drawClayOval(ctx, 0, -24, 21, 24, {
        base: '#2e5d32',
        light: '#4d874d',
        shadow: '#1a381d',
        knit: true,
        fingerprints: 0,
        speckles: 0,
      }, 900 + frame, 0.06);

      // Cozy Gromit sky-blue polka-dot clay shawl!
      drawClayOval(ctx, 0, -39, 19.5, 10.5, {
        base: '#4b98c4',
        light: '#7cc4ea',
        shadow: '#2b6486',
        polkaDots: '#f2e89d',
        fingerprints: 0,
        speckles: 0,
      }, 910 + frame, 0.07);

      // Warm matte putty clay face
      drawClayOval(ctx, -2, -55, 14.5, 12.8, {
        base: '#f1dfc2',
        light: '#fff8ec',
        shadow: '#c6aa85',
        fingerprints: 0,
        speckles: 0,
      }, 920 + frame, 0.05);

      // Sculpted matte cream clay beard puffs
      drawClayOval(ctx, -2, -45, 12.5, 7.6, {
        base: '#f7efe0',
        light: '#ffffff',
        shadow: '#cabaa0',
        fingerprints: 0,
        speckles: 0,
      }, 925 + frame, 0.08);
      drawClayOval(ctx, -2, -39, 7.2, 5.2, {
        base: '#f3e9d6',
        light: '#fffdf7',
        shadow: '#c4b399',
        fingerprints: 0,
        speckles: 0,
      }, 928 + frame, 0.08);

      // Borderless 3D-lit Aardman close-set cozy eyes + prominent clay nose on Bramble
      if (blink) {
        ctx.strokeStyle = '#5a3b28';
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-6.8, -56.2, 2.8, Math.PI * 1.15, Math.PI * 1.88);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-0.8, -56.2, 2.8, Math.PI * 1.15, Math.PI * 1.88);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(116, 86, 58, 0.25)';
        ctx.beginPath();
        ctx.ellipse(-3.8, -56.2, 7.4, 4.6, 0, 0, Math.PI * 2);
        ctx.fill();

        for (const ex of [-6.8, -0.8]) {
          const eg = ctx.createRadialGradient(ex - 1.0, -58.0, 0.4, ex + 0.4, -55.8, 5.0);
          eg.addColorStop(0, '#ffffff');
          eg.addColorStop(0.65, '#f6efe0');
          eg.addColorStop(1, '#c7b89f');
          ctx.fillStyle = eg;
          ctx.beginPath();
          ctx.ellipse(ex, -56.6, 3.4, 4.1, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#1e120b';
          ctx.beginPath();
          ctx.arc(ex - 0.8, -56.4, 1.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fffdf5';
          ctx.beginPath();
          ctx.arc(ex - 1.3, -57.1, 0.65, 0, Math.PI * 2);
          ctx.fill();

          // Thick sculpted matte clay sleepy upper eyelid
          const lidG = ctx.createLinearGradient(ex, -61, ex, -57.5);
          lidG.addColorStop(0, '#f3e2c6');
          lidG.addColorStop(1, '#c6ab86');
          ctx.fillStyle = lidG;
          ctx.beginPath();
          ctx.ellipse(ex, -58.8, 3.6, 2.2, 0, Math.PI, Math.PI * 2);
          ctx.closePath();
          ctx.fill();
        }
      }
      // Prominent pinched clay nose nestled right above beard
      drawClayOval(ctx, -3.8, -52.2, 4.0, 3.0, {
        base: '#e2987c',
        light: '#ffc3aa',
        shadow: '#a86047',
        fingerprints: 0,
        speckles: 0,
      }, 929 + frame, 0.05);

      // Oversized sculpted mushroom-brown acorn beret cap
      drawClayOval(ctx, -1, -69, 23, 12.5, {
        base: '#83593e',
        light: '#ac7b58',
        shadow: '#523421',
        fingerprints: 3,
        speckles: 20,
      }, 930 + frame, 0.08);
      // Little clay stem nub on top of acorn cap
      drawClayOval(ctx, 1, -82, 4, 6, {
        base: '#64422c',
        light: '#885f43',
        shadow: '#3e2719',
        fingerprints: 1,
        speckles: 5,
      }, 935 + frame, 0.08);

      // Hand & tiny glowing golden clay lantern
      ctx.save();
      ctx.translate(-22, -36);
      ctx.rotate(lanternSwing);
      // Warm glow halo
      const glow = ctx.createRadialGradient(0, 12, 2, 0, 12, 22);
      glow.addColorStop(0, 'rgba(255, 225, 128, 0.65)');
      glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 12, 22, 0, Math.PI * 2);
      ctx.fill();

      // Lantern body
      drawClayRoundedRect(ctx, -6, 4, 12, 15, 4, {
        base: '#f0c456',
        light: '#fff0ad',
        shadow: '#c08b24',
        fingerprints: 1,
        speckles: 4,
      }, 940 + frame);
      // Lantern terracotta cap
      drawClayOval(ctx, 0, 3, 8.5, 3.5, {
        base: '#c46343',
        light: '#e08564',
        shadow: '#853c24',
        fingerprints: 1,
        speckles: 4,
      }, 945 + frame, 0.05);
      ctx.restore();

      ctx.restore();
    });
  }
}

/**
 * Generates ground tiles, floating mossy platforms, wooden bridges, moving clay slabs, and cave rock.
 */
function generateTerrainSprites(scene: Phaser.Scene): void {
  // 1. Seamless sculpted mossy clay ground slice (160x192 — zero side seams so tiles flow like continuous hand-molded earth)
  createCanvasTexture(scene, 'ground_tile', 160, 192, (ctx, w, h) => {
    const rand = mulberry32(1201);

    // Continuous earthy polymer-clay soil cross-section extending deep down
    const soilGrad = ctx.createLinearGradient(0, 22, 0, h);
    soilGrad.addColorStop(0, '#815940');
    soilGrad.addColorStop(0.28, '#6a4732');
    soilGrad.addColorStop(0.68, '#533524');
    soilGrad.addColorStop(1, '#3e2619');
    ctx.fillStyle = soilGrad;
    ctx.fillRect(0, 20, w, h - 20);

    // Subtle sculpted soil strata waves (seamless horizontally)
    ctx.fillStyle = 'rgba(56, 35, 22, 0.22)';
    ctx.beginPath();
    ctx.moveTo(0, 96);
    ctx.bezierCurveTo(w * 0.3, 86, w * 0.7, 106, w, 96);
    ctx.lineTo(w, 128);
    ctx.bezierCurveTo(w * 0.7, 138, w * 0.3, 118, 0, 128);
    ctx.closePath();
    ctx.fill();

    // Organic polymer clay fingerprints & mineral speckles across soil
    stampFingerprints(ctx, w * 0.5, 95, 76, 5, rand);
    stampClaySpeckles(ctx, 0, 24, w, h - 24, 72, rand);

    // Embedded sculpted terracotta & river pebbles nestled inside clay soil
    const pebbles = [
      { x: 28, y: 70, rx: 13, ry: 8.5, c: '#b87150', l: '#d89b79' },
      { x: 96, y: 84, rx: 15, ry: 9.5, c: '#8f6b53', l: '#b38d72' },
      { x: 136, y: 58, rx: 10, ry: 6.8, c: '#c27958', l: '#e09d7c' },
      { x: 58, y: 126, rx: 14, ry: 8, c: '#9e7c63', l: '#c2a085' },
      { x: 122, y: 144, rx: 12, ry: 7.5, c: '#b06a4b', l: '#d18e6f' },
    ];
    for (let i = 0; i < pebbles.length; i++) {
      const p = pebbles[i];
      drawClayOval(ctx, p.x, p.y, p.rx, p.ry, {
        base: p.c,
        light: p.l,
        shadow: '#4a2f1f',
        fingerprints: 1,
        speckles: 6,
      }, 1210 + i, 0.1);
    }

    // Soft deep ambient-occlusion shadow directly beneath overhanging hand-pinched clay grass lip
    const lipShadow = ctx.createLinearGradient(0, 22, 0, 50);
    lipShadow.addColorStop(0, 'rgba(24, 14, 7, 0.52)');
    lipShadow.addColorStop(1, 'rgba(24, 14, 7, 0)');
    ctx.fillStyle = lipShadow;
    ctx.beginPath();
    ctx.moveTo(0, 32);
    for (let x = 0; x <= w; x += 20) {
      const y = 44 + Math.sin((x / w) * Math.PI * 4) * 5.5;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, 22);
    ctx.lineTo(0, 22);
    ctx.closePath();
    ctx.fill();

    // Continuous hand-pinched mossy green polymer-clay grass crust (borderless 3D sculpted turf!)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.bezierCurveTo(w * 0.25, 5, w * 0.75, 15, w, 11);
    ctx.lineTo(w, 33);
    for (let x = w; x >= 0; x -= 20) {
      const y = 33 + Math.sin((x / w) * Math.PI * 4) * 5.5;
      ctx.lineTo(x, y);
    }
    ctx.closePath();

    const gGrad = ctx.createLinearGradient(0, 4, 0, 42);
    gGrad.addColorStop(0, '#96ba64');
    gGrad.addColorStop(0.42, '#5a8442');
    gGrad.addColorStop(1, '#2b4b25');
    ctx.fillStyle = gGrad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Warm tungsten top-lit sculpted highlight crest
    ctx.strokeStyle = 'rgba(238, 248, 196, 0.44)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 13);
    ctx.bezierCurveTo(w * 0.25, 7, w * 0.75, 17, w, 13);
    ctx.stroke();

    stampFingerprints(ctx, w * 0.5, 22, 68, 2, rand);
    stampClaySpeckles(ctx, 0, 4, w, 38, 22, rand);
    ctx.restore();
    ctx.restore();
  });

  // 2. Floating mossy clay ledge (160x48)
  createCanvasTexture(scene, 'platform_grass', 160, 48, (ctx, w, h) => {
    drawClayRoundedRect(ctx, 4, 12, w - 8, h - 16, 15, {
      base: '#7a543c',
      light: '#986c4f',
      shadow: '#4a3122',
      fingerprints: 3,
      speckles: 28,
    }, 1301);

    // Top mossy clay cushion
    drawClayRoundedRect(ctx, 2, 3, w - 4, 22, 11, {
      base: '#5c8647',
      light: '#8ab162',
      shadow: '#36582e',
      fingerprints: 3,
      speckles: 26,
    }, 1302);
  });

  // 3. Hand-rolled wooden clay bridge (192x38)
  createCanvasTexture(scene, 'platform_wood_bridge', 192, 38, (ctx, w) => {
    // Support clay beams
    drawClayRoundedRect(ctx, 4, 16, w - 8, 13, 6, {
      base: '#5d3e2b',
      light: '#7c563d',
      shadow: '#3b2417',
      fingerprints: 2,
      speckles: 18,
    }, 1400);

    // 7 individual hand-molded wooden clay planks
    const plankCount = 7;
    const pw = (w - 16) / plankCount;
    for (let i = 0; i < plankCount; i++) {
      const px = 8 + i * pw;
      const py = 6 + (i % 2 === 0 ? 0 : 1.5);
      drawClayRoundedRect(ctx, px + 1, py, pw - 3, 15, 5, {
        base: i % 2 === 0 ? '#936746' : '#855c3d',
        light: '#b98962',
        shadow: '#583a24',
        fingerprints: 1,
        speckles: 8,
      }, 1410 + i);
    }

    // Coiled cream clay rope knots on both ends
    drawClayOval(ctx, 14, 16, 6, 9, {
      base: '#dec8a2',
      light: '#f5e7cc',
      shadow: '#9e855f',
      fingerprints: 1,
      speckles: 4,
    }, 1430, 0.07);
    drawClayOval(ctx, w - 14, 16, 6, 9, {
      base: '#dec8a2',
      light: '#f5e7cc',
      shadow: '#9e855f',
      fingerprints: 1,
      speckles: 4,
    }, 1431, 0.07);
  });

  // 4. Moving enchanted clay-and-vine platform (140x40)
  createCanvasTexture(scene, 'platform_moving', 140, 40, (ctx, w) => {
    drawClayRoundedRect(ctx, 4, 10, w - 8, 24, 11, {
      base: '#8d7a69',
      light: '#b4a18e',
      shadow: '#57483c',
      fingerprints: 3,
      speckles: 24,
    }, 1501);

    // Mossy clay top strip
    drawClayRoundedRect(ctx, 4, 4, w - 8, 13, 7, {
      base: '#628b49',
      light: '#8cb668',
      shadow: '#3b5c2f',
      fingerprints: 2,
      speckles: 14,
    }, 1502);

    // Glowing lavender clay rune stones set into the side
    [36, 70, 104].forEach((rx, i) => {
      drawClayOval(ctx, rx, 24, 7.5, 5.5, {
        base: '#a68cc9',
        light: '#d8c9ee',
        shadow: '#684f8c',
        fingerprints: 1,
        speckles: 3,
      }, 1510 + i, 0.06);
    });
  });

  // 5. Ancient puzzle stone-clay bridge block (152x40)
  createCanvasTexture(scene, 'platform_stone', 152, 40, (ctx, w) => {
    drawClayRoundedRect(ctx, 4, 4, w - 8, 32, 10, {
      base: '#cfc0a8',
      light: '#ebe0cc',
      shadow: '#8f7d64',
      fingerprints: 3,
      speckles: 30,
    }, 1550);
    // Carved lavender glyph in center
    drawClayOval(ctx, w / 2, 20, 14, 7, {
      base: '#a287c5',
      light: '#d7c6ee',
      shadow: '#654c8a',
      fingerprints: 1,
      speckles: 4,
    }, 1551, 0.05);
  });

  // 6. Sculpted mossy cave rock block (120x120)
  createCanvasTexture(scene, 'cave_rock', 120, 120, (ctx, w, h) => {
    drawClayRoundedRect(ctx, 3, 3, w - 6, h - 6, 18, {
      base: '#5c473b',
      light: '#7b6152',
      shadow: '#35261e',
      fingerprints: 4,
      speckles: 44,
    }, 1601);
  });

  // 7. Hanging mossy vine curtain hiding the secret key alcove (96x180)
  createCanvasTexture(scene, 'vine_curtain', 96, 180, (ctx, w, h) => {
    const strands = [14, 34, 54, 76];
    strands.forEach((sx, sIdx) => {
      ctx.strokeStyle = '#36582e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.quadraticCurveTo(sx + (sIdx % 2 === 0 ? 7 : -7), h * 0.48, sx + 2, h - 14);
      ctx.stroke();

      for (let y = 14; y < h - 16; y += 22) {
        drawClayOval(
          ctx,
          sx + ((y / 22) % 2 === 0 ? -7 : 7),
          y,
          10,
          7,
          {
            base: sIdx % 2 === 0 ? '#5b8647' : '#4a723b',
            light: '#86b267',
            shadow: '#2c4a24',
            fingerprints: 1,
            speckles: 5,
          },
          1650 + sIdx * 20 + y,
          0.1
        );
      }
    });
  });

  // 8. Water ripples (3 frames of hand-molded clay water waves with sunken pebbles)
  for (let f = 0; f < 3; f++) {
    createCanvasTexture(scene, `water_clay_${f}`, 160, 148, (ctx, w, h) => {
      const shift = (f / 3) * Math.PI * 2;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, 16);
      for (let x = 0; x <= w; x += 16) {
        const y = 14 + Math.sin((x / w) * Math.PI * 4 + shift) * 4.5;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, 8, 0, h);
      grad.addColorStop(0, '#7eb2a8');
      grad.addColorStop(0.32, '#4f8981');
      grad.addColorStop(0.72, '#336260');
      grad.addColorStop(1, '#234545');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.save();
      ctx.clip();
      const rand = mulberry32(1700 + f);
      stampFingerprints(ctx, w * 0.5, 52, 54, 3, rand);
      stampClaySpeckles(ctx, 0, 12, w, h - 12, 34, rand);
      // Soft sunken clay river pebbles along creek bed
      const stones = [
        { x: 28, y: 112, rx: 16, ry: 9 },
        { x: 82, y: 122, rx: 20, ry: 10 },
        { x: 132, y: 108, rx: 15, ry: 8.5 },
      ];
      stones.forEach((st, idx) => {
        drawClayOval(ctx, st.x, st.y, st.rx, st.ry, {
          base: '#3a5d5b',
          light: '#557e7a',
          shadow: '#203838',
          fingerprints: 1,
          speckles: 4,
          outline: 'rgba(20, 38, 38, 0.35)',
        }, 1730 + idx, 0.1);
      });
      ctx.restore();

      // Cream clay foam crest
      ctx.strokeStyle = 'rgba(248, 241, 224, 0.78)';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = 4; x <= w - 4; x += 16) {
        const y = 14 + Math.sin((x / w) * Math.PI * 4 + shift) * 4.5;
        if (x === 4) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    });
  }
}

/**
 * Generates handcrafted miniature clay trees, mushrooms (including bouncy toadstools),
 * rocks, wildflowers, lanterns, and wooden signboards.
 */
function generateScenerySprites(scene: Phaser.Scene): void {
  // 1. Sculpted tiered clay pine tree (120x210)
  createCanvasTexture(scene, 'tree_pine', 120, 210, (ctx) => {
    // Trunk
    drawClayRoundedRect(ctx, 48, 136, 24, 68, 8, {
      base: '#6d4a35',
      light: '#8e6449',
      shadow: '#432b1d',
      fingerprints: 2,
      speckles: 14,
    }, 2001);

    // 3 stacked hand-pinched clay pine bough cones
    const tiers = [
      { y: 126, rx: 48, ry: 30, base: '#2f5a38', light: '#4e8150', shadow: '#1c3923' },
      { y: 88, rx: 40, ry: 28, base: '#3d6d41', light: '#629457', shadow: '#244628' },
      { y: 50, rx: 28, ry: 26, base: '#508046', light: '#79ab62', shadow: '#2d512a' },
    ];
    tiers.forEach((t, i) => {
      drawClayOval(ctx, 60, t.y, t.rx, t.ry, {
        base: t.base,
        light: t.light,
        shadow: t.shadow,
        fingerprints: 2,
        speckles: 18,
      }, 2010 + i, 0.11);
    });
  });

  // 2. Fluffy sculpted clay oak tree (170x220)
  createCanvasTexture(scene, 'tree_oak', 170, 220, (ctx) => {
    // Gnarled trunk
    drawClayRoundedRect(ctx, 70, 118, 30, 96, 10, {
      base: '#755039',
      light: '#996d51',
      shadow: '#482e1e',
      fingerprints: 3,
      speckles: 20,
    }, 2100);
    // Clay roots
    drawClayOval(ctx, 66, 206, 18, 8, { base: '#6b4732', light: '#8b6148', shadow: '#422a1c', fingerprints: 1, speckles: 6 }, 2101, 0.08);
    drawClayOval(ctx, 104, 206, 18, 8, { base: '#6b4732', light: '#8b6148', shadow: '#422a1c', fingerprints: 1, speckles: 6 }, 2102, 0.08);

    // Clustered polymer-clay foliage puffs
    const puffs = [
      { x: 52, y: 92, rx: 38, ry: 32, c: '#3f6d3f', l: '#659659', s: '#254527' },
      { x: 118, y: 90, rx: 38, ry: 32, c: '#487643', l: '#6ea05e', s: '#2a4c2a' },
      { x: 85, y: 58, rx: 46, ry: 38, c: '#5d8b4a', l: '#87b467', s: '#34582e' },
      { x: 85, y: 102, rx: 40, ry: 28, c: '#4f7d45', l: '#73a25f', s: '#2f522b' },
    ];
    puffs.forEach((p, i) => {
      drawClayOval(ctx, p.x, p.y, p.rx, p.ry, {
        base: p.c,
        light: p.l,
        shadow: p.s,
        fingerprints: 2,
        speckles: 20,
      }, 2110 + i, 0.09);
    });
  });

  // 3. Bouncy Terracotta Toadstool (normal & squished)
  const drawBouncyShroom = (key: string, squish: number) => {
    createCanvasTexture(scene, key, 92, 78, (ctx) => {
      const cy = 68;
      ctx.save();
      ctx.translate(46, cy);
      ctx.scale(1 + squish * 0.16, 1 - squish * 0.22);

      // Chunky cream clay stem
      drawClayRoundedRect(ctx, -14, -36, 28, 36, 11, {
        base: '#eadac0',
        light: '#faf1df',
        shadow: '#bda683',
        fingerprints: 2,
        speckles: 14,
      }, 2201);

      // Plump terracotta cap
      drawClayOval(ctx, 0, -42, 38, 22, {
        base: '#cc6846',
        light: '#e88e6b',
        shadow: '#8f3f25',
        fingerprints: 3,
        speckles: 16,
      }, 2202, 0.06);

      // Pressed warm-cream clay dots on cap
      const spots = [
        { x: -18, y: -46, rx: 7, ry: 5.5 },
        { x: 3, y: -52, rx: 8.5, ry: 6 },
        { x: 21, y: -44, rx: 6.5, ry: 5 },
        { x: -4, y: -36, rx: 5.5, ry: 4 },
      ];
      spots.forEach((s, i) => {
        drawClayOval(ctx, s.x, s.y, s.rx, s.ry, {
          base: '#f4ead6',
          light: '#fffaf0',
          shadow: '#cdbca0',
          fingerprints: 0,
          speckles: 3,
          outline: 'rgba(110, 46, 26, 0.35)',
        }, 2210 + i, 0.07);
      });
      ctx.restore();
    });
  };
  drawBouncyShroom('mushroom_bouncy', 0);
  drawBouncyShroom('mushroom_bouncy_squish', 1);

  // 4. Decorative small clay mushroom cluster (64x56)
  createCanvasTexture(scene, 'mushroom_deco', 64, 56, (ctx) => {
    // Larger mushroom-brown cap
    drawClayRoundedRect(ctx, 16, 26, 12, 24, 5, { base: '#eadcc3', light: '#faf1e0', shadow: '#bba481', fingerprints: 1, speckles: 6 }, 2250);
    drawClayOval(ctx, 22, 24, 18, 12, { base: '#8c6045', light: '#b38361', shadow: '#593926', fingerprints: 1, speckles: 10 }, 2251, 0.08);
    // Smaller lavender cap
    drawClayRoundedRect(ctx, 40, 34, 9, 17, 4, { base: '#eadcc3', light: '#faf1e0', shadow: '#bba481', fingerprints: 1, speckles: 4 }, 2252);
    drawClayOval(ctx, 44, 33, 13, 9, { base: '#9e84be', light: '#c3addd', shadow: '#674e87', fingerprints: 1, speckles: 8 }, 2253, 0.08);
  });

  // 5. Hand-rolled mossy rock (68x48)
  createCanvasTexture(scene, 'rock_clay', 68, 48, (ctx) => {
    drawClayOval(ctx, 34, 28, 28, 16, {
      base: '#8d8072',
      light: '#b4a898',
      shadow: '#574d43',
      fingerprints: 2,
      speckles: 20,
    }, 2300, 0.12);
    // Little clay moss patch on top
    drawClayOval(ctx, 28, 17, 15, 6, {
      base: '#5c8446',
      light: '#85ad60',
      shadow: '#37562b',
      fingerprints: 1,
      speckles: 8,
    }, 2301, 0.12);
  });

  // 6. Sculpted clay wildflowers (lavender & golden)
  const makeFlower = (key: string, base: string, light: string, shadow: string, seed: number) => {
    createCanvasTexture(scene, key, 40, 48, (ctx) => {
      // Bent green clay stem
      ctx.strokeStyle = '#47723b';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(20, 44);
      ctx.quadraticCurveTo(17, 30, 20, 18);
      ctx.stroke();

      // Tiny clay leaves
      drawClayOval(ctx, 13, 34, 6, 3.5, { base: '#5c8647', light: '#84ae61', shadow: '#36562b', fingerprints: 0, speckles: 3 }, seed + 1, 0.08);
      drawClayOval(ctx, 27, 32, 6, 3.5, { base: '#5c8647', light: '#84ae61', shadow: '#36562b', fingerprints: 0, speckles: 3 }, seed + 2, 0.08);

      // 5 plump clay petals
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        drawClayOval(ctx, 20 + Math.cos(a) * 7.5, 16 + Math.sin(a) * 7.5, 5.2, 5.2, {
          base,
          light,
          shadow,
          fingerprints: 0,
          speckles: 3,
        }, seed + 10 + i, 0.06);
      }
      // Center clay bead
      drawClayOval(ctx, 20, 16, 4.5, 4.5, {
        base: '#e5b84b',
        light: '#fae08a',
        shadow: '#a87d20',
        fingerprints: 0,
        speckles: 2,
      }, seed + 20, 0.04);
    });
  };
  makeFlower('flower_lavender', '#a084c1', '#c7b2e2', '#6a508c', 2400);
  makeFlower('flower_gold', '#e6b84c', '#fae18d', '#a97e20', 2450);

  // 7. Handcrafted clay signboard (72x82)
  createCanvasTexture(scene, 'signboard', 72, 82, (ctx) => {
    // Post
    drawClayRoundedRect(ctx, 30, 32, 12, 46, 5, {
      base: '#6f4c36',
      light: '#93684c',
      shadow: '#452c1e',
      fingerprints: 1,
      speckles: 10,
    }, 2501);
    // Board plaque
    drawClayRoundedRect(ctx, 8, 12, 56, 32, 9, {
      base: '#9b704e',
      light: '#c2946d',
      shadow: '#63432b',
      fingerprints: 2,
      speckles: 16,
    }, 2502);
    // Carved clay text grooves
    ctx.strokeStyle = 'rgba(59, 36, 22, 0.6)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(18, 22);
    ctx.lineTo(54, 22);
    ctx.moveTo(18, 30);
    ctx.lineTo(46, 30);
    ctx.moveTo(18, 37);
    ctx.lineTo(38, 37);
    ctx.stroke();
    // Little moss puff on top corner
    drawClayOval(ctx, 18, 12, 9, 4.5, { base: '#5d8647', light: '#86b062', shadow: '#36562a', fingerprints: 0, speckles: 4 }, 2503, 0.1);
  });

  // 8. Clay lantern post (48x94)
  createCanvasTexture(scene, 'lantern_post', 48, 94, (ctx) => {
    // Warm glow halo
    const glow = ctx.createRadialGradient(30, 30, 3, 30, 30, 26);
    glow.addColorStop(0, 'rgba(255, 224, 122, 0.58)');
    glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(30, 30, 26, 0, Math.PI * 2);
    ctx.fill();

    // Bent wooden clay post
    ctx.strokeStyle = '#5c3c29';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(16, 88);
    ctx.quadraticCurveTo(14, 42, 18, 16);
    ctx.quadraticCurveTo(22, 10, 31, 14);
    ctx.stroke();

    // Hanging golden lantern
    drawClayRoundedRect(ctx, 23, 21, 14, 17, 5, {
      base: '#f1c659',
      light: '#fff1ae',
      shadow: '#b98624',
      fingerprints: 1,
      speckles: 4,
    }, 2601);
    drawClayOval(ctx, 30, 20, 9.5, 4, {
      base: '#c76645',
      light: '#e48868',
      shadow: '#883c24',
      fingerprints: 1,
      speckles: 3,
    }, 2602, 0.06);
  });
}

/**
 * Generates interactive collectibles, puzzle elements, Ancient Gate, and Magical Exit Portal.
 */
function generateInteractiveSprites(scene: Phaser.Scene): void {
  // 1. Sculpted chubby golden clay stars (4 wobble frames)
  for (let f = 0; f < 4; f++) {
    const rot = (f - 1.5) * 0.06;
    const pulse = 1 + Math.sin((f / 4) * Math.PI * 2) * 0.05;
    createCanvasTexture(scene, `clay_star_${f}`, 58, 58, (ctx) => {
      const cx = 29;
      const cy = 29;

      // Soft warm golden aura
      const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, 27);
      aura.addColorStop(0, 'rgba(255, 224, 118, 0.55)');
      aura.addColorStop(1, 'rgba(255, 210, 90, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, 27, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.scale(pulse, pulse);

      // Chubby rounded 5-pointed clay star
      const spikes = 5;
      const outerR = 20;
      const innerR = 10.5;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / spikes - Math.PI / 2;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.lineJoin = 'round';

      ctx.shadowColor = 'rgba(72, 42, 10, 0.34)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetX = 1.5;
      ctx.shadowOffsetY = 3;

      const grad = ctx.createRadialGradient(-5, -6, 2, 2, 4, 22);
      grad.addColorStop(0, '#fff7c4');
      grad.addColorStop(0.48, '#f0bf46');
      grad.addColorStop(1, '#a87518');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.shadowColor = 'transparent';
      ctx.save();
      ctx.clip();
      const rand = mulberry32(3000 + f);
      stampFingerprints(ctx, 0, 0, 14, 1, rand);
      ctx.restore();

      // Soft sculpted tungsten sheen pad in center
      ctx.fillStyle = 'rgba(255, 252, 232, 0.54)';
      ctx.beginPath();
      ctx.ellipse(-4, -5, 5.4, 3.4, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // 2. Hidden Golden Clay Key (4 frames)
  for (let f = 0; f < 4; f++) {
    const tilt = Math.sin((f / 4) * Math.PI * 2) * 0.1;
    createCanvasTexture(scene, `clay_key_${f}`, 62, 62, (ctx) => {
      const cx = 31;
      const cy = 31;
      const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, 28);
      aura.addColorStop(0, 'rgba(255, 226, 125, 0.58)');
      aura.addColorStop(1, 'rgba(255, 200, 80, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.35 + tilt);

      const goldClay: ClayStyle = {
        base: '#e5b443',
        light: '#fff0a8',
        shadow: '#a4751c',
        fingerprints: 1,
        speckles: 8,
      };
      // Key shaft & teeth
      drawClayRoundedRect(ctx, -2, -4, 24, 8, 4, goldClay, 3100 + f);
      drawClayRoundedRect(ctx, 11, 2, 5, 9, 2.5, goldClay, 3110 + f);
      drawClayRoundedRect(ctx, 17, 2, 5, 7, 2.5, goldClay, 3120 + f);

      // Sculpted clover-ring bow
      drawClayOval(ctx, -11, 0, 12, 12, goldClay, 3130 + f, 0.05);
      // Hollow keyhole punch in bow
      ctx.fillStyle = '#4a321e';
      ctx.beginPath();
      ctx.arc(-11, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // 3. Pushable mossy clay boulder (72x72)
  createCanvasTexture(scene, 'clay_boulder', 72, 72, (ctx) => {
    drawClayOval(ctx, 36, 36, 31, 30, {
      base: '#7c6a5b',
      light: '#a89684',
      shadow: '#4a3d33',
      fingerprints: 4,
      speckles: 36,
    }, 3200, 0.08);
    // Moss tufts clinging to boulder
    drawClayOval(ctx, 26, 18, 12, 6.5, { base: '#5b8445', light: '#84ad60', shadow: '#35562a', fingerprints: 1, speckles: 6 }, 3201, 0.12);
    drawClayOval(ctx, 48, 28, 9, 5.5, { base: '#527a40', light: '#7ca559', shadow: '#314f27', fingerprints: 1, speckles: 5 }, 3202, 0.12);
  });

  // 4. Pressure plate (unpressed & activated)
  const makePlate = (key: string, active: boolean) => {
    createCanvasTexture(scene, key, 92, 26, (ctx) => {
      // Base stone rim
      drawClayRoundedRect(ctx, 4, 12, 84, 12, 5, {
        base: '#6c5a4c',
        light: '#8e7a69',
        shadow: '#43352c',
        fingerprints: 2,
        speckles: 14,
      }, 3300);
      // Pressable terracotta/lavender pad
      const yOffset = active ? 9 : 4;
      drawClayRoundedRect(ctx, 14, yOffset, 64, 10, 5, active
        ? { base: '#a98ed1', light: '#dfd0f6', shadow: '#6d5394', fingerprints: 1, speckles: 6 }
        : { base: '#c46646', light: '#e28b6a', shadow: '#873e25', fingerprints: 2, speckles: 8 },
        3305
      );
    });
  };
  makePlate('pressure_plate_off', false);
  makePlate('pressure_plate_on', true);

  // 5. Ancient Sculpted Stone-and-Clay Gate (126x230)
  // Archway frame (always visible) + separate sliding door slab
  createCanvasTexture(scene, 'gate_arch', 132, 236, (ctx) => {
    const stone: ClayStyle = {
      base: '#9c8f7d',
      light: '#c4b8a4',
      shadow: '#615649',
      fingerprints: 4,
      speckles: 42,
    };
    // Left & right sculpted pillars
    drawClayRoundedRect(ctx, 8, 54, 28, 178, 10, stone, 3401);
    drawClayRoundedRect(ctx, 96, 54, 28, 178, 10, stone, 3402);
    // Monumental curved clay lintel crown
    drawClayOval(ctx, 66, 46, 62, 34, stone, 3403, 0.06);
    // Moss draping over arch
    drawClayOval(ctx, 32, 24, 22, 11, { base: '#5a8345', light: '#85ad60', shadow: '#335429', fingerprints: 1, speckles: 10 }, 3404, 0.12);
    drawClayOval(ctx, 98, 28, 20, 10, { base: '#4d753d', light: '#759f56', shadow: '#2d4c25', fingerprints: 1, speckles: 10 }, 3405, 0.12);

    // 5 recessed circular sockets across the arch brow for the 5 Forest Stars
    const socketCoords = [
      { x: 28, y: 48 },
      { x: 47, y: 34 },
      { x: 66, y: 29 },
      { x: 85, y: 34 },
      { x: 104, y: 48 },
    ];
    socketCoords.forEach((sc) => {
      ctx.fillStyle = '#473d33';
      ctx.beginPath();
      ctx.arc(sc.x, sc.y, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(235, 223, 202, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  });

  createCanvasTexture(scene, 'gate_door', 76, 170, (ctx) => {
    drawClayRoundedRect(ctx, 4, 4, 68, 162, 10, {
      base: '#b6674a',
      light: '#d8896a',
      shadow: '#7a3c26',
      fingerprints: 5,
      speckles: 38,
    }, 3450);

    // Carved clay border bands
    drawClayRoundedRect(ctx, 12, 22, 52, 10, 4, { base: '#8c4b34', light: '#ad654a', shadow: '#5c2d1d', fingerprints: 1, speckles: 8 }, 3451);
    drawClayRoundedRect(ctx, 12, 136, 52, 10, 4, { base: '#8c4b34', light: '#ad654a', shadow: '#5c2d1d', fingerprints: 1, speckles: 8 }, 3452);

    // Central golden-rimmed clay keyhole emblem
    drawClayOval(ctx, 38, 84, 18, 22, {
      base: '#d8ab49',
      light: '#f4d37c',
      shadow: '#946d1f',
      fingerprints: 1,
      speckles: 8,
    }, 3453, 0.05);
    ctx.fillStyle = '#332016';
    ctx.beginPath();
    ctx.arc(38, 79, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(35, 82);
    ctx.lineTo(41, 82);
    ctx.lineTo(43, 96);
    ctx.lineTo(33, 96);
    ctx.closePath();
    ctx.fill();
  });

  // 6. Magical Swirling Lavender & Gold Clay Exit Portal (4 frames)
  for (let f = 0; f < 4; f++) {
    const phase = (f / 4) * Math.PI * 2;
    createCanvasTexture(scene, `exit_portal_${f}`, 152, 196, (ctx) => {
      const cx = 76;
      const cy = 104;

      // Magical outer lavender-gold halo
      const halo = ctx.createRadialGradient(cx, cy, 18, cx, cy, 80);
      halo.addColorStop(0, 'rgba(220, 196, 255, 0.65)');
      halo.addColorStop(0.55, 'rgba(159, 134, 192, 0.34)');
      halo.addColorStop(1, 'rgba(159, 134, 192, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, 80, 0, Math.PI * 2);
      ctx.fill();

      // Inner swirling clay vortex
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, 44, 62, 0, 0, Math.PI * 2);
      ctx.clip();

      const vortexGrad = ctx.createRadialGradient(cx, cy, 6, cx, cy, 64);
      vortexGrad.addColorStop(0, '#fff6d6');
      vortexGrad.addColorStop(0.35, '#d5bff0');
      vortexGrad.addColorStop(0.72, '#8b6eb3');
      vortexGrad.addColorStop(1, '#4c3869');
      ctx.fillStyle = vortexGrad;
      ctx.fillRect(cx - 50, cy - 68, 100, 136);

      // Hand-twisted clay spiral coils inside vortex
      for (let arm = 0; arm < 3; arm++) {
        ctx.strokeStyle = arm === 0 ? 'rgba(255, 240, 185, 0.72)' : 'rgba(225, 206, 250, 0.58)';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let t = 0; t < 3.4; t += 0.16) {
          const r = t * 14;
          const a = t * 2.2 + phase + (arm * Math.PI * 2) / 3;
          const x = cx + Math.cos(a) * r * 0.78;
          const y = cy + Math.sin(a) * r * 1.12;
          if (t === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Hand-sculpted mossy stone & lavender clay portal arch ring around the vortex
      const ringBeads = 14;
      for (let i = 0; i < ringBeads; i++) {
        const a = Math.PI * 0.85 + (i / (ringBeads - 1)) * (Math.PI * 1.3);
        const bx = cx + Math.cos(a) * 53;
        const by = cy + Math.sin(a) * 72;
        drawClayOval(ctx, bx, by, 13, 12, i % 3 === 0
          ? { base: '#e2b54a', light: '#fae08f', shadow: '#a4791f', fingerprints: 1, speckles: 5 }
          : { base: '#b4a593', light: '#dad0c1', shadow: '#766959', fingerprints: 1, speckles: 8 },
          3500 + i,
          0.09
        );
      }
      // Pedestal clay base
      drawClayRoundedRect(ctx, 20, 168, 112, 22, 9, {
        base: '#8d7d6c',
        light: '#b5a594',
        shadow: '#594d41',
        fingerprints: 2,
        speckles: 20,
      }, 3550);
    });
  }

  // 7. Soft clay dust puff & warm floating spore mote
  createCanvasTexture(scene, 'clay_dust', 20, 20, (ctx) => {
    drawClayOval(ctx, 10, 10, 7.5, 6.8, {
      base: '#e5d4b7',
      light: '#faf2e1',
      shadow: '#b8a07d',
      fingerprints: 0,
      speckles: 4,
      outline: 'rgba(110, 82, 56, 0.2)',
    }, 3600, 0.14);
  });

  createCanvasTexture(scene, 'spore_mote', 22, 22, (ctx) => {
    const g = ctx.createRadialGradient(11, 11, 1, 11, 11, 10);
    g.addColorStop(0, 'rgba(255, 246, 198, 0.95)');
    g.addColorStop(0.45, 'rgba(244, 208, 108, 0.52)');
    g.addColorStop(1, 'rgba(244, 208, 108, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(11, 11, 10, 0, Math.PI * 2);
    ctx.fill();
  });
}

/**
 * Generates distant parallax sculpted clay hills & silhouettes (used over the diorama sky).
 */
function generateParallaxSilhouettes(scene: Phaser.Scene): void {
  // 100% mathematically seamless periodic clay hills (y(0) === y(w) and y'(0) === y'(w))
  createCanvasTexture(scene, 'parallax_hills_far', 960, 480, (ctx, w, h) => {
    const hillY = (x: number): number => {
      const t = (x / w) * Math.PI * 2;
      return 128 + Math.sin(t) * 34 + Math.cos(t * 2 + 0.6) * 20 + Math.sin(t * 3 - 0.4) * 9;
    };

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) {
      ctx.lineTo(x, hillY(x));
    }
    ctx.lineTo(w, h);
    ctx.closePath();

    const g = ctx.createLinearGradient(0, 65, 0, h);
    g.addColorStop(0, '#8ba878');
    g.addColorStop(0.45, '#68875b');
    g.addColorStop(1, '#446342');
    ctx.fillStyle = g;
    ctx.fill();

    ctx.save();
    ctx.clip();
    const rand = mulberry32(4100);
    stampFingerprints(ctx, 250, 210, 180, 6, rand);
    stampFingerprints(ctx, 700, 190, 180, 6, rand);
    stampClaySpeckles(ctx, 0, 75, w, h - 75, 110, rand);
    ctx.restore();
    ctx.restore();
  });

  createCanvasTexture(scene, 'parallax_hills_near', 960, 410, (ctx, w, h) => {
    const hillY = (x: number): number => {
      const t = (x / w) * Math.PI * 2;
      return 126 + Math.sin(t + 1.3) * 30 + Math.cos(t * 2 - 0.5) * 18 + Math.sin(t * 3 + 0.8) * 7;
    };

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) {
      ctx.lineTo(x, hillY(x));
    }
    ctx.lineTo(w, h);
    ctx.closePath();

    const g = ctx.createLinearGradient(0, 70, 0, h);
    g.addColorStop(0, '#628a4f');
    g.addColorStop(0.45, '#41693c');
    g.addColorStop(1, '#264427');
    ctx.fillStyle = g;
    ctx.fill();

    ctx.save();
    ctx.clip();
    const rand = mulberry32(4200);
    stampFingerprints(ctx, 220, 210, 150, 5, rand);
    stampFingerprints(ctx, 680, 195, 150, 5, rand);
    stampClaySpeckles(ctx, 0, 80, w, h - 80, 100, rand);
    ctx.restore();

    // Soft sculpted distant mini pine trees nestled right along the periodic hill ridge
    const ridgeTrees = [
      { x: 110, s: 0.72 },
      { x: 158, s: 0.84 },
      { x: 470, s: 0.76 },
      { x: 615, s: 0.95 },
      { x: 672, s: 0.82 },
      { x: 810, s: 0.74 },
    ];
    ridgeTrees.forEach((rt, i) => {
      const baseY = hillY(rt.x) + 6;
      drawClayOval(ctx, rt.x, baseY - 16 * rt.s, 14 * rt.s, 24 * rt.s, {
        base: '#2e5534',
        light: '#4a7a4b',
        shadow: '#1b3622',
        fingerprints: 1,
        speckles: 6,
        outline: 'rgba(24, 42, 22, 0.25)',
      }, 4250 + i, 0.1);
    });
    ctx.restore();
  });
}

/**
 * Generates cozy, comforting Aardman-inspired claymation village props:
 * miniature terracotta cottage, stepped chimney smoke, campfire & kettle,
 * clay garden robins, crooked picket fences, fluttering bunting flags, studio clouds, and clay hearts.
 */
function generateCozyClaymationSprites(scene: Phaser.Scene): void {
  // 1. Cozy Miniature Clay Cottage (256x212) — warm hobbit/countryside clay centerpiece
  createCanvasTexture(scene, 'clay_cottage', 256, 212, (ctx) => {
    // Ground clay contact shadow
    ctx.fillStyle = 'rgba(36, 22, 12, 0.28)';
    ctx.beginPath();
    ctx.ellipse(128, 204, 108, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crooked mossy stone clay chimney (back-right, top center at x=190, y=38)
    drawClayRoundedRect(ctx, 174, 38, 30, 68, 8, {
      base: '#8c7a6b',
      light: '#b09d8d',
      shadow: '#584a3f',
      fingerprints: 2,
      speckles: 16,
    }, 5401);
    drawClayRoundedRect(ctx, 168, 34, 42, 13, 6, {
      base: '#7a6859',
      light: '#9f8c7c',
      shadow: '#4a3d33',
      fingerprints: 1,
      speckles: 8,
    }, 5402);

    // Warm hand-molded butter-cream cob walls
    drawClayRoundedRect(ctx, 38, 92, 180, 112, 26, {
      base: '#f0e1c4',
      light: '#fcf3df',
      shadow: '#c8ae85',
      fingerprints: 5,
      speckles: 38,
    }, 5405);

    // Stone foundation clay pebbles along bottom base
    for (let i = 0; i < 8; i++) {
      drawClayOval(ctx, 50 + i * 22, 198, 13, 8, {
        base: i % 2 === 0 ? '#8d7b6a' : '#7a6858',
        light: '#b2a08e',
        shadow: '#4f4237',
        fingerprints: 1,
        speckles: 5,
      }, 5410 + i, 0.12);
    }

    // Round moss-green clay hobbit front door (left-center)
    drawClayOval(ctx, 90, 166, 26, 35, {
      base: '#4e7a44',
      light: '#74a360',
      shadow: '#2b4d26',
      fingerprints: 2,
      speckles: 14,
    }, 5420, 0.06);
    // Timber doorframe coil & golden clay knob
    ctx.strokeStyle = '#6f4b33';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(90, 166, 27, 36, 0, Math.PI * 0.95, Math.PI * 2.05);
    ctx.stroke();
    drawClayOval(ctx, 105, 168, 4.2, 4.2, {
      base: '#ebb844',
      light: '#ffe492',
      shadow: '#a87b1e',
      fingerprints: 0,
      speckles: 2,
    }, 5422, 0.05);

    // Cozy warm glowing honey-amber window (right side)
    const winGlow = ctx.createRadialGradient(164, 148, 8, 164, 148, 44);
    winGlow.addColorStop(0, 'rgba(255, 224, 128, 0.55)');
    winGlow.addColorStop(1, 'rgba(255, 196, 86, 0)');
    ctx.fillStyle = winGlow;
    ctx.beginPath();
    ctx.arc(164, 148, 44, 0, Math.PI * 2);
    ctx.fill();

    // Wooden clay shutters flanking window
    drawClayRoundedRect(ctx, 131, 130, 14, 34, 5, {
      base: '#5c844a',
      light: '#81aa69',
      shadow: '#38582d',
      fingerprints: 1,
      speckles: 6,
    }, 5424);
    drawClayRoundedRect(ctx, 183, 130, 14, 34, 5, {
      base: '#5c844a',
      light: '#81aa69',
      shadow: '#38582d',
      fingerprints: 1,
      speckles: 6,
    }, 5425);

    drawClayRoundedRect(ctx, 144, 128, 40, 38, 12, {
      base: '#f6cb62',
      light: '#fff4ba',
      shadow: '#d99832',
      fingerprints: 1,
      speckles: 4,
      outline: '#6a462f',
    }, 5426);
    // Mullion crossbars
    ctx.strokeStyle = '#6a462f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(164, 130);
    ctx.lineTo(164, 164);
    ctx.moveTo(146, 147);
    ctx.lineTo(182, 147);
    ctx.stroke();

    // Terracotta flower box under window with little lavender/gold clay blossoms
    drawClayRoundedRect(ctx, 138, 164, 52, 13, 5, {
      base: '#c76645',
      light: '#e28865',
      shadow: '#8b3e24',
      fingerprints: 1,
      speckles: 6,
    }, 5428);
    drawClayOval(ctx, 148, 162, 5.5, 5, { base: '#a689cc', light: '#d0bcee', shadow: '#6c5390', fingerprints: 0, speckles: 2 }, 5429, 0.12);
    drawClayOval(ctx, 164, 161, 6, 5.2, { base: '#f0c553', light: '#ffea9a', shadow: '#b88a22', fingerprints: 0, speckles: 2 }, 5430, 0.12);
    drawClayOval(ctx, 179, 162, 5.5, 5, { base: '#de7862', light: '#f6a793', shadow: '#9c4837', fingerprints: 0, speckles: 2 }, 5431, 0.12);

    // Chunky borderless sculpted terracotta clay cottage roof with cozy scalloped tiles & moss tufts!
    ctx.save();
    ctx.shadowColor = 'rgba(36, 18, 8, 0.34)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 5;
    ctx.beginPath();
    ctx.moveTo(18, 114);
    ctx.quadraticCurveTo(64, 44, 128, 34);
    ctx.quadraticCurveTo(192, 44, 238, 114);
    ctx.quadraticCurveTo(186, 102, 128, 104);
    ctx.quadraticCurveTo(70, 102, 18, 114);
    ctx.closePath();
    const roofGrad = ctx.createLinearGradient(24, 34, 210, 116);
    roofGrad.addColorStop(0, '#e3855e');
    roofGrad.addColorStop(0.48, '#be5636');
    roofGrad.addColorStop(1, '#792f19');
    ctx.fillStyle = roofGrad;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.save();
    ctx.clip();
    const rRand = mulberry32(5440);
    // Scalloped hand-pressed clay roof shingles
    for (let row = 0; row < 4; row++) {
      const ry = 52 + row * 16;
      ctx.strokeStyle = 'rgba(72, 24, 12, 0.28)';
      ctx.lineWidth = 2.4;
      for (let sx = 22; sx < 236; sx += 22) {
        ctx.beginPath();
        ctx.arc(sx + (row % 2) * 11, ry, 11, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
    }
    stampFingerprints(ctx, 128, 76, 86, 3, rRand);
    stampClaySpeckles(ctx, 20, 34, 216, 82, 20, rRand);
    ctx.restore();
    ctx.restore();

    // Cozy clay moss patches nestled on the terracotta roof
    drawClayOval(ctx, 76, 82, 14, 7, { base: '#5f8b48', light: '#8cb66a', shadow: '#385a2d', fingerprints: 1, speckles: 5 }, 5450, 0.14);
    drawClayOval(ctx, 168, 92, 11, 6, { base: '#5f8b48', light: '#8cb66a', shadow: '#385a2d', fingerprints: 1, speckles: 4 }, 5451, 0.14);
  });

  // 3. Hand-Rolled Cotton-Ball Clay Chimney Smoke Puffs (3 boiled stop-motion frames)
  for (let i = 0; i < 3; i++) {
    createCanvasTexture(scene, `clay_smoke_${i}`, 44, 44, (ctx) => {
      const smokeClay: ClayStyle = {
        base: '#f6f0e4',
        light: '#ffffff',
        shadow: '#d2c5b0',
        fingerprints: 1,
        speckles: 4,
        outline: 'rgba(110, 92, 76, 0.28)',
      };
      drawClayOval(ctx, 18, 24, 11, 10, smokeClay, 5500 + i * 7, 0.14);
      drawClayOval(ctx, 26, 20, 10.5, 9.5, smokeClay, 5501 + i * 7, 0.14);
      drawClayOval(ctx, 22, 15, 9, 8.5, smokeClay, 5502 + i * 7, 0.14);
    });
  }

  // 4. Cozy Clay Campfire & Terracotta Kettle (3 stop-motion flame frames!)
  for (let frame = 0; frame < 3; frame++) {
    createCanvasTexture(scene, `clay_campfire_${frame}`, 104, 78, (ctx) => {
      // Warm cozy golden firelight pool
      const glow = ctx.createRadialGradient(48, 46, 6, 48, 46, 46);
      glow.addColorStop(0, frame === 1 ? 'rgba(255, 212, 108, 0.56)' : 'rgba(255, 198, 92, 0.44)');
      glow.addColorStop(1, 'rgba(255, 175, 70, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(48, 46, 46, 0, Math.PI * 2);
      ctx.fill();

      // Chunky clay logs
      ctx.save();
      ctx.translate(46, 62);
      ctx.rotate(-0.18);
      drawClayRoundedRect(ctx, -20, -5, 40, 11, 5, { base: '#6c462f', light: '#8f6042', shadow: '#3d2417', fingerprints: 1, speckles: 8 }, 5600 + frame);
      ctx.restore();
      ctx.save();
      ctx.translate(48, 62);
      ctx.rotate(0.2);
      drawClayRoundedRect(ctx, -19, -5, 38, 11, 5, { base: '#7c5136', light: '#a16d4b', shadow: '#452a1b', fingerprints: 1, speckles: 8 }, 5605 + frame);
      ctx.restore();

      // Sculpted teardrop clay flames (swap heights & lean per frame for crisp 8fps stop-motion!)
      const lean = frame === 0 ? -2.5 : frame === 1 ? 2.5 : 0;
      const tall = frame === 1 ? 26 : frame === 2 ? 22 : 24;

      // Outer terracotta-orange sculpted clay flame (borderless)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(32, 58);
      ctx.quadraticCurveTo(30, 38, 46 + lean, 56 - tall);
      ctx.quadraticCurveTo(64, 38, 62, 58);
      ctx.quadraticCurveTo(47, 64, 32, 58);
      ctx.closePath();
      const fg = ctx.createLinearGradient(46, 56 - tall, 46, 60);
      fg.addColorStop(0, '#ffe078');
      fg.addColorStop(0.55, '#eb7b38');
      fg.addColorStop(1, '#b83f20');
      ctx.fillStyle = fg;
      ctx.fill();
      ctx.restore();

      // Inner warm butter-gold clay flame core
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(39, 57);
      ctx.quadraticCurveTo(40, 44, 47 - lean * 0.6, 60 - tall * 0.68);
      ctx.quadraticCurveTo(56, 45, 55, 57);
      ctx.closePath();
      ctx.fillStyle = '#fff3b0';
      ctx.fill();
      ctx.restore();

      // Ring of hand-molded river clay stones
      const stones = [
        { x: 24, y: 66, rx: 9, ry: 6 },
        { x: 38, y: 69, rx: 10, ry: 6.5 },
        { x: 54, y: 69, rx: 10, ry: 6.5 },
        { x: 68, y: 66, rx: 9, ry: 6 },
      ];
      stones.forEach((st, idx) => {
        drawClayOval(ctx, st.x, st.y, st.rx, st.ry, {
          base: idx % 2 === 0 ? '#8c7e72' : '#7a6c60',
          light: '#b4a598',
          shadow: '#4f453d',
          fingerprints: 1,
          speckles: 4,
        }, 5620 + idx, 0.12);
      });

      // Tiny cozy Gromit sky-blue polka-dot ceramic teapot resting warmly beside the stones!
      drawClayOval(ctx, 84, 62, 10.5, 9, {
        base: '#4b98c4',
        light: '#7cc4ea',
        shadow: '#286284',
        polkaDots: '#f2e89d',
        fingerprints: 0,
        speckles: 0,
      }, 5640, 0.05);
      drawClayOval(ctx, 84, 53, 5.5, 2.8, { base: '#f0e49c', light: '#fff9cf', shadow: '#b5a255', fingerprints: 0, speckles: 0 }, 5641, 0.04);
      // Teapot spout & handle
      ctx.strokeStyle = '#387ba3';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(74, 61);
      ctx.lineTo(69, 56);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(94, 61, 4.5, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
    });
  }

  // 5. Cute Clay Garden Robin (4 stop-motion poses: perched, tilt, hop, chirp!)
  for (let frame = 0; frame < 4; frame++) {
    const hopY = frame === 2 ? -5 : 0;
    const tilt = frame === 1 ? -0.14 : frame === 3 ? 0.1 : 0;
    createCanvasTexture(scene, `clay_robin_${frame}`, 48, 44, (ctx) => {
      ctx.save();
      ctx.translate(24, 38 + hopY);
      ctx.rotate(tilt);

      // Tiny twig feet
      ctx.strokeStyle = '#5c3c24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-3, -4);
      ctx.lineTo(-4, 2);
      ctx.moveTo(3, -4);
      ctx.lineTo(4, 2);
      ctx.stroke();

      // Tail feather clay wedge
      drawClayOval(ctx, -12, -14, 8, 3.8, { base: '#6e4d38', light: '#926b50', shadow: '#422c1e', fingerprints: 0, speckles: 3 }, 5700 + frame, 0.1);
      // Plump clay bird body
      drawClayOval(ctx, 0, -14, 12, 10.5, { base: '#7d5940', light: '#a3795b', shadow: '#4c3323', fingerprints: 1, speckles: 6 }, 5710 + frame, 0.08);
      // Warm terracotta-red robin tummy
      drawClayOval(ctx, 4.5, -12, 7.5, 7, { base: '#d96945', light: '#f4906c', shadow: '#9c4024', fingerprints: 0, speckles: 3 }, 5715 + frame, 0.08);

      // Big cute Shaun-style close-set clay eyes!
      for (const ex of [3.5, 8.2]) {
        ctx.fillStyle = '#fffef9';
        ctx.strokeStyle = '#2d1c12';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(ex, -19, 2.7, 3.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1e120c';
        ctx.beginPath();
        ctx.arc(ex + 0.5, -19, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Tiny golden clay beak (opens happily on chirp frame 3!)
      ctx.fillStyle = '#f0be46';
      ctx.strokeStyle = '#7c5718';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(10, -17);
      ctx.lineTo(16, frame === 3 ? -19 : -15.5);
      ctx.lineTo(10, -14.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (frame === 3) {
        ctx.beginPath();
        ctx.moveTo(10, -14.5);
        ctx.lineTo(15.5, -12.5);
        ctx.lineTo(10, -13);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  // 6. Hand-Rolled Crooked Clay Picket Fence (136x56)
  createCanvasTexture(scene, 'clay_fence', 136, 56, (ctx) => {
    const woodClay: ClayStyle = {
      base: '#9b7352',
      light: '#be9571',
      shadow: '#62432c',
      fingerprints: 1,
      speckles: 10,
    };
    // Cross-rails
    drawClayRoundedRect(ctx, 6, 20, 124, 8, 4, woodClay, 5800);
    drawClayRoundedRect(ctx, 6, 38, 124, 8, 4, woodClay, 5801);
    // 5 slightly crooked hand-pinched pickets
    const tilts = [-0.04, 0.03, -0.02, 0.05, -0.03];
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.translate(16 + i * 26, 52);
      ctx.rotate(tilts[i]);
      drawClayRoundedRect(ctx, -7, -44, 14, 44, 5, woodClay, 5810 + i);
      ctx.restore();
    }
    // Little mossy clay tuft on top of a picket
    drawClayOval(ctx, 68, 9, 8, 4.2, { base: '#5f8b48', light: '#8cb66a', shadow: '#385a2d', fingerprints: 0, speckles: 3 }, 5820, 0.14);
  });

  // 7. Colorful Handmade Clay Bunting Pennants (2 stepped breeze frames)
  for (let frame = 0; frame < 2; frame++) {
    createCanvasTexture(scene, `clay_bunting_${frame}`, 176, 56, (ctx) => {
      const sag = frame === 0 ? 22 : 18;
      // Twisted clay rope
      ctx.strokeStyle = '#6c4b34';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(6, 10);
      ctx.quadraticCurveTo(88, 10 + sag, 170, 10);
      ctx.stroke();

      const flagColors = ['#c94932', '#f0c452', '#4b98c4', '#f2e8d4', '#3b713d', '#c94932'];
      for (let i = 0; i < flagColors.length; i++) {
        const t = (i + 0.65) / (flagColors.length + 0.3);
        const fx = 6 + t * 164;
        const fy = 10 + 4 * t * (1 - t) * sag;
        const flutter = (frame === 0 ? 2.5 : -2.5) * (i % 2 === 0 ? 1 : -0.8);

        ctx.save();
        ctx.translate(fx, fy);
        ctx.shadowColor = 'rgba(26, 15, 7, 0.28)';
        ctx.shadowBlur = 3;
        ctx.shadowOffsetY = 2;
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(10, 0);
        ctx.lineTo(flutter, 21);
        ctx.closePath();
        ctx.fillStyle = flagColors[i];
        ctx.fill();
        ctx.restore();
      }
    });
  }

  // 8. Fluffy Borderless Hand-Sculpted Matte Studio Clay Clouds (2 boiled frames)
  for (let frame = 0; frame < 2; frame++) {
    createCanvasTexture(scene, `clay_cloud_${frame}`, 172, 82, (ctx) => {
      const cloudClay: ClayStyle = {
        base: '#f2e8d6',
        light: '#fffcf5',
        shadow: '#c8b99f',
        rim: 'rgba(255, 250, 238, 0.32)',
        fingerprints: 0,
        speckles: 0,
        noShadow: true,
      };
      drawClayOval(ctx, 48, 52, 30, 20, cloudClay, 5900 + frame * 7, 0.08);
      drawClayOval(ctx, 122, 52, 28, 19, cloudClay, 5901 + frame * 7, 0.08);
      drawClayOval(ctx, 84, 38, 36, 26, cloudClay, 5902 + frame * 7, 0.07);
      drawClayOval(ctx, 64, 48, 28, 20, cloudClay, 5903 + frame * 7, 0.07);
      drawClayOval(ctx, 104, 48, 26, 20, cloudClay, 5904 + frame * 7, 0.07);
    });
  }

  // 9. Cute Borderless Hand-Pinched Clay Heart
  createCanvasTexture(scene, 'clay_heart', 32, 32, (ctx) => {
    ctx.save();
    ctx.translate(16, 17);
    ctx.shadowColor = 'rgba(42, 16, 10, 0.34)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.bezierCurveTo(-14, 1, -13, -11, -5, -11);
    ctx.bezierCurveTo(-1, -11, 0, -7, 0, -6);
    ctx.bezierCurveTo(0, -7, 1, -11, 5, -11);
    ctx.bezierCurveTo(13, -11, 14, 1, 0, 10);
    ctx.closePath();
    const hg = ctx.createRadialGradient(-4, -5, 1, 0, 0, 14);
    hg.addColorStop(0, '#ffa894');
    hg.addColorStop(0.52, '#d8553e');
    hg.addColorStop(1, '#8c2a1b');
    ctx.fillStyle = hg;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = 'rgba(255, 248, 240, 0.56)';
    ctx.beginPath();
    ctx.ellipse(-4.5, -5.5, 2.8, 1.8, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

/**
 * Generates new handcrafted 3D clay sprites for secret treasure chests, hidden bonus stars,
 * contact shadows, chapter companion NPCs, and roaming miniature clay critters.
 */
function generateAdventureExpansionSprites(scene: Phaser.Scene): void {
  // 1. Soft sculpted studio contact shadow oval (grounds sprites onto diorama floors)
  createCanvasTexture(scene, 'clay_contact_shadow', 72, 22, (ctx) => {
    const g = ctx.createRadialGradient(36, 11, 2, 36, 11, 32);
    g.addColorStop(0, 'rgba(24, 14, 6, 0.42)');
    g.addColorStop(0.65, 'rgba(24, 14, 6, 0.18)');
    g.addColorStop(1, 'rgba(24, 14, 6, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(36, 11, 32, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // 2. Tiny golden clay sparkle / pollen twinkle
  createCanvasTexture(scene, 'clay_sparkle', 20, 20, (ctx) => {
    const g = ctx.createRadialGradient(10, 10, 1, 10, 10, 9);
    g.addColorStop(0, '#fffdf0');
    g.addColorStop(0.5, '#f8d86c');
    g.addColorStop(1, 'rgba(248, 216, 108, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(10, 10, 9, 0, Math.PI * 2);
    ctx.fill();
  });

  // 3. Secret Clay Treasure Chest (closed, opening, open)
  const chestWood: ClayStyle = { base: '#8d5333', light: '#be7c54', shadow: '#542d18', fingerprints: 1, speckles: 8 };
  const chestTrim: ClayStyle = { base: '#d8a63c', light: '#ffe894', shadow: '#8c6115', fingerprints: 0, speckles: 0 };
  const chestMoss: ClayStyle = { base: '#4d7c41', light: '#79ac63', shadow: '#2b4c26', fingerprints: 0, speckles: 0 };

  const chestStates: ('closed' | 'opening' | 'open')[] = ['closed', 'opening', 'open'];
  chestStates.forEach((state, idx) => {
    createCanvasTexture(scene, `clay_chest_${state}`, 72, 60, (ctx) => {
      // Base contact shadow
      const sh = ctx.createRadialGradient(36, 53, 2, 36, 53, 28);
      sh.addColorStop(0, 'rgba(26, 14, 6, 0.44)');
      sh.addColorStop(1, 'rgba(26, 14, 6, 0)');
      ctx.fillStyle = sh;
      ctx.beginPath();
      ctx.ellipse(36, 53, 28, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Golden treasure glow peeking from opened chest
      if (state !== 'closed') {
        const glow = ctx.createRadialGradient(36, 26, 2, 36, 26, 26);
        glow.addColorStop(0, 'rgba(255, 245, 178, 0.92)');
        glow.addColorStop(0.55, 'rgba(245, 198, 76, 0.45)');
        glow.addColorStop(1, 'rgba(245, 198, 76, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(36, 26, 26, 0, Math.PI * 2);
        ctx.fill();
      }

      // Chest lower body
      drawClayRoundedRect(ctx, 11, 29, 50, 24, 7, chestWood, 6100 + idx);
      drawClayRoundedRect(ctx, 18, 29, 7, 24, 3, chestTrim, 6110 + idx);
      drawClayRoundedRect(ctx, 47, 29, 7, 24, 3, chestTrim, 6115 + idx);

      // Hinged domed lid
      ctx.save();
      if (state === 'opening') {
        ctx.translate(12, 29);
        ctx.rotate(-0.46);
        ctx.translate(-12, -29);
      } else if (state === 'open') {
        ctx.translate(12, 29);
        ctx.rotate(-0.98);
        ctx.translate(-12, -29);
      }
      drawClayRoundedRect(ctx, 9, 14, 54, 18, 9, chestWood, 6120 + idx);
      drawClayRoundedRect(ctx, 17, 14, 7, 18, 3, chestTrim, 6125 + idx);
      drawClayRoundedRect(ctx, 48, 14, 7, 18, 3, chestTrim, 6130 + idx);
      // Little moss tuft perched on the chest lid
      drawClayOval(ctx, 24, 15, 7, 3.6, chestMoss, 6135 + idx, 0.1);
      ctx.restore();

      // Central clay latch buckle
      if (state === 'closed') {
        drawClayRoundedRect(ctx, 30, 26, 12, 12, 4, chestTrim, 6140);
        drawClayOval(ctx, 36, 32, 2.4, 2.8, { base: '#542d18', light: '#7a482c', shadow: '#2d160b', fingerprints: 0, speckles: 0 }, 6141, 0.04);
      } else {
        // Shimmering ceramic keepsake glinting inside
        drawClayOval(ctx, 36, 27, 8, 5.5, { base: '#4b98c4', light: '#8ed6f6', shadow: '#266082', polkaDots: '#f6ed9e', fingerprints: 0, speckles: 0 }, 6142 + idx, 0.05);
      }
    });
  });

  // 4. Hidden Bonus Star (iridescent rose-lavender & pearl-gold, 4 wobbly claymation frames)
  for (let frame = 0; frame < 4; frame++) {
    createCanvasTexture(scene, `clay_bonus_star_${frame}`, 58, 58, (ctx) => {
      const cx = 29;
      const cy = 29;
      const rot = (frame - 1.5) * 0.08;
      const halo = ctx.createRadialGradient(cx, cy, 3, cx, cy, 26);
      halo.addColorStop(0, 'rgba(255, 224, 246, 0.72)');
      halo.addColorStop(0.55, 'rgba(188, 148, 242, 0.32)');
      halo.addColorStop(1, 'rgba(188, 148, 242, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.shadowColor = 'rgba(42, 18, 62, 0.36)';
      ctx.shadowBlur = 5;
      ctx.shadowOffsetY = 2.5;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const angle = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? 21 : 10.5;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      const sg = ctx.createRadialGradient(-5, -6, 2, 1, 2, 22);
      sg.addColorStop(0, '#fff9fb');
      sg.addColorStop(0.36, '#f6c8e8');
      sg.addColorStop(0.72, '#b88ae4');
      sg.addColorStop(1, '#6f48a4');
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.shadowColor = 'transparent';

      // Cute glossy clay bead eyes & warm smile
      ctx.fillStyle = '#261438';
      ctx.beginPath();
      ctx.arc(-4.2, -1.2, 2.0, 0, Math.PI * 2);
      ctx.arc(4.2, -1.2, 2.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-4.8, -1.8, 0.75, 0, Math.PI * 2);
      ctx.arc(3.6, -1.8, 0.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3b1d54';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 1.8, 3.6, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.restore();
    });
  }

  // 5. Chapter 1 Companion NPC: Milly the Moss Potter (4 stop-motion idle frames)
  for (let f = 0; f < 4; f++) {
    createCanvasTexture(scene, `npc_milly_${f}`, 76, 94, (ctx) => {
      const bob = f === 1 ? -1.4 : f === 2 ? -0.6 : 0;
      const blink = f === 2;
      const headTilt = f === 1 ? 0.04 : f === 3 ? -0.04 : 0;

      // Ground contact shadow
      const sh = ctx.createRadialGradient(38, 86, 2, 38, 86, 22);
      sh.addColorStop(0, 'rgba(26, 15, 7, 0.38)');
      sh.addColorStop(1, 'rgba(26, 15, 7, 0)');
      ctx.fillStyle = sh;
      ctx.beginPath();
      ctx.ellipse(38, 86, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(38, 84 + bob);

      // Chunky clay dress & terracotta potter's apron
      drawClayOval(ctx, 0, -24, 18, 22, { base: '#5f8a54', light: '#87b479', shadow: '#355630', knit: true, fingerprints: 0, speckles: 0 }, 6200 + f, 0.06);
      drawClayRoundedRect(ctx, -11, -34, 22, 26, 7, { base: '#cc6142', light: '#ec8b6a', shadow: '#8c3922', fingerprints: 0, speckles: 0 }, 6205 + f);

      // Head with subtle stop-motion tilt
      ctx.save();
      ctx.translate(0, -48);
      ctx.rotate(headTilt);
      drawClayOval(ctx, 0, -4, 14.5, 13.5, { base: '#f4e0c2', light: '#fff9eb', shadow: '#c5a57e', fingerprints: 0, speckles: 0 }, 6210 + f, 0.05);
      // Warm sage head-kerchief & bun
      drawClayOval(ctx, -11, -13, 6.5, 6.2, { base: '#7d5034', light: '#a6714f', shadow: '#4c2d1b', fingerprints: 0, speckles: 0 }, 6212 + f, 0.06);
      drawClayOval(ctx, 0, -14, 15, 7.2, { base: '#4b98c4', light: '#7dc5ec', shadow: '#2b6486', polkaDots: '#f5ed9e', fingerprints: 0, speckles: 0 }, 6214 + f, 0.05);
      // Eyes
      if (blink) {
        ctx.strokeStyle = '#5a3b28';
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-5.5, -5);
        ctx.quadraticCurveTo(-3, -3.4, -0.5, -5);
        ctx.moveTo(1.8, -5);
        ctx.quadraticCurveTo(4.3, -3.4, 6.8, -5);
        ctx.stroke();
      } else {
        for (const ex of [-3.2, 4.0]) {
          drawClayOval(ctx, ex, -5.2, 3.3, 4.0, { base: '#f7f1e3', light: '#ffffff', shadow: '#cbbca4', noShadow: true, fingerprints: 0, speckles: 0 }, 6216, 0.02);
          ctx.fillStyle = '#1b110a';
          ctx.beginPath();
          ctx.arc(ex + 0.5, -5.0, 1.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fffdf5';
          ctx.beginPath();
          ctx.arc(ex, -5.6, 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Cute pinched nose & rosy smile
      drawClayOval(ctx, 0.6, -1.6, 2.8, 2.2, { base: '#eba98d', light: '#ffd4c0', shadow: '#b97458', noShadow: true, fingerprints: 0, speckles: 0 }, 6218, 0.04);
      ctx.strokeStyle = '#6d402a';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0.5, 0.5, 4.2, 0.16 * Math.PI, 0.84 * Math.PI);
      ctx.stroke();
      ctx.restore();

      // Holding a steaming sky-blue polka-dot clay mug!
      const mugLift = f === 1 ? -2 : 0;
      drawClayRoundedRect(ctx, 10, -34 + mugLift, 14, 13, 4, { base: '#4b98c4', light: '#81caf0', shadow: '#296082', polkaDots: '#f5ed9e', fingerprints: 0, speckles: 0 }, 6220 + f);
      // Tiny steam puff
      drawClayOval(ctx, 17, -40 + mugLift - (f % 2) * 2, 3.2, 2.4, { base: '#fff9ef', light: '#ffffff', shadow: '#dcd0bc', noShadow: true, fingerprints: 0, speckles: 0 }, 6222 + f, 0.08);
      ctx.restore();
    });
  }

  // 6. Chapter 2 Companion NPC: Toadie the Mushroom Gardener (4 stop-motion idle frames)
  for (let f = 0; f < 4; f++) {
    createCanvasTexture(scene, `npc_toadie_${f}`, 78, 94, (ctx) => {
      const bob = f === 1 ? -1.8 : f === 3 ? -0.8 : 0;
      const blink = f === 2;
      const sh = ctx.createRadialGradient(39, 86, 2, 39, 86, 22);
      sh.addColorStop(0, 'rgba(26, 15, 7, 0.38)');
      sh.addColorStop(1, 'rgba(26, 15, 7, 0)');
      ctx.fillStyle = sh;
      ctx.beginPath();
      ctx.ellipse(39, 86, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(39, 84 + bob);
      // Stout mossy overalls body
      drawClayOval(ctx, 0, -23, 17.5, 20, { base: '#3d7440', light: '#68a265', shadow: '#204523', knit: true, fingerprints: 0, speckles: 0 }, 6300 + f, 0.06);
      drawClayRoundedRect(ctx, -10, -33, 20, 14, 5, { base: '#e8d7b7', light: '#fff9ea', shadow: '#bda580', fingerprints: 0, speckles: 0 }, 6304 + f);
      // Round friendly face
      drawClayOval(ctx, 0, -48, 13.5, 12.5, { base: '#f3dfc0', light: '#fff7e6', shadow: '#c2a27c', fingerprints: 0, speckles: 0 }, 6308 + f, 0.05);
      // Big spotted crimson clay toadstool hat!
      drawClayOval(ctx, 0, -61, 24, 12, { base: '#cc4a32', light: '#ee755a', shadow: '#852716', polkaDots: '#fff6e0', fingerprints: 0, speckles: 0 }, 6312 + f, 0.06);
      if (blink) {
        ctx.strokeStyle = '#5a3b28';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-6, -48);
        ctx.lineTo(-1, -48);
        ctx.moveTo(2, -48);
        ctx.lineTo(7, -48);
        ctx.stroke();
      } else {
        for (const ex of [-3.4, 3.8]) {
          drawClayOval(ctx, ex, -48.5, 3.3, 3.8, { base: '#f8f2e4', light: '#ffffff', shadow: '#cbbca4', noShadow: true, fingerprints: 0, speckles: 0 }, 6315, 0.02);
          ctx.fillStyle = '#1b110a';
          ctx.beginPath();
          ctx.arc(ex + 0.5, -48.2, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      drawClayOval(ctx, 0.4, -44.8, 3.2, 2.4, { base: '#e8a286', light: '#ffcfba', shadow: '#b36b50', noShadow: true, fingerprints: 0, speckles: 0 }, 6318, 0.04);
      // Little wooden clay trowel in hand
      drawClayRoundedRect(ctx, 13, -34 + (f === 1 ? -2 : 0), 6, 16, 3, { base: '#9e6b47', light: '#c9946c', shadow: '#653f25', fingerprints: 0, speckles: 0 }, 6320 + f);
      ctx.restore();
    });
  }

  // 7. Chapter 3 Companion NPC: Luma the Stargazer Owl (4 stop-motion idle frames)
  for (let f = 0; f < 4; f++) {
    createCanvasTexture(scene, `npc_luma_${f}`, 78, 94, (ctx) => {
      const bob = f === 1 ? -1.4 : 0;
      const blink = f === 2;
      const sh = ctx.createRadialGradient(39, 86, 2, 39, 86, 22);
      sh.addColorStop(0, 'rgba(18, 12, 30, 0.42)');
      sh.addColorStop(1, 'rgba(18, 12, 30, 0)');
      ctx.fillStyle = sh;
      ctx.beginPath();
      ctx.ellipse(39, 86, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(39, 84 + bob);
      // Plump owl body & warm cream belly
      drawClayOval(ctx, 0, -28, 18.5, 25, { base: '#8e6b54', light: '#ba9479', shadow: '#573c2c', fingerprints: 0, speckles: 0 }, 6400 + f, 0.06);
      drawClayOval(ctx, 1, -24, 12.5, 16, { base: '#f4e8d2', light: '#fffcf4', shadow: '#cbb89a', noShadow: true, fingerprints: 0, speckles: 0 }, 6404 + f, 0.05);
      // Knitted twilight lavender scarf
      drawClayOval(ctx, 0, -44, 15.5, 5.2, { base: '#7d62ad', light: '#ae94de', shadow: '#4c3876', knit: true, fingerprints: 0, speckles: 0 }, 6408 + f, 0.06);
      // Owl head & cute clay ear tufts
      drawClayOval(ctx, -11, -66, 5.5, 7, { base: '#7c5b46', light: '#a68269', shadow: '#4b3324', fingerprints: 0, speckles: 0 }, 6410 + f, 0.06);
      drawClayOval(ctx, 11, -66, 5.5, 7, { base: '#7c5b46', light: '#a68269', shadow: '#4b3324', fingerprints: 0, speckles: 0 }, 6411 + f, 0.06);
      drawClayOval(ctx, 0, -56, 16, 13.5, { base: '#8e6b54', light: '#ba9479', shadow: '#573c2c', fingerprints: 0, speckles: 0 }, 6412 + f, 0.05);
      if (blink) {
        ctx.strokeStyle = '#3d281a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-8, -56);
        ctx.lineTo(-2, -56);
        ctx.moveTo(2, -56);
        ctx.lineTo(8, -56);
        ctx.stroke();
      } else {
        for (const ex of [-5.2, 5.2]) {
          drawClayOval(ctx, ex, -56, 4.8, 4.8, { base: '#f7d86c', light: '#fff4ba', shadow: '#bf9428', noShadow: true, fingerprints: 0, speckles: 0 }, 6416, 0.02);
          ctx.fillStyle = '#1b1124';
          ctx.beginPath();
          ctx.arc(ex, -56, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fffdf8';
          ctx.beginPath();
          ctx.arc(ex - 0.8, -56.8, 0.85, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Golden clay beak
      drawClayOval(ctx, 0, -51.5, 3.2, 2.8, { base: '#e8a83c', light: '#ffda84', shadow: '#a46c18', noShadow: true, fingerprints: 0, speckles: 0 }, 6419, 0.04);
      // Tiny brass clay spyglass tilted skyward
      ctx.save();
      ctx.translate(16, -34);
      ctx.rotate(-0.58);
      drawClayRoundedRect(ctx, -4, -12, 8, 22, 3, { base: '#d9a43c', light: '#ffea94', shadow: '#8c6115', fingerprints: 0, speckles: 0 }, 6422 + f);
      ctx.restore();
      ctx.restore();
    });
  }

  // 8. Roaming Miniature Clay Critters (3 frames each)
  // Chapter 1: Clay Hedgehog
  for (let f = 0; f < 3; f++) {
    createCanvasTexture(scene, `critter_hedgehog_${f}`, 56, 42, (ctx) => {
      const bob = f === 1 ? -1.8 : 0;
      const step = f === 0 ? -2.2 : f === 2 ? 2.2 : 0;
      // Spiky chestnut clay shell
      drawClayOval(ctx, 24, 24 + bob, 16, 12.5, { base: '#6f4830', light: '#996a4b', shadow: '#422616', fingerprints: 0, speckles: 14 }, 6500 + f, 0.09);
      // Cream snout
      drawClayOval(ctx, 39, 27 + bob, 9.5, 7, { base: '#f0dec0', light: '#fff7e8', shadow: '#bfa27d', fingerprints: 0, speckles: 0 }, 6505 + f, 0.05);
      // Glossy black clay bead nose & eye
      drawClayOval(ctx, 48, 26 + bob, 2.8, 2.5, { base: '#241812', light: '#5c4b40', shadow: '#0d0806', noShadow: true, fingerprints: 0, speckles: 0 }, 6508, 0.02);
      ctx.fillStyle = '#1b110a';
      ctx.beginPath();
      ctx.arc(40, 24 + bob, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(39.4, 23.4 + bob, 0.65, 0, Math.PI * 2);
      ctx.fill();
      // Little scurrying clay feet
      drawClayOval(ctx, 18 + step, 36, 4.5, 3, { base: '#593926', light: '#82583d', shadow: '#321c10', noShadow: true, fingerprints: 0, speckles: 0 }, 6510 + f, 0.04);
      drawClayOval(ctx, 32 - step, 36, 4.5, 3, { base: '#593926', light: '#82583d', shadow: '#321c10', noShadow: true, fingerprints: 0, speckles: 0 }, 6512 + f, 0.04);
    });
  }

  // Chapter 2: Clay Creek Frog
  for (let f = 0; f < 3; f++) {
    createCanvasTexture(scene, `critter_frog_${f}`, 54, 46, (ctx) => {
      const hopY = f === 1 ? -6 : f === 2 ? -2 : 0;
      const sx = f === 1 ? 0.92 : f === 0 ? 1.06 : 1;
      const sy = f === 1 ? 1.12 : f === 0 ? 0.92 : 1;
      ctx.save();
      ctx.translate(27, 34 + hopY);
      ctx.scale(sx, sy);
      drawClayOval(ctx, 0, -6, 15, 11.5, { base: '#4c8c48', light: '#7dc06e', shadow: '#295628', fingerprints: 0, speckles: 0 }, 6520 + f, 0.06);
      drawClayOval(ctx, 3, -3, 9, 6.5, { base: '#e9dc9c', light: '#fff9d4', shadow: '#bfb068', noShadow: true, fingerprints: 0, speckles: 0 }, 6522 + f, 0.04);
      // Iconic perched close-set clay eyes
      for (const ex of [-4, 4]) {
        drawClayOval(ctx, ex, -17, 4.4, 4.6, { base: '#faf5e8', light: '#ffffff', shadow: '#c8b99e', noShadow: true, fingerprints: 0, speckles: 0 }, 6524 + f, 0.02);
        ctx.fillStyle = '#18100a';
        ctx.beginPath();
        ctx.arc(ex + 0.8, -17, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  // Chapter 3: Clay Lantern Moth
  for (let f = 0; f < 3; f++) {
    createCanvasTexture(scene, `critter_moth_${f}`, 58, 46, (ctx) => {
      const wingTilt = f === 0 ? -0.32 : f === 1 ? 0.28 : 0;
      // Soft moonlight glow halo
      const halo = ctx.createRadialGradient(29, 23, 2, 29, 23, 22);
      halo.addColorStop(0, 'rgba(255, 228, 146, 0.56)');
      halo.addColorStop(1, 'rgba(255, 228, 146, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(29, 23, 22, 0, Math.PI * 2);
      ctx.fill();

      // Left & right clay wings
      ctx.save();
      ctx.translate(29, 23);
      ctx.save();
      ctx.rotate(-0.2 + wingTilt);
      drawClayOval(ctx, -12, -2, 12, 8.5, { base: '#cbb8ea', light: '#f4ecff', shadow: '#856bb0', polkaDots: '#ffe284', noShadow: true, fingerprints: 0, speckles: 0 }, 6540 + f, 0.06);
      ctx.restore();
      ctx.save();
      ctx.rotate(0.2 - wingTilt);
      drawClayOval(ctx, 12, -2, 12, 8.5, { base: '#cbb8ea', light: '#f4ecff', shadow: '#856bb0', polkaDots: '#ffe284', noShadow: true, fingerprints: 0, speckles: 0 }, 6542 + f, 0.06);
      ctx.restore();
      // Fuzzy cream clay body
      drawClayOval(ctx, 0, 1, 5.2, 9.5, { base: '#f5e8cf', light: '#fffcf4', shadow: '#bda784', noShadow: true, fingerprints: 0, speckles: 0 }, 6544 + f, 0.05);
      ctx.restore();
    });
  }
}

export function generateAllClayTextures(scene: Phaser.Scene): void {
  generatePlayerSprites(scene);
  generateNpcSprites(scene);
  generateTerrainSprites(scene);
  generateScenerySprites(scene);
  generateInteractiveSprites(scene);
  generateParallaxSilhouettes(scene);
  generateCozyClaymationSprites(scene);
  generateAdventureExpansionSprites(scene);
}

export function registerClayAnimations(scene: Phaser.Scene): void {
  if (scene.anims.exists('pip-idle')) return;

  // Authentic Aardman stop-motion claymation framerates (5–10 FPS — "animated on twos/threes")
  scene.anims.create({
    key: 'pip-idle',
    frames: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ key: `pip_idle_${i}` })),
    frameRate: 4.5,
    repeat: -1,
  });
  scene.anims.create({
    key: 'pip-walk',
    frames: [0, 1, 2, 3, 4, 5].map((i) => ({ key: `pip_walk_${i}` })),
    frameRate: 8,
    repeat: -1,
  });
  scene.anims.create({
    key: 'pip-run',
    frames: [0, 1, 2, 3, 4, 5].map((i) => ({ key: `pip_run_${i}` })),
    frameRate: 10,
    repeat: -1,
  });
  scene.anims.create({
    key: 'pip-jump',
    frames: [0, 1].map((i) => ({ key: `pip_jump_${i}` })),
    frameRate: 7,
    repeat: 0,
  });
  scene.anims.create({
    key: 'pip-fall',
    frames: [0, 1].map((i) => ({ key: `pip_fall_${i}` })),
    frameRate: 7,
    repeat: -1,
  });
  scene.anims.create({
    key: 'pip-land',
    frames: [0, 1].map((i) => ({ key: `pip_land_${i}` })),
    frameRate: 9,
    repeat: 0,
  });
  scene.anims.create({
    key: 'pip-interact',
    frames: [0, 1, 2].map((i) => ({ key: `pip_interact_${i}` })),
    frameRate: 8,
    repeat: 0,
  });
  scene.anims.create({
    key: 'pip-celebrate',
    frames: [0, 1, 2, 3].map((i) => ({ key: `pip_celebrate_${i}` })),
    frameRate: 7.5,
    repeat: 0,
  });
  scene.anims.create({
    key: 'pip-surprised',
    frames: [0, 1, 2].map((i) => ({ key: `pip_surprised_${i}` })),
    frameRate: 8,
    repeat: 0,
  });

  scene.anims.create({
    key: 'npc-milly-idle',
    frames: [0, 1, 2, 3].map((i) => ({ key: `npc_milly_${i}` })),
    frameRate: 4,
    repeat: -1,
  });
  scene.anims.create({
    key: 'npc-toadie-idle',
    frames: [0, 1, 2, 3].map((i) => ({ key: `npc_toadie_${i}` })),
    frameRate: 4.5,
    repeat: -1,
  });
  scene.anims.create({
    key: 'npc-luma-idle',
    frames: [0, 1, 2, 3].map((i) => ({ key: `npc_luma_${i}` })),
    frameRate: 3.8,
    repeat: -1,
  });
  scene.anims.create({
    key: 'critter-hedgehog-walk',
    frames: [0, 1, 2].map((i) => ({ key: `critter_hedgehog_${i}` })),
    frameRate: 6,
    repeat: -1,
  });
  scene.anims.create({
    key: 'critter-frog-hop',
    frames: [0, 1, 2, 0].map((i) => ({ key: `critter_frog_${i}` })),
    frameRate: 5,
    repeat: -1,
  });
  scene.anims.create({
    key: 'critter-moth-fly',
    frames: [0, 1, 2].map((i) => ({ key: `critter_moth_${i}` })),
    frameRate: 7,
    repeat: -1,
  });
  scene.anims.create({
    key: 'clay-bonus-star-wobble',
    frames: [0, 1, 2, 3].map((i) => ({ key: `clay_bonus_star_${i}` })),
    frameRate: 6,
    repeat: -1,
  });

  scene.anims.create({
    key: 'npc-bramble-idle',
    frames: [0, 1, 2, 3].map((i) => ({ key: `npc_bramble_${i}` })),
    frameRate: 4,
    repeat: -1,
  });

  scene.anims.create({
    key: 'clay-campfire-burn',
    frames: [0, 1, 2].map((i) => ({ key: `clay_campfire_${i}` })),
    frameRate: 6,
    repeat: -1,
  });

  scene.anims.create({
    key: 'clay-robin-chirp',
    frames: [0, 0, 1, 2, 3, 0].map((i) => ({ key: `clay_robin_${i}` })),
    frameRate: 4.5,
    repeat: -1,
  });

  scene.anims.create({
    key: 'clay-bunting-sway',
    frames: [0, 1].map((i) => ({ key: `clay_bunting_${i}` })),
    frameRate: 3.5,
    repeat: -1,
  });

  scene.anims.create({
    key: 'clay-star-wobble',
    frames: [0, 1, 2, 3].map((i) => ({ key: `clay_star_${i}` })),
    frameRate: 6,
    repeat: -1,
  });

  scene.anims.create({
    key: 'clay-key-bob',
    frames: [0, 1, 2, 3].map((i) => ({ key: `clay_key_${i}` })),
    frameRate: 6,
    repeat: -1,
  });

  scene.anims.create({
    key: 'clay-water-flow',
    frames: [0, 1, 2].map((i) => ({ key: `water_clay_${i}` })),
    frameRate: 5,
    repeat: -1,
  });

  scene.anims.create({
    key: 'exit-portal-spin',
    frames: [0, 1, 2, 3].map((i) => ({ key: `exit_portal_${i}` })),
    frameRate: 7,
    repeat: -1,
  });
}
