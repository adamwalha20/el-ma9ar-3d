import * as THREE from 'three';
import { getPlasterTexture, getFloorTexture, getRedBrickTexture } from './textures.js';

export const ROOM_DEFINITIONS = {
  hall: {
    id: 'hall',
    name: 'Wast Eddar (Grand Salon)',
    center: { x: 0.5, y: 0.08, z: -0.1 },
    camera: { pos: [0.5, 7.2, 6.8], target: [0.5, 1.0, -0.3] },
    defaultWall: '#f4f1ea',
    defaultFloor: 'concrete',
  },
  bedroom: {
    id: 'bedroom',
    name: 'Bit El Qa3da & TV ⭐ (Principale)',
    center: { x: -2.2, y: 0.08, z: -4.9 },
    camera: { pos: [-2.2, 5.8, -0.2], target: [-2.2, 1.0, -4.9] },
    defaultWall: '#f4f1ea',
    defaultFloor: 'concrete',
  },
  tealRoom: {
    id: 'tealRoom',
    name: 'Bit El Khazna (Chambre Menthe)',
    center: { x: -5.5, y: 0.08, z: -4.5 },
    camera: { pos: [-9.2, 5.4, -2.5], target: [-5.5, 1.0, -4.5] },
    defaultWall: '#b7d4cf',
    defaultFloor: 'concrete',
  },
  salon: {
    id: 'salon',
    name: 'Bit Essala (Pièce Ouest)',
    center: { x: -5.0, y: 0.08, z: -1.0 },
    camera: { pos: [-9.8, 5.2, 2.2], target: [-5.0, 1.0, -1.0] },
    defaultWall: '#f4f1ea',
    defaultFloor: 'concrete',
  },
  kitchen: {
    id: 'kitchen',
    name: 'Hammam & SDB (Sud-Ouest)',
    center: { x: -4.1, y: 0.08, z: 2.1 },
    camera: { pos: [-7.5, 5.2, 6.5], target: [-4.1, 1.0, 2.1] },
    defaultWall: '#f4f1ea',
    defaultFloor: 'concrete',
  },
  courtyard: {
    id: 'courtyard',
    name: 'Jarda & Sahn (Cour & Allée)',
    center: { x: 3.5, y: 0.0, z: 5.5 },
    camera: { pos: [12.5, 9.5, 13.5], target: [0.5, 0.8, 1.0] },
    defaultWall: '#e2dcd0',
    defaultFloor: 'concrete',
  },
};

const WALL_H = 3.35;
const WALL_T = 0.34;
const FLOOR_Y = 0.08;

function addShadow(mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

function buildWallWithOpening({
  length,
  height = WALL_H,
  thickness = WALL_T,
  material,
  opening = null,
  isVertical = false, // Slightly offset N-S walls so perpendicular corners NEVER Z-fight!
}) {
  const group = new THREE.Group();
  const h = isVertical ? height - 0.008 : height;
  const t = isVertical ? thickness - 0.008 : thickness;
  const eps = isVertical ? 0.004 : 0;

  if (!opening) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.05, length - eps * 2), h, t), material);
    mesh.position.set(length / 2, h / 2, 0);
    group.add(addShadow(mesh));
    return group;
  }

  const { offset, width, bottom = 0, top = 2.15 } = opening;
  const leftW = offset;
  const rightW = length - (offset + width);

  if (leftW > 0.01) {
    const left = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.02, leftW - eps), h, t), material);
    left.position.set(leftW / 2 + eps / 2, h / 2, 0);
    group.add(addShadow(left));
  }
  if (rightW > 0.01) {
    const right = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.02, rightW - eps), h, t), material);
    right.position.set(offset + width + rightW / 2 - eps / 2, h / 2, 0);
    group.add(addShadow(right));
  }
  if (h - top > 0.01) {
    const headerH = h - top;
    const header = new THREE.Mesh(new THREE.BoxGeometry(width, headerH, t), material);
    header.position.set(offset + width / 2, top + headerH / 2, 0);
    group.add(addShadow(header));
  }
  if (bottom > 0.01) {
    const sill = new THREE.Mesh(new THREE.BoxGeometry(width, bottom, t), material);
    sill.position.set(offset + width / 2, bottom / 2, 0);
    group.add(addShadow(sill));
  }
  return group;
}

