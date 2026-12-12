import { 
    SphereGeometry, BoxGeometry, TorusGeometry,
    CapsuleGeometry, ConeGeometry, CylinderGeometry,
    DodecahedronGeometry, TorusKnotGeometry
} from "three";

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
            },
            "torus": {
                ctor: TorusGeometry,
                args: [2, 1, 16, 100]
            },
            "capsule": {
                ctor: CapsuleGeometry,
                args: [2, 2, 24, 24, 1]
            },
            "cone": {
                ctor: ConeGeometry,
                args: [4, 5, 64]
            },
            "cylinder": {
                ctor: CylinderGeometry,
                args: [2, 2, 3, 32]
            },
            "dodecahedron": {
                ctor: DodecahedronGeometry,
                args: [2]
            },
            "torusknot": {
                ctor: TorusKnotGeometry,
                args: [2, 0.75, 128, 64]
            }
        };
    }
    get(key) {
        const cls = this.data[key].ctor;
        const args = this.data[key].args;
        return new cls(...args);
    }
}