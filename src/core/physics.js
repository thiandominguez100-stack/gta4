import * as CANNON from 'cannon-es';

export class PhysicsWorld {
  constructor() {
    this.world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0) });
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    this.world.solver.iterations = 12;
    this.world.allowSleep = true;
    this.groundMaterial = new CANNON.Material('city-ground');
    this.vehicleMaterial = new CANNON.Material('vehicle');
    this.playerMaterial = new CANNON.Material('player');
    this.world.defaultContactMaterial.friction = 0.12;
    this.world.addContactMaterial(new CANNON.ContactMaterial(
      this.playerMaterial, this.groundMaterial,
      { friction: 0.015, restitution: 0.0 }
    ));
    this.world.defaultContactMaterial.restitution = 0.02;
    this.world.addContactMaterial(new CANNON.ContactMaterial(
      this.groundMaterial, this.vehicleMaterial,
      { friction: 0.82, restitution: 0.01 }
    ));
    const ground = new CANNON.Body({ mass: 0, material: this.groundMaterial, shape: new CANNON.Plane() });
    ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(ground);
    this.ground = ground;
  }

  addStaticBox(x, y, z, halfX, halfY, halfZ, options = {}) {
    const body = new CANNON.Body({
      mass: 0,
      material: options.material || this.groundMaterial,
      position: new CANNON.Vec3(x, y, z)
    });
    body.addShape(new CANNON.Box(new CANNON.Vec3(halfX, halfY, halfZ)));
    this.world.addBody(body);
    return body;
  }

  createPlayerBody(x = 0, y = 1, z = 0) {
    const body = new CANNON.Body({
      mass: 78, material: this.playerMaterial,
      position: new CANNON.Vec3(x, y, z),
      linearDamping: 0.0, angularDamping: 1
    });
    // Three overlapping spheres form a stable rounded character collider.
    // This avoids the flat cylinder edge snagging on the road/floor contact.
    body.addShape(new CANNON.Sphere(0.36), new CANNON.Vec3(0, -0.56, 0));
    body.addShape(new CANNON.Sphere(0.36), new CANNON.Vec3(0, 0, 0));
    body.addShape(new CANNON.Sphere(0.36), new CANNON.Vec3(0, 0.56, 0));
    body.fixedRotation = true;
    body.updateMassProperties();
    body.allowSleep = false;
    this.world.addBody(body);
    return body;
  }

  createVehicleBody(x = 8, y = 0.76, z = 3) {
    const body = new CANNON.Body({
      mass: 1280, material: this.vehicleMaterial,
      position: new CANNON.Vec3(x, y, z),
      linearDamping: 0.035, angularDamping: 0.08
    });
    body.addShape(new CANNON.Box(new CANNON.Vec3(1.02, 0.42, 2.12)));
    body.addShape(new CANNON.Box(new CANNON.Vec3(0.79, 0.36, 0.95)), new CANNON.Vec3(0, 0.52, -0.12));
    // Arcade controller manages yaw; prevent impulses from tipping the car.
    body.fixedRotation = true;
    body.updateMassProperties();
    body.allowSleep = false;
    this.world.addBody(body);
    return body;
  }

  removeBody(body) {
    if (body) this.world.removeBody(body);
  }
  addBody(body) {
    if (body && !this.world.bodies.includes(body)) this.world.addBody(body);
  }
  step(deltaTime) {
    this.world.step(1 / 60, Math.min(0.1, Math.max(0, deltaTime)), 3);
  }
}
