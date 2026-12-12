import * as THREE from "three";
import Config from "./config.js";
import Materials from "./materials.js";
import Lighting from "./lighting.js";
import Renderer from "./renderer.js";
import Geometries from "./geometries.js";
import { OrbitControls } from "/three/examples/jsm/controls/OrbitControls.js";
import StutterLerp from "./stutter-lerp.js";

const materials = new Materials();
const config = new Config(window);
const lighting = new Lighting();
const renderer = new Renderer().init(config);
const geometries = new Geometries();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, config.aspect, 0.1, 1000);
camera.position.z = 25;

lighting.init(scene);

renderer.setAnimationLoop(animate);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const geometry = geometries.get("torusknot"); 
const material = materials.get("blueRock");
const obj = new THREE.Mesh(geometry, material);

const motionParams = {
    from: new THREE.Vector3(-30, -8, -1),
    to: new THREE.Vector3(19, 8, 1),
    duration: 24
};
const motion = new StutterLerp(motionParams);

obj.position.copy(motionParams.from);

scene.add(obj);

const timer = new THREE.Timer();
const time = { dt: 0, elapsed: 0, timestamp: 0 };

function animate(timestamp) {
    timer.update();
    time.dt = timer.getDelta();
    time.elapsed = timer.getElapsed();
    time.timestamp = timestamp;

    obj.position.copy(motion.update(time.dt));

    obj.rotation.x = timestamp / 2000;
    obj.rotation.y = timestamp / 1000;
    obj.rotation.z = timestamp / 3000;
    controls.update();
    renderer.render(scene, camera);
}

function onResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}
window.addEventListener("resize", onResize);