
import {
    Group,
    RingGeometry,
    Mesh,
    MeshPhysicalMaterial,
    BufferGeometry,
    LineSegments,
    LineBasicMaterial,
    Vector3,
    MathUtils
} from "three";

class Arcs {
    constructor() {

    }
    static data(radius) {
        return [
            { start: 0,  length: 11.25, innerRadius: radius * 0.95, outerRadius: radius },
            { start: 21,  length: 21.25, innerRadius: radius * 0.95, outerRadius: radius },
            { start: 61,  length: 11.25, innerRadius: radius * 0.95, outerRadius: radius },
            { start: 81,  length: 11.25, innerRadius: radius * 0.95, outerRadius: radius },
            { start: 11,  length: 19.25, innerRadius: radius * 1.15, outerRadius: radius * 1.2 },
            { start: 31,  length: 9.25, innerRadius: radius * 1.15, outerRadius: radius * 1.2 },
            { start: 71,  length: 9.25, innerRadius: radius * 1.15, outerRadius: radius * 1.2 },
            { start: 81,  length: 19.25, innerRadius: radius * 1.15, outerRadius: radius * 1.2 }
        ];
    }
}

export default class HUD {
    constructor(camera) {
        this.camera = camera;
        this.group = new Group();

        const distance = 1;
        const radius = Math.tan(
            MathUtils.degToRad(camera.fov / 2)
        ) * 0.105;

        for ( const cfg of Arcs.data(radius) ) {
            const arc = this.createArc(cfg);
            arc.renderOrder = 999;
            this.group.add(arc);
        }

        this.group.position.z = -distance;

        const crosshairLength = radius * 0.5;

        const crosshairGeometry = new BufferGeometry().setFromPoints([
            new Vector3(-crosshairLength, 0, 0),
            new Vector3(crosshairLength, 0, 0),
            new Vector3(0, -crosshairLength, 0),
            new Vector3(0, crosshairLength, 0)
        ]);

        const crosshair = new LineSegments(
            crosshairGeometry,
            new LineBasicMaterial({
                color: 0x00ffff,
                transparent: true,
                opacity: 0.4,
                depthTest: false
            })
        );
        crosshair.renderOrder = 999;
        this.group.add(crosshair);
        this.camera.add(this.group);
    }
    createArc(cfg) {
        const start = MathUtils.degToRad(cfg.start * 3.6);
        const length = MathUtils.degToRad(cfg.length * 3.6);
        const innerR = cfg.innerRadius;
        const outerR = cfg.outerRadius;
        return new Mesh(
            new RingGeometry(innerR, outerR, 64, 16, start, length),
            new MeshPhysicalMaterial({
                color: 0x00ffff,
                transparent: true,
                opacity: 0.5,
                emissive: 0x00ffff, emissiveIntensity: 1,
                depthTest: false,
                depthWrite: false
            })
        );
    }
}
