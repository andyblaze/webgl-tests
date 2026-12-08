import { Vector3, MathUtils } from "three";

export class Manoeuvre {
    constructor(duration, instructions = {}) {
        this.duration = duration;
        this.instructions = instructions;
    }
}

export class GazeDirection {
    static angles(horizontal = 0, vertical = 0) {
        const h = MathUtils.degToRad(horizontal);
        const v = MathUtils.degToRad(vertical);

        return new Vector3(
            Math.sin(h) * Math.cos(v),
            Math.sin(v),
            -Math.cos(h) * Math.cos(v)
        ).normalize();
    }

    static get FORWARD() {
        return this.angles(0, 0);
    }

    static get LEFT() {
        return this.angles(-90, 0);
    }

    static get RIGHT() {
        return this.angles(90, 0);
    }

    static get UP() {
        return this.angles(0, 90);
    }

    static get DOWN() {
        return this.angles(0, -90);
    }
}