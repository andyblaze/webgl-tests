//import { Vector3 } from "three";

export default class Navigator {
    constructor(sequences) {
        this.ship = null;
        this.hasIssuedCommand = false;
        this.sequences = sequences;
        this.elapsed = 0;
        this.nextSequenceTime = 4; // seconds
    }
    bindTo(ship) {
        this.ship = ship;
    }
    update(dt) {
        this.elapsed += dt;
        if ( this.hasIssuedCommand ) return;
        if ( this.ship.flightComputer.isBusy ) return;
        if ( this.elapsed >= this.nextSequenceTime ) {
            this.playNextSequence();
            //this.ship.flightComputer.execute(this.sequences);
            this.hasIssuedCommand = true;
        }
    }
    playNextSequence() {
    const sequence = this.sequences; //[this.index];

    this.ship.flightComputer.execute(sequence);

    //this.index = (this.index + 1) % this.sequences.length;

    //this.elapsed = 0;
    }
}
