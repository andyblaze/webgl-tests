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
            new Manoeuvre(3, {
                yaw: 6
            })
        ];

        this.ship.flightComputer.execute(sequence);
        this.hasIssuedCommand = true;
    }
}