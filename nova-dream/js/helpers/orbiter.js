import { Vector3, MathUtils } from "three";

export default class Orbiter {
    constructor() {
        this.radialAngle = 0;
        this.orbitCenter = null;
        this.orbitalRadius = 0;
        this.radialVector = new Vector3();

        this.polar = [0, 180];
        this.equatorial = [90, 270];

        this.oAngle = 0;
        this.geometry = {};
    }
    configure(cfg) {
        this.oAngle = cfg.angle;
        this.orbitCenter = cfg.center;
        this.orbitalRadius = cfg.radius;
        this.radialVector.copy(cfg.radial);
        this.geometry = this.getGeometry(cfg.angle);
    }
    getGeometry(angle) {
        const radians = MathUtils.degToRad(angle);

        const axis = new Vector3(
            Math.cos(radians),
            -Math.sin(radians),
            0
        );
        // direction: 1 works for N,S, E, W
        return {
            axis,
            direction: 1  //Math.cos(radians) >= 0 ? 1 : -1
        };
    }
    angle() {
        const reference = new Vector3(0, 0, 1);

        const radial = this.radialVector.clone().normalize();

        const cross = new Vector3().crossVectors(reference, radial);

        const sin = this.geometry.axis.dot(cross);
        const cos = reference.dot(radial);

        return Math.atan2(sin, cos);
    }
    getAngle(r1, r2) {
        return Math.atan2(this.radialVector[r1], this.radialVector[r2]);
    }
    getAxis() { 
        return this.geometry.axis;
    }
    getDirection() { 
        return this.geometry.direction;
    }
    getPosition(angleDelta) {
        const radial = this.radialVector.clone();
        radial.applyAxisAngle(this.geometry.axis, angleDelta);
        return this.orbitCenter.clone().add(radial);
    }
}
