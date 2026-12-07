
import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

const HOUSE_WIDTH = 14;
const HOUSE_DEPTH = 10;
const FINISHED_FLOOR_Y = 0.5;
const EXTERIOR_WALL_HEIGHT = 2.8;
const EXTERIOR_WALL_THICKNESS = 0.2;
const WALL_TOP_Y = FINISHED_FLOOR_Y + EXTERIOR_WALL_HEIGHT;

const PLAYER_HEIGHT = 1.65;
const MOVEMENT_SPEED = 3.5;
const PLAYER_RADIUS = 0.22;
const PLAYER_BODY_HEIGHT = 1.75;


// Basic geometry helpers.

function addPart(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addBox(parent, material, width, height, depth, x, y, z) {
  return addPart(parent,
    new THREE.BoxGeometry(width, height, depth),
    material, x, y, z);
}

function addCylinder(parent, material, topRadius, bottomRadius, height, x, y, z) {
  return addPart(parent,
    new THREE.CylinderGeometry(topRadius, bottomRadius, height, 24),
    material, x, y, z);
}


// Exterior materials.

function createExteriorMaterials() {
  const mat = (color, roughness) =>
    new THREE.MeshStandardMaterial({ color, roughness });

  return {
    wood: mat(0x996b47, 0.72),
    timber: mat(0x654630, 0.82),
    darkWood: mat(0x443126, 0.78),
    plaster: mat(0xe5dac5, 0.95),
    paper: mat(0xf2e6cc, 0.96),
    roof: mat(0x41494b, 0.88),
    roofTrim: mat(0x303638, 0.9),
    stone: mat(0x85857c, 1),
    foundation: mat(0x9c9789, 1),
    grass: mat(0x718454, 1),
    gravel: mat(0xb8b1a0, 1),
    trunk: mat(0x594532, 1),

    leaves: [
      mat(0x354c29, 0.9),
      mat(0x597740, 0.9),
      mat(0x718c48, 0.9)
    ],

    lantern: new THREE.MeshStandardMaterial({
      color: 0xffdc9f,
      emissive: 0xffb458,
      emissiveIntensity: 0.35,
      roughness: 0.9
    }),
  };
}


// Raised foundation.

function addFoundation(parent, materials) {
  const foundation = new THREE.Group();
  foundation.name = 'House foundation';

  addBox(foundation, materials.foundation,
    HOUSE_WIDTH + 0.2, 0.30, HOUSE_DEPTH + 0.2,
    0, 0.15, 0);

  addBox(foundation, materials.darkWood,
    HOUSE_WIDTH, 0.10, HOUSE_DEPTH,
    0, 0.35, 0);

  parent.add(foundation);
}


// Traditional shoji windows.

function addShojiWindow(parent, materials, {
  x, y, width, height
}) {
  const window = new THREE.Group();
  window.name = 'Shoji window';
  window.position.set(x, y, 0);
  parent.add(window);

  const barWidth = 0.065;

  addBox(window, materials.paper,
    width - 0.08, height - 0.08, 0.035,
    0, 0, 0);

  for (const side of [-1, 1]) {
    addBox(window, materials.timber,
      barWidth, height, 0.24,
      side * (width - barWidth) / 2, 0, 0);

    addBox(window, materials.timber,
      width, barWidth, 0.24,
      0, side * (height - barWidth) / 2, 0);
  }

  for (const fraction of [-0.25, 0, 0.25]) {
    addBox(window, materials.timber,
      0.035, height - 0.10, 0.12,
      width * fraction, 0, 0);

    addBox(window, materials.timber,
      width - 0.10, 0.035, 0.12,
      0, height * fraction, 0);
  }
}


// Exterior walls with openings for windows and doors.

function addExteriorWall(parent, materials, {
  name, x, z, width,
  rotation = 0,
  openingWidth = 0,
  openingHeight = 0,
  openingBottom = 0,
  openingType = 'none'
}) {
  const wall = new THREE.Group();
  wall.name = name;
  wall.position.set(x, FINISHED_FLOOR_Y, z);
  wall.rotation.y = rotation;
  parent.add(wall);

  const height = EXTERIOR_WALL_HEIGHT;
  const thickness = EXTERIOR_WALL_THICKNESS;

  if (openingWidth === 0) {
    addBox(wall, materials.plaster,
      width, height, thickness,
      0, height / 2, 0);
  } else {
    const sideWidth = (width - openingWidth) / 2;

    for (const side of [-1, 1]) {
      addBox(wall, materials.plaster,
        sideWidth, height, thickness,
        side * (openingWidth / 2 + sideWidth / 2),
        height / 2, 0);
    }

    if (openingBottom > 0) {
      addBox(wall, materials.plaster,
        openingWidth, openingBottom, thickness,
        0, openingBottom / 2, 0);
    }

    const headerHeight =
      height - openingBottom - openingHeight;

    if (headerHeight > 0) {
      addBox(wall, materials.plaster,
        openingWidth, headerHeight, thickness,
        0, height - headerHeight / 2, 0);
    }

    if (openingType === 'window') {
      addShojiWindow(wall, materials, {
        x: 0,
        y: openingBottom + openingHeight / 2,
        width: openingWidth,
        height: openingHeight
      });
    }

    if (openingType === 'door') {
      for (const side of [-1, 1]) {
        addBox(wall, materials.timber,
          0.08, openingHeight, 0.24,
          side * openingWidth / 2,
          openingHeight / 2, 0);
      }

      addBox(wall, materials.timber,
        openingWidth + 0.08, 0.10, 0.24,
        0, openingHeight + 0.05, 0);
    }
  }

  // Wooden beams around the wall.

  addBox(wall, materials.timber,
    width, 0.12, thickness + 0.04,
    0, height - 0.06, 0);

  for (const side of [-1, 1]) {
    addBox(wall, materials.timber,
      0.12, height, thickness + 0.04,
      side * (width - 0.12) / 2,
      height / 2, 0);
  }

  if (openingType !== 'door') {
    addBox(wall, materials.timber,
      width, 0.10, thickness + 0.04,
      0, 0.05, 0);
  }
}


function createExteriorWalls(materials) {
  const walls = new THREE.Group();
  walls.name = 'Exterior walls';

  // Each row contains the wall position, dimensions
  // and information about its window or doorway.

  const sections = [
    ['Living room front wall',
      -3.95, 5, 6.1, 0, 2.7, 1.65, 0.55, 'window'],

    ['Main entrance',
      0, 5, 1.8, 0, 1.45, 2.20, 0, 'door'],

    ['Dining room front wall',
      3.95, 5, 6.1, 0, 2.7, 1.65, 0.55, 'window'],

    ['Bedroom rear wall',
      -5.25, -5, 3.5, 0, 1.70, 1.25, 1, 'window'],

    ['Prayer room rear wall',
      -2.2, -5, 2.6],

    ['Hallway rear wall',
      0, -5, 1.8, 0, 0.8, 1.1, 1.1, 'window'],

    ['Kitchen rear wall',
      2.7, -5, 3.6],

    ['Washroom rear wall',
      5.75, -5, 2.5, 0, 0.8, 0.55, 1.95, 'window'],

    ['Bedroom side wall',
      -7, -2.3, 5.4, -Math.PI / 2,
      1.8, 1.4, 0.8, 'window'],

    ['Living room side wall',
      -7, 2.7, 4.6, -Math.PI / 2,
      2.2, 1.5, 0.75, 'window'],

    ['Washroom side wall',
      7, -2.925, 4.15, Math.PI / 2,
      0.8, 0.6, 1.8, 'window'],

    ['Dining room side wall',
      7, 2.075, 5.85, Math.PI / 2,
      2.5, 1.45, 0.8, 'window'],
  ];

  for (const [
    name, x, z, width, rotation,
    openingWidth, openingHeight,
    openingBottom, openingType
  ] of sections) {

    addExteriorWall(walls, materials, {
      name,
      x,
      z,
      width,
      rotation,
      openingWidth,
      openingHeight,
      openingBottom,
      openingType
    });
  }

  return walls;
}


// Wooden veranda.

function addVeranda(parent, materials) {
  const veranda = new THREE.Group();
  veranda.name = 'Engawa veranda';

  const width = 14.2;
  const depth = 1.65;
  const centerZ = 5.825;

  addBox(veranda, materials.darkWood,
    width, 0.20, depth,
    0, 0.30, centerZ);

  const count = 56;
  const plankWidth = width / count;

  for (let index = 0; index < count; index++) {
    const x = -width / 2
      + plankWidth * (index + 0.5);

    addBox(veranda, materials.wood,
      plankWidth - 0.012, 0.10, depth,
      x, 0.45, centerZ);
  }

  // Supports beneath the veranda.

  for (const x of [-6, -3, 0, 3, 6]) {
    addBox(veranda, materials.timber,
      0.18, 0.25, 0.18,
      x, 0.125, 6.40);
  }

  // Wooden pillars supporting the roof.

  for (const x of [-6.8, -3.4, -1.05, 1.05, 3.4, 6.8]) {
    addBox(veranda, materials.timber,
      0.16, 2.45, 0.16,
      x, FINISHED_FLOOR_Y + 1.225, 6.45);
  }

  addBox(veranda, materials.timber,
    14.2, 0.20, 0.20,
    0, 2.95, 6.45);

  parent.add(veranda);
}


// Entrance stairs.

function addEntranceSteps(parent, materials) {
  const steps = new THREE.Group();
  steps.name = 'Entrance stairs';

  addBox(steps, materials.stone,
    1.9, 0.16, 1.05,
    0, 0.08, 7.175);

  addBox(steps, materials.wood,
    1.9, 0.17, 0.70,
    0, 0.245, 7.0);

  addBox(steps, materials.wood,
    1.9, 0.17, 0.35,
    0, 0.415, 6.825);

  parent.add(steps);
}


// Traditional pitched roof.

function createRoof(materials) {
  const roof = new THREE.Group();
  roof.name = 'House roof';

  const roofWidth = 15.2;
  const halfDepth = 5.65;
  const rise = 2.35;

  const slopeAngle = Math.atan2(rise, halfDepth);

  const slopeLength = Math.sqrt(
    halfDepth * halfDepth + rise * rise
  );

  const eaveY = WALL_TOP_Y
    - rise * (halfDepth - HOUSE_DEPTH / 2) / halfDepth;

  // Create the two sloping roof panels.

  for (const side of [-1, 1]) {
    const panel = new THREE.Group();
    panel.name = 'Sloping roof panel';

    panel.position.set(
      0,
      eaveY + rise / 2,
      side * halfDepth / 2
    );

    panel.rotation.x = side * slopeAngle;
    roof.add(panel);

    addBox(panel, materials.roof,
      roofWidth, 0.16, slopeLength,
      0, 0, 0);

    // Raised strips represent roof tiles.

    const count = 38;

    for (let index = 0; index <= count; index++) {
      const x = -roofWidth / 2
        + roofWidth * index / count;

      addBox(panel, materials.roofTrim,
        0.075, 0.055, slopeLength,
        x, 0.105, 0);
    }

    for (const x of [-roofWidth / 2, roofWidth / 2]) {
      addBox(panel, materials.darkWood,
        0.16, 0.22, slopeLength,
        x, -0.02, 0);
    }
  }

  const ridge = addCylinder(roof, materials.roofTrim,
    0.15, 0.15, roofWidth + 0.35,
    0, eaveY + rise + 0.09, 0);

  ridge.rotation.z = Math.PI / 2;

  // Triangular gables underneath the roof.

  const gableRise =
    rise * (HOUSE_DEPTH / 2) / halfDepth;

  const shape = new THREE.Shape();

  shape.moveTo(-HOUSE_DEPTH / 2, 0);
  shape.lineTo(HOUSE_DEPTH / 2, 0);
  shape.lineTo(0, gableRise);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: false
  });

  for (const side of [-1, 1]) {
    const gable = addPart(roof,
      geometry, materials.plaster,
      side * 7 - 0.08, WALL_TOP_Y, 0);

    gable.name = 'Roof gable';
    gable.rotation.y = Math.PI / 2;

    addBox(roof, materials.timber,
      0.18, gableRise, 0.16,
      side * 7.02,
      WALL_TOP_Y + gableRise / 2, 0);
  }

  // Smaller roof above the veranda.

  const verandaRoof = new THREE.Group();
  verandaRoof.name = 'Veranda roof';

  verandaRoof.position.set(0, 3.13, 5.85);
  verandaRoof.rotation.x = 0.16;

  addBox(verandaRoof, materials.roof,
    14.9, 0.14, 2.15,
    0, 0, 0);

  for (let index = 0; index <= 36; index++) {
    addBox(verandaRoof, materials.roofTrim,
      0.065, 0.05, 2.15,
      -7.45 + index * 14.9 / 36, 0.09, 0);
  }

  addBox(verandaRoof, materials.darkWood,
    14.9, 0.16, 0.12,
    0, 0, 1.075);

  roof.add(verandaRoof);

  return roof;
}


