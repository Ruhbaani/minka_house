
import * as THREE from 'three';

const FINISHED_FLOOR_Y = 0.5;
const FLOOR_THICKNESS = 0.1;
const INTERIOR_WALL_HEIGHT = 2.8;
const INTERIOR_WALL_THICKNESS = 0.16;

const KITCHEN = {
  width: 3.6,
  depth: 4.15,
  centerX: 2.7,
  centerZ: -2.925,
};

const WASHROOM = {
  width: 2.5,
  depth: 4.15,
  centerX: 5.75,
  centerZ: -2.925,
};

const DINING_ROOM = {
  width: 6.1,
  depth: 5.85,
  centerX: 3.95,
  centerZ: 2.075,
};

const HALLWAY = {
  width: 1.8,
  depth: 10,
  centerX: 0,
  centerZ: 0,
};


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
  return addPart(parent,
    new THREE.BoxGeometry(width, height, depth),
    material, x, y, z);
}

function addCylinder(parent, material, topRadius, bottomRadius, height, x, y, z) {
  const geometry = new THREE.CylinderGeometry(
    topRadius, bottomRadius, height, 24
  );
  return addPart(parent, geometry, material, x, y, z);
}


// Materials used in the modern rooms.

function createFrostedGlassTexture() {
  const width = 128;
  const height = 256;
  const pixels = new Uint8Array(width * height * 4);
  let seed = 57291;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const droplets = Array.from({ length: 90 }, () => ({
    x: random() * width,
    y: random() * height,
    radiusX: 1.2 + random() * 2.2,
    radiusY: 2 + random() * 4,
  }));

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const noise = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const noiseFraction = noise - Math.floor(noise);
      const streaks =
        Math.sin(x * 0.42 + Math.sin(y * 0.035) * 1.3) * 9 +
        Math.sin(x * 1.7 + Math.sin(y * 0.021)) * 4;
      let shade = 220 + streaks + (noiseFraction - 0.5) * 12;

      for (const droplet of droplets) {
        const dx = (x - droplet.x) / droplet.radiusX;
        const dy = (y - droplet.y) / droplet.radiusY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance <= 1) {
          const rim = Math.max(0, 1 - Math.abs(distance - 0.78) / 0.15);
          shade += (1 - distance) * 14 - rim * 30;
        }
      }

      shade = Math.max(0, Math.min(255, Math.round(shade)));
      const index = (y * width + x) * 4;
      pixels[index] = shade;
      pixels[index + 1] = Math.min(255, shade + 4);
      pixels[index + 2] = Math.min(255, shade + 6);
      pixels[index + 3] = 255;
    }
  }

  const texture = new THREE.DataTexture(pixels, width, height);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function createModernMaterials() {
  return {
    wood: new THREE.MeshStandardMaterial({
      color: 0x996b47, roughness: 0.72
    }),

    trim: new THREE.MeshStandardMaterial({
      color: 0x61432f, roughness: 0.76
    }),

    darkWood: new THREE.MeshStandardMaterial({
      color: 0x443126, roughness: 0.78
    }),

    plaster: new THREE.MeshStandardMaterial({
      color: 0xe5dac5, roughness: 0.95
    }),

    paper: new THREE.MeshStandardMaterial({
      color: 0xeadbbd, roughness: 0.96
    }),

    countertop: new THREE.MeshStandardMaterial({
      color: 0xc6b9a3, roughness: 0.45
    }),

    metal: new THREE.MeshStandardMaterial({
      color: 0xa5adb0, roughness: 0.35, metalness: 0.5
    }),

    black: new THREE.MeshStandardMaterial({
      color: 0x242727, roughness: 0.55
    }),

    ceramic: new THREE.MeshStandardMaterial({
      color: 0xf1eee6, roughness: 0.3
    }),

    cushion: new THREE.MeshStandardMaterial({
      color: 0x566840, roughness: 1
    }),

    tile: new THREE.MeshStandardMaterial({
      color: 0xc5c9c3, roughness: 0.7
    }),

    grout: new THREE.MeshStandardMaterial({
      color: 0x888e87, roughness: 1
    }),

    glass: new THREE.MeshBasicMaterial({
      color: 0xc8e2e5,
      map: createFrostedGlassTexture(),
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    }),

    lantern: new THREE.MeshStandardMaterial({
      color: 0xffdc9f,
      emissive: 0xffb458,
      emissiveIntensity: 0.35,
      roughness: 0.9,
    }),

    floorWood: [
      new THREE.MeshStandardMaterial({
        color: 0xae825a, roughness: 0.82
      }),
      new THREE.MeshStandardMaterial({
        color: 0xb88c63, roughness: 0.82
      }),
      new THREE.MeshStandardMaterial({
        color: 0xa67a52, roughness: 0.82
      }),
    ],
  };
}


