import { Group, SphereGeometry, ShaderMaterial, BackSide, Color, Mesh } from "three";
import { shader } from "./shaders/sky.js";

export default class SkyDome {
    constructor(decor) {
        this.group = new Group();
        this.stars = decor.actual;
        this.group.add(this.stars);

        const geometry = new SphereGeometry(100, 64, 32);
        const material = new ShaderMaterial({
            side: BackSide,
            uniforms:{
                topColor :{ value: new Color(0x020206) },
                bottomColor :{ value: new Color(0x051d90) }
            },
            vertexShader : shader.vertex,
            fragmentShader : shader.fragment
        });
        this.group.add(new Mesh(geometry, material));
    }
    update(dt) {
        this.stars.rotation.y += dt * 0.005;  
        this.stars.rotation.x += dt * 0.003;   
    }
    setPosition(x, y, z) {
        this.group.position.x = x;
        this.group.position.y = y;
        this.group.position.z = z;
    }
    copyPosition(p) {
        this.group.position.copy(p);
    }
    addToScene(scene) {
        scene.add(this.group);
    }
}
