export default class RouteReporter {
    constructor(o) {
        this.output = o;
    }
    update(data) {
        const route = data.route;
        let val = "const points = [\n";
        val += [...route.entries()].map(([key, dot], index) => {
            return `\t{ x: ${dot.x}, y: {${dot.y}, type: ${dot.type} }`;
        }).join(",\n");
        val += "\n];";
        this.output.value = val;  
    }
}