// Wooden floors for the kitchen, dining room and hallway.

function addWoodenFloor(parent, name, dimensions, materials) {
  const floor = new THREE.Group();
  floor.name = name;
  parent.add(floor);

  const { width, depth, centerX, centerZ } = dimensions;

  const count = Math.ceil(width / 0.28);
  const plankWidth = width / count;

  addBox(floor, materials.trim,
    width, FLOOR_THICKNESS - 0.025, depth,
    centerX, FINISHED_FLOOR_Y - 0.0625, centerZ);

  for (let index = 0; index < count; index++) {
    const x = centerX - width / 2
      + plankWidth * (index + 0.5);

    addBox(floor, materials.floorWood[index % 3],
      plankWidth - 0.008, 0.025, depth,
      x, FINISHED_FLOOR_Y - 0.0125, centerZ);
  }
}


// Tiled floor for the washroom.

function addTiledFloor(parent, dimensions, materials) {
  const floor = new THREE.Group();
  floor.name = 'Washroom tiled floor';
  parent.add(floor);

  const { width, depth, centerX, centerZ } = dimensions;

  addBox(floor, materials.grout,
    width, FLOOR_THICKNESS - 0.025, depth,
    centerX, FINISHED_FLOOR_Y - 0.0625, centerZ);

  const columns = Math.ceil(width / 0.45);
  const rows = Math.ceil(depth / 0.45);

  const tileWidth = width / columns;
  const tileDepth = depth / rows;

  for (let column = 0; column < columns; column++) {
    for (let row = 0; row < rows; row++) {
      const x = centerX - width / 2
        + tileWidth * (column + 0.5);

      const z = centerZ - depth / 2
        + tileDepth * (row + 0.5);

      addBox(floor, materials.tile,
        tileWidth - 0.015, 0.025, tileDepth - 0.015,
        x, FINISHED_FLOOR_Y - 0.0125, z);
    }
  }
}


// Kitchen counter and cabinets.

function addKitchenCounter(parent, materials) {
  const counter = placeFurniture(
    parent, 'Kitchen counter', 2.7, -4.45
  );

  addBox(counter, materials.wood,
    3.15, 0.85, 0.65, 0, 0.425, 0);

  addBox(counter, materials.countertop,
    3.22, 0.065, 0.72, 0, 0.8825, 0);

  for (const x of [-1.24, -0.62, 0, 0.62, 1.24]) {
    addBox(counter, materials.darkWood,
      0.58, 0.70, 0.025, x, 0.43, 0.333);

    addBox(counter, materials.wood,
      0.50, 0.62, 0.018, x, 0.43, 0.35);

    addBox(counter, materials.metal,
      0.15, 0.025, 0.035, x, 0.68, 0.37);
  }
}

function addKitchenSink(parent, materials) {
  const sink = placeFurniture(
    parent, 'Kitchen sink', 1.95, -4.45
  );

  addBox(sink, materials.metal,
    0.65, 0.035, 0.45, 0, 0.9325, 0);

  addBox(sink, materials.black,
    0.49, 0.008, 0.31, 0, 0.954, 0);

  addBox(sink, materials.metal,
    0.42, 0.01, 0.24, 0, 0.960, 0);

  // Faucet.

  addCylinder(sink, materials.metal,
    0.025, 0.035, 0.25, 0, 1.04, -0.18);

  addBox(sink, materials.metal,
    0.045, 0.045, 0.18, 0, 1.16, -0.11);

  addCylinder(sink, materials.metal,
    0.023, 0.023, 0.065, 0, 1.12, -0.03);
}

function addStove(parent, materials) {
  const stove = placeFurniture(
    parent, 'Kitchen stove', 3.65, -4.45
  );

  addBox(stove, materials.black,
    0.80, 0.035, 0.56, 0, 0.9325, 0);

  for (const x of [-0.20, 0.20]) {
    for (const z of [-0.13, 0.13]) {
      addCylinder(stove, materials.darkWood,
        0.105, 0.105, 0.012, x, 0.956, z);

      const ring = addPart(stove,
        new THREE.TorusGeometry(0.086, 0.008, 8, 32),
        materials.metal, x, 0.969, z);

      ring.rotation.x = -Math.PI / 2;
    }
  }

  for (const x of [-0.25, -0.08, 0.08, 0.25]) {
    addCylinder(stove, materials.metal,
      0.025, 0.025, 0.025, x, 0.96, 0.235);
  }
}

