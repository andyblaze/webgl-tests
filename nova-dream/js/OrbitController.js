import { Vector3, Quaternion } from "three";

class Orbiter {
    constructor() {
        this.mode = "";
        this.radialAngle = 0;
        this.atomPosition = null;
        this.polar = ["north", "south"];
        this.equatorial = ["east", "west"];
    }
    angle(radial) {
        if ( this.isPolar() )
            this.radialAngle = this.getAngle(radial, "z", "y");

        if ( this.isEquatorial() )
            this.radialAngle = this.getAngle(radial, "z", "x");

        return this.radialAngle;
    }
    isPolar() {
        return this.polar.indexOf(this.mode) > -1;
    }
    isEquatorial() {
        return this.equatorial.indexOf(this.mode) > -1;
    }
    getAngle(radial, r1, r2) {
        return Math.atan2(radial[r1], radial[r2]);
    }
    getVector() {
        if ( this.isPolar() ) 
            return new Vector3(1, 0, 0);

        if ( this.isEquatorial() )
            return new Vector3(0, -1, 0);
    }
    getDirection() {
        if ( this.isPolar() )
            return 1;
        if ( this.isEquatorial() )
            return -1;
    }
    getPos(atomPos, x, y, z) {
        const pos = {
            x: atomPos.x + x,
            y: atomPos.y + y,
            z: atomPos.z + z
        };
        return pos;    
    }
    setMode(mode) {
        this.mode = mode;
    }
    setAtomPostion(ap) {
        this.atomPosition = ap;
    }
    getPosition(radial, angle, radius) {
        if ( this.isPolar() ) {
            return this.getPos(
                this.atomPosition, 
                radial.x,
                Math.cos(angle) * radius,
                Math.sin(angle) * radius
            );
        }
        if ( this.isEquatorial() ) {
            return this.getPos(
                this.atomPosition, 
                Math.cos(angle) * radius,
                radial.y, 
                Math.sin(angle) * radius
            );
        }
    }
}

export default class OrbitController {
    constructor(ship, atom, speed = 0.2) {
        this.ship = ship;
        this.atom = atom;
        this.speed = speed;

        this.flightComputer = null;

        this.active = false;

        this.radius = 0;
        this.angle = 0;
        this.direction = 1;
        this.startAngle = this.angle;
        this.travelledAngle = 0;
        this.targetAngle = 0;

        this.orbiter = new Orbiter();

        this.transitionDuration = 2.0;
        this.transitionElapsed = 0;

        this.radial = new Vector3();
        this.target = new Vector3();
        this.startingGaze = new Quaternion();
    }
    addComputer(fc) {
        this.flightComputer = fc;
    }
    process(manoeuvre) {
        let result = false;
        const instructions = manoeuvre.instructions;

        if ( instructions.enterOrbit ) {
            this.enterOrbit(
                instructions.enterOrbit.mode,
                instructions.enterOrbit.rotations,
                instructions.enterOrbit.speed?? 0.1
            );
            result = true;
        }

        if (instructions.leaveOrbit) {
            this.leaveOrbit();
        }
        return result;
    }
    enterOrbit(mode, rotations, speed) {
        if ( this.active ) return;

        this.orbiter.setMode(mode);
        this.orbiter.setAtomPostion(this.atom.position);

        this.targetAngle = rotations * Math.PI * 2;
        this.speed = speed;

        this.travelledAngle = 0;

        //polar
        // Establish the current orbital position.
        this.radial.subVectors(this.ship.position, this.atom.position);

        // Calculate orbital radius.
        this.radius = this.radial.length();

        if (this.radius < 0.001) return;

        this.angle = this.orbiter.angle(this.radial);

        this.startAngle = this.angle;

        // Capture the current gaze.
        this.startingGaze.copy(this.ship.gaze);
        this.gaze = new Quaternion();

        this.transitionElapsed = 0;

        // Establish direction of travel.
        this.direction = this.orbiter.getDirection();

        // Orbit is now active.
        this.active = true;
    }
    leaveOrbit() {
        this.active = false;
        this.travelledAngle = 0;

        const direction = new Vector3(0, 0, -1).applyQuaternion(
            this.ship.orientation.clone().multiply(this.ship.gaze)
        );

        this.flightComputer.endOrbit(direction);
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
        const pos = this.orbiter.getPosition(this.radial, this.angle, this.radius);
        this.ship.setPosition(pos);

        // 3. Calculate change in orbital angle.
        const orbitRotation = this.angle - this.startAngle;

        // 4. Rotate the captured starting gaze.
        const vector = this.orbiter.getVector();
        const orbitGaze = new Quaternion().setFromAxisAngle(vector, orbitRotation);

        // 5. Apply orbital rotation to starting gaze.
        const desiredGaze = orbitGaze.clone().multiply(this.startingGaze);

        // 6. Smoothly transition into orbital gaze.
        if ( this.transitionElapsed < this.transitionDuration ) {

            this.transitionElapsed += dt;

            const t = Math.min(this.transitionElapsed / this.transitionDuration, 1);

            const eased = t * t * (3 - 2 * t);

            this.gaze.slerpQuaternions(this.startingGaze, desiredGaze, eased);

            this.ship.setGaze(this.gaze);

        }
        else {
            this.ship.setGaze(desiredGaze);
        }
    }
}
