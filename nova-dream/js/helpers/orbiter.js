import { Vector3 } from "three";

export default class Orbiter {
    constructor() {
        this.mode = "";

        this.radialAngle = 0;
        this.orbitCenter = null;
        this.orbitalRadius = 0;
        this.radialVector = new Vector3();

        this.polar = ["north", "south"];
        this.equatorial = ["east", "west"];
    }
    configure(cfg) {
        this.mode = cfg.mode;
        this.orbitCenter = cfg.center;
        this.orbitalRadius = cfg.radius;
        this.radialVector = cfg.radial;
    }
    angle() {
        if ( this.isPolar() )
            this.radialAngle = this.getAngle("z", "y");

        if ( this.isEquatorial() )
            this.radialAngle = this.getAngle("z", "x");

        return this.radialAngle;
    }
    isPolar() {
        return this.polar.indexOf(this.mode) > -1;
    }
    isEquatorial() {
        return this.equatorial.indexOf(this.mode) > -1;
    }
    isNorthorEast() {
        return (this.mode === "north" || this.mode === "east");
    }
    isSouthorWest() {
        return (this.mode === "south" || this.mode === "west");
    }
    getAngle(r1, r2) {
        return Math.atan2(this.radialVector[r1], this.radialVector[r2]);
    }
    getAxis() {
        if ( this.isPolar() ) 
            return new Vector3(1, 0, 0);

        if ( this.isEquatorial() )
            return new Vector3(0, -1, 0);
    }
    getDirection() {
        if ( this.isNorthorEast() )
            return 1;
        if ( this.isSouthorWest() )
            return -1;
    }
    getPos(x, y, z) {
        const pos = {
            x: this.orbitCenter.x + x,
            y: this.orbitCenter.y + y,
            z: this.orbitCenter.z + z
        };
        return pos;    
    }
    getPosition(angle) {
        if ( this.isPolar() ) {
            return this.getPos(
                this.radialVector.x,
                Math.cos(angle) * this.orbitalRadius,
                Math.sin(angle) * this.orbitalRadius
            );
        }
        if ( this.isEquatorial() ) {
            return this.getPos(
                Math.cos(angle) * this.orbitalRadius,
                this.radialVector.y, 
                Math.sin(angle) * this.orbitalRadius
            );
        }
    }
}
