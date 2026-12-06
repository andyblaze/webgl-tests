
import { Vector3, Quaternion } from "three";

export default class GazeController {
    constructor(ship) {
        this.ship = ship;

        this.current = new Quaternion();
        this.start = new Quaternion();
        this.target = new Quaternion();

        this.active = false;
    }
    bindTo(s) {
        this.ship = s;
    }    
    applyTo(manoeuvre) { 
        if (!manoeuvre.instructions.gaze) return;
        this.setTarget(manoeuvre.instructions.gaze);
    }
    setTarget(direction) {
        const forward = new Vector3(0, 0, -1);
        this.start.copy(this.current);
        this.target.setFromUnitVectors(forward, direction.clone().normalize());
        this.active = true;
    }
    update(easing) {
        if ( !this.active ) return;

        const delta = easing.progress - easing.previous;

        this.current.slerp(this.target, delta / (1 - easing.previous));
        //this.ship.setGaze(this.current);
        this.ship.camera.quaternion.copy(this.ship.orientation).multiply(this.current);

        if ( easing.progress >= 1 ) {
            this.current.copy(this.target);
            this.ship.setGaze(this.current);
            this.active = false;
        }
    }
}
