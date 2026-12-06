
import { Vector3, Quaternion } from "three";

export default class GazeController {
    constructor() {
        this.ship = null;

        this.current = new Quaternion();
        this.start = new Quaternion();
        this.target = new Quaternion();

        this.elapsed = 0;
        this.duration = 0;
        this.active = false;
    }
    bindTo(s) {
        this.ship = s;
    }    
    applyTo(manoeuvre) { 
        if (!manoeuvre.instructions.gaze) return;

        this.setTarget(
            manoeuvre.duration,
            manoeuvre.instructions.gaze
        );
    }
    setTarget(duration, direction) {
        const forward = new Vector3(0, 0, -1);

        this.start.copy(this.current);

        this.target.setFromUnitVectors(forward, direction.clone().normalize());

        this.elapsed = 0;
        this.duration = duration;
        this.active = true;
    }
    update(dt) {
        if ( !this.active ) return;

        this.elapsed += dt;

        const t = Math.min(this.elapsed / this.duration, 1);

        // Smoothstep easing
        //const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        //const eased = 6 * Math.pow(t, 5) - 15 * Math.pow(t, 4) + 10 * Math.pow(t, 3);
        const eased = 1 - Math.pow(1 - t, 3);
        //const eased = t * t * (3 - 2 * t);

        this.current.copy(this.start).slerp(this.target, eased);

        this.ship.setGaze(this.current);

        if (t >= 1) {
            this.current.copy(this.target);
            //this.ship.setGaze(this.current);
            this.active = false;
            this.elapsed = 0;
        }
    }
}
