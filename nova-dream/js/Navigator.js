class Manoeuvre {
    constructor(duration, instructions = {}) {
        this.duration = duration;
        this.instructions = instructions;
    }
}

export default class Navigator {
    constructor(ship) {
        this.ship = ship;
    }
}