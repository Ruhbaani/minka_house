import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import tatamiUrl from './textures/tatami-pov.png';

const LIVING_ROOM = {
  width: 6.1,
  depth: 4.6,
  centerX: -3.95,
  centerZ: 2.7,
};
const BEDROOM = {
  westX: -7,
  eastX: -3.5,
  rearZ: -5,
};
const FINISHED_FLOOR_Y = 0.5;
const FLOOR_THICKNESS = 0.1;
const INTERIOR_WALL_HEIGHT = 2.8;
const INTERIOR_WALL_THICKNESS = 0.16;
const REAR_PARTITION_Z = 0.4;
const HALL_PARTITION_X = -0.9;
const EXTERIOR_WALL_THICKNESS = 0.2;

// Furniture parts use local coordinates measured from the finished floor.
function placeFurniture(parent, name, x, z, rotation = 0) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(x, FINISHED_FLOOR_Y, z);
  group.rotation.y = rotation;
  parent.add(group);
  return group;
}

function addPart(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addBox(parent, material, width, height, depth, x, y, z) {
  return addPart(parent, new THREE.BoxGeometry(width, height, depth), material, x, y, z);
}

function addCylinder(parent, material, topRadius, bottomRadius, height, x, y, z) {
  const geometry = new THREE.CylinderGeometry(topRadius, bottomRadius, height, 24);
  return addPart(parent, geometry, material, x, y, z);
}

function addTeaSeating(parent, materials) {
  const table = placeFurniture(parent, 'Low tea table', -4.05, 2.65);
  addBox(table, materials.wood, 1.65, 0.09, 0.90, 0, 0.325, 0);
  for (const x of [-0.67, 0.67]) {
    for (const z of [-0.30, 0.30]) {
      addBox(table, materials.trim, 0.12, 0.28, 0.12, x, 0.14, z);
    }
  }

  const cushionPositions = [[0, -0.89], [0, 0.89], [-1.26, 0], [1.26, 0]];
  for (const [index, [x, z]] of cushionPositions.entries()) {
    const cushion = addBox(parent, materials.cushion, 0.60, 0.10, 0.60,
      table.position.x + x, FINISHED_FLOOR_Y + 0.05, table.position.z + z);
    cushion.name = `Floor cushion ${index + 1}`;
  }
}

function addMediaCorner(parent, materials) {
  // The modeled fronts face local -Z. Rotate to face the living room from its rear wall.
  const cabinet = placeFurniture(parent, 'TV cabinet', -2.05, 0.79, Math.PI);
  addBox(cabinet, materials.wood, 1.65, 0.48, 0.46, 0, 0.24, 0.01);

  for (const x of [-0.53, 0, 0.53]) {
    addBox(cabinet, materials.darkWood, 0.50, 0.35, 0.02, x, 0.235, -0.23);
    addBox(cabinet, materials.hardware, 0.10, 0.014, 0.017, x, 0.345, -0.248);
  }

  const tv = new THREE.Group();
  tv.name = 'Television';
  tv.position.set(0, 0.48, 0);
  cabinet.add(tv);
  addBox(tv, materials.tvCase, 0.51, 0.025, 0.23, 0, 0.0125, 0);
  addBox(tv, materials.tvCase, 0.085, 0.05, 0.055, 0, 0.05, 0);
  addBox(tv, materials.tvCase, 1.24, 0.76, 0.065, 0, 0.455, 0);
  addBox(tv, materials.screen, 1.16, 0.68, 0.004, 0, 0.465, -0.0335);
}

function addStorageCloset(parent, materials) {
  const closet = placeFurniture(parent, 'Shoji storage closet', -2.05, 4.64);
  addBox(closet, materials.wood, 1.45, 1.90, 0.45, 0, 0.95, 0.015);

  for (const x of [-0.345, 0.345]) {
    addBox(closet, materials.darkWood, 0.667, 1.76, 0.03, x, 0.95, -0.225);
    addBox(closet, materials.paper, 0.573, 1.65, 0.01, x, 0.95, -0.239);
    for (const y of [0.55, 0.95, 1.35]) {
      addBox(closet, materials.trim, 0.573, 0.025, 0.012, x, y, -0.246);
    }
    const handleX = x - Math.sign(x) * 0.235;
    addBox(closet, materials.darkWood, 0.048, 0.12, 0.022, handleX, 0.98, -0.25);
  }
}

function addWallFrame(parent, material) {
  const frame = new THREE.Group();
  frame.name = 'Empty wooden wall frame';
  // Centered above the TV on the rear partition's room-facing side.
  frame.position.set(-2.05, 2.24, REAR_PARTITION_Z + INTERIOR_WALL_THICKNESS / 2 + 0.0175);
  parent.add(frame);
  for (const y of [-0.2425, 0.2425]) {
    addBox(frame, material, 0.72, 0.055, 0.035, 0, y, 0);
  }
  for (const x of [-0.3325, 0.3325]) {
    addBox(frame, material, 0.055, 0.43, 0.035, x, 0, 0);
  }
}

function addCornerPlant(parent, materials) {
  const plant = placeFurniture(parent, 'Potted corner plant', -6.52, 0.86);
  plant.scale.setScalar(0.85);
  addCylinder(plant, materials.pot, 0.185, 0.135, 0.28, 0, 0.14, 0);
  addCylinder(plant, materials.soil, 0.166, 0.166, 0.01, 0, 0.279, 0);
  const rim = addPart(plant, new THREE.TorusGeometry(0.175, 0.014, 10, 32),
    materials.pot, 0, 0.283, 0);
  rim.rotation.x = -Math.PI / 2;

  const stemBase = new THREE.Vector3(0, 0.28, 0);
  const leafGeometry = new THREE.SphereGeometry(1, 16, 10);
  const branches = [
    [-0.20, 0.54, 0.03], [0.21, 0.59, 0.06], [-0.13, 0.66, -0.17],
    [0.14, 0.72, -0.10], [-0.05, 0.80, 0.08], [0.09, 0.53, 0.20],
  ];

  for (const [index, [x, y, z]] of branches.entries()) {
    const tip = new THREE.Vector3(x, y, z);
    const stemDirection = tip.clone().sub(stemBase);
    const middle = stemBase.clone().addScaledVector(stemDirection, 0.5);
    const stem = addCylinder(plant, materials.stem, 0.006, 0.011, stemDirection.length(),
      middle.x, middle.y, middle.z);
    stem.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), stemDirection.normalize());

    const leaf = addPart(plant, leafGeometry, materials.leaves[index % materials.leaves.length], x, y, z);
    leaf.scale.set(0.061, 0.145, 0.021);
    leaf.rotation.set(z * 2, index * 0.85, -x * 4);
  }
}

