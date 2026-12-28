import {
    ShaderMaterial,
    DoubleSide,
    Color,
    TextureLoader,
    RepeatWrapping
} from "three";

import { shader } from "./shaders/petal.js";

export default class PetalMaterial {
    constructor(lightingManager) {

        const loader = new TextureLoader();

        this.normalMap = loader.load("./images/frosty.png");
        this.normalMap.wrapS = RepeatWrapping;
        this.normalMap.wrapT = RepeatWrapping;
        this.normalMap.repeat.set(2, 3);

        this.uniforms = {
            ...lightingManager.getUniforms(),

            uTime: { value: 0 },
            uCurl: { value: 2.6 },
            uCup: { value: 0.004 },
            uTwist: { value: 0.002 },
            uBreath: { value: 0.04 },

            uPhase: { value: 0 },
            uSpeed: { value: 1 },
            uAmplitude: { value: 1 },

            uColorBase: { value: new Color("#006994") },
            uColorMid: { value: new Color("#00b4d8") },
            uColorTip: { value: new Color("#48cae4") },

            uNormalMap: { value: this.normalMap },
            uNormalStrength: { value: 1 },

            uOpacity: { value: 1 },
            uEdgeOpacity: { value: 1 }
        };

        this.material = new ShaderMaterial({
            uniforms: this.uniforms,
            vertexShader: shader.vertex,
            fragmentShader: shader.fragment,
            side: DoubleSide
        });
    }

    dispose() {
        this.material.dispose();
        this.normalMap.dispose();
    }
}