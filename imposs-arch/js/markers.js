export default class Markers {
    constructor(ctx) {
        this.ctx = ctx;
        this.dots = new Map();
        this.dotColor = "#ff0000";
        this.radius = 12;
    }
    draw() {
        for ( const dot of this.dots.values() ) {
            this.ctx.beginPath();
            this.ctx.arc(dot.x, dot.y, this.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = dot.color;
            this.ctx.fill();
        }
    }
    setColor(dc) {
        this.dotColor = dc;
    }
    addDot(x, y, pointType) {
        const key = `${x.toFixed(1)}-${y.toFixed(1)}`;
        this.dots.set(key, { x, y, type: pointType, color: this.dotColor });
    }
    undo() {
        if ( this.dots.size > 0 ) {
            const lastKey = Array.from(this.dots.keys()).at(-1);
            this.dots.delete(lastKey);
        }
    }
    get dotCount() {
        return this.dots.size;
    }
}
