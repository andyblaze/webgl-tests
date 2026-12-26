import { CapsuleGeometry, MeshBasicMaterial, Mesh, MathUtils } from "three";

export default class Hub {
    constructor(radius) {
        const geometry = new CapsuleGeometry(radius, 0.5, 32, 16, 8);
        const material = new MeshBasicMaterial({ color: 0xffff00 });
        this.mesh = new Mesh(geometry, material);
        this.mesh.rotation.x = MathUtils.degToRad(90);
        this.mesh.scale.set(1, 0.5, 1);        
    }
    update(dt) {
        
    }
}
