import { Vector3, Quaternion, MathUtils, Euler } from "three";
import Navigator from "./Navigator.js";

class FlightComputer {
    constructor(ship) {
        this.ship = ship;
    }
    execute(orders) {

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

    }
}
