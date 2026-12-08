import * as THREE from 'three';
import { getMergoumRugTexture } from './textures.js';

export const FURNITURE_CATEGORIES = [
  { id: 'all', label: 'Tout' },
  { id: 'salon', label: 'Salon' },
  { id: 'bedroom', label: 'Chambre' },
  { id: 'kitchen', label: 'Cuisine & Repas' },
  { id: 'decor', label: 'Déco & Lumières' },
  { id: 'outdoor', label: 'Cour & Jarda' },
];

export const FURNITURE_CATALOG = [
  { id: 'sedari', name: 'Sedari Tounsi (L)', category: 'salon', defaultColor: '#a6362c', icon: '🛋️' },
  { id: 'sofa', name: 'Canapé Moderne', category: 'salon', defaultColor: '#3f5d6b', icon: '🛋️' },
  { id: 'armchair', name: 'Fauteuil Cozy', category: 'salon', defaultColor: '#c48a47', icon: '🪑' },
  { id: 'coffee_table', name: 'Table Basse Bois', category: 'salon', defaultColor: '#7a5233', icon: '🪵' },
  { id: 'tv_unit', name: 'Meuble TV & Écran', category: 'salon', defaultColor: '#4e392a', icon: '📺' },
  { id: 'mergoum', name: 'Tapis Mergoum', category: 'decor', defaultColor: '#b83c2c', icon: '🧶' },
  { id: 'bookshelf', name: 'Bibliothèque', category: 'salon', defaultColor: '#6f4c32', icon: '📚' },
  { id: 'double_bed', name: 'Lit Double', category: 'bedroom', defaultColor: '#3d6373', icon: '🛏️' },
  { id: 'nightstand', name: 'Table de Chevet', category: 'bedroom', defaultColor: '#785438', icon: '🗄️' },
  { id: 'wardrobe', name: 'Armoire / Khzana', category: 'bedroom', defaultColor: '#6b8f82', icon: '🚪' },
  { id: 'desk', name: 'Bureau & Chaise', category: 'bedroom', defaultColor: '#8c623e', icon: '💻' },
  { id: 'dining_set', name: 'Table à Manger (4p)', category: 'kitchen', defaultColor: '#7a5436', icon: '🍽️' },
  { id: 'kitchen_l', name: 'Koujina en L', category: 'kitchen', defaultColor: '#5c7c73', icon: '🍳' },
  { id: 'kitchen_counter', name: 'Comptoir Cuisine', category: 'kitchen', defaultColor: '#5c7c73', icon: '🍽️' },
  { id: 'fridge', name: 'Réfrigérateur', category: 'kitchen', defaultColor: '#d9dfe2', icon: '🧊' },
  { id: 'bathroom_set', name: 'Lavabo & Miroir (SDB)', category: 'kitchen', defaultColor: '#e8e4dc', icon: '🚿' },
  { id: 'fanous_lamp', name: 'Lampadaire Fanous', category: 'decor', defaultColor: '#d4a24c', icon: '🏮' },
  { id: 'potted_plant', name: 'Olivier en Pot', category: 'decor', defaultColor: '#b85d3b', icon: '🪴' },
  { id: 'chicha_meida', name: 'Meida & Chicha', category: 'decor', defaultColor: '#c98a3c', icon: '🫖' },
  { id: 'wall_art', name: 'Tableau (Photo)', category: 'decor', defaultColor: '#6e4b2f', icon: '🖼️' },
  { id: 'ac_unit', name: 'Climatiseur Split', category: 'decor', defaultColor: '#eef1f4', icon: '❄️' },
  { id: 'curtains', name: 'Rideaux', category: 'decor', defaultColor: '#e6dfd1', icon: '🪟' },
  { id: 'pergola', name: 'Pergola en Bois', category: 'outdoor', defaultColor: '#7b5336', icon: '⛺' },
  { id: 'feskia', name: 'Fontaine Feskia', category: 'outdoor', defaultColor: '#297996', icon: '⛲' },
  { id: 'mini_pool', name: 'Piscine (Jarda)', category: 'outdoor', defaultColor: '#28a7c7', icon: '🏊' },
  { id: 'outdoor_lounge', name: 'Salon de Jardin', category: 'outdoor', defaultColor: '#d9ccb8', icon: '☀️' },
  { id: 'bbq', name: 'Barbecue / Kanoun', category: 'outdoor', defaultColor: '#363636', icon: '🔥' },
  { id: 'car', name: 'Voiture (Cour)', category: 'outdoor', defaultColor: '#d8dde2', icon: '🚗' },
  { id: 'custom_wall', name: 'Nouveau Mur (Cloison)', category: 'salon', defaultColor: '#f4f1ea', icon: '🧱' },
];

