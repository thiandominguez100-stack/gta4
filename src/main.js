import * as THREE from 'three';
import { PhysicsWorld } from './core/physics.js';
import { approach, clamp, dampAngle, normalizeXZ } from './core/math.js';
import { createCity } from './world/city.js';
import { createHumanoid, updateHumanoid } from './player/humanoid.js';
import { createSedan, createTrafficVehicle, syncSedan } from './vehicles/sedan.js';
import { stepDriveModel, readVehicleInput } from './vehicles/drive-model.js';
import { AudioEngine } from './audio/audio.js';

const canvas = document.querySelector('#game-canvas');
const loading = document.querySelector('#loading');
const loadingText = document.querySelector('#loading-text');
const statusText = document.querySelector('#status-text');
const objectiveText = document.querySelector('#objective-text');
const promptText = document.querySelector('#prompt-text');
const speedText = document.querySelector('#speed-text');
const timeText = document.querySelector('#time-text');
const minimap = document.querySelector('#minimap');
const mapContext = minimap.getContext('2d');
const audioButton = document.querySelector('#audio-toggle');
const vehicleActionButton = document.querySelector('#vehicle-action');

let renderer, scene, camera, physics, city, player, vehicle, missionMarker, audio;
let activeVehicle = false;
let missionComplete = false;
let gameTime = 9.2;
let cameraYaw = 0;
let cameraPitch = 0.18;
let cameraDistance = 6.7;
let playerYaw = Math.PI;
let elapsed = 0;
let hudTimer = 0;
const keys = new Set();
const pedestrians = [];
const trafficVehicles = [];
const VEHICLE_INTERACTION_DISTANCE = 8.0;
const clock = new THREE.Clock();
const targetCameraPosition = new THREE.Vector3();
const cameraLookTarget = new THREE.Vector3();
const playerPalette = [
  { skin: 0x94694f, jacket: 0x3b4852, shirt: 0x777d7d, trousers: 0x303943 },
  { skin: 0xb78362, jacket: 0x5a4237, shirt: 0xb0a18d, trousers: 0x34353b },
  { skin: 0x74513e, jacket: 0x3c4a3e, shirt: 0x9b9d90, trousers: 0x3f4144 },
  { skin: 0xc39572, jacket: 0x4a4b54, shirt: 0x8e8b80, trousers: 0x2e3741 }
];

function setLoading(message) { loadingText.textContent = message; }

function createRenderer() {
  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
}

function createEnvironment() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9baeb7);
  scene.fog = new THREE.FogExp2(0x9baeb7, 0.00165);
  camera = new THREE.PerspectiveCamera(63, window.innerWidth / window.innerHeight, 0.1, 620);

  scene.add(new THREE.HemisphereLight(0xc9d8e4, 0x4a4c42, 1.55));
  const sun = new THREE.DirectionalLight(0xffe2be, 2.35);
  sun.position.set(-115, 170, 75);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.camera.left = -245;
  sun.shadow.camera.right = 245;
  sun.shadow.camera.top = 245;
  sun.shadow.camera.bottom = -245;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 430;
  sun.shadow.bias = -0.00016;
  sun.shadow.normalBias = 0.035;
  scene.add(sun);
  scene.add(sun.target);

  const fill = new THREE.DirectionalLight(0x7895b0, 0.42);
  fill.position.set(95, 48, -105);
  scene.add(fill);
}

function createMissionMarker(position) {
  const group = new THREE.Group();
  group.position.copy(position);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.14, 10, 48),
    new THREE.MeshStandardMaterial({
      color: 0xf0bc65, emissive: 0xc47824, emissiveIntensity: 0.95, roughness: 0.36
    })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.18;
  group.add(ring);
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.6, 8, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xf4be70, transparent: true, opacity: 0.16, depthWrite: false })
  );
  beam.position.y = 4.2;
  group.add(beam);
  const beacon = new THREE.PointLight(0xe4a34d, 2.1, 24, 2);
  beacon.position.y = 1.8;
  group.add(beacon);
  scene.add(group);
  return { group: group, ring: ring };
}

function addPoliceCap(rig) {
  const capMaterial = new THREE.MeshStandardMaterial({ color: 0x17283a, roughness: 0.8 });
  const brimMaterial = new THREE.MeshStandardMaterial({ color: 0x101b29, roughness: 0.75 });
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.16, 0.075, 16), capMaterial);
  cap.position.set(0, 2.045, 0.005);
  cap.castShadow = true;
  rig.root.add(cap);
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.16), brimMaterial);
  brim.position.set(0, 2.015, 0.105);
  rig.root.add(brim);
  const badge = new THREE.Mesh(
    new THREE.CircleGeometry(0.045, 12),
    new THREE.MeshStandardMaterial({ color: 0xd5b46d, metalness: 0.55, roughness: 0.42 })
  );
  badge.position.set(0.22, 1.36, 0.225);
  rig.root.add(badge);
}

