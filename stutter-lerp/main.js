import * as THREE from "three";
import StutterLerp from "./stutter-lerp.js";

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(95, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 15;

const color = 0xFFFFFF;
const intensity = 10;
const light = new THREE.AmbientLight(color, intensity);
scene.add(light);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setAnimationLoop(animate);
document.body.appendChild(renderer.domElement);

const loader = new THREE.TextureLoader();
const texture = loader.load("rocky.png");

const geometry = new THREE.SphereGeometry(2, 32, 16);
const material = new THREE.MeshPhysicalMaterial({ 
    color: 0x82f7f7, transmission: 0.2,
    roughness: 0.8, metalness: 0.8,
    clearcoat: 1, clearcoatRoughness: 0.4,
    emissive: 0x0080ff, emissiveIntensity: 0.25,
    sheenColor: 0xff66ff, sheen: 1,
    anisotropy: 1,
    map: texture
});
const obj = new THREE.Mesh(geometry, material);
obj.position.x = -20;
obj.position.y = 6;
obj.position.z = -3;
scene.add(obj);

let duration = 20, minSpeed = 0, maxSpeed = 2.5;

const motionX = new StutterLerp({ from: -20, to: 20, duration, minSpeed, maxSpeed });
const motionY = new StutterLerp({ from: 6, to: -6, duration, minSpeed, maxSpeed });
const motionZ = new StutterLerp({ from: -3, to: 3, duration, minSpeed, maxSpeed });

const timer = new THREE.Timer();
const time = { dt: 0, elapsed: 0, timestamp: 0 };

function animate(timestamp) {
    timer.update();
    time.dt = timer.getDelta();
    time.elapsed = timer.getElapsed();
    time.timestamp = timestamp;
    obj.position.x = motionX.update(time.dt);
    obj.position.y = motionY.update(time.dt);
    obj.position.z = motionZ.update(time.dt);
    obj.rotation.x = timestamp / 2000;
    obj.rotation.y = timestamp / 1000;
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
window.addEventListener('resize', onResize);