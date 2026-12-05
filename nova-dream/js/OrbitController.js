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
        this.direction = 0;

        this.axis = new Vector3(0, 1, 0);
        this.radial = new Vector3();
        this.tangent = new Vector3();
        this.target = new Vector3();
        this.startingGaze = new Quaternion();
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
        // Establish the current orbital position.
        this.radial.subVectors(
            this.ship.position,
            this.atom.position
        );

        // Calculate orbital radius.
        this.radius = this.radial.length();

        if (this.radius < 0.001) return;

        // Remember starting polar angle in the YZ plane.
        this.angle = Math.atan2(
            this.radial.z,
            this.radial.y
        );

        // Capture the current gaze.
        this.startingGaze.copy(
            this.ship.gazeController.current
        );

        // Establish direction of travel.
        this.direction = 1;

        // Orbit is now active.
        this.active = true;

    /*    this.radial.subVectors(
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

        this.ship.gazeController.setTarget(2, this.target);*/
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
    //if (!this.active) return;

    // 1. Advance orbital position.
    this.angle += this.speed * this.direction * dt; 

    // 2. Calculate new ship position.
    this.ship.position.set(
        this.atom.position.x,
        this.atom.position.y + Math.cos(this.angle) * this.radius,
        this.atom.position.z + Math.sin(this.angle) * this.radius
    );

    // 3. Calculate direction towards atom.
    this.target.subVectors(
        this.atom.position,
        this.ship.position
    ).normalize();

    // 4. Calculate desired gaze in ship-local coordinates.
    const localTarget = this.target.clone()
        .applyQuaternion(this.ship.orientation.clone().invert());

    // 5. Calculate gaze orientation.
    const forward = new Vector3(0, 0, -1);

    const desiredGaze = new Quaternion()
        .setFromUnitVectors(forward, localTarget);

    // 6. Apply gaze.
    this.ship.gazeController.current.copy(desiredGaze);
        /*this.angle -= this.speed * dt;

        // Polar orbit through North and South poles.
        this.ship.position.set(
            this.atom.position.x,

            this.atom.position.y + Math.cos(this.angle) * this.radius,

            this.atom.position.z + Math.sin(this.angle) * this.radius
        );


        this.ship.orientation.slerp(targetOrientation, 0.002);

        // Keep gaze directed at the atom's centre.
        this.target.subVectors(this.atom.position, this.ship.position).normalize();

        this.ship.gazeController.setTarget(0.001, this.target);*/
    }
}
