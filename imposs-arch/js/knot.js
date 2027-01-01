export default class KnotCanvas {
    constructor(grid, markers, undoBtn) {
        this.grid = grid;
        this.markers = markers;
        this.undoBtn = undoBtn;
        this.reporters = [];
        this.routePoints = new Map();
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
    addDot(event, pointType) {
        const bounds = this.grid.bounds;
        const { gridWidth, gridHeight } = this.grid.size;

        const x = (event.clientX - bounds.left) * (gridWidth / bounds.width);
        const y = (event.clientY - bounds.top) * (gridHeight / bounds.height);

        this.markers.addDot(x, y, pointType);

        const key = `${x.toFixed(1)}-${y.toFixed(1)}`;
        const routePoint = {
            "x": Number((x / gridWidth).toFixed(6)),
            "y": Number((y / gridHeight).toFixed(6)),
            "type": pointType
        };
        this.routePoints.set(key, routePoint);
        this.redraw();
        this.notify();
    }
    notify() {
        for ( const reporter of this.reporters )
            reporter.update({ dots: this.markers.dots, route: this.routePoints });
    }
    setColor(c) {
        this.markers.setColor(c);
    }
    addReporter(reporter) {
        this.reporters.push(reporter);
    }
    get markerCount() {
        return this.markers.dotCount;
    }
}
