import { Vector3 } from "three";

export default class Ship {
    constructor(camera, hud) {
        this.camera = camera;
        this.hud = hud;
        this.flightComputer = null;
        this.navigator = null;
        this.movementController = null;
        this.orbitController = null;

        this.position = camera.position.clone();
        this.orientation = camera.quaternion.clone();

        this.velocity = new Vector3();

        this.heading = new Vector3(0, 0, -1).applyQuaternion(this.orientation);

        this.gaze = this.heading.clone();
        this.gazeTarget = this.gaze.clone();
        this.gazeStart = new Vector3();
        this.gazeController = null;

        this.rotation = null;
        this.initialOrientation = this.orientation.clone();
    }
    addNavigation(computer, nav) {
        this.flightComputer = computer;
        this.navigator = nav;
        this.flightComputer.bindTo(this);
        this.navigator.bindTo(this);
    }
    addOrbiter(oc) {
        this.orbitController = oc;
    }
    addMovment(mc) {
        this.movementController = mc;
        this.movementController.bindTo(this);
    }
    addGaze(gc) {
        this.gazeController = gc;
    }
    setGaze(g) { //console.log(g);
        this.gaze = g;
        //this.camera.quaternion.copy(this.orientation).multiply(g);
    }
    updateGaze() {
        this.camera.quaternion.copy(this.orientation).multiply(this.gaze);
    }
    setCam(pos, orient) {
        this.camera.position.copy(pos);
        this.camera.quaternion.copy(orient);
    }
    update(dt) {
        this.navigator.update(dt);        

        // Always process manoeuvres, including during orbit.
        this.flightComputer.update(dt);

        //this.gazeController.update(dt);
        //this.orbitController.update(dt);
        this.setCam(this.position, this.orientation);
        this.updateGaze();
        //this.camera.position.copy(this.position);
        //this.camera.quaternion.copy(this.orientation);
        //this.camera.quaternion.copy(this.orientation).multiply(this.gaze);
    }
}
