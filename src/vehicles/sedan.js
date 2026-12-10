import * as THREE from 'three';

const paint = (color, roughness = 0.36, metalness = 0.52) =>
  new THREE.MeshStandardMaterial({ color: color, roughness: roughness, metalness: metalness });
const glass = new THREE.MeshStandardMaterial({
  color: 0x243746, roughness: 0.19, metalness: 0.18, transparent: true, opacity: 0.82
});
const rubber = new THREE.MeshStandardMaterial({ color: 0x151719, roughness: 0.96 });
const chrome = new THREE.MeshStandardMaterial({ color: 0x8e999f, roughness: 0.24, metalness: 0.86 });
function part(parent, geometry, material, position, name) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
export function createSedan(scene, physics, position = [8, 0.76, 3]) {
  const group = new THREE.Group();
  group.name = 'original-city-sedan';
  const bodyMat = paint(0x263b4b);
  const roofMat = paint(0x1d2c39, 0.42, 0.42);
  const wheelGroups = [];
  part(group, new THREE.BoxGeometry(2.02, 0.53, 4.18), bodyMat, [0, -0.04, 0], 'lower-body');
  part(group, new THREE.BoxGeometry(1.88, 0.2, 1.14), bodyMat, [0, 0.25, -1.34], 'hood');
  part(group, new THREE.BoxGeometry(1.88, 0.19, 1.04), bodyMat, [0, 0.23, 1.54], 'trunk');
  part(group, new THREE.BoxGeometry(1.63, 0.82, 1.92), roofMat, [0, 0.63, 0.02], 'roof');
  part(group, new THREE.BoxGeometry(1.72, 0.63, 0.055), glass, [0, 0.62, -0.94], 'front-windshield');
  part(group, new THREE.BoxGeometry(1.72, 0.61, 0.055), glass, [0, 0.61, 1.00], 'rear-windshield');
  for (const side of [-1, 1]) {
    part(group, new THREE.BoxGeometry(0.055, 0.52, 1.35), glass, [side * 0.91, 0.63, 0.02], 'side-window');
    part(group, new THREE.BoxGeometry(0.045, 0.07, 3.4), chrome, [side * 1.0, -0.04, 0], 'side-trim');
    for (const z of [-1.35, 1.35]) {
      const wheel = new THREE.Group();
      wheel.position.set(side * 0.99, -0.07, z);
      const tire = part(wheel, new THREE.CylinderGeometry(0.34, 0.34, 0.22, 18), rubber, [0, 0, 0], 'tire');
      tire.rotation.z = Math.PI / 2;
      const hub = part(wheel, new THREE.CylinderGeometry(0.17, 0.17, 0.235, 12), chrome, [0, 0, 0], 'wheel-hub');
      hub.rotation.z = Math.PI / 2;
      group.add(wheel);
      wheelGroups.push(wheel);
    }
  }
  for (const x of [-0.68, 0.68]) {
    const headlight = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.13, 0.055),
      new THREE.MeshStandardMaterial({ color: 0xe9e4cf, emissive: 0xffdca3, emissiveIntensity: 0.75 })
    );
    headlight.position.set(x, 0.07, -2.105);
    group.add(headlight);
    part(group, new THREE.BoxGeometry(0.42, 0.15, 0.055),
      new THREE.MeshStandardMaterial({ color: 0x7d1d20, emissive: 0x8e080b, emissiveIntensity: 0.3 }),
      [x, 0.07, 2.105], 'tail-light');
  }
  part(group, new THREE.BoxGeometry(1.48, 0.045, 0.05), chrome, [0, -0.07, -2.13], 'front-bumper');
  part(group, new THREE.BoxGeometry(1.48, 0.045, 0.05), chrome, [0, -0.07, 2.13], 'rear-bumper');
  part(group, new THREE.BoxGeometry(0.72, 0.035, 0.015), chrome, [0, -0.02, -2.16], 'front-grille');
  const body = physics.createVehicleBody(position[0], position[1], position[2]);
  group.position.set(position[0], position[1] + 0.045, position[2]);
  scene.add(group);
  return { group: group, body: body, wheelGroups: wheelGroups, speed: 0 };
}
export function syncSedan(vehicle, deltaTime) {
  const body = vehicle.body;
  vehicle.group.position.set(body.position.x, body.position.y + 0.045, body.position.z);
  vehicle.group.quaternion.set(body.quaternion.x, body.quaternion.y, body.quaternion.z, body.quaternion.w);
  const speed = Math.hypot(body.velocity.x, body.velocity.z);
  vehicle.speed = speed;
  for (let i = 0; i < vehicle.wheelGroups.length; i++) {
    const wheel = vehicle.wheelGroups[i];
    wheel.rotation.x += (speed * deltaTime) / 0.34;
    if (wheel.position.z < 0) wheel.rotation.y = vehicle.steeringAngle || 0;
  }
}


