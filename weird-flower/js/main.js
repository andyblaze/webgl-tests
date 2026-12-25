import { Timer, MathUtils, CapsuleGeometry, MeshBasicMaterial, Mesh, Group } from "three";
import { OrbitControls } from "/three/examples/jsm/controls/OrbitControls.js";
import { byId, makeCamera, makeRenderer, makeScene } from "./functions.js";
import PaletteManager from "./PaletteManager.js";
import LightingManager from "../LightingManager.js";
import PerformanceMonitor from "./perf-monitor.js";
import Hub from "./hub.js";
import Flower from "./flower.js";

const canvas = byId("universe");
const renderer = makeRenderer(canvas);
const scene = makeScene();
const camera = makeCamera();
scene.add(camera);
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

const hub = new Hub(flowerCfg.hubRadius);
const flower = new Flower(flowerCfg.hubRadius);
flower.setPaletteManager(paletteManager);
flower.addHub(hub.mesh);
flower.addPetals(flowerCfg.petalSets[0], lightingManager);
scene.add(flower.group);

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
