import * as THREE from 'three';
import { seededRandom } from '../core/math.js';

const mat = (color, roughness = 0.86, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color: color, roughness: roughness, metalness: metalness });

function addBox(parent, geometry, material, x, y, z, name = '') {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createBuilding(scene, physics, x, z, width, depth, height, style, random, index) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.name = 'building-' + index;

  const palettes = {
    downtown: [0x626c75, 0x777a78, 0x8b8174, 0x4b5964, 0x9a9388],
    residential: [0x9b8b78, 0x927d6e, 0x756f67, 0xa49a88, 0x6f7475],
    industrial: [0x77766f, 0x666b69, 0x817d73, 0x6b7075],
    waterfront: [0x8c897d, 0x8f8174, 0x737e80, 0x9a9586]
  };
  const wall = mat(palettes[style][Math.floor(random() * palettes[style].length)]);
  const trim = mat(style === 'downtown' ? 0x343e46 : 0x514d48, 0.72, 0.12);
  const glass = new THREE.MeshStandardMaterial({
    color: style === 'downtown' ? 0x263b49 : 0x35464a,
    roughness: 0.22,
    metalness: 0.18,
    emissive: 0x1a2630,
    emissiveIntensity: 0.14
  });
  const warmGlass = new THREE.MeshStandardMaterial({
    color: 0xa78b5d,
    roughness: 0.35,
    emissive: 0x5b3d1a,
    emissiveIntensity: 0.22
  });

  addBox(group, new THREE.BoxGeometry(width, height, depth), wall, 0, height / 2, 0, 'main-structure');

  const baseHeight = Math.min(3.2, height * 0.18);
  addBox(group, new THREE.BoxGeometry(width + 0.16, 0.18, depth + 0.16), trim, 0, baseHeight, 0, 'stone-belt-course');

  // Ground-floor storefronts: glass, separate door panels and lintel band.
  for (const side of [-1, 1]) {
    const door = addBox(group, new THREE.BoxGeometry(0.88, 2.35, 0.055), glass,
      side * width * 0.22, 1.2, depth / 2 + 0.035, 'storefront-door');
    door.castShadow = false;
    for (const windowSide of [-1, 1]) {
      const shopWindow = addBox(group, new THREE.BoxGeometry(width * 0.25, 1.65, 0.045), glass,
        side * width * 0.39 + windowSide * width * 0.10, 1.28, depth / 2 + 0.04, 'shop-window');
      shopWindow.castShadow = false;
    }
  }
  addBox(group, new THREE.BoxGeometry(width + 0.2, 0.16, 0.18), trim, 0, 2.55, depth / 2 + 0.03, 'shop-lintel');

  // Window bays are batched to reduce draw calls.
  const floorCount = Math.max(2, Math.floor((height - baseHeight) / 3.25));
  const columnsFront = Math.max(2, Math.floor(width / 4.1));
  const columnsSide = Math.max(2, Math.floor(depth / 4.2));
  const placements = [];
  for (let floor = 0; floor < floorCount; floor++) {
    const y = baseHeight + 1.5 + floor * 3.12;
    for (let column = 0; column < columnsFront; column++) {
      const xPos = -width / 2 + (column + 0.5) * width / columnsFront;
      placements.push([xPos, y, depth / 2 + 0.045, 0]);
      placements.push([xPos, y, -depth / 2 - 0.045, Math.PI]);
    }
    for (let column = 0; column < columnsSide; column++) {
      const zPos = -depth / 2 + (column + 0.5) * depth / columnsSide;
      placements.push([width / 2 + 0.045, y, zPos, Math.PI / 2]);
      placements.push([-width / 2 - 0.045, y, zPos, -Math.PI / 2]);
    }
  }
  const windows = new THREE.InstancedMesh(new THREE.BoxGeometry(1.05, 1.22, 0.07), glass, placements.length);
  const dummy = new THREE.Object3D();
  placements.forEach((placement, i) => {
    dummy.position.set(placement[0], placement[1], placement[2]);
    dummy.rotation.set(0, placement[3], 0);
    dummy.scale.set(Math.min(1.2, width / columnsFront / 3), 1, 1);
    dummy.updateMatrix();
    windows.setMatrixAt(i, dummy.matrix);
  });
  windows.instanceMatrix.needsUpdate = true;
  windows.castShadow = false;
  windows.receiveShadow = true;
  group.add(windows);

  // Pilasters, cornice and parapet add facade depth and a readable roof silhouette.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(group, new THREE.BoxGeometry(0.22, height, 0.22), trim,
        sx * (width / 2 - 0.14), height / 2, sz * (depth / 2 - 0.14), 'corner-pilaster');
    }
  }
  addBox(group, new THREE.BoxGeometry(width + 0.65, 0.35, depth + 0.65), trim, 0, height + 0.16, 0, 'roof-cornice');
  const parapet = 0.8;
  for (const side of [-1, 1]) {
    addBox(group, new THREE.BoxGeometry(width + 0.2, parapet, 0.18), wall,
      0, height + 0.58, side * (depth / 2 - 0.08), 'roof-parapet');
    addBox(group, new THREE.BoxGeometry(0.18, parapet, depth + 0.2), wall,
      side * (width / 2 - 0.08), height + 0.58, 0, 'roof-parapet');
  }
  addBox(group, new THREE.BoxGeometry(Math.min(5.2, width * 0.38), 2.3, Math.min(5, depth * 0.32)), trim,
    width * 0.12, height + 1.15, -depth * 0.12, 'roof-service-room');
  for (let unit = 0; unit < 2; unit++) {
    addBox(group, new THREE.BoxGeometry(1.8, 0.9, 1.5), mat(0x6b7375, 0.72, 0.22),
      -width * 0.22 + unit * 2.2, height + 0.48, depth * 0.18, 'rooftop-hvac');
  }

  if (style === 'residential') {
    for (let floor = 1; floor < Math.min(floorCount, 5); floor++) {
      if (random() > 0.58) continue;
      const balconyY = baseHeight + floor * 3.12 + 0.25;
      addBox(group, new THREE.BoxGeometry(2.8, 0.14, 0.72), trim, 0, balconyY, depth / 2 + 0.28, 'balcony-slab');
      addBox(group, new THREE.BoxGeometry(2.8, 0.65, 0.055), trim, 0, balconyY + 0.39, depth / 2 + 0.61, 'balcony-rail');
    }
  } else if (style === 'industrial') {
    addBox(group, new THREE.BoxGeometry(width * 0.42, 1.5, 0.16), trim, 0, height * 0.45, depth / 2 + 0.12, 'loading-dock-sign');
  } else if (style === 'downtown') {
    addBox(group, new THREE.BoxGeometry(width * 0.36, 0.8, 0.12), warmGlass, 0, height + 0.74, depth / 2 + 0.2, 'rooftop-sign');
  }

  scene.add(group);
  physics.addStaticBox(x, height / 2, z, width / 2, height / 2, depth / 2);
  return group;
}

