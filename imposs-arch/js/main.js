import {
    Timer, Mesh, MeshPhysicalMaterial, DoubleSide, TextureLoader,
    AmbientLight, DirectionalLight, Group,
    Vector3, CatmullRomCurve3, BufferGeometry,
    LineBasicMaterial, Line,
    TubeGeometry, MeshStandardMaterial
} from "three";

import Ribbon from "./ribbon.js";

import { OrbitControls } from "/three/examples/jsm/controls/OrbitControls.js";
import { byId, makeCamera, makeRenderer, makeScene } from "./functions.js";
import PaletteManager from "./PaletteManager.js";
import PerformanceMonitor from "./perf-monitor.js";

const canvas = byId("universe");
const renderer = makeRenderer(canvas);
const scene = makeScene();
const camera = makeCamera();
scene.add(camera);

const ambientLight = new AmbientLight("#ffffff", 0.6);
scene.add(ambientLight);

const keyLight = new DirectionalLight("#ffffff", 3);
keyLight.position.set(3, 4, 5);
scene.add(keyLight);

const paletteManager = new PaletteManager({ hold: 5, transition: 3 });

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const tex = new TextureLoader().load("./images/shear.png");

const material = new MeshPhysicalMaterial({
    color: "#eb1580",
    roughness: 0.3,
    metalness: 0.4,
    //side: DoubleSide,
    normalMap: tex/*,
    anisotropy: 0.25,
    clearcoat: 1, clearcoatRoughness: 0.75*/
});

const sculpture = new Group();

const designs = [
    {
        loops: 2,
        vertical: 2.8,
        depth: 2.5,
        phase: 0,
        twist: 4,
        offset: [0, 2, 0],
        material: {
            color: "#eb1580",
            roughness: 0.3,
            metalness: 0.4,
            side: DoubleSide,
            normalMap: tex,
            anisotropy: 0.25,
            clearcoat: 1, clearcoatRoughness: 0.75
        }
    },
    {
        loops: 3,
        vertical: 3.5,
        depth: 2.0,
        phase: 2.1,
        twist: -5,
        offset: [2, 0, 0],
        material: {
            color: "#159211",
            roughness: 0.3,
            metalness: 0.4,
            side: DoubleSide,
            normalMap: tex,
            anisotropy: 0.25,
            clearcoat: 1, clearcoatRoughness: 0.75
        }
    },
    {
        loops: 2.5,
        vertical: 2.2,
        depth: 3.5,
        phase: 4.2,
        twist: 6,
        offset: [-2, 0, 0],
        material: {
            color: "#3515eb",
            roughness: 0.3,
            metalness: 0.4,
            side: DoubleSide,
            normalMap: tex,
            anisotropy: 0.25,
            clearcoat: 1, clearcoatRoughness: 0.75
        }
    }
];

const ribbons = designs.map(design => {
    const ribbon = new Ribbon(new MeshPhysicalMaterial(design.material), design);
    sculpture.add(ribbon.mesh);
    return ribbon;
});

//scene.add(sculpture);

/*const points = [
    [0, 0], // start & end
    [1, -1], // l1 top
    [2, 0], // crossing
    [3, 1], // l2 top
    [4, 0], // right edge
    [3, -1], // l2 bottom
    [2, 0], // crossing
    [1, 1] // l1 bottom //,
    //[0, 0] // end if needed - NOT NEEDED
];*/

/*const points = [
    [0,  0],  // start
    [1, -1],  // loop 1 lower
    [2,  0],  // crossing 1
    [3,  1],  // loop 2 upper
    [4,  0],  // crossing 2
    [5, -1],  // loop 3 lower
    [6,  0],  // outer right
    [5,  1],  // loop 3 upper
    [4,  0],  // crossing 2
    [3, -1],  // loop 2 lower
    [2,  0],  // crossing 1
    [1,  1],  // loop 1 upper
];

const crossings = [
    { point: [2, 0], visit: 1, weave: "over" },
    { point: [2, 0], visit: 2, weave: "under" },
    { point: [4, 0], visit: 1, weave: "under" },
    { point: [4, 0], visit: 2, weave: "over" }
];*/