// Garden trees.

function addGardenTree(parent, materials, x, z, scale = 1) {
  const tree = new THREE.Group();
  tree.name = 'Japanese garden tree';
  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);
  parent.add(tree);

  addCylinder(tree, materials.trunk,
    0.10, 0.19, 2.25,
    0, 1.125, 0);

  const branches = [
    [-0.48, 1.80, 0.02],
    [0.48, 2.02, 0.12],
    [0.08, 2.50, -0.12]
  ];

  for (const [index, [x, y, z]] of branches.entries()) {
    const branch = addCylinder(tree, materials.trunk,
      0.055, 0.085, 0.80,
      x / 2, y - 0.35, z / 2);

    branch.rotation.z = -x;

    const leaves = addPart(tree,
      new THREE.SphereGeometry(1, 20, 14),
      materials.leaves[index],
      x, y + 0.30, z);

    leaves.scale.set(0.86, 0.47, 0.72);
  }
}


function addShrub(parent, materials, x, z, scale = 1) {
  const shrub = addPart(parent,
    new THREE.SphereGeometry(1, 18, 12),
    materials.leaves[1],
    x, 0.30 * scale, z);

  shrub.name = 'Garden shrub';

  shrub.scale.set(
    0.55 * scale,
    0.40 * scale,
    0.48 * scale
  );
}


