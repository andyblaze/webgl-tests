import { Vector3 } from "three";
import Navigator from "./Navigator.js";
import FlightComputer from "./FlightComputer.js";
import HUD from "./hud.js";


export default class Ship {
    constructor(camera) {
        this.camera = camera;
        this.hud = new HUD(camera);
        this.flightComputer = new FlightComputer(this);
        this.navigator = new Navigator(this);

        this.position = camera.position.clone();
        this.orientation = camera.quaternion.clone();

        this.velocity = new Vector3();

        this.heading = new Vector3(0, 0, -1).applyQuaternion(this.orientation);

        this.gaze = this.heading.clone();
        this.gazeTarget = this.gaze.clone();
        this.gazeStart = new Vector3();

        this.rotation = null;
        this.initialOrientation = this.orientation.clone();
    }
    update(dt) {
        this.navigator.update(dt);
        this.flightComputer.update(dt);

        this.camera.position.copy(this.position);
        this.camera.quaternion.copy(this.orientation);
        //this.camera.lookAt(this.position.clone().add(this.gaze));
    }
}