// Lightweight AI traffic cars are visual-only: their routes do not add rigid
// bodies to the physics solver, keeping the browser game responsive.
export function createTrafficVehicle(scene, options = {}) {
  const police = Boolean(options.police);
  const bodyMaterial = paint(options.color || (police ? 0xe7e9e8 : 0x647985), 0.42, 0.28);
  const roofMaterial = paint(police ? 0x192c40 : 0x26343c, 0.38, 0.32);
  const windowMaterial = new THREE.MeshStandardMaterial({
    color: 0x243946, roughness: 0.2, metalness: 0.16, transparent: true, opacity: 0.84
  });
  const wheelGroups = [];
  const group = new THREE.Group();
  group.name = police ? 'ai-police-cruiser' : 'ai-traffic-car';

  part(group, new THREE.BoxGeometry(1.92, 0.5, 4.05), bodyMaterial, [0, 0.48, 0], 'traffic-body');
  part(group, new THREE.BoxGeometry(1.82, 0.18, 1.12), bodyMaterial, [0, 0.68, -1.36], 'traffic-hood');
  part(group, new THREE.BoxGeometry(1.82, 0.17, 0.94), bodyMaterial, [0, 0.66, 1.48], 'traffic-trunk');
  part(group, new THREE.BoxGeometry(1.55, 0.72, 1.9), roofMaterial, [0, 1.02, 0.02], 'traffic-roof');
  part(group, new THREE.BoxGeometry(1.5, 0.48, 0.055), windowMaterial, [0, 1.0, -0.95], 'traffic-windshield');
  part(group, new THREE.BoxGeometry(1.5, 0.46, 0.055), windowMaterial, [0, 0.99, 1.0], 'traffic-rear-glass');
  for (const side of [-1, 1]) {
    part(group, new THREE.BoxGeometry(0.055, 0.43, 1.35), windowMaterial, [side * 0.79, 1.02, 0.02], 'traffic-side-glass');
    if (police) {
      part(group, new THREE.BoxGeometry(0.055, 0.22, 1.48), roofMaterial,
        [side * 0.966, 0.55, 0.05], 'police-door-stripe');
    }
    for (const z of [-1.32, 1.32]) {
      const wheel = new THREE.Group();
      wheel.position.set(side * 0.96, 0.32, z);
      const tire = part(wheel, new THREE.CylinderGeometry(0.31, 0.31, 0.2, 16), rubber, [0, 0, 0], 'traffic-tire');
      tire.rotation.z = Math.PI / 2;
      const hub = part(wheel, new THREE.CylinderGeometry(0.145, 0.145, 0.215, 12), chrome, [0, 0, 0], 'traffic-hub');
      hub.rotation.z = Math.PI / 2;
      group.add(wheel);
      wheelGroups.push(wheel);
    }
  }
  const headlamp = new THREE.MeshStandardMaterial({ color: 0xe8e2d0, emissive: 0xffd9a0, emissiveIntensity: 0.5 });
  const tailLamp = new THREE.MeshStandardMaterial({ color: 0x7e2023, emissive: 0x890b0e, emissiveIntensity: 0.35 });
  for (const x of [-0.65, 0.65]) {
    part(group, new THREE.BoxGeometry(0.38, 0.12, 0.045), headlamp, [x, 0.55, -2.04], 'traffic-headlight');
    part(group, new THREE.BoxGeometry(0.36, 0.12, 0.045), tailLamp, [x, 0.55, 2.04], 'traffic-taillight');
  }

  const policeLights = [];
  if (police) {
    const bar = paint(0x111b25, 0.4, 0.45);
    part(group, new THREE.BoxGeometry(0.78, 0.055, 0.2), bar, [0, 1.4, 0.02], 'police-lightbar');
    const red = new THREE.MeshStandardMaterial({ color: 0xe53835, emissive: 0xff1717, emissiveIntensity: 1.2 });
    const blue = new THREE.MeshStandardMaterial({ color: 0x286bd8, emissive: 0x164dff, emissiveIntensity: 1.2 });
    policeLights.push(part(group, new THREE.BoxGeometry(0.28, 0.12, 0.17), red, [-0.23, 1.48, 0.02], 'police-red-light'));
    policeLights.push(part(group, new THREE.BoxGeometry(0.28, 0.12, 0.17), blue, [0.23, 1.48, 0.02], 'police-blue-light'));
  }

  group.traverse((object) => {
    if (object.isMesh) {
      object.castShadow = false;
      object.receiveShadow = false;
    }
  });
  scene.add(group);
  return { group, wheelGroups, policeLights, speed: 0 };
}