function createPedestrians(routes) {
  routes.slice(0, 10).forEach((route, index) => {
    const palette = { ...playerPalette[index % playerPalette.length] };
    const isOfficer = index === 4 || index === 8;
    if (isOfficer) {
      palette.jacket = 0x172b40;
      palette.shirt = 0xc1cbd0;
      palette.trousers = 0x192a3b;
    }
    const rig = createHumanoid({
      name: isOfficer ? 'police-officer-' + index : 'pedestrian-' + (index + 1),
      skin: palette.skin,
      jacket: palette.jacket,
      shirt: palette.shirt,
      trousers: palette.trousers,
      hair: isOfficer ? 0x17283a : (index % 2 ? 0x29211d : 0x514034)
    });
    if (isOfficer) addPoliceCap(rig);
    rig.root.scale.setScalar(0.92 + (index % 3) * 0.055);
    scene.add(rig.root);
    pedestrians.push({
      rig: rig,
      route: route,
      targetIndex: 1,
      speed: 0.72 + (index % 4) * 0.13,
      position: route[0].clone(),
      yaw: 0,
      isOfficer: isOfficer
    });
  });
}

function updatePedestrians(deltaTime) {
  for (const person of pedestrians) {
    const target = person.route[person.targetIndex];
    const dx = target.x - person.position.x;
    const dz = target.z - person.position.z;
    const distance = Math.hypot(dx, dz);
    if (distance < 1.1) {
      person.targetIndex = (person.targetIndex + 1) % person.route.length;
    } else {
      const direction = normalizeXZ(dx, dz);
      person.position.x += direction.x * person.speed * deltaTime;
      person.position.z += direction.z * person.speed * deltaTime;
      person.yaw = Math.atan2(direction.x, direction.z);
    }
    person.rig.root.position.set(person.position.x, 0.14, person.position.z);
    person.rig.root.rotation.y = person.yaw;
    person.rig.baseY = 0.14;
    updateHumanoid(person.rig, deltaTime, person.speed, elapsed + person.targetIndex, false);
  }
}

function getPlayerSpeed() {
  return Math.hypot(player.body.velocity.x, player.body.velocity.z);
}

function updatePlayer(deltaTime) {
  const forward = { x: -Math.sin(cameraYaw), z: -Math.cos(cameraYaw) };
  const right = { x: Math.cos(cameraYaw), z: -Math.sin(cameraYaw) };
  let dx = 0, dz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) { dx += forward.x; dz += forward.z; }
  if (keys.has('KeyS') || keys.has('ArrowDown')) { dx -= forward.x; dz -= forward.z; }
  if (keys.has('KeyD') || keys.has('ArrowRight')) { dx += right.x; dz += right.z; }
  if (keys.has('KeyA') || keys.has('ArrowLeft')) { dx -= right.x; dz -= right.z; }

  const direction = normalizeXZ(dx, dz);
  const sprinting = keys.has('ShiftLeft') || keys.has('ShiftRight');
  const targetSpeed = sprinting ? 7.2 : 4.15;
  const activeInput = Math.abs(direction.x) + Math.abs(direction.z) > 0;
  player.body.velocity.x = approach(
    player.body.velocity.x, direction.x * targetSpeed, (activeInput ? 24 : 16) * deltaTime
  );
  player.body.velocity.z = approach(
    player.body.velocity.z, direction.z * targetSpeed, (activeInput ? 24 : 16) * deltaTime
  );
  if (activeInput) player.body.wakeUp();

  const grounded = player.body.position.y < 1.30 && player.body.velocity.y < 1.5;
  if (keys.has('Space') && grounded) {
    player.body.velocity.y = 5.25;
    keys.delete('Space');
  }

  const speed = getPlayerSpeed();
  if (speed > 0.16) {
    playerYaw = dampAngle(
      playerYaw,
      Math.atan2(player.body.velocity.x, player.body.velocity.z),
      0.12,
      deltaTime
    );
  }
  player.rig.baseY = Math.max(0.14, player.body.position.y - 0.82);
  player.rig.root.position.set(player.body.position.x, player.rig.baseY, player.body.position.z);
  player.rig.root.rotation.y = playerYaw;
  updateHumanoid(player.rig, deltaTime, speed, elapsed, sprinting);
}