// Garden stone lantern.

function addStoneLantern(parent, materials, x, z) {
  const lantern = new THREE.Group();
  lantern.name = 'Garden stone lantern';
  lantern.position.set(x, 0, z);
  parent.add(lantern);

  addCylinder(lantern, materials.stone,
    0.27, 0.34, 0.12,
    0, 0.06, 0);

  addCylinder(lantern, materials.stone,
    0.11, 0.15, 0.64,
    0, 0.44, 0);

  addBox(lantern, materials.stone,
    0.43, 0.10, 0.43,
    0, 0.81, 0);

  addBox(lantern, materials.lantern,
    0.23, 0.29, 0.23,
    0, 1.005, 0);

  for (const x of [-0.15, 0.15]) {
    for (const z of [-0.15, 0.15]) {
      addBox(lantern, materials.stone,
        0.07, 0.35, 0.07,
        x, 1.035, z);
    }
  }

  const cap = addPart(lantern,
    new THREE.ConeGeometry(0.36, 0.28, 4),
    materials.stone,
    0, 1.35, 0);

  cap.rotation.y = Math.PI / 4;
}


// Japanese garden.

function createGarden(materials) {
  const garden = new THREE.Group();
  garden.name = 'Japanese garden';

  addBox(garden, materials.grass,
    34, 0.20, 30,
    0, -0.10, 2);

  addBox(garden, materials.gravel,
    13.8, 0.025, 5.8,
    0, 0.0125, 9.55);

  // Stepping stone path.

  for (let index = 0; index < 6; index++) {
    const stone = addCylinder(garden, materials.stone,
      0.43, 0.47, 0.08,
      Math.sin(index * 1.2) * 0.12,
      0.065,
      8.0 + index * 0.82);

    stone.name = `Stepping stone ${index + 1}`;
    stone.scale.z = 0.78;
    stone.rotation.y = index * 0.35;
  }

  addGardenTree(garden, materials, -9.1, 3.4, 1.15);
  addGardenTree(garden, materials, 9.0, 5.9, 1.25);
  addGardenTree(garden, materials, -9.2, -4.0, 0.95);
  addGardenTree(garden, materials, 9.0, -4.5, 1.10);

  const shrubPositions = [
    [-7.9, 7.8, 1.0],
    [-6.2, 8.3, 0.9],
    [-5.2, 7.7, 0.8],
    [7.9, 8.0, 1.0],
    [6.2, 8.7, 1.1],
    [5.1, 8.0, 0.75],
    [-8.0, -1.2, 1.0],
    [8.1, -0.5, 0.9]
  ];

  for (const [x, z, scale] of shrubPositions) {
    addShrub(garden, materials, x, z, scale);
  }

  addStoneLantern(garden, materials, -3.35, 8.3);
  addStoneLantern(garden, materials, 3.35, 8.3);

  const rocks = [
    [-4.8, 10.6, 0.55],
    [-5.6, 10.1, 0.38],
    [4.6, 10.8, 0.60],
    [5.5, 10.4, 0.35]
  ];

  for (const [x, z, size] of rocks) {
    const rock = addPart(garden,
      new THREE.DodecahedronGeometry(size, 0),
      materials.stone,
      x, size * 0.45, z);

    rock.scale.set(1.1, 0.65, 0.85);
    rock.rotation.set(0.2, x * 0.2, 0.15);
  }

  return garden;
}


