import { Vector3 } from "three";

export default class Orbiter {
    constructor() {
        this.mode = "";
        this.radialAngle = 0;
        this.atomPosition = null;
        this.polar = ["north", "south"];
        this.equatorial = ["east", "west"];
    }
    angle(radial) {
        if ( this.isPolar() )
            this.radialAngle = this.getAngle(radial, "z", "y");

        if ( this.isEquatorial() )
            this.radialAngle = this.getAngle(radial, "z", "x");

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
    getAngle(radial, r1, r2) {
        return Math.atan2(radial[r1], radial[r2]);
    }
    getVector() {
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
    getPos(atomPos, x, y, z) {
        const pos = {
            x: atomPos.x + x,
            y: atomPos.y + y,
            z: atomPos.z + z
        };
        return pos;    
    }
    setMode(mode) {
        this.mode = mode;
    }
    setAtomPostion(ap) {
        this.atomPosition = ap;
    }
    getPosition(radial, angle, radius) {
        if ( this.isPolar() ) {
            return this.getPos(
                this.atomPosition, 
                radial.x,
                Math.cos(angle) * radius,
                Math.sin(angle) * radius
            );
        }
        if ( this.isEquatorial() ) {
            return this.getPos(
                this.atomPosition, 
                Math.cos(angle) * radius,
                radial.y, 
                Math.sin(angle) * radius
            );
        }
    }
}
