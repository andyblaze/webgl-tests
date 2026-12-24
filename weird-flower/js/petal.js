import { 
    PlaneGeometry, ShaderMaterial, DoubleSide, Mesh, Color, 
    TextureLoader, RepeatWrapping, Vector3, MathUtils 
} from "three";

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
            128,
            128
        );

        // PlaneGeometry runs from -Y to +Y.
        // We want the base at Y=0 and tip at Y=length.
        geometry.translate(0, this.params.length * 0.5, 0);

        const loader = new TextureLoader();

        this.normalMap = loader.load("./blobs.png");
        this.normalMap.wrapS = RepeatWrapping;
        this.normalMap.wrapT = RepeatWrapping;
        this.normalMap.repeat.set(2, 3);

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
            uColorTip:  { value: new Color("#48cae4") },
            uNormalMap: { value: this.normalMap },
            uNormalStrength: { value: 0.5 },
            // Warm key light
            uKeyDirection: { value: new Vector3(-0.5, 0.8, 1.0).normalize() },
            uKeyColor:     { value: new Color("#ffe1bd") },
            uKeyIntensity: { value: 1.5 },

            // Cool fill light
            uFillDirection: { value: new Vector3(0.8, 0.2, 1.0).normalize() },
            uFillColor:     { value: new Color("#39bfff") },
            uFillIntensity: { value: 0.7 },

            // Magenta rim light
            uRimDirection: { value: new Vector3(0.0, -0.7, 1.0).normalize() },
            uRimColor:     { value: new Color("#ff36c9") },
            uRimIntensity: { value: 1.2 },

            // Ambient illumination
            uAmbient: { value: 0.25 },
            uOpacity: { value: 0.8 },
            uEdgeOpacity: { value: 0.625 }
        };

        const material = new ShaderMaterial({
            uniforms: this.uniforms,
            vertexShader: shader.vertex,
            fragmentShader: shader.fragment,
            side: DoubleSide,
            transparent: true,
            depthWrite: false
        });

        this.mesh = new Mesh(geometry, material);
        this.mesh.frustumCulled = false;
    }
    setPalette(colors) {
        this.uniforms.uColorBase.value.copy(colors[0]);
        this.uniforms.uColorMid.value.copy(colors[1]);
        this.uniforms.uColorTip.value.copy(colors[2]);

    }
    setPosition(x = 0, y = 0, z = 0) {
        this.mesh.position.set(x, y, z);
    }
    setRotation(x = 0, y = 0, z = 0) {
        this.mesh.rotation.set(
            MathUtils.degToRad(x),
            MathUtils.degToRad(y),
            MathUtils.degToRad(z)
        );
    }
    setScale(x = 1, y = 1, z = 1) {
        this.mesh.scale.set(x, y, z);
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
