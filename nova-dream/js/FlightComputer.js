import { Vector3, Quaternion, MathUtils } from "three";

export default class FlightComputer {
    constructor() {
        this.ship = null;
        this.busy = false;
        this.manoeuvreInstructions = null;

        this.movementController = null;
        this.gazeController = null;
        this.orbitController = null;

        this.gazeStart = new Vector3();
        this.gazeTarget = new Vector3();
        this.gazeRotation = null;

        this.index = 0;
        this.elapsed = 0;
        this.sequence = [];

        //this.moveStart = new Vector3();
        //this.moveTarget = new Vector3();
        //this.autoMove = false;
    }
    addMovementController(mc) {
        this.movementController = mc;
        this.movementController.bindTo(this.ship);
    }
    addGazeController(gc) {
        this.gazeController = gc;
        this.gazeController.bindTo(this.ship);
    }
    addOrbitController(oc) {
        this.orbitController = oc;
        this.orbitController.bindTo(this.ship);
    }
    bindTo(ship) {
        this.ship = ship;
    }
    get isBusy() {
        return (true === this.busy);
    }
    execute(sequence) {
        this.sequence = sequence;
        this.index = 0;
        this.elapsed = 0;
        this.busy = true;
    }
    getEasing(dt, duration) {
        const progress = Math.min(this.elapsed / duration, 1);
        const easedProgress = MathUtils.smoothstep(progress, 0, 1);
        const previousProgress = Math.max(
            0,
            (this.elapsed - dt) / duration
        );

        const previousEasedProgress = MathUtils.smoothstep(
            previousProgress, 0, 1
        );
        return { progress: easedProgress, previous: previousEasedProgress };
    }
    applyOrbit(manoeuvre) {
        const instructions = manoeuvre.instructions;

        if (instructions.enterOrbit) {
            this.ship.orbitController.enterOrbit(
                instructions.enterOrbit.rotations,
                instructions.enterOrbit.speed?? 0.1
            );
        }

        if (instructions.leaveOrbit) {
            this.ship.orbitController.leaveOrbit();
        }
    }
    hold() {

    }
    update(dt) {
        if (!this.busy) return;

        const manoeuvre = this.sequence[this.index];

        // Remember whether orbit was active when this update began.
        const wasOrbiting = this.ship.orbitController.active;

        // Detect the start of a new manoeuvre.
        const newManoeuvre = this.manoeuvreInstructions === null;

        if ( newManoeuvre ) {
            this.manoeuvreInstructions = manoeuvre.instructions;
            this.movementController.setInstructions(this.manoeuvreInstructions);

            // Process special orbit commands once.
            this.applyOrbit(manoeuvre);
        }

        this.elapsed += dt;

        //const t = Math.min(this.elapsed / manoeuvre.duration, 1);

        const easing = this.getEasing(dt, manoeuvre.duration);

        // Normal flight controls are suspended during orbit.
        if (!wasOrbiting && !this.ship.orbitController.active) {
            
            if (manoeuvre.instructions.hold ) {
                this.hold();
            }
            else {
                this.movementController.update(manoeuvre.duration, easing);
                this.gazeController.applyTo(manoeuvre);
                this.gazeController.update(dt);
            }
        }

        // Manoeuvre timing continues, even during orbit.
        if (this.elapsed >= manoeuvre.duration) {
            this.index++;
            this.elapsed = 0;
            this.manoeuvreInstructions = null;

            if (this.index >= this.sequence.length) {
                this.busy = false;
            }
        }
    }
}