function createTree({ trunkHeight = 2.2, canopyRadius = 2.1, hasLemons = false, curvedCurb = false }) {
  const group = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: '#6b5848', roughness: 0.92 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#3b662f', roughness: 0.85 });
  const leafLightMat = new THREE.MeshStandardMaterial({ color: '#52823a', roughness: 0.85 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, trunkHeight, 9), barkMat);
  trunk.position.y = trunkHeight / 2;
  trunk.rotation.z = 0.08;
  group.add(addShadow(trunk));

  const branchAngles = [
    { rx: 0.55, rz: 0.45, len: 1.5, y: trunkHeight * 0.78 },
    { rx: -0.45, rz: -0.55, len: 1.4, y: trunkHeight * 0.82 },
    { rx: 0.35, rz: -0.6, len: 1.35, y: trunkHeight * 0.88 },
  ];
  branchAngles.forEach((b) => {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, b.len, 7), barkMat);
    br.position.set(Math.sin(b.rz) * -0.4, b.y + 0.3, Math.sin(b.rx) * 0.4);
    br.rotation.set(b.rx, 0, b.rz);
    group.add(addShadow(br));
  });

  const offsets = [
    [0, trunkHeight + 0.7, 0, 1.0],
    [-0.9, trunkHeight + 0.45, 0.5, 0.78],
    [0.85, trunkHeight + 0.5, -0.45, 0.82],
    [0.3, trunkHeight + 0.9, 0.75, 0.72],
    [-0.45, trunkHeight + 0.85, -0.75, 0.74],
  ];
  offsets.forEach(([ox, oy, oz, scale], i) => {
    const puff = new THREE.Mesh(
      new THREE.DodecahedronGeometry(canopyRadius * 0.58 * scale, 1),
      i % 2 === 0 ? leafMat : leafLightMat
    );
    puff.position.set(ox * (canopyRadius / 2), oy, oz * (canopyRadius / 2));
    puff.scale.y = 0.75;
    group.add(addShadow(puff));
  });

  if (hasLemons) {
    const lemonMat = new THREE.MeshStandardMaterial({ color: '#f3d03e', roughness: 0.45 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = canopyRadius * 0.52;
      const lemon = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), lemonMat);
      lemon.scale.y = 1.25;
      lemon.position.set(Math.cos(a) * r, trunkHeight + 0.3 + (i % 3) * 0.28, Math.sin(a) * r);
      group.add(lemon);
    }
  }

  if (curvedCurb) {
    const curbMat = new THREE.MeshStandardMaterial({ color: '#ddd6c7', roughness: 0.9 });
    const curb = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.12, 8, 24), curbMat);
    curb.rotation.x = Math.PI / 2;
    curb.position.y = 0.08;
    group.add(addShadow(curb));
  }

  return group;
}

function createCypress(height = 6.5) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.18, 1.4, 7),
    new THREE.MeshStandardMaterial({ color: '#5c4a3a', roughness: 0.95 })
  );
  trunk.position.y = 0.7;
  group.add(trunk);

  const foliage = new THREE.Mesh(
    new THREE.ConeGeometry(0.95, height, 9),
    new THREE.MeshStandardMaterial({ color: '#264424', roughness: 0.9 })
  );
  foliage.position.y = height / 2 + 0.9;
  group.add(addShadow(foliage));
  return group;
}

function createBlueArchedGate(gateMat) {
  const group = new THREE.Group();
  const gateW = 3.5;
  const sideH = 2.05;
  const archRise = 0.42;
  const halfW = gateW / 2 - 0.03;

  const makeLeaf = (isRight) => {
    const leafGroup = new THREE.Group();
    const shape = new THREE.Shape();
    if (!isRight) {
      shape.moveTo(0, 0);
      shape.lineTo(halfW, 0);
      shape.lineTo(halfW, sideH + archRise);
      shape.quadraticCurveTo(halfW * 0.45, sideH + archRise * 0.92, 0, sideH);
      shape.closePath();
    } else {
      shape.moveTo(0, 0);
      shape.lineTo(halfW, 0);
      shape.lineTo(halfW, sideH);
      shape.quadraticCurveTo(halfW * 0.55, sideH + archRise * 0.92, 0, sideH + archRise);
      shape.closePath();
    }
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: false });
    const panel = new THREE.Mesh(geo, gateMat);
    leafGroup.add(addShadow(panel));

    const railMat = new THREE.MeshStandardMaterial({ color: '#5ba0cf', roughness: 0.45, metalness: 0.35 });
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(halfW, 0.05, 0.09), railMat);
    midRail.position.set(halfW / 2, sideH * 0.5, 0.03);
    leafGroup.add(midRail);

    const diagLen = Math.hypot(halfW, sideH * 0.48);
    const diagAngle = Math.atan2(sideH * 0.48, halfW);
    [0.25, 0.75].forEach((frac) => {
      [diagAngle, -diagAngle].forEach((ang) => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(diagLen, 0.035, 0.085), railMat);
        bar.position.set(halfW / 2, sideH * frac, 0.03);
        bar.rotation.z = ang;
        leafGroup.add(bar);
      });
    });

    return leafGroup;
  };

  // Pivoted left & right gate leaves for smooth 3D open/close animation!
  const leftPivot = new THREE.Group();
  leftPivot.position.set(-gateW / 2, 0, 0);
  const leftLeaf = makeLeaf(false);
  leftLeaf.position.set(0, 0, -0.03);
  leftPivot.add(leftLeaf);
  group.add(leftPivot);

  const rightPivot = new THREE.Group();
  rightPivot.position.set(gateW / 2, 0, 0);
  const rightLeaf = makeLeaf(true);
  rightLeaf.position.set(-halfW, 0, -0.03);
  rightPivot.add(rightLeaf);
  group.add(rightPivot);

  group.traverse((c) => {
    if (c.isMesh) c.userData.interactiveId = 'gate';
  });
  group.userData.pivots = { left: leftPivot, right: rightPivot };
  return group;
}