function shadow(mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

function makeMat(color, roughness = 0.78, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function createDataUrlTexture(dataUrl) {
  const img = new Image();
  const tex = new THREE.Texture(img);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  img.onload = () => {
    tex.needsUpdate = true;
  };
  img.src = dataUrl;
  return tex;
}

export function createFurnitureMesh(typeId, colorHex, customConfig = null) {
  const itemDef = FURNITURE_CATALOG.find((c) => c.id === typeId);
  const primaryColor = colorHex || itemDef?.defaultColor || '#888888';
  const group = new THREE.Group();
  group.userData.furnitureType = typeId;
  group.userData.primaryColor = primaryColor;
  if (customConfig) group.userData.customConfig = customConfig;

  const primaryMat = makeMat(primaryColor, 0.78, 0.05);
  primaryMat.userData.isPrimary = true;

  const woodMat = makeMat('#6e4b2f', 0.72);
  const darkWoodMat = makeMat('#422b1a', 0.75);
  const creamMat = makeMat('#eee7da', 0.85);
  const brassMat = makeMat('#d4a24c', 0.32, 0.78);
  const metalMat = makeMat('#3a3e42', 0.4, 0.65);

  switch (typeId) {
    case 'sedari': {
      // Traditional Tunisian L-Shaped Sedari with carved wood base, thick mattresses & bolsters
      const base1 = shadow(new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.28, 0.82), woodMat));
      base1.position.set(0, 0.14, -0.5);
      const base2 = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.28, 1.55), woodMat));
      base2.position.set(-0.74, 0.14, 0.55);
      group.add(base1, base2);

      const mat1 = shadow(new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.18, 0.78), primaryMat));
      mat1.position.set(0, 0.37, -0.5);
      const mat2 = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.18, 1.48), primaryMat));
      mat2.position.set(-0.74, 0.37, 0.55);
      group.add(mat1, mat2);

      // Backrest cushions
      const back1 = shadow(new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.42, 0.16), primaryMat));
      back1.position.set(0, 0.65, -0.82);
      const back2 = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 1.48), primaryMat));
      back2.position.set(-1.06, 0.65, 0.55);
      group.add(back1, back2);

      // Decorative ochre bolsters (mkhadda)
      const bolsterMat = makeMat('#dfae4f', 0.8);
      [[-0.95, -0.55, 0], [0.95, -0.55, 0], [-0.74, 1.15, Math.PI / 2]].forEach(([bx, bz, rot]) => {
        const b = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.56, 12), bolsterMat));
        b.rotation.z = Math.PI / 2;
        b.rotation.y = rot;
        b.position.set(bx, 0.56, bz);
        group.add(b);
      });
      break;
    }

    case 'sofa': {
      // Sleek 3-seater modern sofa
      const seat = shadow(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.26, 0.86), primaryMat));
      seat.position.set(0, 0.28, 0);
      const back = shadow(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.55, 0.2), primaryMat));
      back.position.set(0, 0.62, -0.34);
      const armL = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.48, 0.86), primaryMat));
      armL.position.set(-0.96, 0.42, 0);
      const armR = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.48, 0.86), primaryMat));
      armR.position.set(0.96, 0.42, 0);
      group.add(seat, back, armL, armR);

      // 4 wooden legs
      [[-0.9, -0.34], [0.9, -0.34], [-0.9, 0.34], [0.9, 0.34]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.16, 8), darkWoodMat);
        leg.position.set(lx, 0.08, lz);
        group.add(leg);
      });
      // Throw pillows
      [-0.62, 0.62].forEach((px) => {
        const p = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.12), creamMat));
        p.position.set(px, 0.56, -0.15);
        p.rotation.x = -0.2;
        group.add(p);
      });
      break;
    }

    case 'armchair': {
      const seat = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.22, 0.82), primaryMat));
      seat.position.set(0, 0.3, 0);
      const back = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.52, 0.18), primaryMat));
      back.position.set(0, 0.62, -0.32);
      const armL = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.82), primaryMat));
      armL.position.set(-0.36, 0.44, 0);
      const armR = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.82), primaryMat));
      armR.position.set(0.36, 0.44, 0);
      group.add(seat, back, armL, armR);
      [[-0.32, -0.3], [0.32, -0.3], [-0.32, 0.3], [0.32, 0.3]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.018, 0.2, 8), darkWoodMat);
        leg.position.set(lx, 0.1, lz);
        group.add(leg);
      });
      break;
    }

    case 'coffee_table': {
      const top = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.07, 0.65), primaryMat));
      top.position.y = 0.42;
      const shelf = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.04, 0.52), primaryMat));
      shelf.position.y = 0.16;
      group.add(top, shelf);
      [[-0.5, -0.26], [0.5, -0.26], [-0.5, 0.26], [0.5, 0.26]].forEach(([lx, lz]) => {
        const leg = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.06), darkWoodMat));
        leg.position.set(lx, 0.2, lz);
        group.add(leg);
      });
      // Tea tray & teapot accent
      const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 16), brassMat);
      tray.position.set(0.1, 0.465, 0);
      const pot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), brassMat);
      pot.position.set(0.1, 0.53, 0);
      group.add(tray, pot);
      break;
    }

    case 'tv_unit': {
      const cabinet = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.46, 0.44), primaryMat));
      cabinet.position.y = 0.28;
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.12), metalMat);
      stand.position.set(0, 0.58, -0.05);
      const frame = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.74, 0.05), metalMat));
      frame.position.set(0, 0.98, -0.05);
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(1.22, 0.68, 0.055),
        new THREE.MeshStandardMaterial({ color: '#141c24', roughness: 0.15, metalness: 0.2 })
      );
      screen.position.set(0, 0.98, -0.045);
      group.add(cabinet, stand, frame, screen);
      break;
    }

    case 'mergoum': {
      // Authentic Tunisian Berber / Mergoum rug
      const rugMat = new THREE.MeshStandardMaterial({
        map: getMergoumRugTexture(primaryColor),
        roughness: 0.95,
      });
      rugMat.userData.isMergoum = true;
      const rug = shadow(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.025, 1.55), rugMat), false, true);
      rug.position.y = 0.013;
      group.add(rug);
      break;
    }

    case 'bookshelf': {
      const w = 1.05;
      const h = 1.85;
      const d = 0.34;
      const sideL = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.05, h, d), primaryMat));
      sideL.position.set(-w / 2, h / 2, 0);
      const sideR = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.05, h, d), primaryMat));
      sideR.position.set(w / 2, h / 2, 0);
      const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), primaryMat);
      back.position.set(0, h / 2, -d / 2 + 0.02);
      group.add(sideL, sideR, back);

      const bookColors = ['#b33b2e', '#265c78', '#d49a42', '#3d7355', '#6b4875'];
      for (let i = 0; i < 5; i++) {
        const sy = 0.1 + i * 0.42;
        const shelf = shadow(new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), primaryMat));
        shelf.position.set(0, sy, 0);
        group.add(shelf);
        if (i < 4) {
          for (let b = 0; b < 5; b++) {
            const book = new THREE.Mesh(
              new THREE.BoxGeometry(0.06, 0.24 + (b % 2) * 0.05, 0.22),
              makeMat(bookColors[(i + b) % bookColors.length], 0.8)
            );
            book.position.set(-0.34 + b * 0.14, sy + 0.14, 0.02);
            group.add(book);
          }
        }
      }
      break;
    }

    case 'double_bed': {
      const frame = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.26, 2.08), woodMat));
      frame.position.y = 0.2;
      const headboard = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.05, 0.1), woodMat));
      headboard.position.set(0, 0.56, -1.0);
      const mattress = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.22, 1.96), creamMat));
      mattress.position.set(0, 0.42, 0);
      const blanket = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.24, 1.3), primaryMat));
      blanket.position.set(0, 0.43, 0.34);
      group.add(frame, headboard, mattress, blanket);

      [-0.42, 0.42].forEach((px) => {
        const pillow = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.38), creamMat));
        pillow.position.set(px, 0.58, -0.7);
        group.add(pillow);
      });
      break;
    }

    case 'nightstand': {
      const body = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.52, 0.42), primaryMat));
      body.position.y = 0.28;
      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.18, 10), brassMat);
      lampBase.position.y = 0.63;
      const shade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.15, 0.18, 12),
        new THREE.MeshStandardMaterial({ color: '#f7ead0', emissive: '#ffbd66', emissiveIntensity: 0.35 })
      );
      shade.position.y = 0.8;
      group.add(body, lampBase, shade);
      break;
    }

    case 'wardrobe': {
      const body = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.1, 0.58), primaryMat));
      body.position.y = 1.05;
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 2.0, 0.6), darkWoodMat);
      seam.position.y = 1.05;
      [-0.08, 0.08].forEach((hx) => {
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 6), brassMat);
        handle.position.set(hx, 1.05, 0.31);
        group.add(handle);
      });
      group.add(body, seam);
      break;
    }

    case 'desk': {
      const top = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 0.66), primaryMat));
      top.position.y = 0.74;
      group.add(top);
      [[-0.58, -0.28], [0.58, -0.28], [-0.58, 0.28], [0.58, 0.28]].forEach(([lx, lz]) => {
        const leg = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.05), metalMat));
        leg.position.set(lx, 0.36, lz);
        group.add(leg);
      });
      // Laptop on desk
      const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.24), metalMat);
      lapBase.position.set(0, 0.78, -0.04);
      const lapScreen = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.02), metalMat);
      lapScreen.position.set(0, 0.9, -0.15);
      lapScreen.rotation.x = -0.18;
      // Chair
      const cSeat = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.44), darkWoodMat));
      cSeat.position.set(0, 0.46, 0.48);
      const cBack = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.06), darkWoodMat));
      cBack.position.set(0, 0.68, 0.68);
      const cPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.44, 8), metalMat);
      cPole.position.set(0, 0.22, 0.48);
      group.add(lapBase, lapScreen, cSeat, cBack, cPole);
      break;
    }

    case 'dining_set': {
      const top = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, 0.9), primaryMat));
      top.position.y = 0.76;
      group.add(top);
      [[-0.66, -0.36], [0.66, -0.36], [-0.66, 0.36], [0.66, 0.36]].forEach(([lx, lz]) => {
        const leg = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.74, 0.06), darkWoodMat));
        leg.position.set(lx, 0.37, lz);
        group.add(leg);
      });
      // 4 Chairs around table
      [[-0.4, -0.62, 0], [0.4, -0.62, 0], [-0.4, 0.62, Math.PI], [0.4, 0.62, Math.PI]].forEach(([cx, cz, ry]) => {
        const ch = new THREE.Group();
        const seat = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), woodMat));
        seat.position.y = 0.45;
        const back = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.05), woodMat));
        back.position.set(0, 0.68, -0.19);
        [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(([lx, lz]) => {
          const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.44, 0.04), darkWoodMat);
          l.position.set(lx, 0.22, lz);
          ch.add(l);
        });
        ch.add(seat, back);
        ch.position.set(cx, 0, cz);
        ch.rotation.y = ry;
        group.add(ch);
      });
      break;
    }

    case 'kitchen_l': {
      // L-Shaped Tunisian Kitchen (Koujina en L) with marble countertop, sink, stovetop & shelves
      // Long main wing along Z (-1.1..+1.1), short return wing along X (-1.05..0) at bottom (+0.8)
      const baseMain = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.86, 2.3), primaryMat));
      baseMain.position.set(0.35, 0.43, 0);
      const topMain = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 2.34), creamMat));
      topMain.position.set(0.35, 0.89, 0);

      const baseShort = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.86, 0.64), primaryMat));
      baseShort.position.set(-0.22, 0.43, 0.83);
      const topShort = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.19, 0.06, 0.68), creamMat));
      topShort.position.set(-0.22, 0.89, 0.83);

      // Stainless steel sink & faucet on the long wing
      const sink = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.07, 0.56),
        makeMat('#9aa3a8', 0.25, 0.85)
      );
      sink.position.set(0.35, 0.9, -0.45);
      const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 8), metalMat);
      faucet.position.set(0.56, 1.06, -0.45);
      const spout = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.02), metalMat);
      spout.position.set(0.49, 1.19, -0.45);

      // 4-burner stovetop on the short wing
      const stove = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.04, 0.46), metalMat);
      stove.position.set(-0.25, 0.93, 0.83);

      // Upper wall cabinet above the long wing
      const upperCab = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.68, 1.65), primaryMat));
      upperCab.position.set(0.5, 1.88, -0.15);

      // Cabinet door seams & brass handles
      [-0.7, 0, 0.7].forEach((hz) => {
        const h = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 6), brassMat);
        h.position.set(0.02, 0.62, hz);
        group.add(h);
      });

      group.add(baseMain, topMain, baseShort, topShort, sink, faucet, spout, stove, upperCab);
      break;
    }

    case 'bathroom_set': {
      // Bathroom vanity + sink + mirror + toilet
      const vanity = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.8, 0.48), primaryMat));
      vanity.position.set(-0.35, 0.4, 0);
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.12, 14), creamMat);
      basin.position.set(-0.35, 0.84, 0.02);
      const mirror = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.75, 0.04),
        new THREE.MeshStandardMaterial({ color: '#b5d2de', roughness: 0.1, metalness: 0.85 })
      );
      mirror.position.set(-0.35, 1.48, -0.2);

      // Toilet next to vanity
      const tank = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.18), creamMat));
      tank.position.set(0.45, 0.62, -0.15);
      const bowl = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.4, 12), creamMat));
      bowl.position.set(0.45, 0.22, 0.06);
      group.add(vanity, basin, mirror, tank, bowl);
      break;
    }

    case 'kitchen_counter': {
      const base = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.86, 0.64), primaryMat));
      base.position.y = 0.43;
      const counterTop = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.06, 0.68), creamMat));
      counterTop.position.y = 0.89;
      const sink = new THREE.Mesh(
        new THREE.BoxGeometry(0.52, 0.07, 0.42),
        makeMat('#9aa3a8', 0.25, 0.85)
      );
      sink.position.set(-0.4, 0.9, 0);
      const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.26, 8), metalMat);
      faucet.position.set(-0.4, 1.05, -0.2);
      // 4-burner stovetop on right
      const stove = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.48), metalMat);
      stove.position.set(0.42, 0.93, 0);
      group.add(base, counterTop, sink, faucet, stove);
      break;
    }

    case 'fridge': {
      const body = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.82, 0.68), primaryMat));
      body.position.y = 0.91;
      const split = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.02, 0.7), metalMat);
      split.position.y = 1.32;
      const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 0.04), metalMat);
      h1.position.set(-0.26, 1.54, 0.36);
      const h2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.38, 0.04), metalMat);
      h2.position.set(-0.26, 1.02, 0.36);
      group.add(body, split, h1, h2);
      break;
    }

    case 'fanous_lamp': {
      // Traditional Tunisian Brass Lantern Floor Lamp with warm glow!
      const base = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.06, 12), primaryMat));
      base.position.y = 0.03;
      const pole = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.48, 8), primaryMat));
      pole.position.y = 0.77;
      const lantern = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.19, 1),
        new THREE.MeshStandardMaterial({
          color: '#ffd98e',
          emissive: '#ff9d2e',
          emissiveIntensity: 1.4,
          roughness: 0.3,
        })
      );
      lantern.scale.y = 1.45;
      lantern.position.y = 1.62;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.16, 8), primaryMat);
      cap.position.y = 1.88;
      const light = new THREE.PointLight('#ffba66', 1.8, 6.5, 1.8);
      light.position.y = 1.62;
      group.add(base, pole, lantern, cap, light);
      break;
    }

    case 'potted_plant': {
      const pot = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.19, 0.42, 12), primaryMat));
      pot.position.y = 0.21;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.75, 8), woodMat);
      trunk.position.y = 0.75;
      const foliage = shadow(
        new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), makeMat('#4c7538', 0.85))
      );
      foliage.position.y = 1.25;
      group.add(pot, trunk, foliage);
      break;
    }

    case 'pergola': {
      // Outdoor Wooden Pergola for the Courtyard / Jarda
      const w = 3.2;
      const d = 2.6;
      const h = 2.55;
      [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([px, pz]) => {
        const post = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, h, 0.14), primaryMat));
        post.position.set(px, h / 2, pz);
        group.add(post);
      });
      // Main perimeter beams
      const bN = shadow(new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.14, 0.12), primaryMat));
      bN.position.set(0, h, -d / 2);
      const bS = shadow(new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.14, 0.12), primaryMat));
      bS.position.set(0, h, d / 2);
      group.add(bN, bS);
      // Shade slats
      for (let i = 0; i <= 8; i++) {
        const x = -w / 2 + (i / 8) * w;
        const slat = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, d + 0.35), primaryMat));
        slat.position.set(x, h + 0.1, 0);
        group.add(slat);
      }
      break;
    }

    case 'feskia': {
      // Traditional Tunisian Octagonal Zellige Fountain (Feskia)
      const basinOuter = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.45, 8), creamMat));
      basinOuter.position.y = 0.225;
      const tileRim = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.47, 8), primaryMat);
      tileRim.position.y = 0.23;
      const water = new THREE.Mesh(
        new THREE.CylinderGeometry(0.76, 0.76, 0.42, 8),
        new THREE.MeshStandardMaterial({ color: '#45b8cc', roughness: 0.12, metalness: 0.25 })
      );
      water.position.y = 0.26;
      const spout = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 0.88, 8), creamMat));
      spout.position.y = 0.48;
      const bowl = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.1, 0.16, 8), primaryMat));
      bowl.position.y = 0.92;
      group.add(basinOuter, tileRim, water, spout, bowl);
      break;
    }

    case 'outdoor_lounge': {
      // Cushioned garden bench + small table
      const base = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.28, 0.75), woodMat));
      base.position.y = 0.14;
      const cushion = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.14, 0.7), primaryMat));
      cushion.position.y = 0.35;
      const back = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.38, 0.14), primaryMat));
      back.position.set(0, 0.6, -0.28);
      group.add(base, cushion, back);
      break;
    }

    case 'bbq': {
      const body = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.24, 14), primaryMat));
      body.position.y = 0.78;
      const coals = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.3, 0.04, 12),
        new THREE.MeshStandardMaterial({ color: '#3b150c', emissive: '#ff4800', emissiveIntensity: 0.8 })
      );
      coals.position.y = 0.9;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.74, 6), metalMat);
        leg.position.set(Math.cos(a) * 0.24, 0.37, Math.sin(a) * 0.24);
        group.add(leg);
      }
      group.add(body, coals);
      break;
    }

    case 'chicha_meida': {
      // Traditional low round Tunisian brass tray table (Meida) + Chicha + Tea glasses
      const tableTop = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 20), primaryMat));
      tableTop.position.y = 0.36;
      const baseLeg = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.35, 12), woodMat));
      baseLeg.position.y = 0.175;
      // Chicha glass vase + brass stem + bowl
      const vase = shadow(
        new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.11, 0.22, 12),
          new THREE.MeshStandardMaterial({ color: '#1e6b8c', roughness: 0.18, metalness: 0.25 })
        )
      );
      vase.position.set(0.12, 0.49, 0);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.32, 8), brassMat);
      stem.position.set(0.12, 0.72, 0);
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.025, 0.07, 10), makeMat('#b8422e', 0.8));
      head.position.set(0.12, 0.9, 0);
      // 2 Mint tea glasses
      [-0.18, -0.08].forEach((gx, idx) => {
        const glass = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.026, 0.08, 10),
          new THREE.MeshStandardMaterial({ color: '#c87e28', roughness: 0.2 })
        );
        glass.position.set(gx, 0.42, idx === 0 ? 0.12 : -0.1);
        group.add(glass);
      });
      group.add(tableTop, baseLeg, vase, stem, head);
      break;
    }

    case 'wall_art': {
      // Framed Wall Art / Customizable Photo Canvas (user can upload their own image!)
      const frame = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.86, 0.06), primaryMat));
      frame.position.y = 1.65;
      const artMat = new THREE.MeshStandardMaterial({ color: '#e6d7bd', roughness: 0.55 });
      artMat.userData.isArtCanvas = true;
      const canvasMesh = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.72, 0.068), artMat);
      canvasMesh.position.y = 1.65;
      // Default Tunisian arch artwork accent (replaced if user uploads a custom photo)
      const arch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.072, 16),
        makeMat('#1e6b8c', 0.6)
      );
      arch.rotation.x = Math.PI / 2;
      arch.position.set(0, 1.68, 0.002);
      arch.userData.isDefaultArtAccent = true;
      group.add(frame, canvasMesh, arch);
      break;
    }

    case 'ac_unit': {
      // Modern Wall-Mounted Split AC Unit
      const body = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.3, 0.24), primaryMat));
      body.position.y = 2.45;
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.04), metalMat);
      vent.position.set(0, 2.35, 0.11);
      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.025, 0.02),
        new THREE.MeshStandardMaterial({ color: '#4ade80', emissive: '#22c55e', emissiveIntensity: 1.2 })
      );
      led.position.set(0.36, 2.45, 0.125);
      group.add(body, vent, led);
      break;
    }

    case 'curtains': {
      // Draped Window/Door Curtains on a brass rod
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.85, 8), brassMat);
      rod.rotation.z = Math.PI / 2;
      rod.position.y = 2.55;
      [-0.68, 0.68].forEach((cx) => {
        const panel = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.35, 0.08), primaryMat));
        panel.position.set(cx, 1.38, 0);
        group.add(panel);
      });
      group.add(rod);
      break;
    }

    case 'mini_pool': {
      // Luxury Mini Courtyard Plunge Pool (Piscine Jarda) with coping stone, turquoise water & ladder!
      const w = 3.4;
      const d = 2.2;
      const coping = shadow(new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, 0.36, d + 0.45), creamMat));
      coping.position.y = 0.18;
      const basin = new THREE.Mesh(new THREE.BoxGeometry(w, 0.38, d), makeMat('#165d78', 0.4));
      basin.position.y = 0.18;
      const water = new THREE.Mesh(
        new THREE.BoxGeometry(w - 0.06, 0.32, d - 0.06),
        new THREE.MeshStandardMaterial({
          color: primaryColor,
          roughness: 0.08,
          metalness: 0.25,
          transparent: true,
          opacity: 0.88,
        })
      );
      water.position.y = 0.22;
      water.material.userData.isPrimary = true;
      // Chrome pool ladder
      const chromeMat = makeMat('#d6dce0', 0.15, 0.9);
      [-0.22, 0.22].forEach((lx) => {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 8), chromeMat);
        rail.position.set(w / 2 - 0.12, 0.55, lx);
        group.add(rail);
      });
      group.add(coping, basin, water);
      break;
    }

    case 'custom_purchase': {
      // 1. If Gemini AI sculpted a multi-part 3D blueprint from the photo, build the real 3D model!
      if (Array.isArray(customConfig?.aiParts) && customConfig.aiParts.length > 0) {
        const aiGroup = new THREE.Group();
        let addedLight = false;
        customConfig.aiParts.slice(0, 32).forEach((p, idx) => {
          const sx = THREE.MathUtils.clamp(Number(p.size?.[0]) || 0.3, 0.02, 4.5);
          const sy = THREE.MathUtils.clamp(Number(p.size?.[1]) || 0.3, 0.02, 3.4);
          const sz = THREE.MathUtils.clamp(Number(p.size?.[2]) || 0.3, 0.02, 4.5);

          let geo;
          if (p.type === 'cylinder') {
            geo = new THREE.CylinderGeometry(sx, sz, sy, 16);
          } else if (p.type === 'sphere') {
            geo = new THREE.SphereGeometry(1, 16, 12);
          } else if (p.type === 'cone') {
            geo = new THREE.ConeGeometry(sx, sy, 16);
          } else if (p.type === 'torus') {
            geo = new THREE.TorusGeometry(sx, Math.min(0.25, sy), 10, 20);
          } else {
            geo = new THREE.BoxGeometry(sx, sy, sz);
          }

          const mat = new THREE.MeshStandardMaterial({
            color: p.color || primaryColor,
            roughness: p.roughness !== undefined ? THREE.MathUtils.clamp(Number(p.roughness), 0.05, 1) : 0.72,
            metalness: p.metalness !== undefined ? THREE.MathUtils.clamp(Number(p.metalness), 0, 1) : 0.08,
            ...(p.emissive ? { emissive: p.emissive, emissiveIntensity: 1.1 } : {}),
          });
          if (idx === 0) mat.userData.isPrimary = true;

          const mesh = shadow(new THREE.Mesh(geo, mat));
          if (p.type === 'sphere') {
            mesh.scale.set(sx, sy, sz);
          }
          mesh.position.set(
            THREE.MathUtils.clamp(Number(p.pos?.[0]) || 0, -3, 3),
            THREE.MathUtils.clamp(Number(p.pos?.[1]) || sy / 2, -0.5, 3.4),
            THREE.MathUtils.clamp(Number(p.pos?.[2]) || 0, -3, 3)
          );
          if (Array.isArray(p.rot)) {
            mesh.rotation.set(Number(p.rot[0]) || 0, Number(p.rot[1]) || 0, Number(p.rot[2]) || 0);
          }
          aiGroup.add(mesh);

          if (p.emissive && !addedLight) {
            const pt = new THREE.PointLight(p.emissive, 1.4, 5.5, 1.8);
            pt.position.copy(mesh.position);
            aiGroup.add(pt);
            addedLight = true;
          }
        });

        // Auto-ground sculpted model flush on y = 0!
        const bbox = new THREE.Box3().setFromObject(aiGroup);
        if (Number.isFinite(bbox.min.y)) {
          aiGroup.position.y -= bbox.min.y;
        }
        group.add(aiGroup);
        break;
      }

      // 2. Fallback: Photo-textured 3D object created from a real photo of something the user bought!
      const shape = customConfig?.shape || 'box'; // 'box' | 'cutout' | 'rug' | 'frame'
      const w = Number(customConfig?.width) || 1.1;
      const h = Number(customConfig?.height) || 1.0;
      const d = Number(customConfig?.depth) || 0.7;

      const photoTex = customConfig?.imageData ? createDataUrlTexture(customConfig.imageData) : null;
      const photoMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        map: photoTex,
        roughness: 0.58,
        metalness: 0.05,
        side: THREE.DoubleSide,
      });
      photoMat.userData.isCustomPhoto = true;

      if (shape === 'rug') {
        const rug = shadow(
          new THREE.Mesh(
            new THREE.BoxGeometry(w, 0.028, d),
            [primaryMat, primaryMat, photoMat, primaryMat, primaryMat, primaryMat]
          ),
          false,
          true
        );
        rug.position.y = 0.015;
        group.add(rug);
      } else if (shape === 'frame') {
        const frame = shadow(new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.06), woodMat));
        frame.position.y = 1.65;
        const canvas = new THREE.Mesh(new THREE.PlaneGeometry(w, h), photoMat);
        canvas.position.set(0, 1.65, 0.036);
        const canvasBack = new THREE.Mesh(new THREE.PlaneGeometry(w, h), photoMat);
        canvasBack.rotation.y = Math.PI;
        canvasBack.position.set(0, 1.65, -0.036);
        group.add(frame, canvas, canvasBack);
      } else if (shape === 'cutout') {
        // Upright 3D photo standee with subtle wooden base plinth
        const baseR = Math.max(0.24, Math.min(w, 0.85) * 0.45);
        const base = shadow(new THREE.Mesh(new THREE.CylinderGeometry(baseR * 0.9, baseR, 0.045, 18), primaryMat));
        base.position.y = 0.022;
        const panel = shadow(
          new THREE.Mesh(
            new THREE.BoxGeometry(w, h, 0.06),
            [primaryMat, primaryMat, primaryMat, primaryMat, photoMat, photoMat]
          )
        );
        panel.position.y = h / 2 + 0.045;
        group.add(base, panel);
      } else {
        // Full 3D furniture volume with real photo on all sides + subtle plinth feet
        const plinth = shadow(new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 0.06, d * 0.92), darkWoodMat));
        plinth.position.y = 0.03;
        const vol = shadow(
          new THREE.Mesh(
            new THREE.BoxGeometry(w, Math.max(0.15, h - 0.06), d),
            [photoMat, photoMat, photoMat, primaryMat, photoMat, photoMat]
          )
        );
        vol.position.y = 0.06 + Math.max(0.15, h - 0.06) / 2;
        group.add(plinth, vol);
      }
      break;
    }

    case 'custom_wall': {
      // User-placeable Build Mode Partition Wall (Cloison)
      const wall = shadow(new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.6, 0.22), primaryMat));
      wall.position.y = 1.3;
      group.add(wall);
      break;
    }

    case 'car': {
      // Compact hatchback car (matching the parked Clio/Rio in photo f65b4eba!)
      const body = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 3.85), primaryMat));
      body.position.y = 0.58;
      const cabin = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.56, 2.0), primaryMat));
      cabin.position.set(0, 1.15, -0.15);
      const glassMat = new THREE.MeshStandardMaterial({ color: '#1b2632', roughness: 0.15, metalness: 0.6 });
      const wind = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.44, 1.82), glassMat);
      wind.position.set(0, 1.14, -0.15);
      const wheelMat = makeMat('#1f1f1f', 0.9);
      [[-0.86, 1.2], [0.86, 1.2], [-0.86, -1.2], [0.86, -1.2]].forEach(([wx, wz]) => {
        const w = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14), wheelMat));
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.32, wz);
        group.add(w);
      });
      group.add(body, cabin, wind);
      break;
    }

    default: {
      const box = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), primaryMat));
      box.position.y = 0.4;
      group.add(box);
    }
  }

  return group;
}

export function updateFurnitureColor(group, colorHex) {
  group.userData.primaryColor = colorHex;
  group.traverse((child) => {
    if (!child.isMesh || !child.material) return;
    if (child.material.userData?.isPrimary) {
      child.material.color.set(colorHex);
    } else if (child.material.userData?.isMergoum) {
      child.material.map = getMergoumRugTexture(colorHex);
      child.material.needsUpdate = true;
    }
  });
}

export function applyCustomArtImage(group, dataUrl) {
  group.userData.customImage = dataUrl;
  const loader = new THREE.TextureLoader();
  loader.load(dataUrl, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    group.traverse((child) => {
      if (child.userData?.isDefaultArtAccent) {
        child.visible = false;
      }
      if (child.isMesh && child.material?.userData?.isArtCanvas) {
        child.material.map = tex;
        child.material.color.set('#ffffff');
        child.material.needsUpdate = true;
      }
    });
  });
}
