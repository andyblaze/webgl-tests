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
        this.elapsed = 0;

        this.orbiter = new Orbiter();

        this.startingGaze = new Quaternion();

        this.duration = 0;
    }
    addComputer(fc) {
        this.flightComputer = fc;
    }
    process(manoeuvre) {
        const instructions = manoeuvre.instructions;

        if ( instructions.orbit ) {
            this.enterOrbit(instructions.orbit);
        }
    }
    enterOrbit(instructions) {
        if ( this.active ) return;

        this.startingOrbitalAngle = this.orbitalAngle;
        this.targetOrbitalAngle = instructions.rotations * Math.PI * 2;
        this.speed = instructions.speed;

        this.travelledAngle = 0;
        this.elapsed = 0;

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

        // Establish direction of travel.
        this.orbitDirection = this.orbiter.getDirection();

        this.duration = this.targetOrbitalAngle / Math.abs(this.speed);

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
    getEasing(dt) {
        this.elapsed += dt;

        const progress = Math.min(this.elapsed / this.duration, 1);
        const easing = progress * progress * (3 - 2 * progress);  
        return { "eased": easing, "progress": progress };      
    }
    update(dt) {
        if (!this.active) return;

        const { eased, progress } = this.getEasing(dt);

        this.travelledAngle = this.targetOrbitalAngle * eased;

        this.orbitalAngle = this.startAngle - this.travelledAngle * this.orbitDirection;

        if ( progress >= 1 ) {
            this.leaveOrbit();
        }

        const pos = this.orbiter.getPosition(this.orbitalAngle - this.startAngle);
        this.ship.setPosition(pos);

        const desiredGaze = this.getGaze();
        this.ship.setGaze(desiredGaze);
    }
}
