import { SpotLight, AmbientLight } from "three";

export default class Lighting {
    constructor() {

    }
    init(scene) {
        // RGB spotlights
        const lightPositions = [
            { x: -32, color: 0xff0000 },
            { x:   0, color: 0x00ff00 },
            { x:  32, color: 0x0000ff }
        ];

        lightPositions.forEach(({ x, color }) => {

            let z = -6;

            const light = new SpotLight(
                color,
                250,
                40,
                Math.PI / 4,
                0.5,
                1
            );

            light.position.set(x, 18, 14 + z);

            // SpotLight points towards its target
            light.target.position.set(x, 0, 0);

            scene.add(light);
            scene.add(light.target);
            z+= 6;

            //const spotLightHelper = new THREE.SpotLightHelper(light);
            //scene.add(spotLightHelper);
        });
        const ambient = new AmbientLight(0xffffff, 1.15);
        scene.add(ambient);
    }
}