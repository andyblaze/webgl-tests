import { PlaneGeometry, ShaderMaterial, DoubleSide, Mesh, Color } from "three";
import { shader } from "./shaders/petal.js";

export default class Petal {
    constructor(options = {}) {
        this.time = 0;

        this.params = {
            length: options.length ?? 2.0,
            width: options.width ?? 0.8,
            curl: options.curl ?? 0.5,
            cup: options.cup ?? 0.35,
            twist: options.twist ?? 0.2,
            breath: options.breath ?? 0.08
        };

        // A subdivided plane gives the shader enough vertices
        // to create smooth curves.
        const geometry = new PlaneGeometry(
            this.params.width,
            this.params.length,
            64,
            64
        );

        // PlaneGeometry runs from -Y to +Y.
        // We want the base at Y=0 and tip at Y=length.
        geometry.translate(0, this.params.length * 0.5, 0);

        this.uniforms = {
            uTime:     { value: 0 },
            uCurl:     { value: this.params.curl },
            uCup:      { value: this.params.cup },
            uTwist:    { value: this.params.twist },
            uBreath:   { value: this.params.breath },
            uPhase:    { value: Math.random() * Math.PI * 2 },
            uSpeed:    { value: 0.7 + Math.random() * 0.6 },
            uAmplitude: { value: 0.7 + Math.random() * 0.6 },
            uColorBase: { value: new Color("#006994") },
            uColorMid:  { value: new Color("#00b4d8") },
            uColorTip:  { value: new Color("#48cae4") }
        };

        const material = new ShaderMaterial({
            uniforms: this.uniforms,
            vertexShader: shader.vertex,
            fragmentShader: shader.fragment,
            side: DoubleSide
        });

        this.mesh = new Mesh(geometry, material);
        this.mesh.frustumCulled = false;
    }
    setPalette(colors) {
        this.uniforms.uColorBase.value.copy(colors[0]);
        this.uniforms.uColorMid.value.copy(colors[1]);
        this.uniforms.uColorTip.value.copy(colors[2]);

    }
    update(dt) {
        this.time += dt;
        this.uniforms.uTime.value = this.time;
    }
    setCurl(value) {
        this.uniforms.uCurl.value = value;
    }
    setCup(value) {
        this.uniforms.uCup.value = value;
    }
    setTwist(value) {
        this.uniforms.uTwist.value = value;
    }
    setBreath(value) {
        this.uniforms.uBreath.value = value;
    }
    dispose() {
        this.mesh.geometry.dispose();
        this.mesh.material.dispose();
    }
}
