import { Vector3 } from "three";

class Manoeuvre {
    constructor(duration, instructions = {}) {
        this.duration = duration;
        this.instructions = instructions;
    }
}

export default class Navigator {
    constructor(ship) {
        this.ship = ship;
        this.hasIssuedCommand = false;
    }
    update(dt) {
        if (this.hasIssuedCommand) return;
        if (this.ship.flightComputer.isBusy) return;
        const sequence = [
            /*new Manoeuvre(16, { forward: 12, gaze: new Vector3(0.4, 0, -1) })
            new Manoeuvre(6, { up: 12  }),
            new Manoeuvre(2, { hold: true }),
            new Manoeuvre(6, { down: 12  })
            new Manoeuvre(6, { left: 12  }),
            new Manoeuvre(2, { hold: true }),
            new Manoeuvre(6, { right: 12  }),
            new Manoeuvre(2, { hold: true }),
            new Manoeuvre(6, { yaw: 24, pitch: -8, roll: 40 }),
            new Manoeuvre(2, { hold: true }),
            new Manoeuvre(6, { roll: -40, pitch: 8, yaw: -24 }),
            new Manoeuvre(2, { hold: true }),
            new Manoeuvre(2, { forward: 9 }),
            new Manoeuvre(2, { hold: true }),
            new Manoeuvre(2, { back: 9 }),
            new Manoeuvre(2, { hold: true }),*/
            new Manoeuvre(6, { forward: 12, roll: 180 }),
            new Manoeuvre(6, { left: 12 }),
            new Manoeuvre(6, { yaw: -48 })
        ];

        this.ship.flightComputer.execute(sequence);
        this.hasIssuedCommand = true;
    }
}
