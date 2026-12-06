import { MathUtils, Quaternion, Vector3 } from "three";

export default class MovementController {
    constructor(ship) {
        this.active = true;
        this.elapsed = 0;
        this.ship = ship;

        this.axes = {
            yaw: new Vector3(0, 1, 0),
            pitch: new Vector3(1, 0, 0),
            roll: new Vector3(0, 0, 1),
            thrust: new Vector3(0, 0, -1),
            strafe: new Vector3(1, 0, 0),
            vertical: new Vector3(0, -1, 0)
        };

        this.instructions = {};
    }
    bindTo(s) {
        this.ship = s;
    }
    setInstructions(i) {
        this.instructions = i;
        //console.log(i);
    }
    setActive(a) {
        this.active = a;
    }
    getMovement(type, progress, previous) {
        const movement = this.instructions[type] ?? 0;
        return MathUtils.degToRad(movement) * (progress - previous);
    }
    getDistance(type, easing) {
        const distance = this.instructions[type] ?? 0;
        return distance * (easing.progress - easing.previous);
    }
    applyMovement(type, easing, vector) {
        //console.log("YAW:", this.instructions.yaw, "EASING:", easing);
        const movement = this.getMovement(type, easing.progress, easing.previous);
        if ( movement === 0 ) return;

        this.ship.orientation.multiply(
            new Quaternion().setFromAxisAngle(
                vector,
                movement
            )
        );
        //console.log(this.ship.orientation.clone());
    }
    applyThrust(type, easing, vector) {
        const distance = this.getDistance(type, easing);
        if ( distance === 0 ) return;

        const direction = vector.clone().applyQuaternion(this.ship.orientation);
        const sign = (type === "back" || type === "left" || type === "down") ? -1 : 1;

        this.ship.position.addScaledVector(direction, distance * sign);
    }
    update(easing) {
        if ( !this.active ) return;

        this.applyMovement("yaw", easing, this.axes.yaw);
        this.applyMovement("pitch", easing, this.axes.pitch);
        this.applyMovement("roll", easing, this.axes.roll);

        this.applyThrust("forward", easing, this.axes.thrust);
        this.applyThrust("back", easing, this.axes.thrust);
        this.applyThrust("left", easing, this.axes.strafe);
        this.applyThrust("right", easing, this.axes.strafe);
        this.applyThrust("up", easing, this.axes.vertical);
        this.applyThrust("down", easing, this.axes.vertical);
    }
}
