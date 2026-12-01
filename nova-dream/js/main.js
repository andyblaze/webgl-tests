import * as THREE from "three";
import { byId, makeCamera, makeRenderer, makeScene } from "./functions.js";
import PaletteManager from "./PaletteManager.js";
import Core from './Core.js';
//import OrbitMotion from "./helpers/OrbitMotion.js";
import LissajouMotion from "./helpers/LissajousMotion.js";
import ParticleEngine from './ParticleEngine.js';
import FilamentEngine from "./FilamentEngine.js";
//import FlashEngine from './FlashEngine.js';
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import World from "./World.js";
import PerformanceMonitor from "./perf-monitor.js";
import Ship from "./Ship.js";
import SkyDome from "./sky.js";
import StarsDecor from "./stars.js";

const canvas = byId("universe");
const renderer = makeRenderer(THREE, canvas);
const scene = makeScene(THREE);
const camera = makeCamera(THREE);
scene.add(camera);
const paletteManager = new PaletteManager();

const sky = new SkyDome(THREE, new StarsDecor(THREE, 2000));
sky.addToScene(scene);

/*const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;*/

const ship = new Ship(camera);

const core = new Core(scene, paletteManager);
const particles = new ParticleEngine(
    scene,
    paletteManager, 
    new LissajouMotion(), 
    { count: 2500 }
);

const filaments = new FilamentEngine(scene, paletteManager);
//const flashes = new FlashEngine(scene, paletteManager, { count: 20 });

const world = new World();
world.add([
    core, particles, 
    // flashes,
    filaments
]);

const clock = new THREE.Timer();
const time = { "dt": 0, "elapsed": 0, "timestamp": 0 };
const monitor = new PerformanceMonitor(renderer);
monitor.setActive(false);

function animate(timestamp) {
    requestAnimationFrame(animate);

    clock.update();
    time.dt = Math.min(clock.getDelta(), 0.05);
    time.elapsed = clock.getElapsed();
    time.timestamp = timestamp;

    paletteManager.update(time.dt);
    world.update(time);
    //controls.update();
    sky.update(time.dt);

    ship.update(time.dt);

    renderer.render(scene, camera);
    monitor.update(timestamp);
}
requestAnimationFrame(animate);

console.log(
    '%c SUPERNOVA DREAM ENGINE ',
    'background: #09051B; color: #FF35CE; padding: 8px 16px; font-weight: bold;'
);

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
