import { Timer, MathUtils, SphereGeometry, MeshBasicMaterial, Mesh } from "three";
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

// Radius of the imaginary central hub
const hubRadius = 0.8;
const geometry = new SphereGeometry( hubRadius, 32, 16 );
const material = new MeshBasicMaterial( { color: 0xffff00 } );
const sphere = new Mesh( geometry, material );
sphere.scale.z = 0.5;
scene.add( sphere );

for (let i = 0; i < petalCount; i++) {
    const petal = new Petal({
        length: 7.5,
        width: 3.0,
        curl: 2.6,
        cup: 0.4,
        twist: 0.2
    }, lightingManager);

    const angle = (360 / petalCount) * i;
    const angleRad = MathUtils.degToRad(angle);

    // Position the petal base around the hub
    const x = Math.cos(angleRad) * hubRadius;
    const y = Math.sin(angleRad) * hubRadius;

    // Slight variation in height
    const height = Math.sin(i * 1.7) * 0.35;

    // Slight variation in elevation
    const elevation = 15 + Math.sin(i * 1.3) * 12;

    petal.setPosition(x, y, height);

    // Rotate outward, with a little individual variation
    petal.setRotation(elevation, 0, angle - 90);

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
