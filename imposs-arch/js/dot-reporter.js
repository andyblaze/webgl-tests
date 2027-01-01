export default class DotReporter {
    constructor(o) {
        this.output = o;
    }
    update(data) {
        const dots = data.dots;
        this.output.value = [...dots.entries()].map(([key, dot], index) => {
            return `${index + 1}: ${key}: x=${dot.x.toFixed(1)}, y=${dot.y.toFixed(1)}, type=${dot.type}`;
        }).join("\n");
    }
}
