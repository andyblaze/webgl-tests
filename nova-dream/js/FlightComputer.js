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
        //this.movementController.setActive(true);
        //this.gazeController.setActive(true);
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

        // Detect the start of a new manoeuvre.
        const newManoeuvre = this.manoeuvreInstructions === null;

        let orbiting = false;

        if ( newManoeuvre ) {
            this.manoeuvreInstructions = manoeuvre.instructions;
            this.movementController.setInstructions(this.manoeuvreInstructions);            
            if ( manoeuvre.instructions.enterOrbit ) {
                orbiting = this.orbitController.applyTo(manoeuvre);
            }
        }
        orbiting = this.orbitController.active;
        if ( orbiting ) {
            this.orbitController.update(dt);
        }
        else {
            //if ( !this.orbitController.active ) {
            this.elapsed += dt;
    
            const easing = this.getEasing(dt, manoeuvre.duration);
                
            if ( manoeuvre.instructions.hold ) {
                this.hold();
            }
            else {   //console.log(manoeuvre.instructions);
                //this.orbitController.update(dt);
                this.movementController.update(easing);
                this.gazeController.applyTo(manoeuvre);
                this.gazeController.update(easing);
            }

            if ( this.elapsed >= manoeuvre.duration ) {
                this.completeManoeuvre();
            }
            //}
        }
    }
        /*
        let orbiting = false;

        if ( newManoeuvre ) {
            this.manoeuvreInstructions = manoeuvre.instructions;
            this.movementController.setInstructions(this.manoeuvreInstructions);

            // Process special orbit commands once.
            orbiting = this.orbitController.applyTo(manoeuvre);

            // Normal flight controls are suspended during orbit.
            if ( orbiting ) {
                this.movementController.setActive(false);
                this.gazeController.setActive(false);
            }
       }

        if ( !orbiting ) this.elapsed += dt;

        if ( manoeuvre.instructions.enterOrbit ) {
            // OrbitController owns completion.
            if ( !this.orbitController.active ) {
                this.completeManoeuvre();
            }
        }
        else if ( this.elapsed >= manoeuvre.duration ) {
            this.completeManoeuvre();
        }
 
        const easing = this.getEasing(dt, manoeuvre.duration);
            
        if ( manoeuvre.instructions.hold ) {
            this.hold();
        }
        else {
            this.orbitController.update(dt);
            this.movementController.update(easing);
            this.gazeController.applyTo(manoeuvre);
            this.gazeController.update(easing);
        }*/
    //}
    completeManoeuvre() {
        this.index++;
        this.elapsed = 0;
        this.manoeuvreInstructions = null;

        if ( this.index >= this.sequence.length ) {
            this.busy = false;
        }
    }
}