function addRefrigerator(parent, materials) {
  const fridge = placeFurniture(
    parent, 'Refrigerator', 3.95, -2.05, -Math.PI / 2
  );

  addBox(fridge, materials.metal,
    0.85, 1.86, 0.74, 0, 0.93, 0);

  addBox(fridge, materials.ceramic,
    0.79, 0.53, 0.06, 0, 1.55, 0.40);

  addBox(fridge, materials.ceramic,
    0.79, 1.23, 0.06, 0, 0.65, 0.40);

  addBox(fridge, materials.metal,
    0.035, 0.25, 0.06, -0.29, 1.49, 0.46);

  addBox(fridge, materials.metal,
    0.035, 0.35, 0.06, -0.29, 1.04, 0.46);
}

function addUpperCabinets(parent, materials) {
  const cabinet = placeFurniture(
    parent, 'Upper kitchen cabinets', 2.25, -4.68
  );

  addBox(cabinet, materials.wood,
    1.95, 0.64, 0.40, 0, 2.10, 0);

  for (const x of [-0.64, 0, 0.64]) {
    addBox(cabinet, materials.darkWood,
      0.60, 0.58, 0.03, x, 2.10, 0.215);

    addBox(cabinet, materials.paper,
      0.52, 0.49, 0.015, x, 2.10, 0.235);

    addBox(cabinet, materials.trim,
      0.10, 0.025, 0.03, x, 1.88, 0.255);
  }
}

function createKitchenFurniture(materials) {
  const furniture = new THREE.Group();
  furniture.name = 'Kitchen furniture';

  addKitchenCounter(furniture, materials);
  addKitchenSink(furniture, materials);
  addStove(furniture, materials);
  addRefrigerator(furniture, materials);
  addUpperCabinets(furniture, materials);

  return furniture;
}


// Dining room furniture.

function addDiningTable(parent, materials) {
  const table = placeFurniture(
    parent, 'Dining table', 4.05, 2.05
  );

  addBox(table, materials.wood,
    2.10, 0.10, 1.10, 0, 0.78, 0);

  for (const x of [-0.88, 0.88]) {
    for (const z of [-0.40, 0.40]) {
      addBox(table, materials.trim,
        0.10, 0.73, 0.10, x, 0.365, z);
    }
  }

  // Plates placed on the table.

  for (const x of [-0.50, 0.50]) {
    for (const z of [-0.30, 0.30]) {
      addCylinder(table, materials.ceramic,
        0.14, 0.11, 0.025, x, 0.8425, z);
    }
  }
}

function addDiningChair(parent, materials, x, z, rotation) {
  const chair = placeFurniture(
    parent, 'Dining chair', x, z, rotation
  );

  addBox(chair, materials.wood,
    0.48, 0.07, 0.48, 0, 0.45, 0);

  addBox(chair, materials.cushion,
    0.42, 0.045, 0.42, 0, 0.5075, 0);

  for (const legX of [-0.19, 0.19]) {
    for (const legZ of [-0.19, 0.19]) {
      addBox(chair, materials.trim,
        0.065, 0.415, 0.065,
        legX, 0.2075, legZ);
    }
  }

  for (const x of [-0.19, 0.19]) {
    addBox(chair, materials.trim,
      0.065, 0.48, 0.065, x, 0.69, -0.20);
  }

  addBox(chair, materials.wood,
    0.43, 0.27, 0.065, 0, 0.79, -0.20);
}

function addDiningCabinet(parent, materials) {
  const cabinet = placeFurniture(
    parent, 'Dining storage cabinet', 5.95, 4.54
  );

  addBox(cabinet, materials.wood,
    1.45, 0.85, 0.48, 0, 0.425, 0);

  addBox(cabinet, materials.trim,
    1.52, 0.065, 0.54, 0, 0.8825, 0);

  for (const x of [-0.35, 0.35]) {
    addBox(cabinet, materials.darkWood,
      0.66, 0.72, 0.025, x, 0.43, -0.25);

    addBox(cabinet, materials.paper,
      0.56, 0.60, 0.015, x, 0.43, -0.27);

    addBox(cabinet, materials.trim,
      0.035, 0.12, 0.025,
      x - Math.sign(x) * 0.22, 0.45, -0.29);
  }

  addCylinder(cabinet, materials.ceramic,
    0.09, 0.12, 0.28, 0.42, 1.055, 0);
}

