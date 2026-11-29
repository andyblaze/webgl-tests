import { Vector3, Quaternion, MathUtils, Euler } from "three";
import Navigator from "./Navigator.js";

class FlightComputer {
    constructor(ship) {
        this.ship = ship;
        this.busy = false;
    }
    get isBusy() {
        return true === this.busy;
    }
    execute(sequence) {
        this.sequence = sequence;
        this.index = 0;
        this.elapsed = 0;
        this.busy = true;
    }
    getYaw(instructions, progress, previousProgress) {
        const yaw = instructions.yaw ?? 0;

        return MathUtils.degToRad(yaw) * (progress - previousProgress);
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
    update(dt) {
        if (!this.busy) return;

        const manoeuvre = this.sequence[this.index];

        this.elapsed += dt;

        const easing = this.getEasing(dt, manoeuvre.duration);

        const deltaYaw = this.getYaw(
            manoeuvre.instructions,
            easing.progress,
            easing.previous
        );

        this.ship.orientation.multiply(
            new Quaternion().setFromAxisAngle(
                new Vector3(0, 1, 0),
                deltaYaw
            )
        );

        if (this.elapsed >= manoeuvre.duration) {
            this.index++;
            this.elapsed = 0;

            if (this.index >= this.sequence.length) {
                this.busy = false;
            }
        }
    }
}

class Rotation {
    constructor(degrees, duration) {
        this.angle = MathUtils.degToRad(degrees);
        this.duration = duration;
        this.elapsed = 0;
        this.active = true;
    }
    update(dt) {
        if (!this.active) return 0;

        this.elapsed += dt;

        const progress = Math.min(this.elapsed / this.duration, 1);

        if (progress >= 1) {
            this.active = false;
        }

        return this.angle * progress;
    }
}

export default class Ship {
    constructor(camera) {
        this.camera = camera;
        this.flightComputer = new FlightComputer(this);
        this.navigator = new Navigator(this);

        this.position = camera.position.clone();
        this.orientation = camera.quaternion.clone();

        this.velocity = new Vector3();

        this.heading = new Vector3(0, 0, -1)
            .applyQuaternion(this.orientation);

        this.gaze = this.heading.clone();

        this.rotation = null;
        this.initialOrientation = this.orientation.clone();
    }
    yaw(degrees, duration) {
        this.rotation = new Rotation(degrees, duration);
        this.initialOrientation.copy(this.orientation);
    }
    pitch(degrees, duration) {
        this.rotation = new Rotation(degrees, duration);
        this.initialOrientation.copy(this.orientation);
    }
    update(dt) {
        this.navigator.update(dt);
        this.flightComputer.update(dt);

        this.camera.position.copy(this.position);
        this.camera.quaternion.copy(this.orientation);
    }
}