function addFloorLantern(parent, materials, { x, z, scale, ringCount }) {
  const lantern = placeFurniture(parent, 'Paper floor lantern', x, z);
  lantern.scale.setScalar(scale);
  addCylinder(lantern, materials.trim, 0.16, 0.17, 0.08, 0, 0.04, 0);
  addCylinder(lantern, materials.lantern, 0.136, 0.153, 0.42, 0, 0.29, 0);
  addCylinder(lantern, materials.trim, 0.155, 0.155, 0.035, 0, 0.5125, 0);

  for (let index = 0; index < ringCount; index++) {
    const y = THREE.MathUtils.lerp(0.11, 0.47, index / (ringCount - 1));
    const radius = THREE.MathUtils.lerp(0.153, 0.136, (y - 0.08) / 0.42);
    const ring = addPart(lantern, new THREE.TorusGeometry(radius, 0.009, 8, 24),
      materials.trim, 0, y, 0);
    ring.rotation.x = -Math.PI / 2;
  }
}

function createSharedFurnitureMaterials() {
  return {
    wood: new THREE.MeshStandardMaterial({ color: 0x996b47, roughness: 0.72 }),
    trim: new THREE.MeshStandardMaterial({ color: 0x61432f, roughness: 0.76 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x443126, roughness: 0.78 }),
    paper: new THREE.MeshStandardMaterial({ color: 0xeadbbd, roughness: 0.96 }),
    lantern: new THREE.MeshStandardMaterial({
      color: 0xffdc9f,
      emissive: 0xffb458,
      emissiveIntensity: 0.35,
      roughness: 0.9,
    }),
  };
}

