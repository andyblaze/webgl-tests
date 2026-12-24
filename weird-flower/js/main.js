import { Timer } from "three";
import { OrbitControls } from "/three/examples/jsm/controls/OrbitControls.js";
import { byId, makeCamera, makeRenderer, makeScene } from "./functions.js";
import PaletteManager from "./PaletteManager.js";
import LightingManager from "../LightingManager.js";
import PerformanceMonitor from "./perf-monitor.js";
import Petal from "./petal.js";

const canvas = byId("universe");
const renderer = makeRenderer(canvas);
const scene = makeScene();
const camera = makeCamera();
scene.add(camera);
const paletteManager = new PaletteManager({ hold: 5, transition: 3 });

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const lightingManager = new LightingManager();

const petals = [];

const petalCount = 8;

for (let i = 0; i < petalCount; i++) {
    const petal = new Petal({
        length: 8.5,
        width: 5.0,
        curl: 2.6,
        cup: 0.4,
        twist: 0.2
    }, lightingManager);

    const angle = (360 / petalCount) * i;

    // Small differences in the height of each petal's base
    const height = Math.sin(i * 1.7) * 0.35;

    // Each petal rises at a slightly different angle
    const elevation = 15 + Math.sin(i * 1.3) * 12;

    petal.setPosition(0, 0, height);
    petal.setRotation(elevation, 0, angle);

    scene.add(petal.mesh);
    petals.push(petal);
}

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

    for (const petal of petals) {
        petal.setPalette(paletteManager.getSystemColors("filaments"));
        petal.update(time.dt);
    }

   // petal.setPalette(paletteManager.getSystemColors("filaments"));

   // petal.update(time.dt);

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