// Skydome with custom vertex and fragment shaders.

function createSkydome() {
  const sky = new THREE.Group();
  sky.name = 'Skydome';

  const geometry = new THREE.SphereGeometry(65, 48, 32);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      topColor: {
        value: new THREE.Color(0x5599d6)
      },

      bottomColor: {
        value: new THREE.Color(0xe8f2f5)
      }
    },

    vertexShader: `
      varying vec3 vPosition;

      void main() {
        vPosition = position;

        gl_Position = projectionMatrix
          * modelViewMatrix
          * vec4(position, 1.0);
      }
    `,

    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;

      varying vec3 vPosition;

      void main() {
        float height = normalize(vPosition).y;

        float blend = pow(
          max(height, 0.0),
          0.65
        );

        gl_FragColor = vec4(
          mix(bottomColor, topColor, blend),
          1.0
        );

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,

    side: THREE.BackSide,
    depthWrite: false
  });

  const dome = new THREE.Mesh(geometry, material);
  dome.name = 'Gradient sky sphere';
  dome.renderOrder = -100;

  sky.add(dome);

  return sky;
}


// Internal lighting for modern rooms.

function addCeilingLamp(parent, x, z, intensity) {
  const lamp = new THREE.Group();
  lamp.name = 'Modern room ceiling lamp';
  lamp.position.set(x, 3.05, z);
  parent.add(lamp);

  const wood = new THREE.MeshStandardMaterial({
    color: 0x61432f,
    roughness: 0.76
  });

  const paper = new THREE.MeshStandardMaterial({
    color: 0xffe5bd,
    emissive: 0xffc17a,
    emissiveIntensity: 0.7,
    roughness: 0.9
  });

  addCylinder(lamp, wood,
    0.18, 0.18, 0.08,
    0, 0.21, 0);

  addCylinder(lamp, wood,
    0.025, 0.025, 0.12,
    0, 0.12, 0);

  const shade = addCylinder(lamp, paper,
    0.16, 0.26, 0.18,
    0, -0.03, 0);

  shade.castShadow = false;

  const light = new THREE.PointLight(
    0xffd5a3,
    intensity,
    4.5,
    2
  );

  light.position.set(0, -0.19, 0);
  light.castShadow = false;

  lamp.add(light);

  return lamp;
}


