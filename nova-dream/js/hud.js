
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
    static data(radius) {
        return [
            { start: 0,  length: 20, innerRadius: radius * 0.92, outerRadius: radius, color: 0x00ffff },
            { start: 25,  length: 20, innerRadius: radius * 0.92, outerRadius: radius, color: 0x00ffff },
            { start: 50,  length: 20, innerRadius: radius * 0.92, outerRadius: radius, color: 0x00ffff },
            { start: 75,  length: 20, innerRadius: radius * 0.92, outerRadius: radius, color: 0x00ffff },
            { start: 12.5,  length: 27, innerRadius: radius * 1.15, outerRadius: radius * 1.2, color: 0xffffff },
            { start: 45,  length: 27, innerRadius: radius * 1.15, outerRadius: radius * 1.2, color: 0xffffff },
            { start: 80,  length: 27, innerRadius: radius * 1.15, outerRadius: radius * 1.2, color: 0xffffff }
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

        this.createArcs(radius);
        this.createCrossHair(radius);
        this.createRangeMarks(radius);

        this.group.position.z = -distance;
        this.camera.add(this.group);
    }
    createRangeMarks(radius) {
        const inner = radius * 0.55;
        const outer = radius * 1.95;
        const tickLength = radius * 0.35;
        const majorTickLength = radius * 0.7;
        const segments = [];

        const count = 12;

        for (let i = 0; i < count; i++) {
            const x = inner + (outer - inner) * (i / (count - 1));
            const length = i % 3 === 0 ? majorTickLength : tickLength;

            // Right-hand marks
            segments.push(
                new Vector3(x, -length / 2, 0),
                new Vector3(x, length / 2, 0)
            );

            // Left-hand marks
            segments.push(
                new Vector3(-x, -length / 2, 0),
                new Vector3(-x, length / 2, 0)
            );
        }

        const geometry = new BufferGeometry().setFromPoints(segments);

        const marks = new LineSegments(
            geometry,
            new LineBasicMaterial({
                color: 0x00ffff,
                transparent: true,
                opacity: 0.4,
                depthTest: false
            })
        );

        marks.renderOrder = 999;
        this.group.add(marks);
    }
    createCrossHair(radius) {
        const xHairLength = radius * 0.5;

        const xHairGeometry = new BufferGeometry().setFromPoints([
            new Vector3(-xHairLength, 0, 0),
            new Vector3(xHairLength, 0, 0),
            new Vector3(0, -xHairLength, 0),
            new Vector3(0, xHairLength, 0)
        ]);

        const xHair = new LineSegments(
            xHairGeometry,
            new LineBasicMaterial({
                color: 0x00ffff,
                transparent: true,
                opacity: 0.4,
                depthTest: false
            })
        ); 
        xHair.renderOrder = 999;
        this.group.add(xHair);       
    }
    createArcs(radius) {
        for ( const cfg of Arcs.data(radius) ) {
            const arc = this.createArc(cfg);
            arc.renderOrder = 999;
            this.group.add(arc);
        }
    }
    createArc(cfg) {
        const start = MathUtils.degToRad(cfg.start * 3.6);
        const length = MathUtils.degToRad(cfg.length * 3.6);
        const innerR = cfg.innerRadius;
        const outerR = cfg.outerRadius;
        const colour = cfg.color;
        return new Mesh(
            new RingGeometry(innerR, outerR, 64, 16, start, length),
            new MeshPhysicalMaterial({
                color: colour,
                transparent: true,
                opacity: 0.5,
                emissive: colour, emissiveIntensity: 1,
                depthTest: false,
                depthWrite: false
            })
        );
    }
}
