export default class RouteReporter {
    constructor(o) {
        this.output = o;
    }
    update(data) {
        const route = data.route;
        let val = "const points = [\n";
        for ( const r of route )
            val += "\t" + "{ x: " + r.x + ", y: " + r.y + " }\n";
        val += "];";
        this.output.value = val;  
    }
}
