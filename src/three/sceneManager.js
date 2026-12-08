import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildBorjArchitecture, ROOM_DEFINITIONS } from './borjBuilder.js';
import { createFurnitureMesh, updateFurnitureColor, applyCustomArtImage } from './furnitureCatalog.js';

const FLOOR_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.08);
const EXTERIOR_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

// Wall colliders (axis-aligned bounding boxes) with doorways left open so the character walks smoothly through every room!
const WALL_COLLIDERS = [
  // Outer compound bounds
  { x1: 7.32, x2: 7.7, z1: -8.4, z2: 10.4 },   // East perimeter
  { x1: -2.4, x2: 7.6, z1: 10.0, z2: 10.45 },  // South garden wall
  { x1: -2.4, x2: -2.0, z1: 2.6, z2: 10.4 },   // West garden wall
  { x1: -0.4, x2: 3.6, z1: -8.4, z2: -8.0 },   // North perimeter left of gate

  // Teal Room (Bit El Khazna) x: -6.8..-4.2, z: -6.2..-2.8 (door on south z=-2.8, x: -5.95..-5.0)
  { x1: -7.0, x2: -4.0, z1: -6.4, z2: -6.0 },  // North
  { x1: -7.0, x2: -6.6, z1: -6.4, z2: 1.0 },   // West (Teal + Salon)
  { x1: -4.4, x2: -4.0, z1: -7.1, z2: -2.65 }, // East (Teal/Bed divider)
  { x1: -6.9, x2: -5.98, z1: -3.0, z2: -2.6 }, // Teal South left of door
  { x1: -4.98, x2: -4.1, z1: -3.0, z2: -2.6 }, // Teal South right of door

  // Bedroom (Bit Ennoum) x: -4.2..-0.2, z: -7.0..-2.8 (door on south z=-2.8, x: -2.75..-1.65)
  { x1: -4.4, x2: 0.0, z1: -7.2, z2: -6.8 },   // North
  { x1: -0.4, x2: 0.0, z1: -7.1, z2: -2.65 },  // East
  { x1: -4.2, x2: -2.78, z1: -3.0, z2: -2.6 }, // South left of door
  { x1: -1.62, x2: 4.4, z1: -3.0, z2: -2.6 },  // South right of door + Hall North Right

  // Salon (Bit Essala) x: -6.8..-3.2, z: -2.8..0.8 (door east x=-3.2, z:-1.7..-0.35; solid south wall z=0.8)
  { x1: -3.4, x2: -3.0, z1: -2.9, z2: -1.72 }, // Salon East top
  { x1: -3.4, x2: -3.0, z1: -0.32, z2: 1.22 }, // Salon East bottom + Hammam top
  { x1: -6.9, x2: -3.1, z1: 0.62, z2: 0.98 },  // Salon South (solid wall, no door)

  // Hammam & SDB x: -5.6..-3.2, z: 0.8..3.4 (door east x=-3.2, z:1.25..2.2)
  { x1: -5.8, x2: -5.4, z1: 0.7, z2: 3.55 },   // West
  { x1: -5.8, x2: -3.0, z1: 3.22, z2: 3.58 },  // South
  { x1: -3.4, x2: -3.0, z1: 2.22, z2: 3.5 },   // East bottom of door

  // Big Hall (Wast Eddar) East wall x=4.2, z:-2.8..2.6 (door z:-2.35..-1.17)
  { x1: 4.02, x2: 4.38, z1: -2.9, z2: -2.38 }, // East north of main door
  { x1: 4.02, x2: 4.38, z1: -1.14, z2: 2.78 }, // East south of main door

  // Big Hall South wall z=2.6, x:-3.2..4.2 (wide garden door x: 1.5..2.85)
  { x1: -3.3, x2: 1.48, z1: 2.42, z2: 2.78 },  // South left of garden door
  { x1: 2.88, x2: 4.38, z1: 2.42, z2: 2.78 },  // South right of garden door

  // Ses partition wall inside Hall (x: -3.05..0.35, z: 0.85)
  { x1: -3.1, x2: 0.38, z1: 0.7, z2: 1.0 },
];

function getRoomAt(x, z) {
  if (x >= -6.8 && x <= -4.2 && z >= -6.2 && z <= -2.8) return 'Bit El Khazna (Chambre Menthe)';
  if (x >= -4.2 && x <= -0.2 && z >= -7.0 && z <= -2.8) return 'Bit Ennoum (Chambre Nord)';
  if (x >= -6.8 && x <= -3.2 && z >= -2.8 && z <= 0.8) return 'Bit Essala (Pièce Ouest)';
  if (x >= -5.6 && x <= -3.2 && z >= 0.8 && z <= 3.4) return 'Hammam & SDB';
  if (x >= -3.2 && x <= 4.2 && z >= -2.8 && z <= 2.6) return 'Wast Eddar (Grand Salon & Koujina)';
  return 'Jarda & Sahn (Cour)';
}