function createWoodenDoor(woodMat, width = 1.15, height = 2.15, withTransom = false, interactiveId = 'mainDoor') {
  const group = new THREE.Group();
  const frameDepth = WALL_T + 0.04;

  const leftJamb = new THREE.Mesh(new THREE.BoxGeometry(0.08, height, frameDepth), woodMat);
  leftJamb.position.set(-width / 2 + 0.04, height / 2, 0);
  const rightJamb = new THREE.Mesh(new THREE.BoxGeometry(0.08, height, frameDepth), woodMat);
  rightJamb.position.set(width / 2 - 0.04, height / 2, 0);
  const topJamb = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, frameDepth), woodMat);
  topJamb.position.set(0, height - 0.04, 0);
  group.add(leftJamb, rightJamb, topJamb);

  if (withTransom) {
    const barMat = new THREE.MeshStandardMaterial({ color: '#394647', roughness: 0.5, metalness: 0.6 });
    const transomRail = new THREE.Mesh(new THREE.BoxGeometry(width - 0.14, 0.05, 0.1), woodMat);
    transomRail.position.set(0, height - 0.42, 0);
    group.add(transomRail);
    for (let i = -3; i <= 3; i++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 6), barMat);
      bar.position.set(i * 0.13, height - 0.22, 0);
      group.add(bar);
    }
  } else {
    const leafW = (width - 0.18) / 2;
    const leafH = height - 0.1;
    const leftPivot = new THREE.Group();
    leftPivot.position.set(-width / 2 + 0.08, 0, 0);
    const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.06), woodMat);
    leftLeaf.position.set(leafW / 2, leafH / 2 + 0.02, 0);
    leftPivot.add(addShadow(leftLeaf));

    const rightPivot = new THREE.Group();
    rightPivot.position.set(width / 2 - 0.08, 0, 0);
    const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.06), woodMat);
    rightLeaf.position.set(-leafW / 2, leafH / 2 + 0.02, 0);
    const lock = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.12, 0.09),
      new THREE.MeshStandardMaterial({ color: '#444', metalness: 0.7, roughness: 0.4 })
    );
    lock.position.set(-leafW + 0.08, 1.02, 0);
    rightPivot.add(addShadow(rightLeaf), lock);

    group.add(leftPivot, rightPivot);
    group.traverse((c) => {
      if (c.isMesh) c.userData.interactiveId = interactiveId;
    });
    group.userData.pivots = { left: leftPivot, right: rightPivot };
  }

  return group;
}

function createKhzanaCupboard(woodMat) {
  const group = new THREE.Group();
  const w = 0.85;
  const h = 1.15;
  const d = 0.26;
  const insideMat = new THREE.MeshStandardMaterial({ color: '#dcd7c9', roughness: 0.85 });

  const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), insideMat);
  back.position.set(0, 0, -d / 2);
  group.add(back);

  [-0.36, 0, 0.36].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, 0.035, d), woodMat);
    shelf.position.set(0, sy, 0);
    group.add(shelf);
  });

  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.05, d + 0.02), woodMat);
  top.position.set(0, h / 2, 0);
  const bot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.05, d + 0.02), woodMat);
  bot.position.set(0, -h / 2, 0);
  group.add(top, bot);

  const leftPivot = new THREE.Group();
  leftPivot.position.set(-w / 2, 0, d / 2);
  const leftShutter = new THREE.Mesh(new THREE.BoxGeometry(w * 0.48, h, 0.04), woodMat);
  leftShutter.position.set(w * 0.24, 0, 0.02);
  leftPivot.add(addShadow(leftShutter));
  leftPivot.rotation.y = -2.1; // Open by default!

  const rightPivot = new THREE.Group();
  rightPivot.position.set(w / 2, 0, d / 2);
  const rightShutter = new THREE.Mesh(new THREE.BoxGeometry(w * 0.48, h, 0.04), woodMat);
  rightShutter.position.set(-w * 0.24, 0, 0.02);
  rightPivot.add(addShadow(rightShutter));
  rightPivot.rotation.y = 2.1; // Open by default!

  group.add(leftPivot, rightPivot);
  group.traverse((c) => {
    if (c.isMesh) c.userData.interactiveId = 'khzana';
  });
  group.userData.pivots = { left: leftPivot, right: rightPivot };
  return group;
}

function createClerestoryWindow(woodMat) {
  const group = new THREE.Group();
  const bluePanelMat = new THREE.MeshStandardMaterial({ color: '#1b57a6', roughness: 0.65 });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.72, WALL_T + 0.02), woodMat);
  group.add(frame);

  const darkHole = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.58, WALL_T + 0.05),
    new THREE.MeshStandardMaterial({ color: '#1c2633', roughness: 0.9 })
  );
  group.add(darkHole);

  [-0.48, 0, 0.48].forEach((ox) => {
    const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.04), woodMat);
    const blueInset = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.46, 0.05), bluePanelMat);
    shutter.add(blueInset);
    shutter.position.set(ox, 0, WALL_T / 2 + 0.16);
    shutter.rotation.y = -0.75;
    group.add(shutter);
  });

  return group;
}

