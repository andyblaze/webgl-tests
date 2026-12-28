import { 
    PlaneGeometry, ShaderMaterial, DoubleSide, Mesh, Color, 
    TextureLoader, RepeatWrapping, Vector3, MathUtils 
} from "three";

import { shader } from "./shaders/petal.js";

export default class Petal {
    constructor(options, mesh, material, geometry) {
        this.time = 0;

        // A subdivided plane gives the shader enough vertices
        // to create smooth curves.
        /*const geometry = new PlaneGeometry(
            options.width,
            options.length,
            20,
            20
        );

        // PlaneGeometry runs from -Y to +Y.
        // We want the base at Y=0 and tip at Y=length.
        geometry.translate(0, options.length * 0.5, 0);*/

        /*const loader = new TextureLoader();

        this.normalMap = loader.load("./images/frosty.png");
        this.normalMap.wrapS = RepeatWrapping;
        this.normalMap.wrapT = RepeatWrapping;
        this.normalMap.repeat.set(2, 3);

        this.uniforms = {
            ...lightingManager.getUniforms(),

            uTime: { value: 0 },
            uCurl: { value: options.curl },
            uCup: { value: options.cup },
            uTwist: { value: options.twist },
            uBreath: { value: options.breath },

            uPhase: { value: Math.random() * Math.PI * 2 },
            uSpeed: { value: 0.7 + Math.random() * 0.6 },
            uAmplitude: { value: 0.7 + Math.random() * 0.6 },

            uColorBase: { value: new Color("#006994") },
            uColorMid: { value: new Color("#00b4d8") },
            uColorTip: { value: new Color("#48cae4") },

            uNormalMap: { value: this.normalMap },
            uNormalStrength: { value: 1 },

            uOpacity: { value: 1 },
            uEdgeOpacity: { value: 1 }
        };

        const material = new ShaderMaterial({
            uniforms: this.uniforms,
            vertexShader: shader.vertex,
            fragmentShader: shader.fragment,
            side: DoubleSide//,
            //transparent: true,
            //depthWrite: false
        });*/

        this.mesh = new Mesh(geometry, material);
        this.mesh.frustumCulled = false;
    }
    setPalette(colors) {
        this.mesh.material.uniforms.uColorBase.value.copy(colors[0]);
        this.mesh.material.uniforms.uColorMid.value.copy(colors[1]);
        this.mesh.material.uniforms.uColorTip.value.copy(colors[2]);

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
        this.mesh.material.uniforms.uTime.value = this.time;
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
