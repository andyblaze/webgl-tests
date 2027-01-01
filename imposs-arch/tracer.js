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
        this.mode = "point",

        this.point = {
            color: "#ff0000"
        };

        this.weave = {
            overColor: "#0000ff",
            underColor: "#00aa00",
            current: "over",
            autoSwap: true
        };
    }
    swap() {
        if ( this.weave.current === "over" )
            this.weave.current = "under";
        else
            this.weave.current = "over";
    }
    setMode(m) {
        this.mode = m;
    }
    getMode() {
        return (this.mode === "point" ? { type: "point" } : { type: "weave", weave: this.weave.current })
    }
    get weaveColor() {
        return (this.weave.current === "over" ? this.weave.overColor : this.weave.underColor);
    }
    get color() {
        return (this.mode === "point" ? this.point.color : this.weaveColor);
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
