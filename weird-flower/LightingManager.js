
import { Color, Vector3 } from "three";

export default class LightingManager {
    constructor() {
        this.uniforms = {
            // Warm key light
            uKeyDirection: {
                value: new Vector3(-0.5, 0.8, 1.0).normalize()
            },
            uKeyColor: {
                value: new Color("#ffe1bd")
            },
            uKeyIntensity: { value: 1.5 },

            // Cool fill light
            uFillDirection: {
                value: new Vector3(0.8, 0.2, 1.0).normalize()
            },
            uFillColor: {
                value: new Color("#39bfff")
            },
            uFillIntensity: { value: 0.7 },

            // Magenta rim light
            uRimDirection: {
                value: new Vector3(0.0, -0.7, 1.0).normalize()
            },
            uRimColor: {
                value: new Color("#ff36c9")
            },
            uRimIntensity: { value: 1.2 },

            // Ambient illumination
            uAmbient: { value: 0.25 }
        };
    }
    getUniforms() {
        return this.uniforms;
    }
}