function addFloorLantern(parent, materials, x, z) {
  const lantern = placeFurniture(
    parent, 'Dining room lantern', x, z
  );

  addBox(lantern, materials.trim,
    0.34, 0.10, 0.34, 0, 0.05, 0);

  addBox(lantern, materials.lantern,
    0.27, 0.62, 0.27, 0, 0.41, 0);

  for (const x of [-0.14, 0.14]) {
    for (const z of [-0.14, 0.14]) {
      addBox(lantern, materials.trim,
        0.035, 0.62, 0.035, x, 0.41, z);
    }
  }

  addBox(lantern, materials.trim,
    0.34, 0.07, 0.34, 0, 0.755, 0);
}

function createDiningFurniture(materials) {
  const furniture = new THREE.Group();
  furniture.name = 'Dining room furniture';

  addDiningTable(furniture, materials);

  for (const x of [3.50, 4.60]) {
    addDiningChair(furniture, materials, x, 1.16, 0);
    addDiningChair(furniture, materials, x, 2.94, Math.PI);
  }

  addDiningCabinet(furniture, materials);
  addFloorLantern(furniture, materials, 2.35, 4.35);

  return furniture;
}


// Washroom furniture.

function addToilet(parent, materials) {
  const toilet = placeFurniture(
    parent, 'Toilet', 5.05, -4.28
  );

  addCylinder(toilet, materials.ceramic,
    0.20, 0.15, 0.31, 0, 0.155, 0.12);

  const bowl = addPart(toilet,
    new THREE.SphereGeometry(1, 24, 16),
    materials.ceramic, 0, 0.36, 0.12);

  bowl.scale.set(0.25, 0.16, 0.34);

  const seat = addPart(toilet,
    new THREE.TorusGeometry(0.19, 0.045, 12, 32),
    materials.ceramic, 0, 0.49, 0.15);

  seat.rotation.x = -Math.PI / 2;
  seat.scale.set(1, 1.25, 1);

  addBox(toilet, materials.black,
    0.25, 0.015, 0.34, 0, 0.475, 0.15);

  addBox(toilet, materials.ceramic,
    0.45, 0.62, 0.24, 0, 0.60, -0.24);

  addBox(toilet, materials.metal,
    0.12, 0.02, 0.07, 0, 0.92, -0.24);
}

function addWashbasin(parent, materials) {
  const basin = placeFurniture(
    parent, 'Washbasin', 4.90, -2.0, Math.PI / 2
  );

  addBox(basin, materials.wood,
    0.78, 0.80, 0.53, 0, 0.40, 0);

  addBox(basin, materials.ceramic,
    0.85, 0.12, 0.60, 0, 0.86, 0);

  addBox(basin, materials.metal,
    0.55, 0.015, 0.33, 0, 0.925, 0.02);

  addCylinder(basin, materials.metal,
    0.025, 0.03, 0.19, 0, 1.015, -0.21);

  addBox(basin, materials.metal,
    0.04, 0.04, 0.15, 0, 1.11, -0.15);

  // Mirror above the washbasin.

  const mirrorMaterial = new THREE.MeshStandardMaterial({
    color: 0xc4d5da,
    metalness: 0.7,
    roughness: 0.12,
  });

  addBox(basin, materials.trim,
    0.71, 0.76, 0.055, 0, 1.59, -0.31);

  addBox(basin, mirrorMaterial,
    0.62, 0.67, 0.015, 0, 1.59, -0.275);
}

function addShower(parent, materials) {
  const shower = placeFurniture(
    parent, 'Shower enclosure', 6.25, -4.18
  );

  addBox(shower, materials.ceramic,
    1.06, 0.09, 1.20, 0, 0.045, 0);

  addBox(shower, materials.glass,
    0.025, 2.0, 1.20, -0.52, 1.09, 0);

  addBox(shower, materials.glass,
    0.46, 2.0, 0.025, 0.28, 1.09, 0.60);

  for (const z of [-0.58, 0.58]) {
    addBox(shower, materials.metal,
      0.035, 2.0, 0.035, -0.52, 1.09, z);
  }

  // Shower pipe and head.

  addCylinder(shower, materials.metal,
    0.025, 0.025, 1.15, 0, 1.60, -0.52);

  addBox(shower, materials.metal,
    0.04, 0.04, 0.33, 0, 2.17, -0.36);

  addCylinder(shower, materials.metal,
    0.13, 0.13, 0.04, 0, 2.13, -0.20);

  addCylinder(shower, materials.black,
    0.07, 0.07, 0.01, 0, 0.095, 0.12);
}