function createWroughtIronWindow() {
  const group = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({ color: '#2b2b2b', metalness: 0.75, roughness: 0.4 });
  const tealShutterMat = new THREE.MeshStandardMaterial({ color: '#1e8c78', roughness: 0.65 });

  for (let x = -0.3; x <= 0.31; x += 0.15) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.85, 6), ironMat);
    bar.position.set(x, 0, 0);
    group.add(bar);
  }
  for (let y = -0.3; y <= 0.31; y += 0.2) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.01, 6, 12), ironMat);
    ring.position.set(0, y, 0);
    group.add(ring);
  }
  const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.82, 0.04), tealShutterMat);
  shutter.position.set(0.22, 0, 0.12);
  shutter.rotation.y = -0.35;
  group.add(shutter);

  return group;
}

function createTimberBeams(width, depth, spacing = 0.52) {
  const group = new THREE.Group();
  const beamMat = new THREE.MeshStandardMaterial({ color: '#4d3929', roughness: 0.92 });
  const plankMat = new THREE.MeshStandardMaterial({ color: '#6b533e', roughness: 0.95 });

  const planks = new THREE.Mesh(new THREE.BoxGeometry(width, 0.05, depth), plankMat);
  planks.position.y = 0.1;
  group.add(planks);

  const count = Math.max(3, Math.floor(depth / spacing));
  for (let i = 0; i <= count; i++) {
    const z = -depth / 2 + (i / count) * depth;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, 0.14, 0.11), beamMat);
    beam.position.set(0, 0, z);
    group.add(addShadow(beam, true, false));
  }
  return group;
}

