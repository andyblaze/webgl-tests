import { Vector3, Quaternion } from "three";

export default class OrbitController {
    constructor(ship, atom, speed = 0.2) {
        this.ship = ship;
        this.atom = atom;
        this.speed = speed;

        this.active = false;

        this.radius = 0;
        this.angle = 0;
        this.height = 0;

        this.axis = new Vector3(0, 1, 0);
        this.radial = new Vector3();
        this.tangent = new Vector3();
        this.target = new Vector3();
    }
    enterOrbit() {
        if (this.active) return;

        // Establish the current orbital position.
        // equatorial
        /*this.radial.subVectors(this.ship.position, this.atom.position);

        this.radius = Math.sqrt(
            (this.radial.x * this.radial.x) +
            (this.radial.z * this.radial.z)
        );

        if (this.radius < 0.001) return;

        // Preserve current height.
        this.height = this.radial.y;

        // Remember the starting orbital angle.
        this.angle = Math.atan2(this.radial.z, this.radial.x);*/

        //polar
this.radial.subVectors(
    this.ship.position,
    this.atom.position
);

this.radius = this.radial.length();

if (this.radius < 0.001) return;

// Starting polar angle in the YZ plane.
this.angle = Math.atan2(
    this.radial.z,
    this.radial.y
);

        this.active = true;

        // Manual gaze adjustment
        /*this.ship.gazeController.current.setFromUnitVectors(
    new Vector3(0, 0, -1),
    new Vector3(2.5, 0, -1).normalize()
);*/

/*const manualGaze = new Vector3(-14.94, 0, -1).normalize();

this.ship.gazeController.setTarget(2, manualGaze);*/

        // Look towards the atom's centre.
        /*this.target.subVectors(this.atom.position, this.ship.position).normalize();
        const worldGaze = this.ship.orientation.clone()
    .multiply(this.ship.gazeController.current);
        this.target.set(0, 0, -1)
    .applyQuaternion(worldGaze)
    .normalize();*/

        

        //this.ship.gazeController.setTarget(2, this.target);
    }
    leaveOrbit() {
        this.active = false;
    }
    update(dt) {
        if (!this.active) return;

        // Advance orbital angle.
        // equatorial
        /*this.angle += this.speed * dt;

        // Calculate new orbital position.
        this.ship.position.set(
            this.atom.position.x + Math.cos(this.angle) * this.radius,

            this.atom.position.y + this.height,

            this.atom.position.z + Math.sin(this.angle) * this.radius
        );*/
        
        //polar 
        this.angle -= this.speed * dt;

// Polar orbit through North and South poles.
this.ship.position.set(
    this.atom.position.x,

    this.atom.position.y + Math.cos(this.angle) * this.radius,

    this.atom.position.z + Math.sin(this.angle) * this.radius
);

        /*const direction = new Vector3()
    .subVectors(this.atom.position, this.ship.position)
    .normalize();

    const targetOrientation = new Quaternion()
    .setFromUnitVectors(
        new Vector3(0, 0, -1),
        direction
    );

    this.ship.orientation.slerp(targetOrientation, 0.002);*/

        // Keep gaze directed at the atom's centre.
        this.target.subVectors(this.atom.position, this.ship.position).normalize();

        this.ship.gazeController.setTarget(0.001, this.target);
    }
}
