import {
    Timer, Mesh, MeshPhysicalMaterial, DoubleSide, TextureLoader,
    AmbientLight, DirectionalLight
} from "three";

import createRibbon from "./ribbon.js";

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



const geometry = createRibbon({
    segments: 600,
    widthSegments: 12,
    width: 1.5,
    twist: 5
});

const tex = new TextureLoader().load("./images/blobs.png");

const material = new MeshPhysicalMaterial({
    color: "#eb1580",
    roughness: 0.3,
    metalness: 0.4,
    side: DoubleSide,
    normalMap: tex,
    anisotropy: 0.25,
    clearcoat: 1, clearcoatRoughness: 0.75
});

const sculpture = createRibbon(material, {
    segments: 700,
    widthSegments: 16,
    width: 1.5,
    scale: 1
});

scene.add(sculpture);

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

    sculpture.rotation.x += time.dt / 13;
    sculpture.rotation.y += time.dt / 10;
    sculpture.rotation.z += time.dt / 17;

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
