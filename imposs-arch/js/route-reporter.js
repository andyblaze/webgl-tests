export default class RouteReporter {
    constructor(o) {
        this.output = o;
    }
    update(data) {
        const route = data.route;
        let val = "const points = [\n";
        val += [...route.entries()].map(([key, point], index) => {
            return `\t{ x: ${point.x}, y: ${point.y}, type: "${point.type}" }`;
        }).join(",\n");
        val += "\n];";
        this.output.value = val;  
    }
}
