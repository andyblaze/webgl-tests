import { Timer } from "three";
import { byId, makeCamera, makeRenderer, makeScene } from "./functions.js";
import PerformanceMonitor from "./perf-monitor.js";
import { OrbitControls } from "/three/examples/jsm/controls/OrbitControls.js";

import { ConeGeometry, TextureLoader, MeshPhysicalMaterial, MeshBasicMaterial, Mesh, CylinderGeometry } from "three";

const canvas = byId("universe");
const renderer = makeRenderer(canvas);
const scene = makeScene();
const camera = makeCamera();
scene.add(camera);

const geometry = new CylinderGeometry(1, 5, 10);

const texture = new TextureLoader().load("tree.png");

const material = new MeshBasicMaterial({
    map: texture//,
   // transparent: true, opacity: 0.9
});

const tree = new Mesh(geometry, material);
scene.add(tree);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;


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