function createTree(scene, x, z, scale = 1) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * scale, 0.26 * scale, 2.3 * scale, 7),
    mat(0x4d3929)
  );
  trunk.position.set(x, 1.15 * scale, z);
  trunk.castShadow = true;
  scene.add(trunk);
  const crown = new THREE.Group();
  crown.position.set(x, 2.55 * scale, z);
  const leaves = mat(0x526b50, 0.96);
  for (let i = 0; i < 3; i++) {
    const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry((1.15 - i * 0.1) * scale, 1), leaves);
    sphere.position.set((i - 1) * 0.45 * scale, i * 0.25 * scale, (1 - i) * 0.24 * scale);
    sphere.castShadow = true;
    crown.add(sphere);
  }
  scene.add(crown);
}
function createStreetLight(scene, x, z) {
  const poleMat = mat(0x43484a, 0.62, 0.48);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 6.2, 8), poleMat);
  pole.position.set(x, 3.1, z);
  pole.castShadow = true;
  scene.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.07, 0.07), poleMat);
  arm.position.set(x + 0.55, 6.05, z);
  scene.add(arm);
  const lamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.12, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xd7c89f, emissive: 0xe1bf7d, emissiveIntensity: 0.6 })
  );
  lamp.position.set(x + 1.08, 5.98, z);
  scene.add(lamp);
}
function createRoad(scene, x, z, width, depth, roadMaterial) {
  const road = new THREE.Mesh(new THREE.BoxGeometry(width, 0.12, depth), roadMaterial);
  road.position.set(x, -0.02, z);
  road.receiveShadow = true;
  scene.add(road);
}
function createPark(scene, x, z) {
  const grass = new THREE.Mesh(new THREE.BoxGeometry(54, 0.16, 54), mat(0x53664d, 0.98));
  grass.position.set(x, 0.02, z);
  grass.receiveShadow = true;
  scene.add(grass);
  const pathMat = mat(0x9a9585);
  addBox(scene, new THREE.BoxGeometry(5, 0.08, 50), pathMat, x, 0.14, z, 'park-path');
  addBox(scene, new THREE.BoxGeometry(50, 0.08, 5), pathMat, x, 0.14, z, 'park-path');
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    createTree(scene, x + Math.cos(angle) * 20, z + Math.sin(angle) * 20, 0.8 + (i % 3) * 0.12);
  }
  for (const offset of [-10, 10]) {
    const bench = mat(0x594b3b);
    addBox(scene, new THREE.BoxGeometry(2.2, 0.14, 0.55), bench, x + offset, 0.62, z - 7, 'park-bench-seat');
    addBox(scene, new THREE.BoxGeometry(2.2, 0.65, 0.12), bench, x + offset, 0.93, z - 7.2, 'park-bench-back');
  }
}
function createBridge(scene, physics, waterX) {
  const steel = mat(0x4b555d, 0.66, 0.56);
  const concrete = mat(0x777c7c, 0.93);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(104, 0.28, 15), concrete);
  deck.position.set(waterX, 0.02, 0);
  deck.receiveShadow = true;
  deck.castShadow = true;
  scene.add(deck);
  physics.addStaticBox(waterX, 0.02, 0, 52, 0.14, 7.5);
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(104, 1.1, 0.28), steel);
    rail.position.set(waterX, 1.0, side * 7.25);
    rail.castShadow = true;
    scene.add(rail);
    for (let i = 0; i < 27; i++) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.25, 0.16), steel);
      post.position.set(waterX - 50 + i * 3.85, 1.02, side * 7.18);
      scene.add(post);
    }
  }
  for (const x of [waterX - 24, waterX, waterX + 24]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.4, 5.8, 14), concrete);
    pier.position.set(x, -1.8, 0);
    pier.castShadow = true;
    scene.add(pier);
    physics.addStaticBox(x, -1.8, 0, 1.2, 2.9, 7);
  }
  for (let i = 0; i < 34; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.025, 0.18), mat(0xd8d6ce));
    stripe.position.set(waterX - 50 + i * 3.05, 0.18, 0);
    scene.add(stripe);
  }
}
function createDock(scene, x, z) {
  const wood = mat(0x62513e, 0.92);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(34, 0.42, 10), wood);
  deck.position.set(x, 0.35, z);
  deck.castShadow = true;
  deck.receiveShadow = true;
  scene.add(deck);
  for (let i = 0; i < 18; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.035, 10.1), mat(i % 2 ? 0x756047 : 0x574936));
    plank.position.set(x - 16 + i * 1.85, 0.58, z);
    scene.add(plank);
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 3.5, 9), wood);
      pile.position.set(x + sx * 15, -0.9, z + sz * 4.3);
      pile.castShadow = true;
      scene.add(pile);
    }
  }
}