function createLivingRoomFurniture(sharedMaterials) {
  const furniture = new THREE.Group();
  furniture.name = 'Living room furniture';
  const materials = {
    ...sharedMaterials,
    cushion: new THREE.MeshStandardMaterial({ color: 0x566840, roughness: 1 }),
    hardware: new THREE.MeshStandardMaterial({ color: 0x927753, roughness: 0.38, metalness: 0.5 }),
    tvCase: new THREE.MeshStandardMaterial({ color: 0x151717, roughness: 0.60 }),
    screen: new THREE.MeshStandardMaterial({ color: 0x10171b, roughness: 0.32, metalness: 0.15 }),
    pot: new THREE.MeshStandardMaterial({ color: 0xa07960, roughness: 0.8 }),
    soil: new THREE.MeshStandardMaterial({ color: 0x30291e, roughness: 1 }),
    stem: new THREE.MeshStandardMaterial({ color: 0x5c6339, roughness: 0.88 }),
    leaves: [
      new THREE.MeshStandardMaterial({ color: 0x354c29, roughness: 0.75 }),
      new THREE.MeshStandardMaterial({ color: 0x597740, roughness: 0.75 }),
    ],
  };

  addTeaSeating(furniture, materials);
  addMediaCorner(furniture, materials);
  addStorageCloset(furniture, materials);
  addWallFrame(furniture, materials.trim);
  addCornerPlant(furniture, materials);
  addFloorLantern(furniture, materials, { x: -2.63, z: 3.77, scale: 0.70, ringCount: 4 });
  return furniture;
}

function addFuton(parent) {
  const futon = placeFurniture(parent, 'Bedroom futon', -4.29, -3.43);
  const linen = new THREE.MeshStandardMaterial({ color: 0xeee1c9, roughness: 1 });
  const green = new THREE.MeshStandardMaterial({ color: 0x687965, roughness: 1 });
  const ceramic = new THREE.MeshStandardMaterial({ color: 0xc9b3a0, roughness: 1 });
  const mattressHeight = 0.14;

  addBox(futon, linen, 1.28, mattressHeight, 2.14, 0, mattressHeight / 2, 0).name = 'Linen mattress';
  addBox(futon, green, 1.22, 0.07, 1.23, 0, mattressHeight + 0.07 / 2, 0.15).name = 'Blanket';
  addBox(futon, green, 1.22, 0.095, 0.22,
    0, mattressHeight + 0.095 / 2, 0.875).name = 'Folded blanket strip';
  addBox(futon, ceramic, 0.72, 0.115, 0.39, 0, mattressHeight + 0.115 / 2, -0.76).name = 'Pillow';
}

function addBedroomCloset(parent, materials) {
  // Local +X is the front and becomes world -Z after rotation.
  const closet = placeFurniture(parent, 'Bedroom shoji closet', -6.3, -0.4);
  addBox(closet, materials.wood, 0.416, 1.93, 1.10, -0.022, 0.965, 0).name = 'Wood carcass';

  for (const z of [-0.255, 0.255]) {
    addBox(closet, materials.darkWood, 0.025, 1.81, 0.50, 0.1985, 0.965, z);
    addBox(closet, materials.paper, 0.007, 1.70, 0.42, 0.2145, 0.965, z).name = 'Shoji paper panel';
    for (const y of [0.55, 0.965, 1.38]) {
      addBox(closet, materials.trim, 0.003, 0.022, 0.42, 0.2195, y, z);
    }
    addBox(closet, materials.darkWood, 0.012, 0.10, 0.034,
      0.224, 0.98, z - Math.sign(z) * 0.168);
  }
}

function createBedroomFurniture(materials) {
  const furniture = new THREE.Group();
  furniture.name = 'Bedroom furniture';
  addFuton(furniture);
  addBedroomCloset(furniture, materials);
  addFloorLantern(furniture, materials, { x: -5.14, z: -4.16, scale: 0.76, ringCount: 6 });
  return furniture;
}

