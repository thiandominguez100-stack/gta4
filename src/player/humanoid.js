import * as THREE from 'three';

function material(color, roughness = 0.82, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color: color, roughness: roughness, metalness: metalness });
}
function ellipsoid(parent, name, position, scale, mat, segments = 18) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, segments, Math.max(10, Math.floor(segments * 0.72))),
    mat
  );
  mesh.name = name;
  mesh.position.set(position[0], position[1], position[2]);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function capsuleLimb(parent, name, length, radius, mat) {
  const group = new THREE.Group();
  group.name = name;
  const geometry = new THREE.CapsuleGeometry(radius, Math.max(0.02, length - radius * 2), 5, 10);
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.y = -length / 2;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  parent.add(group);
  return group;
}
function makeArm(root, side, jacketMat, skinMat, detailMat) {
  const shoulder = new THREE.Group();
  shoulder.position.set(side * 0.355, 1.48, 0);
  root.add(shoulder);
  ellipsoid(shoulder, 'shoulder-volume', [0, -0.045, 0], [0.125, 0.13, 0.125], jacketMat);
  const upper = capsuleLimb(shoulder, 'upper-arm', 0.39, 0.092, jacketMat);
  upper.position.y = -0.08;
  const elbow = new THREE.Group();
  elbow.position.y = -0.42;
  shoulder.add(elbow);
  ellipsoid(elbow, 'elbow', [0, 0, 0], [0.082, 0.085, 0.085], jacketMat);
  const lower = capsuleLimb(elbow, 'forearm', 0.34, 0.073, jacketMat);
  lower.position.y = -0.035;
  const wrist = new THREE.Group();
  wrist.position.y = -0.37;
  elbow.add(wrist);
  ellipsoid(wrist, 'wrist', [0, 0, 0], [0.065, 0.065, 0.065], skinMat);
  ellipsoid(wrist, 'hand', [0, -0.09, 0.012], [0.069, 0.105, 0.052], skinMat);
  return { shoulder: shoulder, elbow: elbow, wrist: wrist };
}
function makeLeg(root, side, trouserMat, shoeMat) {
  const hip = new THREE.Group();
  hip.position.set(side * 0.145, 0.91, 0);
  root.add(hip);
  ellipsoid(hip, 'hip-joint', [0, -0.03, 0], [0.145, 0.16, 0.15], trouserMat);
  const thigh = capsuleLimb(hip, 'thigh', 0.45, 0.12, trouserMat);
  thigh.position.y = -0.13;
  const knee = new THREE.Group();
  knee.position.y = -0.46;
  hip.add(knee);
  ellipsoid(knee, 'knee', [0, 0, 0], [0.105, 0.105, 0.105], trouserMat);
  const shin = capsuleLimb(knee, 'shin', 0.43, 0.087, trouserMat);
  shin.position.y = -0.035;
  const ankle = new THREE.Group();
  ankle.position.y = -0.42;
  knee.add(ankle);
  ellipsoid(ankle, 'ankle', [0, 0, 0], [0.085, 0.09, 0.09], trouserMat);
  ellipsoid(ankle, 'shoe-upper', [0, -0.075, 0.065], [0.105, 0.09, 0.19], shoeMat);
  ellipsoid(ankle, 'shoe-sole', [0, -0.135, 0.075], [0.108, 0.035, 0.195], material(0x17191d, 0.95));
  return { hip: hip, knee: knee, ankle: ankle };
}

/**
 * Original procedural humanoid. Smooth anatomical volumes and articulated
 * joints replace the cube/voxel placeholder; this is still a prototype rig.
 */
