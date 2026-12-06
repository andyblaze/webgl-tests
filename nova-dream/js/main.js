import { Timer } from "three";
import { byId, makeCamera, makeRenderer, makeScene } from "./functions.js";
import PaletteManager from "./PaletteManager.js";
import Core from './Core.js';
import LissajouMotion from "./helpers/LissajousMotion.js";
import ParticleEngine from './ParticleEngine.js';
import FilamentEngine from "./FilamentEngine.js";
import World from "./World.js";
import PerformanceMonitor from "./perf-monitor.js";
import Ship from "./Ship.js";
import Navigator from "./Navigator.js";
import FlightComputer from "./FlightComputer.js";
import GazeController from "./GazeController.js";
import OrbitController from "./OrbitController.js";
import MovementController from "./MovementController.js";
import HUD from "./hud.js";
import SkyDome from "./sky.js";
import StarsDecor from "./stars.js";
import { commands } from "./helpers/nav-commands.js";

const canvas = byId("universe");
const renderer = makeRenderer(canvas);
const scene = makeScene();
const camera = makeCamera();
scene.add(camera);
const paletteManager = new PaletteManager();

const sky = new SkyDome(new StarsDecor(2000));
sky.addToScene(scene);

const computer = new FlightComputer();
const ship = new Ship(camera, new HUD(camera));
ship.addNavigation(computer, new Navigator(commands));
computer.addMovementController(new MovementController(ship));
computer.addGazeController(new GazeController(ship));
//ship.addGaze(new GazeController());

const core = new Core(scene, paletteManager);
const particles = new ParticleEngine(
    scene,
    paletteManager, 
    new LissajouMotion(), 
    { count: 2500 }
);

const filaments = new FilamentEngine(scene, paletteManager);

const world = new World();
world.add([
    core,
    particles, 
    filaments
]);

ship.addOrbiter(new OrbitController(ship, core.group));
//ship.addMovment(new MovementController());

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

    paletteManager.update(time.dt);
    world.update(time);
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
