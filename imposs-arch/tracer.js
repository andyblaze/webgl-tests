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
        this.stateHistory = [];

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
        this.stateHistory.push({ mode: this.mode, weave: this.weave.current });
    }
    swap() {
        if ( this.mode === 0 ) return;
        this.saveState();
        this.weave.current = 1 - this.weave.current;
    }
    validateState(s, lookup) {
        const state = typeof s === "string"
            ? lookup.indexOf(s)
            : s;

        if ( state !== 0 && state !== 1 )
            throw new Error(`Invalid state in validateState(${s})`);

        return state;
    }
    setMode(m) {
        const newState = this.validateState(m, this.modes);
        this.saveState();
        this.mode = newState;
    }
    setWeave(w) {
        const newState = this.validateState(w, this.weaves);
        this.saveState();
        this.weave.current = newState;
    }
    getMode() {
        const m = this.modeString;
        const w = this.weaveString;
        return (this.mode === 0 ? { mode: m } : { mode: m, weave: w })
    }
    undo() {
        if ( this.stateHistory.length > 0 ) {
            const oldState = this.stateHistory.pop();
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
    toString() {
        const m = this.modeString;
        const w = this.weaveString;
        const c = this.color;  
        const result = { mode: m, color: c };
        if ( this.mode === 1 )
            result["weave"] = w;    
        return JSON.stringify(result);
    }
}

const toolSettings = new ToolSettings();

qsAll(".modeCtrl").forEach(radio => {
    radio.addEventListener("change", () => {
        toolSettings.setMode(radio.value);
        byId("testArea").textContent = toolSettings.toString();
    });
});

qsAll(".weaveCtrl").forEach(radio => {
    radio.addEventListener("change", () => {
        toolSettings.setWeave(radio.value);
        byId("testArea").textContent = toolSettings.toString();
    });
});

byId("swap").addEventListener("click", () => {
    toolSettings.swap();
    byId("testArea").textContent = toolSettings.toString();
});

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
