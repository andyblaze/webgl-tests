import { Vector3, Quaternion } from "three";
import Orbiter from "./helpers/orbiter.js";

export default class OrbitController {
    constructor(ship, atom, speed = 0.2) {
        this.ship = ship;
        this.atom = atom;
        this.speed = speed;

        this.flightComputer = null;

        this.active = false;

        this.orbitalAngle = 0;
        this.orbitDirection = 1;

        this.startingOrbitalAngle = 0;
        this.targetOrbitalAngle = 0;
        this.travelledAngle = 0;
        this.profileAngle = 0;

        this.orbiter = new Orbiter();

        this.transitionDuration = 2.0;
        this.transitionElapsed = 0;
        this.transitioningOut = false;
        this.transitionStarted = false;

        this.targetGaze = new Quaternion();
        this.startingGaze = new Quaternion();
    }
    addComputer(fc) {
        this.flightComputer = fc;
    }
    process(manoeuvre) {
        let result = false;
        const instructions = manoeuvre.instructions;

        if ( instructions.orbit ) {
            this.enterOrbit(instructions.orbit);
            result = true;
        }

        if (instructions.leaveOrbit) {
            this.leaveOrbit();
        }
        return result;
    }
    enterOrbit(instructions) {
        if ( this.active ) return;

        this.startingOrbitalAngle = this.orbitalAngle;
        this.targetOrbitalAngle = instructions.rotations * Math.PI * 2;
        this.speed = instructions.speed;

        this.travelledAngle = 0;

        // Establish the current orbital position.
        const radialVector = new Vector3().subVectors(this.ship.position, this.atom.position);

        // Calculate orbital radius.
        const radius = radialVector.length();

        if ( radius < 0.001 ) return;

        this.orbiter.configure({ 
            "angle": instructions.angle, "center": this.atom.position,
            "radius": radius, "radial": radialVector
        });

        this.orbitalAngle = this.orbiter.angle();

        this.startAngle = this.orbitalAngle;

        // Capture the current gaze.
        this.startingGaze.copy(this.ship.gaze);
        this.gaze = new Quaternion();

        this.transitionElapsed = 0;

        // Establish direction of travel.
        this.orbitDirection = this.orbiter.getDirection();

        // Orbit is now active.
        this.active = true;
    }
leaveOrbit(direction) {
    this.travelledAngle = 0;
    this.transitionElapsed = 0;
    this.active = false;

    // Capture the current visible orbital gaze.
    /*this.startingGaze.copy(this.gaze);

    const direction = new Vector3(0, 0, -1).applyQuaternion(
        this.ship.orientation.clone().multiply(this.ship.gaze)
    );*/

    this.flightComputer.endOrbit(direction);

    /*this.transitioningOut = true;
    if ( this.transitioningOut === false )
        this.flightComputer.endOrbit(direction);*/
}
    leaveOrbit0() {
        this.active = false;
        this.travelledAngle = 0;

        const direction = new Vector3(0, 0, -1).applyQuaternion(
            this.ship.orientation.clone().multiply(this.ship.gaze)
        );

        this.flightComputer.endOrbit(direction);
    }
    // NEW consolidate gaze stuff into methods
    getGaze() {
        // Calculate change in orbital angle.
        const orbitRotation = this.orbitalAngle - this.startAngle;

        // Rotate the captured starting gaze.
        const axis = this.orbiter.getAxis();
        const orbitalGaze = new Quaternion().setFromAxisAngle(axis, orbitRotation);

        // Apply orbital rotation to starting gaze.
        return orbitalGaze.clone().multiply(this.startingGaze);
    }
    getTransitionedGaze(dt, desiredGaze) {
        this.transitionElapsed += dt;

        const t = Math.min(this.transitionElapsed / this.transitionDuration, 1);

        const eased = t * t * (3 - 2 * t);

        this.gaze.slerpQuaternions(this.startingGaze, desiredGaze, eased);
    }
    startTransitionOut() {
        this.transitioningOut = true;
        this.transitionElapsed = 0;
        this.startingGaze.copy(this.gaze);
        // Snapshot the destination.
        this.targetGaze.copy(this.ship.gaze);
    }
    transitionOut(dt) {
        if (!this.transitioningOut)
            return { done: false, gaze: false };

        this.getTransitionedGaze(dt, this.targetGaze);
        this.ship.setGaze(this.gaze);

        if (this.transitionElapsed >= this.transitionDuration) {
            this.transitioningOut = false;
            this.transitionElapsed = 0;

            return { done: true, gaze: this.gaze };
        }

        return { done: false, gaze: false };
    }
    transitionIn(dt, gaze) {
        this.getTransitionedGaze(dt, gaze);
        this.ship.setGaze(this.gaze);
    }
    update(dt) {
        if (!this.active) return;
        
        //this.travelledAngle += Math.abs(this.speed * dt);

const target = this.targetOrbitalAngle;

// Advance the profile at 2/3 of maximum speed.
this.profileAngle += Math.abs(this.speed * dt) * (2 / 3);
this.profileAngle = Math.min(this.profileAngle, target);

// Normalised progress through the orbit.
const progress = this.profileAngle / target;

// Smoothstep: 0 -> 1.
const eased = progress * progress * (3 - 2 * progress);

// Convert eased progress into actual angular distance.
this.travelledAngle = target * eased;

// Update the orbital angle.
this.orbitalAngle = this.startAngle + this.travelledAngle;

        if ( this.travelledAngle >= this.targetOrbitalAngle ) {
            this.leaveOrbit0(); // original
            //this.startTransitionOut();
            //const transition = this.transitionOut(dt);
            //if ( transition.done ) this.leaveOrbit(transition.gaze);
        }

        //this.orbitalAngle -= this.speed * this.orbitDirection * dt;

        const pos = this.orbiter.getPosition(this.orbitalAngle - this.startAngle);
        this.ship.setPosition(pos);

        const desiredGaze = this.getGaze();

        if ( this.transitionElapsed < this.transitionDuration ) {
            this.transitionIn(dt, desiredGaze);
        }
        else {
            this.ship.setGaze(desiredGaze);
        }
    }
}
