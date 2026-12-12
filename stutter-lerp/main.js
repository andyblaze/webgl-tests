import * as THREE from "three";
import { OrbitControls } from "/three/examples/jsm/controls/OrbitControls.js";
import StutterLerp from "./stutter-lerp.js";

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(95, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 25;

// RGB spotlights
const lightPositions = [
    { x: -32, color: 0xff0000 },
    { x:   0, color: 0x00ff00 },
    { x:  32, color: 0x0000ff }
];

//const rgbLights = [];

lightPositions.forEach(({ x, color }) => {

    const light = new THREE.SpotLight(
        color,
        250,
        40,
        Math.PI / 4,
        0.5,
        1
    );

    light.position.set(x, 18, 10);

    // SpotLight points towards its target
    light.target.position.set(x, 0, -10);

    scene.add(light);
    scene.add(light.target);

    //const spotLightHelper = new THREE.SpotLightHelper(light);
    //scene.add(spotLightHelper);

    //rgbLights.push(light);
});
const ambient = new THREE.AmbientLight(0xffffff, 1.15);
scene.add(ambient);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setAnimationLoop(animate);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const loader = new THREE.TextureLoader();
const texture = loader.load("rocky.png");

const geometry = new THREE.SphereGeometry(2, 64, 32);
//const geometry = new THREE.BoxGeometry(4, 4, 4);
const material = new THREE.MeshPhysicalMaterial({ 
    color: 0x00f7f7, transmission: 0.2,
    roughness: 0.8, metalness: 0.8,
    clearcoat: 1, clearcoatRoughness: 0.4,
    emissive: 0x0080ff, emissiveIntensity: 0.25,
    sheenColor: 0x0066ff, sheen: 1,
    anisotropy: 1,
    map: texture
});
const obj = new THREE.Mesh(geometry, material);

const motionParams = {
    from: new THREE.Vector3(-32, -8, -6),
    to: new THREE.Vector3(28, 8, 6),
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
window.addEventListener('resize', onResize);