
import {
    BufferGeometry,
    Float32BufferAttribute,
    CatmullRomCurve3,
    Vector3,
    Group,
    Mesh
} from "three";

export default function createRibbon(material, options = {}) {

    const {
        segments = 700,
        widthSegments = 16,
        width = 1.5,
        scale = 1
    } = options;

    const group = new Group();

    // Three different ribbon personalities
    const designs = [
        {
            loops: 2,
            vertical: 2.8,
            depth: 2.5,
            phase: 0,
            twist: 4
        },
        {
            loops: 3,
            vertical: 3.5,
            depth: 2.0,
            phase: 2.1,
            twist: -5
        },
        {
            loops: 2.5,
            vertical: 2.2,
            depth: 3.5,
            phase: 4.2,
            twist: 6
        }
    ];

    // Build each ribbon
    for (const design of designs) {

        const points = [];
        const pathSegments = 400;

        // -----------------------------------------
        // 1. Construct the centreline
        // -----------------------------------------

        for (let i = 0; i <= pathSegments; i++) {

            const t = (i / pathSegments) * Math.PI * 2;
            const phase = design.phase;

            const radius =
                4.0 +
                Math.sin(t * 3 + phase) * 1.0 +
                Math.cos(t * 5 + phase) * 0.5;

            const x =
                radius * Math.cos(t * design.loops + phase);

            const y =
                Math.sin(t * 2 + phase) * design.vertical +
                Math.cos(t * 3 + phase) * 1.2;

            const z =
                radius * Math.sin(t * design.loops + phase) +
                Math.sin(t * 3 + phase) * design.depth;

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

        // -----------------------------------------
        // 2. Calculate frames
        // -----------------------------------------

        const frames = curve.computeFrenetFrames(
            segments,
            true
        );

        // -----------------------------------------
        // 3. Generate ribbon surface
        // -----------------------------------------

        const positions = [];
        const uvs = [];
        const indices = [];

        for (let i = 0; i <= segments; i++) {

            const t = i / segments;

            const point = curve.getPointAt(t);

            const normal = frames.normals[i];
            const binormal = frames.binormals[i];

            const angle =
                t * Math.PI * 2 * design.twist +
                Math.sin(t * Math.PI * 4 + design.phase) * 0.7;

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

            // Each ribbon has its own width rhythm
            const widthVariation =
                0.65 +
                0.35 * Math.sin(t * Math.PI * 6 + design.phase) +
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

        // -----------------------------------------
        // 4. Build triangle indices
        // -----------------------------------------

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

        const mesh = new Mesh(geometry, material);

        group.add(mesh);
    }

    return group;
}
