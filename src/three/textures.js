import * as THREE from 'three';

const textureCache = new Map();

function createCanvas(w = 512, h = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// Seeded pseudo-random for deterministic rich procedural surfaces
function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getPlasterTexture(baseColor = '#f4f1ea', rawMode = false) {
  const key = `plaster_${baseColor}_${rawMode}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const { canvas, ctx } = createCanvas(512, 512);
  const rand = mulberry32(baseColor.length * 997 + (rawMode ? 17 : 3));

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle limewash trowel strokes
  for (let i = 0; i < 420; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 16 + rand() * 58;
    const alpha = rawMode ? 0.08 + rand() * 0.1 : 0.025 + rand() * 0.03;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(85,78,68,${alpha})`;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.4 + rand() * 0.6), rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  if (rawMode) {
    // Authentic renovation patches (like the photos of El Ma9ar!)
    for (let i = 0; i < 24; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const w = 25 + rand() * 65;
      const h = 20 + rand() * 50;
      ctx.fillStyle = rand() > 0.4 ? 'rgba(150, 146, 134, 0.28)' : 'rgba(195, 186, 165, 0.35)';
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Slight dampness near bottom
    const grad = ctx.createLinearGradient(0, 390, 0, 512);
    grad.addColorStop(0, 'rgba(115, 110, 95, 0)');
    grad.addColorStop(1, 'rgba(115, 110, 95, 0.25)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 390, 512, 122);
  }

  const tex = finalizeTexture(canvas, 2, 2);
  textureCache.set(key, tex);
  return tex;
}

export function getFloorTexture(type = 'concrete', repeatX = 4, repeatY = 4) {
  const key = `floor_${type}_${repeatX}_${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const { canvas, ctx } = createCanvas(512, 512);
  const rand = mulberry32(type.charCodeAt(0) * 131 + 42);

  if (type === 'concrete') {
    ctx.fillStyle = '#9d9c97';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 4 + rand() * 28;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(220,218,210,0.08)' : 'rgba(65,64,60,0.09)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Subtle cracks/expansion seams
    ctx.strokeStyle = 'rgba(70,68,62,0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 510, 510);
  } else if (type === 'zellige') {
    // Traditional Tunisian Zellige / Geometric Ceramic Tiles
    ctx.fillStyle = '#f3efe6';
    ctx.fillRect(0, 0, 512, 512);
    const step = 128;
    for (let gx = 0; gx < 512; gx += step) {
      for (let gy = 0; gy < 512; gy += step) {
        const cx = gx + step / 2;
        const cy = gy + step / 2;
        // Tile border
        ctx.strokeStyle = '#d4ccb8';
        ctx.lineWidth = 2;
        ctx.strokeRect(gx + 1, gy + 1, step - 2, step - 2);

        // 8-point Tunisian star
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = '#1e6b8c';
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const rad = i % 2 === 0 ? 44 : 21;
          const a = (i * Math.PI) / 8;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();

        // Inner ochre diamond
        ctx.fillStyle = '#d49a42';
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(16, 0);
        ctx.lineTo(0, 16);
        ctx.lineTo(-16, 0);
        ctx.closePath();
        ctx.fill();

        // Corner accents
        ctx.fillStyle = '#2d8a8a';
        [[-step / 2, -step / 2], [step / 2, -step / 2], [-step / 2, step / 2], [step / 2, step / 2]].forEach(([dx, dy]) => {
          ctx.beginPath();
          ctx.arc(dx, dy, 14, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }
    }
  } else if (type === 'wood') {
    // Warm Oak Parquet
    ctx.fillStyle = '#b48252';
    ctx.fillRect(0, 0, 512, 512);
    const plankH = 64;
    for (let row = 0; row < 8; row++) {
      const y = row * plankH;
      const offset = (row % 2) * 128;
      for (let col = -1; col < 3; col++) {
        const x = col * 256 + offset;
        const shade = (rand() - 0.5) * 24;
        ctx.fillStyle = `rgb(${178 + shade}, ${130 + shade * 0.8}, ${82 + shade * 0.5})`;
        ctx.fillRect(x, y, 256, plankH);

        // Wood grain lines
        ctx.strokeStyle = 'rgba(72, 42, 18, 0.14)';
        ctx.lineWidth = 1.5;
        for (let g = 0; g < 10; g++) {
          ctx.beginPath();
          const gy = y + 4 + g * 6;
          ctx.moveTo(x, gy);
          ctx.bezierCurveTo(x + 80, gy + (rand() - 0.5) * 4, x + 170, gy + (rand() - 0.5) * 4, x + 256, gy);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(60, 35, 15, 0.35)';
        ctx.strokeRect(x, y, 256, plankH);
      }
    }
  } else if (type === 'terracotta') {
    // Warm Tunisian Bejmat / Terracotta tiles
    ctx.fillStyle = '#c8734d';
    ctx.fillRect(0, 0, 512, 512);
    const size = 128;
    for (let x = 0; x < 512; x += size) {
      for (let y = 0; y < 512; y += size) {
        const v = (rand() - 0.5) * 24;
        ctx.fillStyle = `rgb(${198 + v}, ${114 + v * 0.6}, ${76 + v * 0.5})`;
        ctx.fillRect(x + 3, y + 3, size - 6, size - 6);
      }
    }
  } else if (type === 'marble') {
    // Warm Cream Terrazzo / Marble
    ctx.fillStyle = '#ece7dd';
    ctx.fillRect(0, 0, 512, 512);
    // Subtle veins
    ctx.strokeStyle = 'rgba(165, 155, 140, 0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.moveTo(rand() * 512, rand() * 512);
      ctx.bezierCurveTo(rand() * 512, rand() * 512, rand() * 512, rand() * 512, rand() * 512, rand() * 512);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(180,172,160,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 512; i += 256) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
  } else if (type === 'grass') {
    ctx.fillStyle = '#5c8442';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2400; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(116, 158, 76, 0.35)' : 'rgba(56, 88, 36, 0.35)';
      ctx.fillRect(x, y, 3, 6);
    }
  } else if (type === 'earth') {
    ctx.fillStyle = '#8b7760';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1200; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 2 + rand() * 14;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(165,146,120,0.16)' : 'rgba(78,64,48,0.18)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = finalizeTexture(canvas, repeatX, repeatY);
  textureCache.set(key, tex);
  return tex;
}

export function getRedBrickTexture() {
  const key = 'red_ajour_brick';
  if (textureCache.has(key)) return textureCache.get(key);

  const { canvas, ctx } = createCanvas(512, 128);
  ctx.fillStyle = '#b95a3d';
  ctx.fillRect(0, 0, 512, 128);

  const bw = 64;
  const bh = 42;
  for (let row = 0; row < 3; row++) {
    const offset = (row % 2) * (bw / 2);
    for (let col = -1; col < 9; col++) {
      const x = col * bw + offset;
      const y = row * bh;
      ctx.fillStyle = row % 2 === 0 ? '#c36041' : '#b25236';
      ctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
      // Hollow brick grooves
      ctx.strokeStyle = 'rgba(72, 26, 12, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 4, y + bh / 3);
      ctx.lineTo(x + bw - 4, y + bh / 3);
      ctx.moveTo(x + 4, y + (2 * bh) / 3);
      ctx.lineTo(x + bw - 4, y + (2 * bh) / 3);
      ctx.stroke();
    }
  }

  const tex = finalizeTexture(canvas, 6, 1);
  textureCache.set(key, tex);
  return tex;
}

export function getMergoumRugTexture(accentColor = '#b83c2c') {
  const key = `mergoum_${accentColor}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const { canvas, ctx } = createCanvas(512, 512);
  ctx.fillStyle = '#efe5d1';
  ctx.fillRect(0, 0, 512, 512);

  // Outer border
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 28;
  ctx.strokeRect(24, 24, 464, 464);

  ctx.strokeStyle = '#243447';
  ctx.lineWidth = 8;
  ctx.strokeRect(48, 48, 416, 416);

  // Berber diamond motifs
  const rows = 4;
  const cols = 3;
  const cellW = 380 / cols;
  const cellH = 380 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = 66 + c * cellW + cellW / 2;
      const cy = 66 + r * cellH + cellH / 2;
      ctx.fillStyle = (r + c) % 2 === 0 ? accentColor : '#285870';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 32);
      ctx.lineTo(cx + 42, cy);
      ctx.lineTo(cx, cy + 32);
      ctx.lineTo(cx - 42, cy);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#e5b046';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 14);
      ctx.lineTo(cx + 18, cy);
      ctx.lineTo(cx, cy + 14);
      ctx.lineTo(cx - 18, cy);
      ctx.closePath();
      ctx.fill();
    }
  }

  const tex = finalizeTexture(canvas, 1, 1);
  textureCache.set(key, tex);
  return tex;
}