function collidesWithWall(x, z, r = 0.28) {
  for (let i = 0; i < WALL_COLLIDERS.length; i++) {
    const b = WALL_COLLIDERS[i];
    if (x + r > b.x1 && x - r < b.x2 && z + r > b.z1 && z - r < b.z2) {
      return true;
    }
  }
  return false;
}

function createCharacterAvatar() {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: '#e2b591', roughness: 0.7 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: '#2b6a7a', roughness: 0.8 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#2c3540', roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#221c18', roughness: 0.9 });

  // Legs (animated while walking)
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.76, 8), pantsMat);
  legL.position.set(-0.11, 0.38, 0);
  legL.castShadow = true;
  const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.76, 8), pantsMat);
  legR.position.set(0.11, 0.38, 0);
  legR.castShadow = true;

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.22), shirtMat);
  torso.position.set(0, 1.04, 0);
  torso.castShadow = true;

  // Arms
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.52, 8), shirtMat);
  armL.position.set(-0.27, 1.02, 0);
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.52, 8), shirtMat);
  armR.position.set(0.27, 1.02, 0);

  // Head + Hair
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 14), skinMat);
  head.position.set(0, 1.48, 0);
  head.castShadow = true;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.156, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
  hair.position.set(0, 1.5, 0);

  group.add(legL, legR, torso, armL, armR, head, hair);
  group.userData = { legL, legR, armL, armR };
  return group;
}

function isInsideHouse(x, z) {
  const inTeal = x >= -6.8 && x <= -4.2 && z >= -6.2 && z <= -2.8;
  const inBed = x >= -4.2 && x <= -0.2 && z >= -7.0 && z <= -2.8;
  const inSalon = x >= -6.8 && x <= -3.2 && z >= -2.8 && z <= 0.8;
  const inKitchen = x >= -5.6 && x <= -2.6 && z >= 0.8 && z <= 3.4;
  const inHall = x >= -3.2 && x <= 4.2 && z >= -2.8 && z <= 2.6;
  return inTeal || inBed || inSalon || inKitchen || inHall;
}