function createInternalLighting() {
  const lighting = new THREE.Group();
  lighting.name = 'Modern room lighting';

  // Kitchen.

  addCeilingLamp(lighting, 2.7, -2.925, 14);

  // Dining room.

  addCeilingLamp(lighting, 3.95, 2.075, 18);

  // Washroom.

  addCeilingLamp(lighting, 5.75, -2.925, 10);

  // Central hallway.

  addCeilingLamp(lighting, 0, 2.5, 8);
  addCeilingLamp(lighting, 0, -2.5, 8);

  return lighting;
}


// ==================================================
// COLLISION DETECTION
// ==================================================


// Generate bounding boxes around individual solid objects.

function createCollisionBoxes(scene) {
  const boxes = [];

  scene.updateMatrixWorld(true);

  scene.traverseVisible((object) => {
    if (!object.isMesh) return;

    // The sky and roof should not block player movement.

    for (
      let parent = object;
      parent;
      parent = parent.parent
    ) {
      if (
        parent.name === 'Skydome' ||
        parent.name === 'House roof'
      ) {
        return;
      }
    }

    const box = new THREE.Box3().setFromObject(
      object,
      true
    );

    if (box.isEmpty()) return;

    // Ignore floors, small thresholds and objects
    // located above the player's head.

    if (
      box.max.y <= FINISHED_FLOOR_Y + 0.06 ||
      box.min.y >= FINISHED_FLOOR_Y + PLAYER_BODY_HEIGHT
    ) {
      return;
    }

    boxes.push(box);
  });

  return boxes;
}