function updateVehicle(deltaTime) {
  const body = vehicle.body;
  const input = readVehicleInput(keys);
  const localVelocity = body.quaternion.inverse().vmult(body.velocity);
  const drive = stepDriveModel({
    forwardSpeed: -localVelocity.z,
    lateralSpeed: localVelocity.x,
    throttle: input.throttle,
    steering: input.steering,
    brake: keys.has('Space'),
    deltaTime
  });

  // Lock roll/pitch in the physics body and control yaw explicitly.
  vehicle.heading = (vehicle.heading || 0) + drive.yawRate * deltaTime;
  body.quaternion.setFromEuler(0, vehicle.heading, 0);
  body.aabbNeedsUpdate = true;
  body.angularVelocity.set(0, 0, 0);

  const localDriveVelocity = { x: drive.lateralSpeed, y: body.velocity.y, z: -drive.forwardSpeed };
  const worldVelocity = body.quaternion.vmult(localDriveVelocity);
  body.velocity.x = worldVelocity.x;
  body.velocity.z = worldVelocity.z;
  body.wakeUp();
  vehicle.steeringAngle = input.steering * 0.38;

  const worldSpeed = Math.hypot(body.velocity.x, body.velocity.z);
  audio.updateVehicle(worldSpeed);
  speedText.textContent = Math.round(worldSpeed * 3.6) + ' km/h';
}

function createTrafficVehicles(routes) {
  const fleet = [
    { route: 0, offset: 0, speed: 8.2, color: 0x7b858b },
    { route: 0, offset: 92, speed: 8.2, color: 0x526b76 },
    { route: 0, offset: 184, speed: 8.2, color: 0x9a8065 },
    { route: 1, offset: 0, speed: 8.6, police: true },
    { route: 1, offset: 82, speed: 8.6, color: 0x52604f }
  ];
  for (const config of fleet) {
    const route = routes[config.route % routes.length];
    const car = createTrafficVehicle(scene, config);
    car.route = route;
    car.segmentIndex = 0;
    car.distanceAlong = config.offset;
    car.speed = config.speed;
    car.isPolice = Boolean(config.police);
    trafficVehicles.push(car);
    updateTrafficVehicle(car, 0);
  }
}

function updateTrafficVehicle(car, deltaTime) {
  let start = car.route[car.segmentIndex];
  let end = car.route[(car.segmentIndex + 1) % car.route.length];
  let length = Math.hypot(end.x - start.x, end.z - start.z);
  car.distanceAlong += car.speed * deltaTime;
  while (car.distanceAlong >= length && length > 0) {
    car.distanceAlong -= length;
    car.segmentIndex = (car.segmentIndex + 1) % car.route.length;
    start = car.route[car.segmentIndex];
    end = car.route[(car.segmentIndex + 1) % car.route.length];
    length = Math.hypot(end.x - start.x, end.z - start.z);
  }
  const t = length > 0 ? car.distanceAlong / length : 0;
  const dx = end.x - start.x;
  const dz = end.z - start.z;
  car.group.position.set(start.x + dx * t, 0.055, start.z + dz * t);
  car.group.rotation.y = Math.atan2(-dx, -dz);
  for (const wheel of car.wheelGroups) {
    wheel.rotation.x += (car.speed * deltaTime) / 0.31;
  }
  if (car.policeLights && car.policeLights.length) {
    const pulse = Math.floor(elapsed * 4) % 2 === 0;
    car.policeLights[0].visible = pulse;
    car.policeLights[1].visible = !pulse;
  }
}

function updateTraffic(deltaTime) {
  for (const car of trafficVehicles) updateTrafficVehicle(car, deltaTime);
}

function nearestVehicleDistance() {
  const dx = player.body.position.x - vehicle.body.position.x;
  const dz = player.body.position.z - vehicle.body.position.z;
  return Math.hypot(dx, dz);
}

function enterVehicle() {
  if (activeVehicle || nearestVehicleDistance() > VEHICLE_INTERACTION_DISTANCE) {
    promptText.textContent = 'Acercate al sedán para entrar · E';
    return;
  }
  keys.delete('KeyE');
  vehicle.body.wakeUp();
  vehicle.heading = 2 * Math.atan2(vehicle.body.quaternion.y, vehicle.body.quaternion.w);
  physics.removeBody(player.body);
  player.rig.root.visible = false;
  activeVehicle = true;
  promptText.textContent = 'E · salir del vehículo  |  WASD · conducir  |  ESPACIO · frenar';
  audio.unlock();
}

