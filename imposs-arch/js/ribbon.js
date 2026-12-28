
import {
    BufferGeometry,
    Float32BufferAttribute,
    CatmullRomCurve3,
    Vector3,
    Mesh
} from "three";

export default class Ribbon {

    constructor(material, options = {}) {

        this.material = material;

        this.options = {
            segments: 700,
            widthSegments: 16,
            width: 1.5,
            scale: 1,
            loops: 2,
            vertical: 2.8,
            depth: 2.5,
            phase: 0,
            twist: 4,
            ...options
        }; console.log(this.options);

        this.mesh = this.createMesh();
        this.mesh.position.set(...this.options.offset);
    }

    createMesh() {

        const {
            segments,
            widthSegments,
            width,
            scale,
            loops,
            vertical,
            depth,
            phase,
            twist
        } = this.options;

        const points = [];
        const pathSegments = 400;

        // 1. Construct the centreline

        for (let i = 0; i <= pathSegments; i++) {

            const t = (i / pathSegments) * Math.PI * 2;

            const radius =
                4.0 +
                Math.sin(t * 3 + phase) * 1.0 +
                Math.cos(t * 5 + phase) * 0.5;

            const x =
                radius * Math.cos(t * loops + phase);

            const y =
                Math.sin(t * 2 + phase) * vertical +
                Math.cos(t * 3 + phase) * 1.2;

            const z =
                radius * Math.sin(t * loops + phase) +
                Math.sin(t * 3 + phase) * depth;

            points.push(
                new Vector3(
                    x * scale,
                    y * scale,
                    z * scale
                )
            );
        }

        const curve = new CatmullRomCurve3(
            points,
            true,
            "catmullrom",
            0.5
        );

        // 2. Calculate frames

        const frames = curve.computeFrenetFrames(
            segments,
            true
        );

        // 3. Generate ribbon surface

        const positions = [];
        const uvs = [];
        const indices = [];

        for (let i = 0; i <= segments; i++) {

            const t = i / segments;
            const point = curve.getPointAt(t);

            const normal = frames.normals[i];
            const binormal = frames.binormals[i];

            const angle =
                t * Math.PI * 2 * twist +
                Math.sin(t * Math.PI * 4 + phase) * 0.7;

            const across = normal.clone()
                .multiplyScalar(Math.cos(angle))
                .add(
                    binormal.clone().multiplyScalar(Math.sin(angle))
                );

            const camberDirection = normal.clone()
                .multiplyScalar(-Math.sin(angle))
                .add(
                    binormal.clone().multiplyScalar(Math.cos(angle))
                );

            const widthVariation =
                0.65 +
                0.35 * Math.sin(t * Math.PI * 6 + phase) +
                0.2 * Math.sin(t * Math.PI * 13);

            const halfWidth =
                width * Math.max(0.15, widthVariation) * 0.5;

            for (let j = 0; j <= widthSegments; j++) {

                const acrossT = (j / widthSegments) * 2 - 1;

                const camber =
                    0.15 * (1 - acrossT * acrossT);

                const vertex = point.clone()
                    .addScaledVector(
                        across,
                        acrossT * halfWidth
                    )
                    .addScaledVector(
                        camberDirection,
                        camber
                    );

                positions.push(
                    vertex.x,
                    vertex.y,
                    vertex.z
                );

                uvs.push(t, j / widthSegments);
            }
        }

        // 4. Build triangle indices

        for (let i = 0; i < segments; i++) {

            for (let j = 0; j < widthSegments; j++) {

                const a = i * (widthSegments + 1) + j;
                const b = a + widthSegments + 1;

                indices.push(
                    a, b, a + 1,
                    b, b + 1, a + 1
                );
            }
        }

        const geometry = new BufferGeometry();

        geometry.setAttribute(
            "position",
            new Float32BufferAttribute(positions, 3)
        );

        geometry.setAttribute(
            "uv",
            new Float32BufferAttribute(uvs, 2)
        );

        geometry.setIndex(indices);
        geometry.computeVertexNormals();
        geometry.computeBoundingSphere();

        return new Mesh(geometry, this.material);
        
    }

    dispose() {
        this.mesh.geometry.dispose();
    }
}