const points = [
    [0,  1],    // crossing A, first visit
    [0,  2.5],  // top lobe edge
    [1, -0.2],  // crossing B, first visit

    [2.5, -1.4], // right lobe edge
    [-1, -0.2],  // crossing C, first visit

    [-2.5, -1.4], // lower-left lobe edge
    [0,  1],      // crossing A, second visit

    [-2.5, 1.4],  // left lobe edge
    [-1, -0.2],   // crossing C, second visit

    [0, -2.5],   // bottom lobe edge
    [1, -0.2],   // crossing B, second visit

    [2.5, 1.4]   // upper-right lobe edge
];

const crossings = [
    { point: [0, 1],   visit: 1, weave: "over" },
    { point: [0, 1],   visit: 2, weave: "under" },

    { point: [1, -0.2], visit: 1, weave: "under" },
    { point: [1, -0.2], visit: 2, weave: "over" },

    { point: [-1, -0.2], visit: 1, weave: "over" },
    { point: [-1, -0.2], visit: 2, weave: "under" }
];

// Find where each crossing occurs along the curve
const crossingVisits = crossings.map(crossing => {

    // Find all occurrences of this XY coordinate
    const matches = points
        .map((p, index) => ({ point: p, index }))
        .filter(p =>
            p.point[0] === crossing.point[0] &&
            p.point[1] === crossing.point[1]
        );

    // Select the requested visit
    const pointIndex = matches[crossing.visit - 1].index;

    return {
        t: pointIndex / points.length,
        direction: crossing.weave === "over" ? 1 : -1
    };
});


// Convert 2D points into Three.js Vector3 points
const curvePoints = points.map(
    ([x, y]) => new Vector3(x, y, 0)
);

// Create a smooth, closed curve
const curve = new CatmullRomCurve3(
    curvePoints,
    true,       // closed
    'centripetal'
);

const crossingHeight = 0.08;
const transitionWidth = 0.24;

// Sample the original curve
const samples = curve.getPoints(600).slice(0, -1);

const wovenPoints = samples.map((point, i) => {

    const t = i / samples.length;

    let z = 0;

    crossingVisits.forEach(crossing => {

        // Distance along the closed curve
        let distance = Math.abs(t - crossing.t);
        distance = Math.min(distance, 1 - distance);

        if (distance < transitionWidth) {

            // Smooth transition: maximum at crossing,
            // gradually returning to zero on either side
            const influence = 0.5 * (
                1 + Math.cos(Math.PI * distance / transitionWidth)
            );

            z += crossing.direction * crossingHeight * influence;
        }
    });

    return new Vector3(point.x, point.y, z);
});

// Create a new curve through the modified points
const wovenCurve = new CatmullRomCurve3(
    wovenPoints,
    true,
    'centripetal'
);


// Sample the curve to get enough points for a smooth line
const linePoints = curve.getPoints(300);

// Create line geometry
const geometry = new TubeGeometry(
    wovenCurve,
    600,
    0.08,
    12,
    true
);

const lmaterial = new MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.5
});

// Create the line
const infinityLine = new Mesh(geometry, material);
infinityLine.position.x = -3;

// Add it to the scene
scene.add(infinityLine);


const clock = new Timer();
const time = { "dt": 0, "elapsed": 0, "timestamp": 0 };
const monitor = new PerformanceMonitor(renderer);
//monitor.setActive(false);

function animate(timestamp) {
    requestAnimationFrame(animate);

    clock.update();
    time.dt = Math.min(clock.getDelta(), 0.05);
    time.elapsed = clock.getElapsed();
    time.timestamp = timestamp;

    infinityLine.rotation.x += time.dt / 7;
    //infinityLine.rotation.z += time.dt / 5;

    /*sculpture.rotation.x += time.dt / 13;
    sculpture.rotation.y += time.dt / 10;
    sculpture.rotation.z += time.dt / 17;*/

    paletteManager.update(time.dt);
    controls.update();
    renderer.render(scene, camera);
    monitor.update(timestamp);
}
requestAnimationFrame(animate);

// ==========================================
// RESIZE HANDLING
// ==========================================

function onResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}
window.addEventListener('resize', onResize);