function exitVehicle() {
  if (!activeVehicle) return;
  const body = vehicle.body;
  const bodyRotation = new THREE.Quaternion(body.quaternion.x, body.quaternion.y, body.quaternion.z, body.quaternion.w);
  const side = new THREE.Vector3(1.8, 0, 0).applyQuaternion(bodyRotation);
  player.body.position.set(body.position.x + side.x, 0.96, body.position.z + side.z);
  player.body.velocity.set(0, 0, 0);
  physics.addBody(player.body);
  player.rig.root.visible = true;
  const euler = new THREE.Euler().setFromQuaternion(bodyRotation, 'YXZ');
  playerYaw = euler.y;
  activeVehicle = false;
  audio.stopVehicle();
}

function updateMission() {
  if (missionComplete) return;
  const position = activeVehicle ? vehicle.body.position : player.body.position;
  const distance = Math.hypot(city.missionTarget.x - position.x, city.missionTarget.z - position.z);
  missionMarker.ring.rotation.z += 0.012;
  missionMarker.group.position.y = 0.2 + Math.sin(elapsed * 2.2) * 0.12;
  if (distance < 4.5) {
    missionComplete = true;
    objectiveText.textContent = 'Objetivo completado: llegaste al puerto.';
    statusText.textContent = 'EXPLORACIÓN LIBRE';
  } else {
    objectiveText.textContent = 'Llegá al puerto · ' + Math.round(distance) + ' m';
  }
}

function updateCamera(deltaTime) {
  const focus = activeVehicle
    ? new THREE.Vector3(vehicle.body.position.x, vehicle.body.position.y + 0.7, vehicle.body.position.z)
    : new THREE.Vector3(player.body.position.x, player.body.position.y + 0.55, player.body.position.z);
  const distance = activeVehicle ? 9.5 : cameraDistance;
  const horizontal = Math.cos(cameraPitch) * distance;
  targetCameraPosition.set(
    focus.x + Math.sin(cameraYaw) * horizontal,
    focus.y + Math.sin(cameraPitch) * distance + 1.0,
    focus.z + Math.cos(cameraYaw) * horizontal
  );
  camera.position.lerp(targetCameraPosition, 1 - Math.exp(-7.2 * deltaTime));
  cameraLookTarget.copy(focus);
  camera.lookAt(cameraLookTarget);
}

function drawMinimap() {
  const width = minimap.width, height = minimap.height;
  mapContext.clearRect(0, 0, width, height);
  mapContext.fillStyle = '#111a20';
  mapContext.fillRect(0, 0, width, height);
  mapContext.strokeStyle = 'rgba(190,205,207,.36)';
  mapContext.lineWidth = 4;
  for (let p = 0; p < 7; p++) {
    const v = 18 + p * 34;
    mapContext.beginPath(); mapContext.moveTo(v, 10); mapContext.lineTo(v, height - 10); mapContext.stroke();
    mapContext.beginPath(); mapContext.moveTo(10, v); mapContext.lineTo(width - 10, v); mapContext.stroke();
  }
  const position = activeVehicle ? vehicle.body.position : player.body.position;
  const scale = 0.29;
  const px = width / 2 + position.x * scale;
  const py = height / 2 + position.z * scale;
  mapContext.fillStyle = '#e9b66d';
  mapContext.beginPath();
  mapContext.arc(width / 2 + city.missionTarget.x * scale, height / 2 + city.missionTarget.z * scale, 4, 0, Math.PI * 2);
  mapContext.fill();
  mapContext.fillStyle = '#f4f0e7';
  mapContext.beginPath(); mapContext.arc(px, py, 5, 0, Math.PI * 2); mapContext.fill();
  mapContext.strokeStyle = '#f4f0e7';
  mapContext.lineWidth = 2;
  mapContext.beginPath();
  mapContext.moveTo(px, py);
  mapContext.lineTo(px + Math.sin(cameraYaw) * 13, py + Math.cos(cameraYaw) * 13);
  mapContext.stroke();
}

function updateHUD(deltaTime) {
  hudTimer += deltaTime;
  if (hudTimer < 0.12) return;
  hudTimer = 0;
  const hour = Math.floor(gameTime);
  const minute = Math.floor((gameTime - hour) * 60);
  timeText.textContent = String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0');
  const nearVehicle = nearestVehicleDistance() < VEHICLE_INTERACTION_DISTANCE;
  vehicleActionButton.hidden = !activeVehicle && !nearVehicle;
  vehicleActionButton.textContent = activeVehicle ? 'SALIR DEL SEDÁN · E' : 'ENTRAR AL SEDÁN · E';
  if (!activeVehicle) {
    promptText.textContent = nearVehicle
      ? 'E · entrar al sedán  |  WASD · moverse  |  SHIFT · correr  |  ESPACIO · saltar'
      : 'WASD · moverse  |  SHIFT · correr  |  ESPACIO · saltar  |  Ratón · cámara';
    speedText.textContent = 'A PIE';
  }
  drawMinimap();
}

