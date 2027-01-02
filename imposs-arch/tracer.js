import { byId, qs, qsAll } from "./js/functions.js";
import KnotCanvas from "./js/knot.js";
import DotReporter from "./js/dot-reporter.js";
import RouteReporter from "./js/route-reporter.js";
import Grid from "./js/grid.js";
import Markers from "./js/markers.js";

const canvas = byId("drawingCanvas");
const ctx = canvas.getContext("2d");
const undoButton = byId("undoButton");

const knot = new KnotCanvas(new Grid(ctx), new Markers(ctx), undoButton);
knot.addReporter(new DotReporter(byId("dotReport")));
knot.addReporter(new RouteReporter(byId("routeReport")));
knot.drawGrid();

class ToolSettings {
    constructor() {
        this.modes = ["point", "weave"];
        this.weaves = ["over", "under"];
        this.mode = 0;
        this.pastStates = [];

        this.point = {
            color: "#ff0000"
        };

        this.weave = {
            overColor: "#0000ff",
            underColor: "#00aa00",
            current: 0,
            autoSwap: true
        };
    }
    saveState() {
        this.pastStates.push({ mode: this.mode, weave: this.weave.current });
    }
    swap() {
        this.saveState();
        if ( this.weave.current === 0 )
            this.weave.current = 1;
        else
            this.weave.current = 0;
    }
    setMode(m) {
        let newMode = -1;
        if ( m === 0 || m === 1 )
            newMode = m;
        if ( typeof m === "string" )
            newMode = this.modes.indexOf(m);
        if ( newMode === -1 )
            throw new Error("mode is wrong in setmode()");
        this.saveState();
        this.mode = m;
    }
    getMode() {
        return (this.mode === 0 ? { type: this.modeString } : { type: this.modeString, weave: this.weaveString })
    }
    undo() {
        if ( this.pastStates.length > 0 ) {
            const oldState = this.pastStates.pop();
            this.mode = oldState.mode;
            this.weave.current = oldState.weave;
        }
    }
    get modeString() {
        return this.modes[this.mode];
    }
    get weaveString() {
        return this.weaves[this.weave.current];
    }
    get weaveColor() {
        return (this.weave.current === 0 ? this.weave.overColor : this.weave.underColor);
    }
    get color() {
        return (this.mode === 0 ? this.point.color : this.weaveColor);
    }
}

qsAll('input[name="weave"]').forEach(radio => {
    radio.addEventListener("change", () => {
        const wc = byId("weaveColor");
        wc.value = radio.value;
        knot.setColor(wc.value);
    });
});

qsAll('input[name="paintColor"]').forEach(radio => {
    radio.addEventListener("change", () => {
        knot.setColor(radio.value);
    });
});

canvas.addEventListener("click", (event) => {
    let pType = "point";
    if ( byId("weaveColor").checked ) {
        const weaveRadios = qsAll('input[name="weave"]');

        const current = qs('input[name="weave"]:checked');
        const next = [...weaveRadios].find(radio => radio !== current);

        if (next) {
            next.checked = true;
            next.dispatchEvent(new Event("change"));
        }
        pType = "weave";
    }
    knot.addDot(event, pType);
});

undoButton.addEventListener("click", () => {
    knot.undoMarker();
});

// Ctrl+Z (or Cmd+Z on a Mac) also undoes the last dot.
document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        knot.undoMarker();
    }
});
