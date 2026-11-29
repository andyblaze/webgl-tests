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
            new Manoeuvre(6, {
                yaw: 24,
                pitch: -8,
                roll: 40
            })
        ];

        this.ship.flightComputer.execute(sequence);
        this.hasIssuedCommand = true;
    }
}