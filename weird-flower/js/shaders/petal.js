export const shader =  {
    vertex: `
        uniform float uTime;
        uniform float uCurl;
        uniform float uCup;
        uniform float uTwist;
        uniform float uBreath;

        // Individual petal personality
        uniform float uPhase;
        uniform float uSpeed;
        uniform float uAmplitude;

        varying vec2 vUv;

        void main() {
            vUv = uv;

            float x = (uv.x - 0.5) * 2.0;
            float y = uv.y;

            float width = pow(
                max(0.0, sin(3.14159265 * y)),
                0.7
            );

            vec3 p = position;

            // Narrow the base and tip
            p.x *= width;

            // Static cupped shape
            p.z += uCup * x * x * y;

            // Curl towards the tip
            p.z += uCurl * y * y * y;

            // Twist
            p.z += uTwist * x * sin(y * 3.14159265);

            // Individual timing for this petal
            float t = uTime * uSpeed + uPhase;

            // Organic edge ripple
            float ripple = sin(t * 1.5 + y * 8.0);

            p.z += ripple
                * pow(abs(x), 3.0)
                * y
                * uBreath * 4.0
                * uAmplitude;

            // Slow bending motion
            p.z += sin(t * 0.8 + y * 2.5)
                * y * y
                * uBreath * 8.0
                * uAmplitude;

            // Slight lateral movement
            p.x += sin(t * 0.6 + y * 3.0)
                * y * 0.08
                * uAmplitude;

            gl_Position = projectionMatrix *
                        modelViewMatrix *
                        vec4(p, 1.0);
        }
    `,

    fragment: `
        uniform vec3 uColorBase;
        uniform vec3 uColorMid;
        uniform vec3 uColorTip;

        varying vec2 vUv;

        void main() {

            float y = vUv.y;

            // Base to middle
            vec3 color = mix(
                uColorBase,
                uColorMid,
                smoothstep(0.0, 0.55, y)
            );

            // Middle to tip
            color = mix(
                color,
                uColorTip,
                smoothstep(0.45, 1.0, y)
            );

            // Subtle brighter edges
            float edge = abs(vUv.x - 0.5) * 2.0;
            color += edge * 0.12;

            gl_FragColor = vec4(color, 1.0);

            #include <tonemapping_fragment>
            #include <colorspace_fragment>
        }
    `
};
