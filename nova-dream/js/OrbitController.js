import { Vector3, Quaternion } from "three";

class OrbitMode {
    constructor(mode) {
        this.mode = mode;
        if ( mode === "polar" )
            this.angle = this.getAngle("z", "y");

        if ( mode === "equatorial" )
            this.angle = this.getAngle("z", "x");
    }
    getAngle(r1, r2) {
        return Math.atan2(this.radial[r1], this.radial[r2]);
    }
    getVector() {
        if ( this.mode === "polar" ) 
            return new Vector3(1, 0, 0);

        if ( this.mode === "equatorial" )
            return new Vector3(0, -1, 0);
    }
    getPos(x, y, z) {
        const pos = {
            x: this.atom.position.x + x,
            y: this.atom.position.y + y,
            z: this.atom.position.z + z
        };
        return pos;    
    }
    getPosition(atomPos, radial, angle, radius) {
        if ( this.mode === "polar" ) {
            pos = this.getPos(
                this.radial.x,
                Math.cos(this.angle) * this.radius,
                Math.sin(this.angle) * this.radius
            );
        }
        if ( this.mode === "equatorial" ) {
            pos = this.getPos(
                Math.cos(this.angle) * this.radius,
                this.radial.y, 
                Math.sin(this.angle) * this.radius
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
        this.mode = "";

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
    getAngle(r1, r2) {
        return Math.atan2(this.radial[r1], this.radial[r2]);
    }
    enterOrbit(mode, rotations, speed) {
        if ( this.active ) return;

        this.mode = mode;

        this.targetAngle = rotations * Math.PI * 2;
        this.speed = speed;

        this.travelledAngle = 0;

        //polar
        // Establish the current orbital position.
        this.radial.subVectors(this.ship.position, this.atom.position);

        // Calculate orbital radius.
        this.radius = this.radial.length();

        if (this.radius < 0.001) return;

        // Remember starting polar angle in the YZ plane.
        if ( mode === "polar" )
            this.angle = this.getAngle("z", "y");

        if ( mode === "equatorial" )
            this.angle = this.angle = this.getAngle("z", "x");

        this.startAngle = this.angle;

        // Capture the current gaze.
        this.startingGaze.copy(this.ship.gaze);
        this.gaze = new Quaternion();

        this.transitionElapsed = 0;

        // Establish direction of travel.
        this.direction = 1;

        // Orbit is now active.
        this.active = true;
    }
    leaveOrbit() {
        this.active = false;
        this.travelledAngle = 0;

        const direction = new Vector3(0, 0, -1)
            .applyQuaternion(
                this.ship.orientation.clone().multiply(this.ship.gaze)
            );

        this.flightComputer.endOrbit(direction);
    }
    leaveOrbit0() {
        this.active = false;
        this.travelledAngle = 0;
        const direction = new Vector3()
            .subVectors(this.atom.position, this.ship.position)
            .normalize()
            .applyQuaternion(this.ship.orientation.clone().invert());
        
        //console.log("ORBIT EXIT GAZE:", this.ship.gaze.clone());
        this.flightComputer.endOrbit(direction);        
    }
    getPos(x, y, z) {
        const pos = {
            x: this.atom.position.x + x,
            y: this.atom.position.y + y,
            z: this.atom.position.z + z
        };
        return pos;    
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
        let pos = {};
        if ( this.mode === "polar" ) {
            pos = this.getPos(
                this.radial.x,
                Math.cos(this.angle) * this.radius,
                Math.sin(this.angle) * this.radius
            );
        }
        if ( this.mode === "equatorial" ) {
            pos = this.getPos(
                Math.cos(this.angle) * this.radius,
                this.radial.y, 
                Math.sin(this.angle) * this.radius
            );
        }
        this.ship.setPosition(pos);

        // 3. Calculate change in orbital angle.
        const orbitRotation = this.angle - this.startAngle;

        // 4. Rotate the captured starting gaze.
        let vec = {};
        if ( this.mode === "polar" ) {
            vec = new Vector3(1, 0, 0);
        }
        if ( this.mode === "equatorial" ) {
            vec = new Vector3(0, -1, 0);
        }
        const orbitGaze = new Quaternion().setFromAxisAngle(vec, orbitRotation);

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
