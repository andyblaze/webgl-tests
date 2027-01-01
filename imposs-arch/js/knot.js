export default class KnotCanvas {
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
    addDot(event, pointType) {
        const bounds = this.grid.bounds;
        const { gridWidth, gridHeight } = this.grid.size;

        const x = (event.clientX - bounds.left) * (gridWidth / bounds.width);
        const y = (event.clientY - bounds.top) * (gridHeight / bounds.height);
        this.markers.addDot(x, y, pointType);
        const routePoint = {
            "x": x / gridWidth,
            "y": y / gridHeight,
            "type": pointType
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
