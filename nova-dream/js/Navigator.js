//import { Vector3 } from "three";

export default class Navigator {
    constructor(sequences) {
        this.ship = null;
        this.sequences = sequences;
        this.elapsed = 0;
        this.nextSequenceTime = 4; // seconds
        this.index = 0;
    }
    bindTo(ship) {
        this.ship = ship;
    }
    update(dt) {
        this.elapsed += dt;
        if ( this.ship.flightComputer.isBusy ) return;

        if ( this.elapsed >= this.nextSequenceTime ) {
            this.playNextSequence();
        }
    }
    playNextSequence() {  // indexing problems ?
        const sequence = this.sequences[this.index];
        this.ship.flightComputer.execute(sequence);
        this.index = (this.index + 1) % this.sequences.length;
        this.elapsed = 0;
    }
}
