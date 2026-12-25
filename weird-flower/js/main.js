import { Timer, MathUtils, CapsuleGeometry, MeshBasicMaterial, Mesh, Group } from "three";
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

const petalCfg = {
    length: 7.5,
    width: 2.4,
    curl: 2.6,
    cup: 0.004,
    twist: 0.002,
    breath: 0.04
};

const hubRadius = 0.8;

class Hub {
    constructor(radius) {
        const geometry = new CapsuleGeometry(radius, 0.5, 32, 16, 8);
        const material = new MeshBasicMaterial({ color: 0xffff00 });
        this.mesh = new Mesh(geometry, material);
        this.mesh.rotation.x = MathUtils.degToRad(90);
        this.mesh.scale.set(1, 0.5, 1);        
    }
}

class Flower {
    constructor(radius) {
        this.petals = [];
        this.hubRadius = radius;
        this.group = new Group();
    }
    addHub(hub) {
        this.group.add(hub);
    }
    addPetals(count, cfg) {
        for ( let i = 0; i < count; i++ ) {
            const petal = new Petal(cfg, lightingManager);

            const angle = (360 / count) * i;
            const angleRad = MathUtils.degToRad(angle);

            // Position the petal base around the hub
            const x = Math.cos(angleRad) * this.hubRadius;
            const y = Math.sin(angleRad) * this.hubRadius;

            // Slight variation in height
            const height = Math.sin(i * 1.7) * 0.35;

            // Slight variation in elevation
            const elevation = 15 + Math.sin(i * 1.3) * 12;

            petal.setPosition(x, y, height);

            // Rotate outward, with a little individual variation
            petal.setRotation(elevation, 0, angle - 90);
            this.group.add(petal.mesh);
            this.petals.push(petal);
        }
    }
    update(dt) {
        for ( const petal of this.petals ) {
            petal.setPalette(paletteManager.getSystemColors("filaments"));
            petal.update(dt);
        }        
    }
}
const hub = new Hub(hubRadius);
const flower = new Flower(hubRadius);
flower.addHub(hub.mesh);
flower.addPetals(8, petalCfg);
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