export function createHumanoid(options = {}) {
  const skinMat = material(options.skin || 0x9b6f55, 0.9);
  const jacketMat = material(options.jacket || 0x26313a, 0.88);
  const shirtMat = material(options.shirt || 0x8a8d8d, 0.9);
  const trouserMat = material(options.trousers || 0x303640, 0.92);
  const shoeMat = material(options.shoes || 0x272321, 0.96);
  const hairMat = material(options.hair || 0x211d1b, 0.98);
  const detailMat = material(0x151a20, 0.72, 0.08);
  const root = new THREE.Group();
  root.name = options.name || 'human-character';

  // Continuous lathe torso gives waist, chest and shoulder taper.
  const profile = [
    new THREE.Vector2(0.18, 0.83), new THREE.Vector2(0.235, 0.91),
    new THREE.Vector2(0.285, 1.12), new THREE.Vector2(0.355, 1.39),
    new THREE.Vector2(0.325, 1.52), new THREE.Vector2(0.205, 1.59),
    new THREE.Vector2(0.115, 1.62)
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(profile, 24), jacketMat);
  torso.name = 'jacket-torso';
  torso.castShadow = true;
  torso.receiveShadow = true;
  root.add(torso);
  ellipsoid(root, 'shirt-front', [0, 1.29, 0.198], [0.145, 0.36, 0.035], shirtMat);
  const zipper = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.49, 0.012), detailMat);
  zipper.position.set(0, 1.27, 0.235);
  root.add(zipper);
  for (const side of [-1, 1]) {
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.09, 0.018), jacketMat);
    pocket.position.set(side * 0.205, 1.22, 0.205);
    pocket.castShadow = true;
    root.add(pocket);
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.009, 0.021), detailMat);
    seam.position.set(side * 0.205, 1.265, 0.216);
    root.add(seam);
  }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.16, 14), skinMat);
  neck.position.y = 1.67;
  neck.castShadow = true;
  root.add(neck);
  ellipsoid(root, 'head', [0, 1.83, 0.015], [0.166, 0.218, 0.151], skinMat, 24);
  ellipsoid(root, 'hair-cap', [0, 1.985, -0.002], [0.171, 0.105, 0.158], hairMat, 20);
  ellipsoid(root, 'hair-back', [0, 1.84, -0.112], [0.155, 0.17, 0.085], hairMat, 16);
  for (const side of [-1, 1]) {
    ellipsoid(root, 'ear', [side * 0.164, 1.84, 0.01], [0.034, 0.055, 0.035], skinMat);
    ellipsoid(root, 'eye-white', [side * 0.061, 1.865, 0.145], [0.033, 0.022, 0.014], material(0xd9d4cb, 0.8), 12);
    ellipsoid(root, 'pupil', [side * 0.061, 1.865, 0.158], [0.012, 0.014, 0.008], detailMat, 10);
    const brow = ellipsoid(root, 'eyebrow', [side * 0.061, 1.902, 0.147], [0.043, 0.009, 0.012], hairMat, 12);
    brow.rotation.z = side * -0.08;
  }
  ellipsoid(root, 'nose', [0, 1.817, 0.169], [0.026, 0.042, 0.034], skinMat, 12);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.007, 0.009), detailMat);
  mouth.position.set(0, 1.765, 0.153);
  root.add(mouth);

  const leftArm = makeArm(root, -1, jacketMat, skinMat, detailMat);
  const rightArm = makeArm(root, 1, jacketMat, skinMat, detailMat);
  const leftLeg = makeLeg(root, -1, trouserMat, shoeMat);
  const rightLeg = makeLeg(root, 1, trouserMat, shoeMat);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.103, 0.018, 7, 20), shirtMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.605;
  root.add(collar);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.045, 24), detailMat);
  belt.position.y = 0.9;
  root.add(belt);
  root.traverse((object) => {
    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });
  return {
    root: root, leftArm: leftArm, rightArm: rightArm,
    leftLeg: leftLeg, rightLeg: rightLeg, torso: torso, baseY: 0
  };
}

export function updateHumanoid(rig, deltaTime, speed, time, sprinting = false) {
  const intensity = Math.min(1, speed / (sprinting ? 7.5 : 4.2));
  const stride = time * (sprinting ? 10.5 : 8.2);
  const swing = Math.sin(stride) * intensity;
  rig.leftLeg.hip.rotation.x = swing * 0.72;
  rig.rightLeg.hip.rotation.x = -swing * 0.72;
  rig.leftLeg.knee.rotation.x = Math.max(0, -swing) * 0.78;
  rig.rightLeg.knee.rotation.x = Math.max(0, swing) * 0.78;
  rig.leftArm.shoulder.rotation.x = -swing * 0.48 - intensity * 0.08;
  rig.rightArm.shoulder.rotation.x = swing * 0.48 - intensity * 0.08;
  rig.leftArm.elbow.rotation.x = -0.12 - Math.max(0, -swing) * 0.35;
  rig.rightArm.elbow.rotation.x = -0.12 - Math.max(0, swing) * 0.35;
  rig.root.position.y = rig.baseY + Math.abs(Math.sin(stride * 2)) * 0.025 * intensity;
  rig.torso.rotation.x = -0.035 - intensity * (sprinting ? 0.11 : 0.045);
}
