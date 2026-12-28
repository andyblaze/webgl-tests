import {
    Timer, PlaneGeometry, Mesh,
    AmbientLight, DirectionalLight
} from "three";

import { OrbitControls } from "/three/examples/jsm/controls/OrbitControls.js";
import { byId, makeCamera, makeRenderer, makeScene } from "./functions.js";
import PaletteManager from "./PaletteManager.js";
import LightingManager from "../LightingManager.js";
import PerformanceMonitor from "./perf-monitor.js";
import PetalMaterial from "./PetalMaterial.js";
import Flower from "./flower.js";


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

const lightingManager = new LightingManager();

const flowerCfg = {
    hubRadius: 0.8,
    petalSegments: 24,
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
    ],
    stem: {
        length: 12, // Total length of the stem
        amplitude: 6.4,  // How far the stem curves sideways
        cycles: 0.5,  // Fraction of a sine wave (0.5 = half wave)
        segments: 12  // Number of points defining the curve
    }
};

const flowers = [];

const petalMaterial = new PetalMaterial(lightingManager);

const geometry = new PlaneGeometry(2.4, 7.5, 20, 20);
// PlaneGeometry runs from -Y to +Y.
// We want the base at Y=0 and tip at Y=length.
geometry.translate(0, 7.5 * 0.5, 0);

const mesh = new Mesh(geometry, petalMaterial.material);
mesh.frustumCulled = false;

for ( let i = 0; i < 3; i++ ) {
    const flower = new Flower(flowerCfg, mesh, petalMaterial, geometry);
    flower.setPaletteManager(paletteManager);
    flower.setRotation(-85, -35).setPosition(i * 6);
    flowers.push(flower);
    scene.add(flower.group);
}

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

    for ( const flower of flowers )
        flower.update(time.dt);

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
