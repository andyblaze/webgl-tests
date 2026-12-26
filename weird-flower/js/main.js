import {
    Timer,
    TubeGeometry,
    CatmullRomCurve3,
    Vector3,
    Mesh,
    MeshStandardMaterial,
    MathUtils,
    AmbientLight
} from "three";

import { OrbitControls } from "/three/examples/jsm/controls/OrbitControls.js";
import { byId, makeCamera, makeRenderer, makeScene } from "./functions.js";
import PaletteManager from "./PaletteManager.js";
import LightingManager from "../LightingManager.js";
import PerformanceMonitor from "./perf-monitor.js";
import Flower from "./flower.js";

const canvas = byId("universe");
const renderer = makeRenderer(canvas);
const scene = makeScene();
const camera = makeCamera();
scene.add(camera);

const ambientLight = new AmbientLight("#ffffff", 0.6);
scene.add(ambientLight);

const paletteManager = new PaletteManager({ hold: 5, transition: 3 });

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const lightingManager = new LightingManager();

const flowerCfg = {
    hubRadius: 0.8,
    petalSets: [
        {
            count: 8,
            length: 7.5,
            width: 2.4,
            curl: 2.6,
            cup: 0.004,
            twist: 0.002,
            breath: 0.04
        }
    ]
};

const flower = new Flower(flowerCfg, lightingManager);
flower.setPaletteManager(paletteManager);
scene.add(flower.group);

// ==========================================
// STEM CONFIGURATION
// ==========================================

const stemLength = 12;       // Total length of the stem
const stemAmplitude = 6.4;   // How far the stem curves sideways
const stemCycles = 0.5;       // Fraction of a sine wave (0.5 = half wave)
const stemSegments = 12;      // Number of points defining the curve

const stemPoints = [];

for (let i = 0; i <= stemSegments; i++) {
    const t = i / stemSegments;

    // Stem extends backwards along negative Z
    const z = -t * stemLength;

    // Curve is strongest near the top and fades towards the bottom
    const curveT = 1 - t;

    // Offset is zero at the top, increasing below it
    const x = stemAmplitude *
        (Math.sin(curveT * Math.PI * 0.5) -
         Math.sin(Math.PI * 0.5));

    stemPoints.push(new Vector3(x, 0, z));
}

const stemCurve = new CatmullRomCurve3(stemPoints);

const stemGeometry = new TubeGeometry(
    stemCurve,
    64,     // Segments along curve
    0.18,   // Radius
    16,      // Radial segments
    false   // Not closed
);

const stemMaterial = new MeshStandardMaterial({
    color: "#36eb66",
    roughness: 0.8
});

const stem = new Mesh(stemGeometry, stemMaterial);
//stem.rotation.x = MathUtils.degToRad(90);

scene.add(stem);

const clock = new Timer();
const time = { "dt": 0, "elapsed": 0, "timestamp": 0 };
const monitor = new PerformanceMonitor(renderer);
monitor.setActive(false);

function animate(timestamp) {
    requestAnimationFrame(animate);

    clock.update();
    time.dt = Math.min(clock.getDelta(), 0.05);
    time.elapsed = clock.getElapsed();
    time.timestamp = timestamp;

    flower.update(time.dt, paletteManager);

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