// Check whether the player touches an object's bounding box.

function checkCollision(x, z, boxes) {
  for (const box of boxes) {
    const closestX = THREE.MathUtils.clamp(
      x,
      box.min.x,
      box.max.x
    );

    const closestZ = THREE.MathUtils.clamp(
      z,
      box.min.z,
      box.max.z
    );

    const dx = x - closestX;
    const dz = z - closestZ;

    const distanceSquared = dx * dx + dz * dz;

    if (
      distanceSquared <
      PLAYER_RADIUS * PLAYER_RADIUS
    ) {
      return true;
    }
  }

  return false;
}


// ==================================================
// FIRST-PERSON NAVIGATION WITH COLLISION
// ==================================================

function createFirstPersonNavigation(
  scene, camera, renderer, orbitControls
) {
  const firstPerson = new PointerLockControls(
    camera,
    renderer.domElement
  );

  const keys = {
    forward: false,
    backward: false,
    left: false,
    right: false
  };

  const keyNames = {
    KeyW: 'forward',
    KeyS: 'backward',
    KeyA: 'left',
    KeyD: 'right'
  };

  let walkingMode = false;
  let previousTime = performance.now();
  let collisionBoxes = [];

  const previousPosition = new THREE.Vector3();
  const previousTarget = new THREE.Vector3();

  const forwardDirection = new THREE.Vector3();
  const rightDirection = new THREE.Vector3();
  const movement = new THREE.Vector3();


  // First-person control panel.

  const panel = document.createElement('div');

  Object.assign(panel.style, {
    position: 'fixed',
    top: '15px',
    left: '15px',
    zIndex: '10',
    background: '#eadbbd',
    color: '#443126',
    padding: '12px',
    borderRadius: '6px',
    fontFamily: 'Arial, sans-serif'
  });

  document.body.appendChild(panel);

  const button = document.createElement('button');

  button.textContent = 'Enter First Person';

  Object.assign(button.style, {
    padding: '10px 16px',
    background: '#61432f',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  });

  panel.appendChild(button);

  const instructions = document.createElement('p');

  instructions.textContent =
    'WASD: Move | Mouse: Look | ESC: Exit';

  Object.assign(instructions.style, {
    fontSize: '12px',
    margin: '10px 0 0'
  });

  panel.appendChild(instructions);


  // Reset movement keys.

  function resetKeys() {
    for (const key of Object.keys(keys)) {
      keys[key] = false;
    }
  }


  // Enter first-person mode.

  button.addEventListener('click', () => {
    firstPerson.lock();
  });


  firstPerson.addEventListener('lock', () => {

    // Save the original orbit camera position.

    previousPosition.copy(camera.position);
    previousTarget.copy(orbitControls.target);

    orbitControls.enabled = false;

    // Collect collision boxes from the entire scene.
    // This includes traditional and modern furniture.

    collisionBoxes = createCollisionBoxes(scene);

    // Try the main entrance first.
    // Other positions are used if the entrance is blocked.

    const spawnPoints = [
      [0, 6],
      [0, 5.7],
      [0, 4.5],
      [0, 3.5],
      [0, 2]
    ];

    const spawn = spawnPoints.find(([x, z]) =>
      !checkCollision(x, z, collisionBoxes)
    );

    if (!spawn) {
      instructions.textContent =
        'Entrance is blocked. Check the room layout.';

      firstPerson.unlock();
      return;
    }

    const eyeY = FINISHED_FLOOR_Y + PLAYER_HEIGHT;

    camera.position.set(
      spawn[0],
      eyeY,
      spawn[1]
    );

    camera.lookAt(0, eyeY, 0);

    walkingMode = true;
    previousTime = performance.now();

    panel.style.display = 'none';
  });


  // Return to orbit mode when Escape is pressed.

  firstPerson.addEventListener('unlock', () => {
    walkingMode = false;

    resetKeys();

    camera.position.copy(previousPosition);
    orbitControls.target.copy(previousTarget);

    orbitControls.enabled = true;
    orbitControls.update();

    panel.style.display = 'block';
  });


  // Record keyboard input.

  document.addEventListener('keydown', (event) => {
    if (!walkingMode || !keyNames[event.code]) {
      return;
    }

    keys[keyNames[event.code]] = true;
    event.preventDefault();
  });


  document.addEventListener('keyup', (event) => {
    if (keyNames[event.code]) {
      keys[keyNames[event.code]] = false;
    }
  });


  window.addEventListener('blur', resetKeys);


  // Update player movement each frame.

  function update() {
    const now = performance.now();

    const delta = Math.min(
      (now - previousTime) / 1000,
      0.05
    );

    previousTime = now;

    if (!walkingMode || !firstPerson.isLocked) {
      return;
    }

    const forward =
      Number(keys.forward) - Number(keys.backward);

    const right =
      Number(keys.right) - Number(keys.left);


    // Calculate the camera's horizontal direction.

    rightDirection.set(1, 0, 0)
      .applyQuaternion(camera.quaternion);

    rightDirection.y = 0;
    rightDirection.normalize();

    forwardDirection.set(
      rightDirection.z,
      0,
      -rightDirection.x
    );


    // Combine forward and sideways movement.

    movement.set(0, 0, 0)
      .addScaledVector(forwardDirection, forward)
      .addScaledVector(rightDirection, right);

    if (movement.lengthSq() === 0) {
      return;
    }

    // Keep diagonal movement at the same speed.

    movement.normalize();

    movement.multiplyScalar(
      MOVEMENT_SPEED * delta
    );


    // Divide movement into smaller steps so the player
    // cannot pass through thin walls at high speed.

    const steps = Math.max(
      1,
      Math.ceil(movement.length() / 0.05)
    );

    const stepX = movement.x / steps;
    const stepZ = movement.z / steps;


    for (let index = 0; index < steps; index++) {

      // Check movement along the X-axis.

      const nextX = THREE.MathUtils.clamp(
        camera.position.x + stepX,
        -6.75,
        6.75
      );

      if (!checkCollision(
        nextX,
        camera.position.z,
        collisionBoxes
      )) {
        camera.position.x = nextX;
      }


      // Check the Z-axis separately.
      // This allows the player to slide along walls.

      const nextZ = THREE.MathUtils.clamp(
        camera.position.z + stepZ,
        -4.75,
        6.4
      );

      if (!checkCollision(
        camera.position.x,
        nextZ,
        collisionBoxes
      )) {
        camera.position.z = nextZ;
      }
    }


    // Keep the camera at a constant eye level.

    camera.position.y =
      FINISHED_FLOOR_Y + PLAYER_HEIGHT;
  }

  return { update };
}


// ==================================================
// ORIGINAL EXTERIOR CONNECTION TO MAIN.JS
// ==================================================

export function createExterior() {
  const exterior = new THREE.Group();
  exterior.name = 'House exterior';

  const materials = createExteriorMaterials();

  addFoundation(exterior, materials);
  addVeranda(exterior, materials);
  addEntranceSteps(exterior, materials);

  exterior.add(
    createExteriorWalls(materials),
    createRoof(materials),
    createGarden(materials)
  );

  return exterior;
}


// ==================================================
// ENVIRONMENT CONNECTION TO MAIN.JS
// ==================================================

export function createEnvironment(
  scene, camera, renderer, orbitControls
) {
  const environment = new THREE.Group();

  environment.name = 'House environment';

  environment.add(
    createSkydome(),
    createInternalLighting()
  );

  scene.add(environment);

  const navigation = createFirstPersonNavigation(
    scene,
    camera,
    renderer,
    orbitControls
  );

  return {
    environment,
    update: navigation.update
  };
}
