import { TextureLoader, MeshPhysicalMaterial } from "three";

export default class Materials {
    constructor() {
        this.loader = new TextureLoader();
        this.data = {
            "blueRock": { 
                color: 0x00f7f7, transmission: 0.2,
                roughness: 0.8, metalness: 0.8,
                clearcoat: 1, clearcoatRoughness: 0.4,
                emissive: 0x0080ff, emissiveIntensity: 0.25,
                sheenColor: 0x0066ff, sheen: 1,
                anisotropy: 1,
                roughnessMap: this.loader.load("rocky.png")
            }
        }
    }
    get(key) {
        return new MeshPhysicalMaterial(this.data[key]);
    }
}