function addSlidingDoorPartition(parent, materials, {
  name, x, z, rotation = 0, start, end, openingStart, openingEnd, openingHeight,
}) {
  const wall = placeFurniture(parent, name, x, z, rotation);
  const thickness = INTERIOR_WALL_THICKNESS;
  const openingWidth = openingEnd - openingStart;
  const openingCenter = (openingStart + openingEnd) / 2;
  const capHeight = 0.095;
  const plasterHeight = INTERIOR_WALL_HEIGHT - capHeight;
  const headerHeight = plasterHeight - openingHeight;

  const wallSections = [
    ['Wall before opening', start, openingStart, 0, plasterHeight],
    ['Wall after opening', openingEnd, end, 0, plasterHeight],
    ['Wall above opening', openingStart, openingEnd, openingHeight, headerHeight],
  ];
  for (const [section, left, right, bottom, height] of wallSections) {
    const panel = addBox(wall, materials.plaster, right - left, height, thickness,
      (left + right) / 2, bottom + height / 2, 0);
    panel.name = section;
  }

  for (const jambX of [openingStart - 0.03, openingEnd + 0.03]) {
    addBox(wall, materials.timber, 0.06, openingHeight, thickness + 0.030,
      jambX, openingHeight / 2, 0);
  }
  addBox(wall, materials.timber, end - start, capHeight, thickness + 0.012,
    (start + end) / 2, plasterHeight + capHeight / 2, 0);

  // The leaves sit on two parallel tracks beside the opening, clear of the doorway.
  const leafWidth = openingWidth / 2 - 0.018;
  const leafHeight = openingHeight - 0.055;
  const stile = 0.038;
  const parkingOverlap = 0.03;
  const parkingStart = openingEnd + 0.025;
  const trackEnd = parkingStart + leafWidth + parkingOverlap + 0.03;
  addBox(wall, materials.timber, trackEnd - openingStart, 0.065, 0.16,
    (openingStart + trackEnd) / 2, openingHeight + 0.0325, thickness / 2 + 0.079);

  for (const index of [0, 1]) {
    const leaf = new THREE.Group();
    leaf.name = `Parked shoji panel ${index + 1}`;
    leaf.position.set(parkingStart + leafWidth / 2 + index * parkingOverlap,
      0.02, thickness / 2 + 0.052 + index * 0.044);
    wall.add(leaf);

    addBox(leaf, materials.paper, leafWidth - 2 * stile, leafHeight - 2 * stile, 0.012,
      0, leafHeight / 2, 0);
    for (const side of [-1, 1]) {
      addBox(leaf, materials.timber, stile, leafHeight, 0.031,
        side * (leafWidth - stile) / 2, leafHeight / 2, 0);
      addBox(leaf, materials.timber, leafWidth - 2 * stile, stile, 0.031,
        0, leafHeight / 2 + side * (leafHeight - stile) / 2, 0);
    }
    addBox(leaf, materials.timber, 0.019, leafHeight - 2 * stile, 0.024,
      0, leafHeight / 2, 0);
    for (const fraction of [0.20, 0.40, 0.60, 0.80]) {
      addBox(leaf, materials.timber, leafWidth - 2 * stile, 0.021, 0.024,
        0, leafHeight * fraction, 0);
    }
    addBox(leaf, materials.pull, 0.035, 0.093, 0.018,
      -leafWidth / 2 + 0.052, leafHeight * 0.49, 0.02);
  }
}

function createLivingRoomPartitions(materials) {
  const partitions = new THREE.Group();
  partitions.name = 'Living room interior partitions';

  addSlidingDoorPartition(partitions, materials, {
    name: 'Bedroom partition and shoji door',
    x: 0,
    z: REAR_PARTITION_Z,
    start: -6.90,
    end: HALL_PARTITION_X - INTERIOR_WALL_THICKNESS / 2,
    openingStart: -5.55,
    openingEnd: -4.20,
    openingHeight: 2.15,
  });

  addSlidingDoorPartition(partitions, materials, {
    name: 'Hallway partition and shoji door',
    x: HALL_PARTITION_X,
    z: 0,
    // Local X becomes world +Z, and local +Z faces into the living room.
    rotation: -Math.PI / 2,
    start: REAR_PARTITION_Z - INTERIOR_WALL_THICKNESS / 2,
    end: 4.90,
    openingStart: 1.00,
    openingEnd: 2.00,
    openingHeight: 2.15,
  });

  return partitions;
}

function addBedroomPartition(parent, plaster) {
  const start = BEDROOM.rearZ + EXTERIOR_WALL_THICKNESS / 2;
  const end = REAR_PARTITION_Z - INTERIOR_WALL_THICKNESS / 2;
  const partition = addBox(parent, plaster, INTERIOR_WALL_THICKNESS, INTERIOR_WALL_HEIGHT, end - start,
    BEDROOM.eastX, FINISHED_FLOOR_Y + INTERIOR_WALL_HEIGHT / 2, (start + end) / 2);
  partition.name = 'Bedroom–prayer room partition';
}

