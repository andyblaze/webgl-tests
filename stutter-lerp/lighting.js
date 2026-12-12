import { SpotLight, AmbientLight, SpotLightHelper } from "three";

export default class Lighting {
    constructor() {

    }
    init(scene) {
        // RGB spotlights
        const lightPositions = [
            { x: -22, y: 18, z: 14, color: 0xff0000 },
            { x:   0, y: 18, z: 14, color: 0x00ff00 },
            { x:  22, y: 18, z: 14, color: 0x0000ff },
            { x:  0, y: -8, z: 14, color: 0x00ffff }
        ];

        lightPositions.forEach(({ x, y, z, color }) => {

            const light = new SpotLight(
                color,
                250,
                40,
                Math.PI / 4,
                0.5,
                1
            );

            light.position.set(x, y, z);

            // SpotLight points towards its target
            light.target.position.set(x, 0, 0);

            scene.add(light);
            scene.add(light.target);

            //const spotLightHelper = new SpotLightHelper(light);
            //scene.add(spotLightHelper);
        });
        //const ambient = new AmbientLight(0xffffff, 1.15);
        //scene.add(ambient);
    }
}