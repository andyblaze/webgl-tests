import { Vector3, Quaternion } from "three";

export default class Ship {
    constructor(camera, hud) {
        this.camera = camera;
        this.hud = hud;
        this.flightComputer = null;
        this.navigator = null;

        this.position = camera.position.clone();
        this.orientation = camera.quaternion.clone();

        this.velocity = new Vector3();

        this.heading = new Vector3(0, 0, -1).applyQuaternion(this.orientation);

        this.gaze = new Quaternion();
        this.gazeTarget = this.gaze.clone();
        this.gazeStart = new Vector3();

        this.rotation = null;
        this.initialOrientation = this.orientation.clone();
    }
    addNavigation(computer, nav) {
        this.flightComputer = computer;
        this.navigator = nav;
        this.flightComputer.bindTo(this);
        this.navigator.bindTo(this);
    }
    setGaze(g) {
        this.gaze.copy(g);
    }
    updateGaze() {
        this.camera.quaternion.copy(this.orientation).multiply(this.gaze);
    }
    setCam(pos, orient) {
        this.camera.position.copy(pos);
        this.camera.quaternion.copy(orient);
    }
    setPosition(pos) {
        this.position.set(pos.x, pos.y, pos.z);
    }
    orientTo(vector, movement) {
        this.orientation.multiply(
            new Quaternion().setFromAxisAngle(
                vector,
                movement
            )
        );
    }
    thrust(direction, amount) {
        this.position.addScaledVector(direction, amount);
    }
    update(dt) {
        this.navigator.update(dt);
        this.flightComputer.update(dt);
        this.setCam(this.position, this.orientation);
        this.updateGaze();
    }
}