export class BorjSceneManager {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#dfe8f0');
    this.scene.fog = new THREE.Fog('#dfe8f0', 26, 68);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 140);
    this.camera.position.set(11.5, 13.5, 14.5);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true, // Enables PNG screenshot export
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    // OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.03;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 36;
    this.controls.target.set(-0.2, 0.8, 0.5);

    // Lights
    this.hemiLight = new THREE.HemisphereLight('#ffffff', '#c2b29b', 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#fff6e5', 1.65);
    this.sunLight.position.set(-14, 22, 12);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 55;
    const d = 16;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0004;
    this.scene.add(this.sunLight);

    // Subtle fill light
    this.fillLight = new THREE.DirectionalLight('#cde0ff', 0.32);
    this.fillLight.position.set(12, 10, -14);
    this.scene.add(this.fillLight);

    // Build the Borj Architecture
    this.borj = buildBorjArchitecture();
    this.scene.add(this.borj.root);

    // Furniture container
    this.furnitureGroup = new THREE.Group();
    this.furnitureGroup.name = 'FurnitureGroup';
    this.scene.add(this.furnitureGroup);

    // Selection highlight ring
    this.selectionRing = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 0.78, 32),
      new THREE.MeshBasicMaterial({
        color: '#f59e0b',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      })
    );
    this.selectionRing.rotation.x = -Math.PI / 2;
    this.selectionRing.visible = false;
    this.scene.add(this.selectionRing);

    // State
    this.placedItems = new Map(); // id -> { id, type, mesh, color, scale }
    this.nextId = 1;
    this.selectedId = null;
    this.placingType = null;
    this.ghostMesh = null;
    this.snapToGrid = true;
    this.isDragging = false;
    this.dragOffset = new THREE.Vector3();

    // Camera animation state
    this.camAnim = null;

    // Walk mode state (First-Person & 3rd-Person Character!)
    this.walkMode = false;
    this.thirdPerson = false;
    this.walkKeys = {};
    this.walkYaw = 0;
    this.walkPitch = 0;
    this.walkPos = new THREE.Vector3(2.0, 0.08, 1.3);
    this.walkVel = new THREE.Vector3();
    this.walkBobPhase = 0;
    this.currentEyeHeight = 1.62;
    this.isCrouching = false;
    this.flashlightOn = false;
    this.isWalkLooking = false;
    this.isPointerLocked = false;
    this.lastPointer = { x: 0, y: 0 };
    this.joystickVec = { x: 0, y: 0 }; // Mobile virtual joystick (-1..1)
    this.lookingAtInteractive = null;
    this._lastFrameTime = performance.now();
    this._lastTelemetry = 0;

    // Stylized Character Avatar (visible in 3rd-person mode, casts shadow!)
    this.character = createCharacterAvatar();
    this.character.visible = false;
    this.scene.add(this.character);

    // Character Flashlight (toggleable with F in Walk Mode!)
    this.flashlight = new THREE.SpotLight('#fff4dd', 0, 14, Math.PI / 5.5, 0.45, 1.4);
    this.flashlightTarget = new THREE.Object3D();
    this.scene.add(this.flashlight);
    this.scene.add(this.flashlightTarget);
    this.flashlight.target = this.flashlightTarget;

    // Raycasting helpers
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    // Bind events
    this._bindEvents();
    this._animate();
  }

  _bindEvents() {
    const dom = this.renderer.domElement;
    this._onResize = () => {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener('resize', this._onResize);

    this._onPointerMove = (e) => this._handlePointerMove(e);
    this._onPointerDown = (e) => this._handlePointerDown(e);
    this._onPointerUp = () => this._handlePointerUp();
    this._onKeyDown = (e) => this._handleKeyDown(e);
    this._onKeyUp = (e) => {
      this.walkKeys[e.code] = false;
    };

    dom.addEventListener('pointermove', this._onPointerMove);
    dom.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);

    this._onPointerLockChange = () => {
      this.isPointerLocked = document.pointerLockElement === dom;
      this.callbacks.onPointerLockChanged?.(this.isPointerLocked);
    };
    document.addEventListener('pointerlockchange', this._onPointerLockChange);
  }

  _updatePointer(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  _raycastFloor() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(FLOOR_PLANE, hit)) return null;
    if (!isInsideHouse(hit.x, hit.z)) {
      this.raycaster.ray.intersectPlane(EXTERIOR_PLANE, hit);
    }
    // Clamp within compound bounds
    hit.x = THREE.MathUtils.clamp(hit.x, -7.1, 7.1);
    hit.z = THREE.MathUtils.clamp(hit.z, -9.5, 9.2);
    if (this.snapToGrid) {
      hit.x = Math.round(hit.x * 4) / 4;
      hit.z = Math.round(hit.z * 4) / 4;
    }
    hit.y = isInsideHouse(hit.x, hit.z) ? 0.08 : 0.01;
    return hit;
  }

  _findFurnitureRoot(obj) {
    let cur = obj;
    while (cur) {
      if (cur.userData && cur.userData.instanceId) return cur;
      cur = cur.parent;
    }
    return null;
  }

  _handlePointerMove(e) {
    if (this.walkMode) {
      if (this.isPointerLocked) {
        this.walkYaw -= e.movementX * 0.0024;
        this.walkPitch = THREE.MathUtils.clamp(this.walkPitch - e.movementY * 0.0024, -1.2, 1.2);
      } else if (this.isWalkLooking) {
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.walkYaw -= dx * 0.0042;
        this.walkPitch = THREE.MathUtils.clamp(this.walkPitch - dy * 0.0042, -1.2, 1.2);
        this.lastPointer = { x: e.clientX, y: e.clientY };
      }
      return;
    }

    this._updatePointer(e);

    if (this.placingType && this.ghostMesh) {
      const pt = this._raycastFloor();
      if (pt) {
        this.ghostMesh.position.copy(pt);
        this.ghostMesh.visible = true;
      }
      return;
    }

    if (this.isDragging && this.selectedId) {
      const pt = this._raycastFloor();
      const entry = this.placedItems.get(this.selectedId);
      if (pt && entry) {
        let nx = THREE.MathUtils.clamp(pt.x + this.dragOffset.x, -7.1, 7.1);
        let nz = THREE.MathUtils.clamp(pt.z + this.dragOffset.z, -9.5, 9.2);
        if (this.snapToGrid) {
          nx = Math.round(nx * 4) / 4;
          nz = Math.round(nz * 4) / 4;
        }
        const ny = isInsideHouse(nx, nz) ? 0.08 : 0.01;
        entry.mesh.position.set(nx, ny, nz);
        this._updateSelectionRing();
      }
    }
  }

  _handlePointerDown(e) {
    if (e.button !== 0) return;

    if (this.walkMode) {
      // If pointer is already locked and user clicks while looking at a door/gate/khzana, toggle it directly!
      if (this.isPointerLocked && this.lookingAtInteractive) {
        this.interactWithLookedDoor();
        return;
      }
      this.isWalkLooking = true;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      const isTouch = e.pointerType === 'touch';
      if (!isTouch && !this.isPointerLocked && this.renderer.domElement.requestPointerLock) {
        this.renderer.domElement.requestPointerLock();
      }
      return;
    }

    this._updatePointer(e);

    // 1. If placing new furniture
    if (this.placingType && this.ghostMesh) {
      const pt = this._raycastFloor();
      if (pt) {
        const added = this.addFurniture({
          type: this.placingType,
          x: pt.x,
          z: pt.z,
          rotY: this.ghostMesh.rotation.y,
          scale: 1.0,
          customConfig: this.placingCustomConfig,
        });
        this.selectItem(added.id);
        this.cancelPlacement();
        this.callbacks.onItemsChanged?.();
      }
      return;
    }

    // 2. Otherwise check if clicking an existing furniture piece
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.furnitureGroup.children, true);
    if (hits.length > 0) {
      const root = this._findFurnitureRoot(hits[0].object);
      if (root) {
        const id = root.userData.instanceId;
        this.selectItem(id);
        const floorPt = this._raycastFloor();
        if (floorPt) {
          this.dragOffset.set(root.position.x - floorPt.x, 0, root.position.z - floorPt.z);
          this.isDragging = true;
          this.controls.enabled = false;
        }
        return;
      }
    }

    // 3. Check if clicking an interactive door / gate / khzana!
    const archHits = this.raycaster.intersectObjects(this.borj.root.children, true);
    if (archHits.length > 0 && archHits[0].object?.userData?.interactiveId) {
      const id = archHits[0].object.userData.interactiveId;
      const isOpen = this.borj.toggleInteractive(id);
      const label =
        id === 'gate'
          ? 'Portail Bleu'
          : id === 'mainDoor'
          ? 'Porte Verte'
          : id === 'gardenDoor'
          ? 'Porte Jarda'
          : 'Khzana';
      this.callbacks.onInteractiveToggled?.(label, isOpen);
      return;
    }

    // Clicked empty space -> deselect
    if (this.selectedId) {
      this.selectItem(null);
    }
  }

  _handlePointerUp() {
    if (this.walkMode) {
      this.isWalkLooking = false;
      return;
    }
    if (this.isDragging) {
      this.isDragging = false;
      this.controls.enabled = true;
      this.callbacks.onItemsChanged?.();
    }
  }

  _handleKeyDown(e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (this.walkMode) {
      this.walkKeys[e.code] = true;
      if (e.code === 'KeyV') {
        this.setThirdPerson(!this.thirdPerson);
      } else if (e.code === 'KeyF') {
        this.toggleFlashlight();
      } else if (e.code === 'KeyE') {
        this.interactWithLookedDoor();
      } else if (e.code === 'KeyC') {
        this.isCrouching = !this.isCrouching;
      } else if (e.code === 'Escape' && !this.isPointerLocked) {
        this.setWalkMode(false);
        this.callbacks.onWalkModeChanged?.(false);
      }
      return;
    }

    if (e.code === 'Escape') {
      if (this.placingType) this.cancelPlacement();
      else if (this.selectedId) this.selectItem(null);
    } else if (e.code === 'KeyR') {
      if (this.placingType && this.ghostMesh) {
        this.ghostMesh.rotation.y += Math.PI / 4;
      } else if (this.selectedId) {
        this.rotateSelected(Math.PI / 4);
      }
    } else if (e.code === 'Delete' || e.code === 'Backspace') {
      if (this.selectedId) {
        this.deleteSelected();
      }
    }
  }

  // --- FURNITURE MANAGEMENT ---
  startPlacement(typeId, customConfig = null) {
    this.cancelPlacement();
    this.selectItem(null);
    this.placingType = typeId;
    this.placingCustomConfig = customConfig;
    const ghost = createFurnitureMesh(typeId, customConfig?.color, customConfig);
    ghost.traverse((c) => {
      if (c.isMesh && c.material) {
        if (Array.isArray(c.material)) {
          c.material = c.material.map((m) => {
            const cl = m.clone();
            cl.transparent = true;
            cl.opacity = 0.62;
            return cl;
          });
        } else {
          c.material = c.material.clone();
          c.material.transparent = true;
          c.material.opacity = 0.62;
        }
      }
    });
    // Position ghost immediately at current camera target so mobile users see it right away!
    const gx = THREE.MathUtils.clamp(this.controls.target.x, -6.5, 6.5);
    const gz = THREE.MathUtils.clamp(this.controls.target.z, -7.5, 8.5);
    ghost.position.set(gx, isInsideHouse(gx, gz) ? 0.08 : 0.01, gz);
    ghost.visible = true;
    this.ghostMesh = ghost;
    this.scene.add(ghost);
    this.callbacks.onPlacementChanged?.(typeId, customConfig);
  }

  rotateGhost(deltaRad = Math.PI / 4) {
    if (this.ghostMesh) {
      this.ghostMesh.rotation.y += deltaRad;
    }
  }

  confirmPlacementAtGhost() {
    if (!this.placingType || !this.ghostMesh) return;
    const pt = this.ghostMesh.position;
    const added = this.addFurniture({
      type: this.placingType,
      x: pt.x,
      z: pt.z,
      rotY: this.ghostMesh.rotation.y,
      scale: 1.0,
      customConfig: this.placingCustomConfig,
    });
    this.selectItem(added.id);
    this.cancelPlacement();
    this.callbacks.onItemsChanged?.();
  }

  cancelPlacement() {
    if (this.ghostMesh) {
      this.scene.remove(this.ghostMesh);
      this.ghostMesh = null;
    }
    this.placingType = null;
    this.placingCustomConfig = null;
    this.callbacks.onPlacementChanged?.(null, null);
  }

  addFurniture({ type, x = 0, z = 0, rotY = 0, scale = 1.0, color, customImage, customConfig }) {
    const id = `item_${this.nextId++}`;
    const mesh = createFurnitureMesh(type, color, customConfig);
    if (customImage) {
      applyCustomArtImage(mesh, customImage);
    }
    mesh.userData.instanceId = id;
    const y = isInsideHouse(x, z) ? 0.08 : 0.01;
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    mesh.scale.setScalar(scale);
    this.furnitureGroup.add(mesh);

    const entry = {
      id,
      type,
      mesh,
      color: mesh.userData.primaryColor,
      scale,
      customImage: customImage || null,
      customConfig: customConfig || null,
    };
    this.placedItems.set(id, entry);
    return entry;
  }

  selectItem(id) {
    this.selectedId = id;
    this._updateSelectionRing();
    const entry = id ? this.placedItems.get(id) : null;
    this.callbacks.onSelectionChanged?.(
      entry
        ? {
            id: entry.id,
            type: entry.type,
            color: entry.color,
            scale: entry.scale,
            customConfig: entry.customConfig || null,
            rotDeg: Math.round(((entry.mesh.rotation.y * 180) / Math.PI) % 360),
          }
        : null
    );
  }

  _updateSelectionRing() {
    if (!this.selectedId || !this.placedItems.has(this.selectedId)) {
      this.selectionRing.visible = false;
      return;
    }
    const mesh = this.placedItems.get(this.selectedId).mesh;
    const box = new THREE.Box3().setFromObject(mesh);
    const size = new THREE.Vector3();
    box.getSize(size);
    const rad = Math.max(0.55, Math.max(size.x, size.z) * 0.62);
    this.selectionRing.scale.set(rad, rad, 1);
    this.selectionRing.position.set(mesh.position.x, mesh.position.y + 0.03, mesh.position.z);
    this.selectionRing.visible = true;
  }

  rotateSelected(deltaRad) {
    if (!this.selectedId) return;
    const entry = this.placedItems.get(this.selectedId);
    if (!entry) return;
    entry.mesh.rotation.y += deltaRad;
    this.selectItem(this.selectedId);
    this.callbacks.onItemsChanged?.();
  }

  setSelectedScale(scale) {
    if (!this.selectedId) return;
    const entry = this.placedItems.get(this.selectedId);
    if (!entry) return;
    entry.scale = scale;
    entry.mesh.scale.setScalar(scale);
    this._updateSelectionRing();
    this.selectItem(this.selectedId);
    this.callbacks.onItemsChanged?.();
  }

  setSelectedColor(colorHex) {
    if (!this.selectedId) return;
    const entry = this.placedItems.get(this.selectedId);
    if (!entry) return;
    entry.color = colorHex;
    updateFurnitureColor(entry.mesh, colorHex);
    this.selectItem(this.selectedId);
    this.callbacks.onItemsChanged?.();
  }

  setSelectedCustomImage(dataUrl) {
    if (!this.selectedId) return;
    const entry = this.placedItems.get(this.selectedId);
    if (!entry) return;
    entry.customImage = dataUrl;
    applyCustomArtImage(entry.mesh, dataUrl);
    this.callbacks.onItemsChanged?.();
  }

  duplicateSelected() {
    if (!this.selectedId) return;
    const entry = this.placedItems.get(this.selectedId);
    if (!entry) return;
    const copy = this.addFurniture({
      type: entry.type,
      x: THREE.MathUtils.clamp(entry.mesh.position.x + 0.65, -7, 7),
      z: THREE.MathUtils.clamp(entry.mesh.position.z + 0.65, -9, 9),
      rotY: entry.mesh.rotation.y,
      scale: entry.scale,
      color: entry.color,
      customImage: entry.customImage,
      customConfig: entry.customConfig,
    });
    this.selectItem(copy.id);
    this.callbacks.onItemsChanged?.();
  }

  deleteSelected() {
    if (!this.selectedId) return;
    const entry = this.placedItems.get(this.selectedId);
    if (!entry) return;
    this.furnitureGroup.remove(entry.mesh);
    this.placedItems.delete(this.selectedId);
    this.selectItem(null);
    this.callbacks.onItemsChanged?.();
  }

  clearAllFurniture() {
    this.placedItems.forEach((entry) => {
      this.furnitureGroup.remove(entry.mesh);
    });
    this.placedItems.clear();
    this.selectItem(null);
    this.callbacks.onItemsChanged?.();
  }

  serializeItems() {
    const list = [];
    this.placedItems.forEach((e) => {
      list.push({
        type: e.type,
        x: Number(e.mesh.position.x.toFixed(2)),
        z: Number(e.mesh.position.z.toFixed(2)),
        rotY: Number(e.mesh.rotation.y.toFixed(3)),
        scale: Number(e.scale.toFixed(2)),
        color: e.color,
        ...(e.customImage ? { customImage: e.customImage } : {}),
        ...(e.customConfig ? { customConfig: e.customConfig } : {}),
      });
    });
    return list;
  }

  loadItems(itemsArray = []) {
    this.clearAllFurniture();
    itemsArray.forEach((it) => this.addFurniture(it));
    this.callbacks.onItemsChanged?.();
  }

  // --- ENVIRONMENT, LIGHTING & CAMERA ---
  setTimeOfDay(mode) {
    if (mode === 'morning') {
      this.scene.background.set('#d8eaf5');
      this.scene.fog.color.set('#d8eaf5');
      this.sunLight.color.set('#fff1d6');
      this.sunLight.intensity = 1.5;
      this.sunLight.position.set(16, 15, 10);
      this.hemiLight.intensity = 0.78;
      this.borj.setNightGlow(0);
    } else if (mode === 'noon') {
      this.scene.background.set('#cfe4f7');
      this.scene.fog.color.set('#cfe4f7');
      this.sunLight.color.set('#ffffff');
      this.sunLight.intensity = 1.85;
      this.sunLight.position.set(-8, 25, 10);
      this.hemiLight.intensity = 0.85;
      this.borj.setNightGlow(0);
    } else if (mode === 'sunset') {
      this.scene.background.set('#e8b896');
      this.scene.fog.color.set('#e8b896');
      this.sunLight.color.set('#ff9d5c');
      this.sunLight.intensity = 1.45;
      this.sunLight.position.set(-20, 8, 6);
      this.hemiLight.intensity = 0.55;
      this.borj.setNightGlow(0.65);
    } else if (mode === 'night') {
      this.scene.background.set('#141c2b');
      this.scene.fog.color.set('#141c2b');
      this.sunLight.color.set('#5a7ba8');
      this.sunLight.intensity = 0.35;
      this.sunLight.position.set(-10, 18, -10);
      this.hemiLight.intensity = 0.22;
      this.borj.setNightGlow(1.0);
    }
  }

  flyToView(viewKey) {
    if (this.walkMode) {
      this.setWalkMode(false);
      this.callbacks.onWalkModeChanged?.(false);
    }
    let targetPos = new THREE.Vector3(11.5, 13.5, 14.5);
    let targetLook = new THREE.Vector3(-0.2, 0.8, 0.5);

    if (viewKey === 'overview') {
      targetPos.set(11.5, 13.5, 14.5);
      targetLook.set(-0.2, 0.8, 0.5);
    } else if (viewKey === 'plan') {
      targetPos.set(0.2, 24.5, 1.0);
      targetLook.set(0.2, 0.0, 1.0);
    } else if (ROOM_DEFINITIONS[viewKey]) {
      const r = ROOM_DEFINITIONS[viewKey];
      targetPos.set(...r.camera.pos);
      targetLook.set(...r.camera.target);
    }

    this.camAnim = {
      startPos: this.camera.position.clone(),
      endPos: targetPos,
      startLook: this.controls.target.clone(),
      endLook: targetLook,
      progress: 0,
    };
  }

  setWalkMode(enabled) {
    this.walkMode = enabled;
    this.controls.enabled = !enabled;
    if (enabled) {
      this.cancelPlacement();
      this.selectItem(null);
      this.camAnim = null;
      this.isCrouching = false;
      // Spawn inside Wast Eddar (Grand Salon) looking across the Borj!
      this.walkPos.set(2.0, 0.08, 1.3);
      this.walkYaw = 0.65;
      this.walkPitch = -0.02;
      this.character.visible = this.thirdPerson;
      this.borj.setRoofMode('full');
      this._emitWalkTelemetry(true);
    } else {
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock?.();
      }
      this.character.visible = false;
      this.flashlight.intensity = 0;
      this.flashlightOn = false;
      this.borj.setRoofMode('cutaway');
      this.flyToView('overview');
    }
  }

  setThirdPerson(enabled) {
    this.thirdPerson = enabled;
    if (this.walkMode) {
      this.character.visible = enabled;
    }
    this.callbacks.onThirdPersonChanged?.(enabled);
  }

  toggleFlashlight() {
    this.flashlightOn = !this.flashlightOn;
    this.flashlight.intensity = this.flashlightOn ? 4.5 : 0;
    this.callbacks.onFlashlightChanged?.(this.flashlightOn);
  }

  teleportCharacter(roomId) {
    const spawns = {
      courtyard: { x: 5.4, z: 4.5, yaw: 0.7 },
      hall: { x: 2.0, z: 1.3, yaw: 0.65 },
      bedroom: { x: -2.2, z: -3.5, yaw: 0.0 },
      tealRoom: { x: -5.5, z: -3.5, yaw: 0.0 },
      salon: { x: -4.8, z: -0.9, yaw: -1.55 },
      kitchen: { x: -4.4, z: 1.8, yaw: 3.14 },
    };
    const sp = spawns[roomId] || spawns.hall;
    this.walkPos.set(sp.x, isInsideHouse(sp.x, sp.z) ? 0.08 : 0.0, sp.z);
    this.walkYaw = sp.yaw;
    this.walkPitch = -0.02;
    this._emitWalkTelemetry(true);
  }

  setJoystickInput(x, y) {
    this.joystickVec.x = x;
    this.joystickVec.y = y;
  }

  _getInteractiveLabel(id) {
    if (id === 'gate') return 'Portail Bleu';
    if (id === 'mainDoor') return 'Porte Verte';
    if (id === 'gardenDoor') return 'Porte Jarda';
    return 'Khzana';
  }

  interactWithLookedDoor() {
    // 1. Prefer the exact door/gate/khzana under the 1st-person crosshair!
    if (this.lookingAtInteractive) {
      const { id, label } = this.lookingAtInteractive;
      const isOpen = this.borj.toggleInteractive(id);
      this.callbacks.onInteractiveToggled?.(label, isOpen);
      return true;
    }
    // 2. Fallback to nearest door within 3.8m
    const dGate = Math.hypot(this.walkPos.x - 5.28, this.walkPos.z + 8.2);
    const dDoor = Math.hypot(this.walkPos.x - 4.2, this.walkPos.z + 1.75);
    const dGarden = Math.hypot(this.walkPos.x - 2.18, this.walkPos.z - 2.6);
    const dKhzana = Math.hypot(this.walkPos.x - 4.02, this.walkPos.z + 0.35);
    const minD = Math.min(dGate, dDoor, dGarden, dKhzana);
    if (minD < 3.8) {
      const id =
        minD === dGate
          ? 'gate'
          : minD === dDoor
          ? 'mainDoor'
          : minD === dGarden
          ? 'gardenDoor'
          : 'khzana';
      const isOpen = this.borj.toggleInteractive(id);
      this.callbacks.onInteractiveToggled?.(this._getInteractiveLabel(id), isOpen);
      return true;
    }
    return false;
  }

  _updateLookTarget() {
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    const hits = this.raycaster.intersectObjects(this.borj.root.children, true);
    let found = null;
    if (hits.length > 0 && hits[0].distance <= 4.2 && hits[0].object?.userData?.interactiveId) {
      const id = hits[0].object.userData.interactiveId;
      found = { id, label: this._getInteractiveLabel(id) };
    }
    const prevId = this.lookingAtInteractive?.id || null;
    const nextId = found?.id || null;
    this.lookingAtInteractive = found;
    if (prevId !== nextId) {
      this.callbacks.onLookInteractiveChanged?.(found);
    }
  }

  _emitWalkTelemetry(force = false) {
    const now = performance.now();
    if (!force && now - this._lastTelemetry < 65) return;
    this._lastTelemetry = now;
    this.callbacks.onWalkTelemetry?.({
      x: this.walkPos.x,
      z: this.walkPos.z,
      yaw: this.walkYaw,
      room: getRoomAt(this.walkPos.x, this.walkPos.z),
    });
  }

  captureScreenshot() {
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/png');
  }

  // Capture an exact same-camera "Avant (Borj Brut)" snapshot for the Split-Screen Before/After Slider!
  captureBeforeRawSnapshot(currentRooms, currentRaw) {
    const prevRing = this.selectionRing.visible;
    const prevFurn = this.furnitureGroup.visible;
    this.selectionRing.visible = false;
    this.furnitureGroup.visible = false;

    const rawRooms = {
      salon: { wall: '#ebe7de', floor: 'concrete' },
      hall: { wall: '#ebe7de', floor: 'concrete' },
      bedroom: { wall: '#ebe7de', floor: 'concrete' },
      tealRoom: { wall: '#a8cbc4', floor: 'concrete' },
      kitchen: { wall: '#e5e1d8', floor: 'concrete' },
      courtyard: { wall: '#d8d2c6', floor: 'concrete' },
    };
    Object.entries(rawRooms).forEach(([id, cfg]) => {
      this.borj.setRoomWall(id, cfg.wall, true);
      this.borj.setRoomFloor(id, cfg.floor);
    });

    this.renderer.render(this.scene, this.camera);
    const dataUrl = this.renderer.domElement.toDataURL('image/png');

    // Immediately restore user's current renovated state!
    Object.entries(currentRooms).forEach(([id, cfg]) => {
      this.borj.setRoomWall(id, cfg.wall, currentRaw);
      this.borj.setRoomFloor(id, cfg.floor);
    });
    this.furnitureGroup.visible = prevFurn;
    this.selectionRing.visible = prevRing;
    this.renderer.render(this.scene, this.camera);
    return dataUrl;
  }

  _animate() {
    this._raf = requestAnimationFrame(() => this._animate());
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this._lastFrameTime) / 1000));
    this._lastFrameTime = now;
    this.borj.updateAnimations();

    if (this.camAnim) {
      this.camAnim.progress = Math.min(1, this.camAnim.progress + 0.045);
      const t = 1 - Math.pow(1 - this.camAnim.progress, 3);
      this.camera.position.lerpVectors(this.camAnim.startPos, this.camAnim.endPos, t);
      this.controls.target.lerpVectors(this.camAnim.startLook, this.camAnim.endLook, t);
      if (this.camAnim.progress >= 1) this.camAnim = null;
    }

    if (this.walkMode) {
      const sprinting = this.walkKeys.ShiftLeft || this.walkKeys.ShiftRight;
      const maxSpeed = this.isCrouching ? 2.1 : sprinting ? 5.6 : 3.5; // meters per second
      const forward = new THREE.Vector3(-Math.sin(this.walkYaw), 0, -Math.cos(this.walkYaw));
      const right = new THREE.Vector3(Math.cos(this.walkYaw), 0, -Math.sin(this.walkYaw));

      // Support BOTH QWERTY (WASD), AZERTY (ZQSD), Arrow keys, AND Mobile Virtual Joystick!
      const inputDir = new THREE.Vector3();
      if (this.walkKeys.KeyW || this.walkKeys.KeyZ || this.walkKeys.ArrowUp) inputDir.add(forward);
      if (this.walkKeys.KeyS || this.walkKeys.ArrowDown) inputDir.sub(forward);
      if (this.walkKeys.KeyA || this.walkKeys.KeyQ || this.walkKeys.ArrowLeft) inputDir.sub(right);
      if (this.walkKeys.KeyD || this.walkKeys.ArrowRight) inputDir.add(right);

      if (Math.abs(this.joystickVec.y) > 0.05 || Math.abs(this.joystickVec.x) > 0.05) {
        inputDir.addScaledVector(forward, -this.joystickVec.y);
        inputDir.addScaledVector(right, this.joystickVec.x);
      }

      const targetVel = new THREE.Vector3();
      if (inputDir.lengthSq() > 0.001) {
        inputDir.normalize();
        targetVel.copy(inputDir).multiplyScalar(maxSpeed);
      }

      // Smooth acceleration & friction damping for natural character movement
      const accel = inputDir.lengthSq() > 0.001 ? 12.0 : 10.0;
      const blend = 1 - Math.exp(-accel * dt);
      this.walkVel.lerp(targetVel, blend);

      const speedNow = this.walkVel.length();
      const isMoving = speedNow > 0.12;
      if (speedNow > 0.01) {
        const stepX = this.walkVel.x * dt;
        const stepZ = this.walkVel.z * dt;
        const nextX = THREE.MathUtils.clamp(this.walkPos.x + stepX, -6.9, 7.15);
        if (!collidesWithWall(nextX, this.walkPos.z)) {
          this.walkPos.x = nextX;
        } else {
          this.walkVel.x = 0;
        }
        const nextZ = THREE.MathUtils.clamp(this.walkPos.z + stepZ, -7.9, 9.8);
        if (!collidesWithWall(this.walkPos.x, nextZ)) {
          this.walkPos.z = nextZ;
        } else {
          this.walkVel.z = 0;
        }
        this.walkPos.y = isInsideHouse(this.walkPos.x, this.walkPos.z) ? 0.08 : 0.0;
        this.walkBobPhase += speedNow * dt * 2.75;
      }

      // Update Character Avatar position & smooth walking limbs animation
      this.character.position.copy(this.walkPos);
      this.character.rotation.y = this.walkYaw + Math.PI;
      const swingAmt = Math.min(1, speedNow / 3.5) * 0.48;
      const swing = Math.sin(this.walkBobPhase) * swingAmt;
      this.character.userData.legL.rotation.x = swing;
      this.character.userData.legR.rotation.x = -swing;
      this.character.userData.armL.rotation.x = -swing * 0.7;
      this.character.userData.armR.rotation.x = swing * 0.7;

      // Smooth crouch transition + gentle head-bob
      const targetEyeH = this.isCrouching ? 1.08 : 1.62;
      this.currentEyeHeight += (targetEyeH - this.currentEyeHeight) * (1 - Math.exp(-10 * dt));
      const bob = isMoving ? Math.sin(this.walkBobPhase * 2) * 0.026 * Math.min(1, speedNow / 3.5) : 0;

      if (this.thirdPerson) {
        const backDir = new THREE.Vector3(Math.sin(this.walkYaw), 0, Math.cos(this.walkYaw));
        const camTarget = new THREE.Vector3(this.walkPos.x, this.walkPos.y + 1.45, this.walkPos.z);
        const camPos = camTarget.clone().addScaledVector(backDir, 2.35);
        camPos.y += 0.65 - this.walkPitch * 0.9;
        this.camera.position.lerp(camPos, 1 - Math.exp(-12 * dt));
        this.camera.lookAt(camTarget.x - backDir.x * 2, camTarget.y + this.walkPitch * 1.5, camTarget.z - backDir.z * 2);
      } else {
        this.camera.position.set(this.walkPos.x, this.walkPos.y + this.currentEyeHeight + bob, this.walkPos.z);
        const euler = new THREE.Euler(this.walkPitch, this.walkYaw, 0, 'YXZ');
        this.camera.quaternion.setFromEuler(euler);
      }

      if (this.flashlightOn) {
        this.flashlight.position.copy(this.camera.position);
        const lookDir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
        this.flashlightTarget.position.copy(this.camera.position).addScaledVector(lookDir, 6);
      }

      this._updateLookTarget();
      this._emitWalkTelemetry(false);
    } else {
      this.controls.update();
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    document.removeEventListener('pointerlockchange', this._onPointerLockChange);
    this.controls.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
