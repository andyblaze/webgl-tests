import { Vector3, Quaternion, MathUtils } from "three";

export default class FlightComputer {
    constructor() {
        this.ship = null;
        this.busy = false;
        this.manoeuvreInstructions = null;
        this.axes = {
            yaw: new Vector3(0, 1, 0),
            pitch: new Vector3(1, 0, 0),
            roll: new Vector3(0, 0, 1),
            thrust: new Vector3(0, 0, -1),
            strafe: new Vector3(1, 0, 0),
            vertical: new Vector3(0, -1, 0)
        };
        this.gazeStart = new Vector3();
        this.gazeTarget = new Vector3();
        this.gazeRotation = null;
        this.index = 0;
        this.elapsed = 0;
        this.sequence = [];
        this.moveStart = new Vector3();
        this.moveTarget = new Vector3();
        this.autoMove = false;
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
    getMovement(type, progress, previous) {
        const movement = this.manoeuvreInstructions[type] ?? 0;
        return MathUtils.degToRad(movement) * (progress - previous);
    }
    getDistance(type, easing) {
        const distance = this.manoeuvreInstructions[type] ?? 0;
        return distance * (easing.progress - easing.previous);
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
    applyMovement(type, easing, vector) {
        const movement = this.getMovement(
            type,
            easing.progress,
            easing.previous
        );

        if (movement === 0) return;

        this.ship.orientation.multiply(
            new Quaternion().setFromAxisAngle(
                vector,
                movement
            )
        );
    }
    applyThrust(type, easing, vector) {
        const distance = this.getDistance(type, easing);

        if (distance === 0) return;

        const direction = vector.clone().applyQuaternion(this.ship.orientation);
        const sign = (type === "back" || type === "left" || type === "down") ? -1 : 1;

        this.ship.position.addScaledVector(direction, distance * sign);
    }
    applyGaze(manoeuvre) { //console.log(manoeuvre.gaze);
        if (!manoeuvre.instructions.gaze) return;

        this.ship.gazeController.setTarget(
            manoeuvre.duration,
            manoeuvre.instructions.gaze
        );
    }
    applyMoveTo(target) {
        this.moveStart.copy(this.ship.position);
        this.moveTarget.copy(target);
        this.autoMove = true;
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
    //console.log(this.index, this.sequence);

    // Remember whether orbit was active when this update began.
    const wasOrbiting = this.ship.orbitController.active;

    // Detect the start of a new manoeuvre.
    const newManoeuvre = this.manoeuvreInstructions === null;

    if (newManoeuvre) {
        this.manoeuvreInstructions = manoeuvre.instructions;
        if ( this.manoeuvreInstructions.moveto ) 
            this.applyMoveTo(manoeuvre.instructions.moveto);

        // Process special orbit commands once.
        if ( this.autoMove === false ) 
            this.applyOrbit(manoeuvre);
    }

    this.elapsed += dt;

    const t = Math.min(this.elapsed / manoeuvre.duration, 1);

    if ( this.autoMove === true ) {
        this.ship.position.lerpVectors(this.moveStart, this.moveTarget, t);
        console.log(this.ship.position.clone());
    }

    if ( t === 1 )
        this.autoMove = false;

    const easing = this.getEasing(dt, manoeuvre.duration);

    // Normal flight controls are suspended during orbit.
    if (!wasOrbiting && !this.ship.orbitController.active) {

        if (manoeuvre.instructions.hold ) {
            this.hold();
        }
        if ( this.autoMove === true ) {}
        else {
            this.applyMovement("yaw", easing, this.axes.yaw);
            this.applyMovement("pitch", easing, this.axes.pitch);
            this.applyMovement("roll", easing, this.axes.roll);

            this.applyThrust("forward", easing, this.axes.thrust);
            this.applyThrust("back", easing, this.axes.thrust);
            this.applyThrust("left", easing, this.axes.strafe);
            this.applyThrust("right", easing, this.axes.strafe);
            this.applyThrust("up", easing, this.axes.vertical);
            this.applyThrust("down", easing, this.axes.vertical);

            this.applyGaze(manoeuvre);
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

    update0(dt) { 
        if (!this.busy) return; 

        if (this.ship.orbitController.active) {
            return;
        }

        const manoeuvre = this.sequence[this.index];

        this.applyOrbit(manoeuvre);
        

        if ( null === this.manoeuvreInstructions ) {
            this.manoeuvreInstructions = manoeuvre.instructions;
        }

        this.elapsed += dt;

        const easing = this.getEasing(dt, manoeuvre.duration);


        if ( manoeuvre.instructions.hold ) {
            this.hold();
        }
        else {
            this.applyMovement("yaw", easing, this.axes.yaw);
            this.applyMovement("pitch", easing, this.axes.pitch);
            this.applyMovement("roll", easing, this.axes.roll);
            this.applyThrust("forward", easing, this.axes.thrust);
            this.applyThrust("back", easing, this.axes.thrust);
            this.applyThrust("left", easing, this.axes.strafe);
            this.applyThrust("right", easing, this.axes.strafe);
            this.applyThrust("up", easing, this.axes.vertical);
            this.applyThrust("down", easing, this.axes.vertical);
            this.applyGaze(manoeuvre);
        }

        if (this.elapsed >= manoeuvre.duration) {
            this.index++;
            //console.log("Comp", this.index, manoeuvre.instructions);
            this.elapsed = 0;
            this.manoeuvreInstructions = null;

            if (this.index >= this.sequence.length) {
                this.busy = false;
            }
        }
    }
}
