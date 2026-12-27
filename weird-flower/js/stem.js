import {
    TubeGeometry,
    CatmullRomCurve3,
    Vector3,
    Mesh,
    MeshStandardMaterial
} from "three";

export default class Stem {
    constructor(cfg) {   

        const points = [];

        for (let i = 0; i <= cfg.segments; i++) {
            const t = i / cfg.segments;

            // Stem extends backwards along negative Z
            const z = -t * cfg.length;

            // Curve is strongest near the top and fades towards the bottom
            const curveT = 1 - t;

            // Offset is zero at the top, increasing below it
            const x = cfg.amplitude *
                (Math.sin(curveT * Math.PI * 0.5) -
                Math.sin(Math.PI * 0.5));

            points.push(new Vector3(x, 0, z));
        }

        const curve = new CatmullRomCurve3(points);

        const geometry = new TubeGeometry(
            curve,
            64,     // Segments along curve
            0.18,   // Radius
            16,      // Radial segments
            false   // Not closed
        );

        const material = new MeshStandardMaterial({
            color: "#36eb66",
            roughness: 0.8
        });

        this.mesh = new Mesh(geometry, material);
    }
    update(dt) {
        
    }
}
