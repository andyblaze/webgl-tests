import {
    CapsuleGeometry,
    MeshPhysicalMaterial,
    TextureLoader,
    RepeatWrapping, NoColorSpace,
    Mesh, Vector2,
    MathUtils
} from "three";

export default class Hub {
    constructor(radius) {

        const geometry = new CapsuleGeometry(
            radius,
            0.5,
            16,
            24,
            12
        );

        const loader = new TextureLoader();

        this.normalMap = loader.load("./images/frosty.png");
        this.normalMap.wrapS = RepeatWrapping;
        this.normalMap.wrapT = RepeatWrapping;
        //this.normalMap.colorSpace = NoColorSpace;
        this.normalMap.repeat.set(2, 3);

        const material = new MeshPhysicalMaterial({
            color: "#eb1580",
            roughness: 0.8,
            metalness: 0,
            emissive: "#d81882", emissiveIntensity: 0.25,
            normalMap: this.normalMap,
            normalScale: new Vector2(1, 1)
        });

        this.mesh = new Mesh(geometry, material);

        this.mesh.rotation.x = MathUtils.degToRad(90);
        this.mesh.scale.set(1, 0.5, 1);
    }

    update(dt, paletteManager) {
        const colors = paletteManager.getColors();

        this.mesh.material.color.copy(colors[0]);
    }
}