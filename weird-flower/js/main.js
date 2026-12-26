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

const stemPoints = [
    new Vector3(0, 0, 0),
    new Vector3(-0.1, 0, -2),
    new Vector3(-0.3, 0, -4),
    new Vector3(-0.2, 0, -6),
    new Vector3(0.1, 0, -8)
];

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