export function buildBorjArchitecture() {
  const root = new THREE.Group();
  root.name = 'BorjArchitecture';

  const beamsGroup = new THREE.Group();
  beamsGroup.name = 'CeilingBeams';

  const roofGroup = new THREE.Group();
  roofGroup.name = 'FlatRoof';

  const stringLightsGroup = new THREE.Group();
  stringLightsGroup.name = 'CourtyardStringLights';

  const roomWallMaterials = {};
  const roomFloorMaterials = {};

  Object.values(ROOM_DEFINITIONS).forEach((room) => {
    roomWallMaterials[room.id] = new THREE.MeshStandardMaterial({
      map: getPlasterTexture(room.defaultWall, false),
      roughness: 0.88,
      metalness: 0.02,
    });
    roomFloorMaterials[room.id] = new THREE.MeshStandardMaterial({
      map: getFloorTexture(room.defaultFloor, 3, 3),
      roughness: 0.85,
      metalness: 0.04,
    });
  });

  const woodworkMaterial = new THREE.MeshStandardMaterial({
    color: '#6b8f82',
    roughness: 0.65,
    metalness: 0.05,
  });

  const gateMaterial = new THREE.MeshStandardMaterial({
    color: '#76b9e8',
    roughness: 0.42,
    metalness: 0.35,
  });

  // --- 1. PLOT & GROUND (Strictly disjoint rectangles — ZERO Z-fighting!) ---
  const outerGround = new THREE.Mesh(
    new THREE.PlaneGeometry(75, 75),
    new THREE.MeshStandardMaterial({ color: '#d7cfc0', roughness: 0.96 })
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.06;
  outerGround.receiveShadow = true;
  root.add(outerGround);

  // Right-side Driveway Corridor: x = 4.2..7.5 (w 3.3), z = -8.2..2.6 (d 10.8) — ZERO overlap with forecourt or backyard!
  const drivewayMat = roomFloorMaterials.courtyard;
  const rightDriveway = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.04, 10.8), drivewayMat);
  rightDriveway.position.set(5.85, -0.01, -2.8);
  rightDriveway.name = 'floor_courtyard';
  root.add(addShadow(rightDriveway, false, true));

  // Upper-Right Forecourt: x = -0.2..4.2 (w 4.4), z = -8.2..-2.8 (d 5.4)
  const topForecourt = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.04, 5.4), drivewayMat);
  topForecourt.position.set(2.0, -0.01, -5.5);
  root.add(addShadow(topForecourt, false, true));

  // Bottom Backyard Garden / Jarda: x = -2.2..7.5 (w 9.7), z = 2.6..10.2 (d 7.6)
  const gardenMat = new THREE.MeshStandardMaterial({
    map: getFloorTexture('earth', 4, 3),
    roughness: 0.95,
  });
  const backyard = new THREE.Mesh(new THREE.BoxGeometry(9.7, 0.04, 7.6), gardenMat);
  backyard.position.set(2.65, -0.01, 6.4);
  backyard.name = 'floor_garden';
  root.add(addShadow(backyard, false, true));

  // --- 2. PERIMETER COMPOUND WALLS (Exact silhouette of the hand-drawn sketch!) ---
  const perimeterMat = roomWallMaterials.courtyard;
  const redBrickMat = new THREE.MeshStandardMaterial({
    map: getRedBrickTexture(),
    roughness: 0.9,
  });

  // East outer boundary wall (X = 7.5, Z = -8.2..10.2) with signature red hollow-brick (ajour) top course!
  const eastWallBase = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.25, 18.6), perimeterMat);
  eastWallBase.position.set(7.5, 1.125, 1.0);
  root.add(addShadow(eastWallBase));
  const eastWallBricks = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.48, 18.4), redBrickMat);
  eastWallBricks.position.set(7.5, 2.49, 1.0);
  root.add(addShadow(eastWallBricks));

  // North top boundary wall (Z = -8.2) + Sky-Blue Arched Double Metal Gate at Top-Right!
  const northLeftWall = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.3, 0.34), perimeterMat);
  northLeftWall.position.set(1.6, 1.15, -8.2);
  root.add(addShadow(northLeftWall));

  const northRightPier = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.3, 0.36), perimeterMat);
  northRightPier.position.set(7.35, 1.15, -8.2);
  root.add(addShadow(northRightPier));

  const blueGate = createBlueArchedGate(gateMaterial);
  blueGate.position.set(5.28, 0.02, -8.2);
  root.add(blueGate);

  // Lemon/Citrus tree bed next to the blue gate along the east wall
  const lemonBed = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.08, 2.8),
    new THREE.MeshStandardMaterial({ color: '#5c4b39', roughness: 0.98 })
  );
  lemonBed.position.set(6.8, 0.03, -5.8);
  root.add(lemonBed);

  const lemonTree = createTree({ trunkHeight: 1.5, canopyRadius: 1.3, hasLemons: true });
  lemonTree.position.set(6.75, 0.05, -5.8);
  root.add(lemonTree);

  // South bottom garden wall (Z = 10.2, X = -2.2..7.5)
  const southGardenWall = new THREE.Mesh(new THREE.BoxGeometry(9.9, 2.4, 0.32), perimeterMat);
  southGardenWall.position.set(2.65, 1.2, 10.2);
  root.add(addShadow(southGardenWall));

  // West boundary wall of the bottom garden (X = -2.2, Z = 2.6..10.2) — exact vertical edge in sketch!
  const westGardenWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.3, 7.6), perimeterMat);
  westGardenWall.position.set(-2.2, 1.15, 6.4);
  root.add(addShadow(westGardenWall));

  // Rectangular Porch / Terrace Step sticking down into the garden (X: -2.0..-0.4, Z: 2.6..5.0) — exact box in sketch!
  const gardenPorch = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.16, 2.4),
    new THREE.MeshStandardMaterial({ color: '#cfc7b8', roughness: 0.9 })
  );
  gardenPorch.position.set(-1.2, 0.06, 3.8);
  root.add(addShadow(gardenPorch, true, true));

  // Iconic Big Spreading Tree in the bottom garden (spiral circle in user's sketch!)
  const bigTree = createTree({ trunkHeight: 2.3, canopyRadius: 2.45, curvedCurb: true });
  bigTree.position.set(2.6, 0.02, 7.0);
  root.add(bigTree);

  // Tall cypresses behind the bottom garden wall
  [[-0.5, 11.6, 7.2], [2.4, 11.9, 8.4], [5.2, 11.5, 7.0]].forEach(([cx, cz, ch]) => {
    const cyp = createCypress(ch);
    cyp.position.set(cx, 0, cz);
    root.add(cyp);
  });

  // --- 3. THE 5 BORJ ROOMS (1:1 Match with the Hand-Drawn Sketch!) ---
  const addRoomFloor = (id, x1, x2, z1, z2) => {
    const w = x2 - x1;
    const d = z2 - z1;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), roomFloorMaterials[id]);
    floor.position.set((x1 + x2) / 2, FLOOR_Y - 0.05, (z1 + z2) / 2);
    floor.name = `floor_${id}`;
    floor.userData.roomId = id;
    root.add(addShadow(floor, false, true));

    const beams = createTimberBeams(w, d);
    beams.position.set((x1 + x2) / 2, WALL_H - 0.08, (z1 + z2) / 2);
    beamsGroup.add(beams);

    const roofMat = new THREE.MeshStandardMaterial({ color: '#f3f1ec', roughness: 0.9 });
    // Strictly disjoint roof slab (w - 0.004, d - 0.004) so adjacent roofs NEVER Z-fight!
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(w - 0.004, 0.22, d - 0.004), roofMat);
    roofSlab.position.set((x1 + x2) / 2, WALL_H + 0.16, (z1 + z2) / 2);
    roofGroup.add(addShadow(roofSlab));

    const parapetH = 0.28;
    const pN = new THREE.Mesh(new THREE.BoxGeometry(w - 0.02, parapetH, 0.16), roofMat);
    pN.position.set((x1 + x2) / 2, WALL_H + 0.41, z1 + 0.08);
    const pS = new THREE.Mesh(new THREE.BoxGeometry(w - 0.02, parapetH, 0.16), roofMat);
    pS.position.set((x1 + x2) / 2, WALL_H + 0.41, z2 - 0.08);
    roofGroup.add(pN, pS);
  };

  // === ROOM 1 (TOP-LEFT): TEAL SIDE ROOM (Bit El Khazna) x: -6.8..-4.2, z: -6.2..-2.8 ===
  addRoomFloor('tealRoom', -6.8, -4.2, -6.2, -2.8);
  const tealWallMat = roomWallMaterials.tealRoom;

  // North wall with ornate wrought-iron window
  const tealNorth = buildWallWithOpening({
    length: 2.6,
    material: tealWallMat,
    opening: { offset: 0.85, width: 0.85, bottom: 1.35, top: 2.2 },
  });
  tealNorth.position.set(-6.8, 0, -6.2);
  root.add(tealNorth);
  const ironWin = createWroughtIronWindow();
  ironWin.position.set(-6.8 + 0.85 + 0.425, 1.78, -6.2);
  root.add(ironWin);

  // West outer wall
  const tealWest = buildWallWithOpening({ length: 3.4, material: tealWallMat, isVertical: true });
  tealWest.rotation.y = -Math.PI / 2;
  tealWest.position.set(-6.8, 0, -6.2);
  root.add(tealWest);

  // East wall shared with Bedroom
  const tealEast = buildWallWithOpening({ length: 3.4, material: tealWallMat, isVertical: true });
  tealEast.rotation.y = -Math.PI / 2;
  tealEast.position.set(-4.2, 0, -6.2);
  root.add(tealEast);

  // South wall with doorway down into Middle-Left Salon (exact doorway in sketch!)
  const tealSouth = buildWallWithOpening({
    length: 2.6,
    material: tealWallMat,
    opening: { offset: 0.85, width: 0.95, bottom: 0, top: 2.12 },
  });
  tealSouth.position.set(-6.8, 0, -2.8);
  root.add(tealSouth);

  // === ROOM 2 (TOP-CENTER): MAIN BEDROOM (Bit Ennoum) x: -4.2..-0.2, z: -7.0..-2.8 ===
  addRoomFloor('bedroom', -4.2, -0.2, -7.0, -2.8);
  const bedWallMat = roomWallMaterials.bedroom;

  // North wall
  const bedNorth = buildWallWithOpening({ length: 4.0, material: bedWallMat });
  bedNorth.position.set(-4.2, 0, -7.0);
  root.add(bedNorth);

  // West stub above tealRoom (z: -7.0..-6.2)
  const bedWestStub = buildWallWithOpening({ length: 0.8, material: bedWallMat, isVertical: true });
  bedWestStub.rotation.y = -Math.PI / 2;
  bedWestStub.position.set(-4.2, 0, -7.0);
  root.add(bedWestStub);

  // East wall facing top forecourt — 3-shutter Cobalt-Blue Clerestory Window in Bit El Qa3da & TV!
  const bedEast = buildWallWithOpening({
    length: 4.2,
    material: bedWallMat,
    opening: { offset: 1.32, width: 1.55, bottom: 2.35, top: 3.07 },
    isVertical: true,
  });
  bedEast.rotation.y = -Math.PI / 2;
  bedEast.position.set(-0.2, 0, -7.0);
  root.add(bedEast);

  const clerestory = createClerestoryWindow(woodworkMaterial);
  clerestory.rotation.y = -Math.PI / 2;
  clerestory.position.set(-0.2, 2.71, -7.0 + 1.32 + 1.55 / 2);
  root.add(clerestory);

  // South wall with doorway opening down into the Big Central Hall
  const bedSouth = buildWallWithOpening({
    length: 4.0,
    material: bedWallMat,
    opening: { offset: 1.45, width: 1.1, bottom: 0, top: 2.32 },
  });
  bedSouth.position.set(-4.2, 0, -2.8);
  root.add(bedSouth);

  // === ROOM 3 (MIDDLE-LEFT): WEST SALON / ENTRY (Bit Essala) x: -6.8..-3.2, z: -2.8..0.8 ===
  addRoomFloor('salon', -6.8, -3.2, -2.8, 0.8);
  const salonWallMat = roomWallMaterials.salon;

  // West outer wall
  const salonWest = buildWallWithOpening({ length: 3.6, material: salonWallMat, isVertical: true });
  salonWest.rotation.y = -Math.PI / 2;
  salonWest.position.set(-6.8, 0, -2.8);
  root.add(salonWest);

  // East wall opening into the Big Central Hall — with Signature Transom-Grille Doorway!
  const salonEast = buildWallWithOpening({
    length: 3.6,
    material: salonWallMat,
    opening: { offset: 1.1, width: 1.35, bottom: 0, top: 2.38 },
    isVertical: true,
  });
  salonEast.rotation.y = -Math.PI / 2;
  salonEast.position.set(-3.2, 0, -2.8);
  root.add(salonEast);

  const transomDoor = createWoodenDoor(woodworkMaterial, 1.35, 2.38, true);
  transomDoor.rotation.y = Math.PI / 2;
  transomDoor.position.set(-3.2, FLOOR_Y, -2.8 + 1.1 + 1.35 / 2);
  root.add(transomDoor);

  // South wall (solid wall — no doorway between Bit Essala and Hammam & SDB)
  const salonSouth = buildWallWithOpening({
    length: 3.6,
    material: salonWallMat,
  });
  salonSouth.position.set(-6.8, 0, 0.8);
  root.add(salonSouth);

  // === ROOM 4 (BOTTOM-LEFT): HAMMAM & SDB x: -5.6..-3.2, z: 0.8..3.4 ===
  addRoomFloor('kitchen', -5.6, -3.2, 0.8, 3.4);
  const kitchenWallMat = roomWallMaterials.kitchen;

  // West wall
  const kitWest = buildWallWithOpening({ length: 2.6, material: kitchenWallMat, isVertical: true });
  kitWest.rotation.y = -Math.PI / 2;
  kitWest.position.set(-5.6, 0, 0.8);
  root.add(kitWest);

  // South wall
  const kitSouth = buildWallWithOpening({ length: 2.4, material: kitchenWallMat });
  kitSouth.position.set(-5.6, 0, 3.4);
  root.add(kitSouth);

  // East wall aligned cleanly at x = -3.2 (zero floor overlap with Hall!)
  const kitEast = buildWallWithOpening({
    length: 2.6,
    material: kitchenWallMat,
    opening: { offset: 0.45, width: 0.95, bottom: 0, top: 2.1 },
    isVertical: true,
  });
  kitEast.rotation.y = -Math.PI / 2;
  kitEast.position.set(-3.2, 0, 0.8);
  root.add(kitEast);

  // Traditional scalloped wooden shelf on south wall of Hammam/SDB
  const scallopedShelf = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.05, 0.24),
    new THREE.MeshStandardMaterial({ color: '#ece6d8', roughness: 0.7 })
  );
  scallopedShelf.position.set(-4.4, 1.45, 3.16);
  root.add(scallopedShelf);

  // === ROOM 5 (HUGE CENTER-RIGHT): MAIN LIVING HALL (Wast Eddar / Grand Salon) x: -3.2..4.2, z: -2.8..2.6 ===
  addRoomFloor('hall', -3.2, 4.2, -2.8, 2.6);
  const hallWallMat = roomWallMaterials.hall;

  // Hall North Wall right section (x: -0.2..4.2, len = 4.4) — clean solid wall
  const hallNorthRight = buildWallWithOpening({
    length: 4.4,
    material: hallWallMat,
  });
  hallNorthRight.position.set(-0.2, 0, -2.8);
  root.add(hallNorthRight);

  // Hall East Wall (x = 4.2, z: -2.8..2.6, len = 5.4) with Main Sage-Green Double Door + Khzana Cupboard!
  const hallEast = buildWallWithOpening({
    length: 5.4,
    material: hallWallMat,
    opening: { offset: 0.45, width: 1.18, bottom: 0, top: 2.15 },
    isVertical: true,
  });
  hallEast.rotation.y = -Math.PI / 2;
  hallEast.position.set(4.2, 0, -2.8);
  root.add(hallEast);

  const mainDoor = createWoodenDoor(woodworkMaterial, 1.18, 2.15, false);
  mainDoor.rotation.y = Math.PI / 2;
  mainDoor.position.set(4.2, FLOOR_Y, -2.8 + 0.45 + 1.18 / 2);
  root.add(mainDoor);

  const khzana = createKhzanaCupboard(woodworkMaterial);
  khzana.rotation.y = -Math.PI / 2;
  khzana.position.set(4.02, 1.48, -0.35);
  root.add(khzana);

  // Hall South Wall (z = 2.6, x: -3.2..4.2, len = 7.4) with Wide Garden Entrance Doorway + Interactive Double Door!
  const hallSouth = buildWallWithOpening({
    length: 7.4,
    material: hallWallMat,
    opening: { offset: 4.7, width: 1.35, bottom: 0, top: 2.25 },
  });
  hallSouth.position.set(-3.2, 0, 2.6);
  root.add(hallSouth);

  const gardenDoor = createWoodenDoor(woodworkMaterial, 1.35, 2.25, false, 'gardenDoor');
  gardenDoor.position.set(-3.2 + 4.7 + 1.35 / 2, FLOOR_Y, 2.6);
  root.add(gardenDoor);

  // Signature "Ses" — single clean partition wall slightly shorter than the ceiling (2.45m vs 3.35m)
  const sesHeight = 2.45;
  const sesT = 0.24;
  const sesWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, sesHeight, sesT), hallWallMat);
  sesWall.position.set(-1.35, FLOOR_Y + sesHeight / 2, 0.85);
  root.add(addShadow(sesWall));

  // --- 4. COURTYARD FESTIVE STRING LIGHTS ---
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#ffe5a3',
    emissive: '#ffae34',
    emissiveIntensity: 0,
    roughness: 0.3,
  });
  const wireMat = new THREE.MeshStandardMaterial({ color: '#2a2a2a', roughness: 0.9 });

  const lightSpans = [
    [new THREE.Vector3(4.2, 3.05, -2.2), new THREE.Vector3(7.35, 2.75, -2.5)],
    [new THREE.Vector3(4.2, 3.05, 2.4), new THREE.Vector3(7.35, 2.75, 2.8)],
    [new THREE.Vector3(-2.0, 2.6, 5.2), new THREE.Vector3(7.35, 2.75, 6.4)],
  ];
  const courtyardNightLights = [];

  lightSpans.forEach(([start, end]) => {
    const mid = start.clone().lerp(end, 0.5);
    mid.y -= 0.42;
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.012, 5, false), wireMat);
    stringLightsGroup.add(tube);

    for (let i = 1; i <= 7; i++) {
      const pt = curve.getPoint(i / 8);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), bulbMat);
      bulb.position.copy(pt);
      bulb.position.y -= 0.06;
      stringLightsGroup.add(bulb);
    }

    const ptLight = new THREE.PointLight('#ffbe6b', 0, 11, 1.6);
    ptLight.position.copy(mid);
    ptLight.position.y -= 0.2;
    stringLightsGroup.add(ptLight);
    courtyardNightLights.push(ptLight);
  });

  // Interior warm ceiling point lights
  const interiorLights = [];
  Object.values(ROOM_DEFINITIONS).forEach((r) => {
    if (r.id === 'courtyard') return;
    const pl = new THREE.PointLight('#ffd6a1', 0, 9.5, 1.5);
    pl.position.set(r.center.x, 2.95, r.center.z);
    root.add(pl);
    interiorLights.push(pl);
  });

  root.add(beamsGroup);
  root.add(roofGroup);
  root.add(stringLightsGroup);

  beamsGroup.visible = false;
  roofGroup.visible = false;

  function setRoofMode(mode) {
    beamsGroup.visible = mode === 'beams' || mode === 'full';
    roofGroup.visible = mode === 'full';
  }

  function setRoomWall(roomId, colorHex, rawMode = false) {
    const mat = roomWallMaterials[roomId];
    if (!mat) return;
    mat.map = getPlasterTexture(colorHex, rawMode);
    mat.needsUpdate = true;
  }

  function setRoomFloor(roomId, floorType) {
    const mat = roomFloorMaterials[roomId];
    if (!mat) return;
    const rep = roomId === 'courtyard' ? 5 : 3;
    mat.map = getFloorTexture(floorType, rep, rep);
    mat.needsUpdate = true;
    if (roomId === 'courtyard') {
      gardenMat.map = getFloorTexture(floorType === 'concrete' ? 'earth' : floorType, 5, 3);
      gardenMat.needsUpdate = true;
    }
  }

  function setWoodworkColor(colorHex) {
    woodworkMaterial.color.set(colorHex);
  }

  function setGateColor(colorHex) {
    gateMaterial.color.set(colorHex);
  }

  // --- INTERACTIVE DOOR / GATE / KHZANA ANIMATION STATE ---
  const interactiveState = {
    gate: { open: false, progress: 0, pivots: blueGate.userData.pivots, maxAngle: 1.55 },
    mainDoor: { open: false, progress: 0, pivots: mainDoor.userData.pivots, maxAngle: 1.6 },
    gardenDoor: { open: false, progress: 0, pivots: gardenDoor.userData.pivots, maxAngle: 1.6 },
    khzana: { open: true, progress: 1, pivots: khzana.userData.pivots, maxAngle: 2.1 },
  };

  function toggleInteractive(id) {
    const st = interactiveState[id];
    if (!st) return false;
    st.open = !st.open;
    return st.open;
  }

  function updateAnimations() {
    Object.entries(interactiveState).forEach(([id, st]) => {
      const target = st.open ? 1 : 0;
      if (Math.abs(st.progress - target) > 0.002) {
        st.progress += (target - st.progress) * 0.1;
        const ang = st.progress * st.maxAngle;
        if (id === 'gate') {
          st.pivots.left.rotation.y = -ang;
          st.pivots.right.rotation.y = ang;
        } else if (id === 'mainDoor' || id === 'gardenDoor') {
          st.pivots.left.rotation.y = ang;
          st.pivots.right.rotation.y = -ang;
        } else if (id === 'khzana') {
          st.pivots.left.rotation.y = -ang;
          st.pivots.right.rotation.y = ang;
        }
      }
    });
  }

  function setNightGlow(intensity) {
    bulbMat.emissiveIntensity = intensity * 2.4;
    courtyardNightLights.forEach((l) => {
      l.intensity = intensity * 3.2;
    });
    interiorLights.forEach((l) => {
      l.intensity = intensity * 2.6;
    });
  }

  return {
    root,
    setRoofMode,
    setRoomWall,
    setRoomFloor,
    setWoodworkColor,
    setGateColor,
    setNightGlow,
    toggleInteractive,
    updateAnimations,
  };
}
