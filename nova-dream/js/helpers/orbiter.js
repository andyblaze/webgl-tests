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

    return {
        axis,
        direction: Math.cos(radians) >= 0 ? 1 : -1
    };
}
    getGeometry0(angle) {
        const geometries = {
            0: {
                axis: new Vector3(1, 0, 0),
                direction: 1
            },
            180: {
                axis: new Vector3(1, 0, 0),
                direction: -1
            },
            90: {
                axis: new Vector3(0, -1, 0),
                direction: 1
            },
            270: {
                axis: new Vector3(0, -1, 0),
                direction: -1
            }
        };

        return geometries[angle];
    }
    angle() {
        if ( this.isPolar() )
            this.radialAngle = this.getAngle("z", "y");

        if ( this.isEquatorial() )
            this.radialAngle = this.getAngle("z", "x");

        return this.radialAngle;
    }
    isPolar() {
        return this.polar.indexOf(this.oAngle) > -1;
    }
    isEquatorial() {
        return this.equatorial.indexOf(this.oAngle) > -1;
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