export function createCity(scene, physics) {
  const random = seededRandom(4112026);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(620, 620), mat(0x555b58, 0.98));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.11;
  ground.receiveShadow = true;
  scene.add(ground);

  const roadMaterial = mat(0x252b30, 0.96);
  const sidewalkMaterial = mat(0x878783, 0.95);
  const lineMaterial = mat(0xc6c2b6, 0.82);
  const roadCenters = [-210, -140, -70, 0, 70, 140, 210];

  for (const road of roadCenters) {
    createRoad(scene, road, 0, 14, 440, roadMaterial);
    createRoad(scene, 0, road, 440, 14, roadMaterial);
    for (const side of [-1, 1]) {
      const sidewalkA = new THREE.Mesh(new THREE.BoxGeometry(3, 0.22, 440), sidewalkMaterial);
      sidewalkA.position.set(road + side * 8.5, 0.01, 0);
      sidewalkA.receiveShadow = true;
      scene.add(sidewalkA);
      const sidewalkB = new THREE.Mesh(new THREE.BoxGeometry(440, 0.22, 3), sidewalkMaterial);
      sidewalkB.position.set(0, 0.01, road + side * 8.5);
      sidewalkB.receiveShadow = true;
      scene.add(sidewalkB);
    }
  }

  for (let p = -205; p <= 205; p += 12) {
    for (const z of [-7.2, 7.2]) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 5), lineMaterial);
      dash.position.set(0, 0.055, p + z * 0.1);
      scene.add(dash);
    }
    for (const x of [-7.2, 7.2]) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(5, 0.025, 0.16), lineMaterial);
      dash.position.set(p + x * 0.1, 0.055, 0);
      scene.add(dash);
    }
  }

  for (const x of roadCenters) {
    for (const z of roadCenters) {
      if (Math.abs(x) > 150 || Math.abs(z) > 150) continue;
      for (let i = 0; i < 6; i++) {
        const stripeA = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.025, 0.5), lineMaterial);
        stripeA.position.set(x - 4.5 + i * 1.8, 0.06, z - 6.2);
        scene.add(stripeA);
        const stripeB = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.025, 1.1), lineMaterial);
        stripeB.position.set(x + 6.2, 0.06, z - 4.5 + i * 1.8);
        scene.add(stripeB);
      }
    }
  }

  const buildingGroups = [];
  let buildingIndex = 0;
  const cells = [-175, -105, -35, 35, 105, 175];
  cells.forEach((bx, ix) => {
    cells.forEach((bz, iz) => {
      if (ix === 3 && iz === 3) {
        createPark(scene, bx, bz);
        return;
      }
      const distance = Math.hypot(bx, bz);
      const style = bx > 100 ? 'waterfront'
        : distance < 105 ? 'downtown'
        : (ix < 2 || iz > 3) ? 'residential'
        : 'industrial';
      const buildingCount = style === 'downtown' ? 2 : (random() > 0.28 ? 2 : 1);
      for (let n = 0; n < buildingCount; n++) {
        const parcelWidth = buildingCount === 1 ? 34 : 25;
        const parcelDepth = buildingCount === 1 ? 34 : 25;
        const xOffset = buildingCount === 1 ? 0 : (n === 0 ? -14 : 14);
        const zOffset = buildingCount === 1 ? 0 : (n === 0 ? -9 : 9);
        const width = parcelWidth * (0.78 + random() * 0.12);
        const depth = parcelDepth * (0.78 + random() * 0.12);
        const height = style === 'downtown' ? 24 + random() * 42
          : style === 'residential' ? 10 + random() * 15
          : style === 'industrial' ? 8 + random() * 10
          : 13 + random() * 20;
        buildingGroups.push(createBuilding(scene, physics, bx + xOffset, bz + zOffset,
          width, depth, height, style, random, buildingIndex++));
      }
    });
  });

  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(112, 580),
    new THREE.MeshStandardMaterial({
      color: 0x294653, roughness: 0.25, metalness: 0.24,
      transparent: true, opacity: 0.92
    })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(260, -0.28, 0);
  scene.add(water);

  // The sea wall is split around the road bridge, leaving a continuous approach.
  const wallMat = mat(0x656e6e);
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(3, 2.6, 210), wallMat);
    wall.position.set(204, 0.85, side * 115);
    wall.castShadow = true;
    scene.add(wall);
    physics.addStaticBox(204, 0.85, side * 115, 1.5, 1.3, 105);
  }
  createBridge(scene, physics, 252);
  createDock(scene, 180, 150);
  createDock(scene, 180, -150);

  const craneMat = mat(0x555f64, 0.72, 0.62);
  for (const z of [-110, 110]) {
    const mast = new THREE.Mesh(new THREE.BoxGeometry(0.65, 22, 0.65), craneMat);
    mast.position.set(178, 11, z);
    mast.castShadow = true;
    scene.add(mast);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(23, 0.72, 0.72), craneMat);
    boom.position.set(188, 21.4, z);
    boom.castShadow = true;
    scene.add(boom);
    const containerMaterial = mat(0x7c4c3b, 0.72, 0.24);
    for (let i = 0; i < 4; i++) {
      const container = new THREE.Mesh(new THREE.BoxGeometry(12, 2.8, 2.7), containerMaterial);
      container.position.set(155 + (i % 2) * 14, 1.4 + Math.floor(i / 2) * 3, z + 8);
      container.castShadow = true;
      scene.add(container);
      physics.addStaticBox(container.position.x, container.position.y, container.position.z, 6, 1.4, 1.35);
    }
  }

  for (let i = -3; i <= 3; i++) {
    for (const offset of [-11, 11]) {
      createStreetLight(scene, i * 70 + offset, -11);
      createStreetLight(scene, -11, i * 70 + offset);
    }
  }

  const pedestrianRoutes = [];
  for (const bx of [-175, -105, -35, 35, 105, 175]) {
    for (const bz of [-175, -105, -35, 35, 105, 175]) {
      if (bx > 130 && Math.abs(bz) > 80) continue;
      pedestrianRoutes.push([
        new THREE.Vector3(bx - 26, 0, bz - 26),
        new THREE.Vector3(bx + 26, 0, bz - 26),
        new THREE.Vector3(bx + 26, 0, bz + 26),
        new THREE.Vector3(bx - 26, 0, bz + 26)
      ]);
    }
  }


  const trafficRoutes = [
    [
      new THREE.Vector3(-140, 0, -143),
      new THREE.Vector3(143, 0, -143),
      new THREE.Vector3(143, 0, 140),
      new THREE.Vector3(-143, 0, 140)
    ],
    [
      new THREE.Vector3(-70, 0, -73),
      new THREE.Vector3(73, 0, -73),
      new THREE.Vector3(73, 0, 70),
      new THREE.Vector3(-73, 0, 70)
    ]
  ];

  const missionTarget = new THREE.Vector3(190, 0.2, 150);
  return {
    pedestrianRoutes: pedestrianRoutes,
    trafficRoutes: trafficRoutes,
    missionTarget: missionTarget,
    counts: { buildings: buildingGroups.length, blocks: 36, districts: 4 }
  };
}