function normalizeKeyCode(event) {
  const key = (event.key || '').toLowerCase();
  const aliases = {
    w: 'KeyW', a: 'KeyA', s: 'KeyS', d: 'KeyD',
    arrowup: 'ArrowUp', arrowdown: 'ArrowDown',
    arrowleft: 'ArrowLeft', arrowright: 'ArrowRight',
    ' ': 'Space', shift: event.location === 2 ? 'ShiftRight' : 'ShiftLeft',
    e: 'KeyE'
  };
  return aliases[key] || event.code;
}
function handleKeyDown(event) {
  const code = normalizeKeyCode(event);
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) event.preventDefault();
  if (code) keys.add(code);
  if (code === 'KeyE' && !event.repeat) {
    if (activeVehicle) exitVehicle();
    else enterVehicle();
  }
  if (event.code === 'Escape' && document.pointerLockElement) document.exitPointerLock();
  if (audio) audio.unlock();
}
function handleKeyUp(event) { const code = normalizeKeyCode(event); if (code) keys.delete(code); }

function setupInput() {
  document.addEventListener('keydown', handleKeyDown);
  document.addEventListener('keyup', handleKeyUp);
  canvas.addEventListener('click', () => {
    if (!document.pointerLockElement && canvas.requestPointerLock) canvas.requestPointerLock();
  });
  document.addEventListener('mousemove', (event) => {
    if (document.pointerLockElement !== canvas) return;
    cameraYaw -= event.movementX * 0.0026;
    cameraPitch = clamp(cameraPitch + event.movementY * 0.0018, -0.12, 0.72);
  });
  document.querySelectorAll('[data-control]').forEach((button) => {
    const code = button.dataset.control;
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (code === 'KeyE') {
        if (activeVehicle) exitVehicle();
        else enterVehicle();
        return;
      }
      keys.add(code);
      if (audio) audio.unlock();
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((eventName) => {
      button.addEventListener(eventName, () => keys.delete(code));
    });
  });
  vehicleActionButton.addEventListener('click', () => {
    if (activeVehicle) exitVehicle();
    else enterVehicle();
  });
  audioButton.addEventListener('click', () => {
    audio.setEnabled(!audio.enabled);
    audioButton.textContent = audio.enabled ? 'SONIDO: ON' : 'SONIDO: OFF';
  });
  window.addEventListener('blur', () => keys.clear());
  document.addEventListener('visibilitychange', () => { if (document.hidden) keys.clear(); });
}

function animate() {
  requestAnimationFrame(animate);
  const deltaTime = Math.min(clock.getDelta(), 0.05);
  elapsed += deltaTime;
  gameTime = (gameTime + deltaTime * 0.035) % 24;
  if (activeVehicle) updateVehicle(deltaTime);
  else updatePlayer(deltaTime);
  physics.step(deltaTime);
  syncSedan(vehicle, deltaTime);
  updatePedestrians(deltaTime);
  updateTraffic(deltaTime);
  updateMission();
  updateCamera(deltaTime);
  updateHUD(deltaTime);
  renderer.render(scene, camera);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
}

async function init() {
  try {
    setLoading('Preparando la ciudad y la física...');
    createRenderer();
    createEnvironment();
    physics = new PhysicsWorld();

    setLoading('Construyendo calles, edificios y el puerto...');
    city = createCity(scene, physics);

    setLoading('Preparando al protagonista y los vehículos...');
    player = {
      body: physics.createPlayerBody(0, 0.96, 0),
      rig: createHumanoid({ name: 'protagonist' })
    };
    scene.add(player.rig.root);
    vehicle = createSedan(scene, physics, [3.8, 0.46, 0]);
    createPedestrians(city.pedestrianRoutes);
    createTrafficVehicles(city.trafficRoutes);
    missionMarker = createMissionMarker(city.missionTarget);
    audio = new AudioEngine();
    setupInput();
    window.addEventListener('resize', onResize);

    statusText.textContent = city.counts.buildings + ' EDIFICIOS · ' + city.counts.blocks + ' MANZANAS';
    setLoading('Ciudad lista. Entrando en Bahía Esmeralda...');
    updateCamera(1);
    renderer.render(scene, camera);
    loading.classList.add('hidden');
    animate();
  } catch (error) {
    console.error(error);
    setLoading('No se pudo iniciar el motor 3D. Revisá WebGL y la conexión.');
    loading.classList.add('error');
  }
}
init();
