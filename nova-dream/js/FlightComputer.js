import { Vector3, Quaternion, MathUtils } from "three";

export default class FlightComputer {
    constructor() {
        this.ship = null;
        this.busy = false;
        this.manoeuvreInstructions = null;

        this.movementController = null;
        this.gazeController = null;
        this.orbitController = null;

        this.index = 0;
        this.elapsed = 0;
        this.sequence = [];
    }
    addMovementController(mc) {
        this.movementController = mc;
    }
    addGazeController(gc) {
        this.gazeController = gc;
    }
    addOrbitController(oc) {
        this.orbitController = oc;
        this.orbitController.addComputer(this);
    }
    bindTo(s) {
        this.ship = s;
    }
    get isBusy() {
        return (true === this.busy);
    }
    endOrbit(direction) {
        this.gazeController.setTarget(direction);
        this.movementController.setActive(true);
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
    hold() {

    }
    update(dt) {
        if (!this.busy) return;

        const manoeuvre = this.sequence[this.index];

        // Remember whether orbit was active when this update began.
        //const wasOrbiting = this.ship.orbitController.active;

        // Detect the start of a new manoeuvre.
        const newManoeuvre = this.manoeuvreInstructions === null;

        if ( newManoeuvre ) {
            this.manoeuvreInstructions = manoeuvre.instructions;
            this.movementController.setInstructions(this.manoeuvreInstructions);

            // Process special orbit commands once.
            //this.orbitController.applyTo(manoeuvre);

            // Normal flight controls are suspended during orbit.
            //if ( this.orbitController.active ) 
            //    this.movementController.setActive(false);
            }

        this.elapsed += dt;

        const easing = this.getEasing(dt, manoeuvre.duration);
            
        if (manoeuvre.instructions.hold ) {
            this.hold();
        }
        else {
            //this.orbitController.update(dt);
            this.movementController.update(easing);
            this.gazeController.applyTo(manoeuvre);
            this.gazeController.update(easing);
        }


        // Manoeuvre timing continues, even during orbit.
        if ( this.elapsed >= manoeuvre.duration ) {
            this.index++;
            this.elapsed = 0;
            this.manoeuvreInstructions = null;

            if (this.index >= this.sequence.length) {
                this.busy = false;
            }
        }
    }
}
