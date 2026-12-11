import * as THREE from "three";
import StutterLerp from "./stutter-lerp.js";

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setAnimationLoop(animate);
document.body.appendChild(renderer.domElement);

const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshPhysicalMaterial({ 
    color: 0x82f7f7, transmission: 0.2,
    roughness: 0.8, metalness: 0.8,
    clearcoat: 1, clearcoatRoughness: 0.4,
    emissive: 0x0080ff, emissiveIntensity: 0.25,
    sheenColor: 0xff66ff, sheen: 1,
    Thickness: 0,
    Anisotropy: 1 
});
const cube = new THREE.Mesh( geometry, material );
scene.add(cube);

camera.position.z = 5;

let duration = 20, minSpeed = 0, maxSpeed = 2.5;

const motion = new StutterLerp({ from: 0, to: 100, duration, minSpeed, maxSpeed });

function animate(timestamp) {
    cube.rotation.x = timestamp / 2000;
    cube.rotation.y = timestamp / 1000;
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