//import { Vector3 } from "three";

export default class Navigator {
    constructor(computer, sequences) {
        this.flightComputer = computer
        this.sequences = sequences;
        this.elapsed = 0;
        this.firstRun = true;
        this.nextSequenceTime = 2; // seconds
        this.index = 0; 
    }
    bindTo(ship) {
        this.ship = ship;
    }
    update(dt) {
        this.elapsed += dt;
        if ( this.flightComputer.isBusy ) return;

        if ( this.elapsed >= this.nextSequenceTime ) {
            this.playNextSequence();
        }
    }
    playNextSequence() { 
        const sequence = this.sequences[this.index];
        this.flightComputer.execute(sequence);
        this.index = (this.index + 1) % this.sequences.length;
        this.elapsed = 0;
        this.firstRun = false;
        if ( !this.firstRun )
            this.nextSequenceTime = 0.25;
    }
}
