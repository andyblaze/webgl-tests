import { Vector3, Quaternion } from "three";

export default class OrbitController {
    constructor(ship, atom, speed = 0.2) {
        this.ship = ship;
        this.atom = atom;
        this.speed = speed;

        this.flightComputer = null;

        this.active = false;

        this.radius = 0;
        this.angle = 0;
        this.height = 0;
        this.direction = 1;
        this.startAngle = this.angle;
        this.travelledAngle = 0;

        this.transitionDuration = 2.0;
        this.transitionElapsed = 0;

        this.axis = new Vector3(0, 1, 0);
        this.radial = new Vector3();
        this.tangent = new Vector3();
        this.target = new Vector3();
        this.startingGaze = new Quaternion();
    }
    addComputer(fc) {
        this.flightComputer = fc;
    }
    applyTo(manoeuvre) {
        const instructions = manoeuvre.instructions;

        if ( instructions.enterOrbit ) {
            this.enterOrbit(
                instructions.enterOrbit.rotations,
                instructions.enterOrbit.speed?? 0.1
            );
        }

        if (instructions.leaveOrbit) {
            this.leaveOrbit();
        }
    }
    enterOrbit(rotations, speed) {
        if ( this.active ) return;

        this.targetAngle = rotations * Math.PI * 2;
        this.speed = speed;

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
        this.startAngle = this.angle;

        // Capture the current gaze.
        this.startingGaze.copy(
            this.ship.gaze
        );

        this.startingGaze.copy(
            this.ship.gaze
        );

        this.transitionElapsed = 0;

        // Establish direction of travel.
        this.direction = 1;

        // Orbit is now active.
        this.active = true;
    }
    leaveOrbit() {
        this.active = false;
        this.travelledAngle = 0;
        const direction = new Vector3()
            .subVectors(this.atom.position, this.ship.position)
            .normalize()
            .applyQuaternion(this.ship.orientation.clone().invert());
        
        this.flightComputer.endOrbit(direction);

        //this.ship.gazeController.setTarget(2, direction);
    }
    update(dt) {
        if (!this.active) return;
        
        this.travelledAngle += Math.abs(this.speed * dt);
        if ( this.travelledAngle >= this.targetAngle ) {
            this.leaveOrbit();
            return;
        }

        // 1. Advance orbital position.
        this.angle -= this.speed * this.direction * dt;

        // 2. Calculate new ship position.
        this.ship.position.set(
            this.atom.position.x,
            this.atom.position.y + Math.cos(this.angle) * this.radius,
            this.atom.position.z + Math.sin(this.angle) * this.radius
        );

        // 3. Calculate change in orbital angle.
        const orbitRotation = this.angle - this.startAngle;

        // 4. Rotate the captured starting gaze.
        const orbitGaze = new Quaternion()
            .setFromAxisAngle(
                new Vector3(1, 0, 0),
                orbitRotation
            );

        // 5. Apply orbital rotation to starting gaze.
        const desiredGaze = orbitGaze
            .clone()
            .multiply(this.startingGaze);

        // 6. Smoothly transition into orbital gaze.
        if (this.transitionElapsed < this.transitionDuration) {

            this.transitionElapsed += dt;

            const t = Math.min(
                this.transitionElapsed / this.transitionDuration,
                1
            );

            const eased = t * t * (3 - 2 * t);

            /*const gaze = slerpQuaternions(
                this.startingGaze,
                desiredGaze,
                eased
            );*/

            this.ship.gaze.slerpQuaternions(
                this.startingGaze,
                desiredGaze,
                eased
            );

        } else {
            this.ship.setGaze(desiredGaze);
        }
    }
}
