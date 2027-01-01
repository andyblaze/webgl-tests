export default class Grid {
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