function addTowelRack(parent, materials) {
  const rack = placeFurniture(
    parent, 'Towel rack', 6.72, -2.15, -Math.PI / 2
  );

  for (const x of [-0.24, 0.24]) {
    addBox(rack, materials.metal,
      0.04, 0.04, 0.14, x, 1.30, 0);
  }

  addBox(rack, materials.metal,
    0.52, 0.035, 0.035, 0, 1.30, 0.08);

  addBox(rack, materials.cushion,
    0.35, 0.55, 0.045, 0, 1.04, 0.08);
}

function createWashroomFurniture(materials) {
  const furniture = new THREE.Group();
  furniture.name = 'Washroom furniture';

  addToilet(furniture, materials);
  addWashbasin(furniture, materials);
  addShower(furniture, materials);
  addTowelRack(furniture, materials);

  return furniture;
}


// Interior partitions with openings for the doors.

function addDoorPartition(parent, materials, {
  name, x, z, rotation = 0,
  start, end, openingStart, openingEnd,
  openingHeight = 2.15,
}) {
  const wall = placeFurniture(parent, name, x, z, rotation);

  const thickness = INTERIOR_WALL_THICKNESS;
  const height = INTERIOR_WALL_HEIGHT;
  const capHeight = 0.095;
  const plasterHeight = height - capHeight;

  const sections = [
    [start, openingStart, 0, plasterHeight],
    [openingEnd, end, 0, plasterHeight],
    [openingStart, openingEnd,
      openingHeight, plasterHeight - openingHeight],
  ];

  for (const [left, right, bottom, sectionHeight] of sections) {
    if (right <= left) continue;

    addBox(wall, materials.plaster,
      right - left, sectionHeight, thickness,
      (left + right) / 2,
      bottom + sectionHeight / 2, 0);
  }

  for (const jambX of [openingStart - 0.03, openingEnd + 0.03]) {
    addBox(wall, materials.trim,
      0.06, openingHeight, thickness + 0.03,
      jambX, openingHeight / 2, 0);
  }

  addBox(wall, materials.trim,
    end - start, capHeight, thickness + 0.012,
    (start + end) / 2,
    plasterHeight + capHeight / 2, 0);

  addBox(wall, materials.trim,
    openingEnd - openingStart + 0.12,
    0.065, thickness + 0.03,
    (openingStart + openingEnd) / 2,
    openingHeight + 0.0325, 0);
}

function createModernPartitions(materials) {
  const partitions = new THREE.Group();
  partitions.name = 'Modern room interior partitions';

  addDoorPartition(partitions, materials, {
    name: 'Kitchen hallway partition',
    x: 0.9,
    z: 0,
    rotation: -Math.PI / 2,
    start: -4.90,
    end: -0.93,
    openingStart: -3.20,
    openingEnd: -2.10,
  });

  addDoorPartition(partitions, materials, {
    name: 'Dining hallway partition',
    x: 0.9,
    z: 0,
    rotation: -Math.PI / 2,
    start: -0.93,
    end: 4.90,
    openingStart: 1.00,
    openingEnd: 2.25,
  });

  addDoorPartition(partitions, materials, {
    name: 'Kitchen dining partition',
    x: 0,
    z: -0.85,
    start: 0.98,
    end: 4.42,
    openingStart: 1.75,
    openingEnd: 2.95,
  });

  addBox(partitions, materials.plaster,
    INTERIOR_WALL_THICKNESS,
    INTERIOR_WALL_HEIGHT,
    3.97,
    4.5,
    FINISHED_FLOOR_Y + INTERIOR_WALL_HEIGHT / 2,
    -2.915).name = 'Kitchen washroom partition';

  addDoorPartition(partitions, materials, {
    name: 'Washroom entrance',
    x: 0,
    z: -0.85,
    start: 4.42,
    end: 6.90,
    openingStart: 5.55,
    openingEnd: 6.45,
  });

  return partitions;
}


// Original function used by main.js.

export function createModernRooms() {
  const rooms = new THREE.Group();
  rooms.name = 'Modern rooms';

  // Add the kitchen, dining area, and washroom to rooms.

  const materials = createModernMaterials();

  addWoodenFloor(rooms,
    'Hallway wooden floor', HALLWAY, materials);

  addWoodenFloor(rooms,
    'Kitchen wooden floor', KITCHEN, materials);

  addWoodenFloor(rooms,
    'Dining wooden floor', DINING_ROOM, materials);

  addTiledFloor(rooms, WASHROOM, materials);

  rooms.add(
    createKitchenFurniture(materials),
    createDiningFurniture(materials),
    createWashroomFurniture(materials),
    createModernPartitions(materials)
  );

  return rooms;
}
