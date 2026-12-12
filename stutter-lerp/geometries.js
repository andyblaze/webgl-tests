import { SphereGeometry, BoxGeometry } from "three";

export default class Geometries {
    constructor() {
        this.data = {
            "sphere": {
                ctor: SphereGeometry,
                args: [2, 64, 32]
            },
            "box": {
                ctor: BoxGeometry,
                args: [4, 4, 4]
            }
        };
    }
    get(key) {
        const cls = this.data[key].ctor;
        const args = this.data[key].args;
        return new cls(...args);
    }
}