function addTatamiFloor(parent, name, { width, depth, centerX, centerZ }, floorTop, floorEdge) {
  // BoxGeometry material index 2 is the upward-facing (+Y) surface.
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(width, FLOOR_THICKNESS, depth),
    [floorEdge, floorEdge, floorTop, floorEdge, floorEdge, floorEdge],
  );
  floor.name = name;
  floor.position.set(centerX, FINISHED_FLOOR_Y - FLOOR_THICKNESS / 2, centerZ);
  floor.receiveShadow = true;
  parent.add(floor);
}

export function createTraditionalRooms({ onTextureLoad, anisotropy = 1 } = {}) {
  const rooms = new THREE.Group();
  rooms.name = 'Traditional rooms';

  const floorTop = new THREE.MeshStandardMaterial({
    color: 0xb6bc83,
    roughness: 0.9,
  });
  const floorEdge = new THREE.MeshStandardMaterial({
    color: 0x55503a,
    roughness: 0.95,
  });

  const furnitureMaterials = createSharedFurnitureMaterials();
  const partitionMaterials = {
    plaster: new THREE.MeshStandardMaterial({ color: 0xe5dac5, roughness: 0.95 }),
    timber: new THREE.MeshStandardMaterial({ color: 0x654630, roughness: 0.82 }),
    paper: new THREE.MeshStandardMaterial({ color: 0xf2e6cc, roughness: 0.96 }),
    pull: new THREE.MeshStandardMaterial({ color: 0x382a23, roughness: 0.72 }),
  };

  addTatamiFloor(rooms, 'Living room tatami floor', LIVING_ROOM, floorTop, floorEdge);
  addTatamiFloor(rooms, 'Bedroom tatami floor', {
    width: BEDROOM.eastX - BEDROOM.westX,
    depth: REAR_PARTITION_Z - BEDROOM.rearZ,
    centerX: (BEDROOM.westX + BEDROOM.eastX) / 2,
    centerZ: (BEDROOM.rearZ + REAR_PARTITION_Z) / 2,
  }, floorTop, floorEdge);
  rooms.add(
    createLivingRoomFurniture(furnitureMaterials),
    createLivingRoomPartitions(partitionMaterials),
    createBedroomFurniture(furnitureMaterials),
  );
  addBedroomPartition(rooms, partitionMaterials.plaster);

  new THREE.TextureLoader().load(
    tatamiUrl,
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = anisotropy;
      // The POV-Ray render already contains the mat layout and borders.
      floorTop.map = texture;
      floorTop.color.set(0xffffff);
      floorTop.needsUpdate = true;
      onTextureLoad?.();
    },
    undefined,
    (error) => console.error('Could not load the tatami texture', tatamiUrl, error),
  );

  return rooms;
}

// Preview the traditional rooms and create temporary scene, camera, lights until the other parts of the house are ready
export function previewTraditionalRooms(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x272b29);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.style.display = 'block';
  renderer.domElement.setAttribute('aria-label', 'Interactive preview of the furnished living room and bedroom');
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(-4.3, FINISHED_FLOOR_Y + 0.48, 0);
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.minDistance = 2;
  controls.maxDistance = 30;

  // View from the engawa (+Z) so the room's X axis runs across the screen.
  camera.position.copy(controls.target).add(new THREE.Vector3(0, 12.5, 7));
  controls.update();

  scene.add(new THREE.HemisphereLight(0xffffff, 0x897961, 2));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1);
  keyLight.position.set(-1, 8, 5);
  keyLight.target.position.copy(controls.target);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight, keyLight.target);

  function render() {
    renderer.render(scene, camera);
  }

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const previousFit = Math.min(camera.aspect, 1);
    camera.aspect = width / height;
    const fit = Math.min(camera.aspect, 1);
    camera.position.sub(controls.target).multiplyScalar(previousFit / fit).add(controls.target);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    render();
  }

  scene.add(createTraditionalRooms({
    anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()),
    onTextureLoad: render,
  }));
  controls.addEventListener('change', render);
  window.addEventListener('resize', resize);
  resize();
}
