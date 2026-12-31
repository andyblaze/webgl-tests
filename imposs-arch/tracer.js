const canvas = document.getElementById("drawingCanvas");
const ctx = canvas.getContext("2d");
const undoButton = document.getElementById("undoButton");

class Grid {
    constructor(ctx) {
        this.spacing = 32;
        this.ctx = ctx;
        this.width = ctx.canvas.width;
        this.height = ctx.canvas.height;
    }
    get size() {
        return { gridWidth: this.width, gridHeight: this.height };
    }
    get bounds() {
        return this.ctx.canvas.getBoundingClientRect();
    }
    draw() {
        this.ctx.beginPath();
        this.ctx.strokeStyle = "rgba(0, 0, 0, 0.6)";
        this.ctx.lineWidth = 0.5;

        for (let x = 0; x <= this.width; x += this.spacing) {
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
        }
        for (let y = 0; y <= this.height; y += this.spacing) {
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
        }
        this.ctx.stroke();        
    }
    clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
    }
}

class Markers {
    constructor(ctx) {
        this.ctx = ctx;
        this.dots = [];
        this.dotColor = "#ff0000";
        this.radius = 8;
    }
    draw() {
        for (const dot of this.dots) {
            this.ctx.beginPath();
            this.ctx.arc(dot.x, dot.y, this.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = dot.color;
            this.ctx.fill();
        }
    }
    setColor(dc) {
        this.dotColor = dc;
    }
    addDot(x, y) {
        this.dots.push({ x, y, color: this.dotColor });
    }
    undo() {
        this.dots.pop();
        //redraw();
    }
    get dotCount() {
        return this.dots.length;
    }
}

class Reporter {
    constructor() {
        this.output = document.getElementById("dotReport");
    }

    update(dots) {
        this.output.value = dots.map((dot, index) => {
            return `${index + 1}: x=${dot.x.toFixed(1)}, y=${dot.y.toFixed(1)}, color=${dot.color}`;
        }).join("\n");
    }
}

class KnotCanvas {
    constructor(grid, markers, undoBtn) {
        this.grid = grid;
        this.markers = markers;
        this.undoBtn = undoBtn;
        this.reporter = null;
        this.routePoints = [];
    }
    drawGrid() {
        this.grid.draw();
    }
    redraw() {
        this.grid.clear();
        this.grid.draw();
        this.markers.draw();
        this.setButtonDisabledState();
    }
    undoMarker() {
        this.markers.undo();
        this.redraw();
        this.reporter.update(this.markers.dots);
        this.setButtonDisabledState();
    }
    setButtonDisabledState() {
        this.undoBtn.disabled = this.markerCount === 0;
    }
    addDot(event) {
        const bounds = this.grid.bounds;
        const { gridWidth, gridHeight } = this.grid.size;

        const x = (event.clientX - bounds.left) * (gridWidth / bounds.width);
        const y = (event.clientY - bounds.top) * (gridHeight / bounds.height);
        this.markers.addDot(x, y);
        const routePoint = {
            "x": x / gridWidth,
            "y": y / gridHeight
        };
        this.routePoints.push(routePoint);
        this.redraw();
        this.reporter.update(this.markers.dots);
        console.log(this.routePoints);
    }
    setColor(c) {
        this.markers.setColor(c);
    }
    addReporter(reporter) {
        this.reporter = reporter;
    }
    get markerCount() {
        return this.markers.dotCount;
    }
}

const knot = new KnotCanvas(new Grid(ctx), new Markers(ctx), undoButton);
knot.addReporter(new Reporter());

knot.drawGrid();

document.querySelectorAll('input[name="weave"]').forEach(radio => {
    radio.addEventListener("change", () => {
        const wc = document.getElementById("weaveColor");
        wc.value = radio.value;
        knot.setColor(wc.value);
    });
});

document.querySelectorAll('input[name="paintColor"]').forEach(radio => {
    radio.addEventListener("change", () => {
        knot.setColor(radio.value);
    });
});

canvas.addEventListener("click", (event) => {
    if ( document.getElementById("weaveColor").checked ) {
        const weaveRadios = document.querySelectorAll('input[name="weave"]');

        const current = document.querySelector('input[name="weave"]:checked');
        const next = [...weaveRadios].find(radio => radio !== current);

        if (next) {
            next.checked = true;
            next.dispatchEvent(new Event("change"));
        }
    }
    knot.addDot(event);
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
