export const shader =  {
    vertex: `
        uniform float uTime;
        uniform float uCurl;
        uniform float uCup;
        uniform float uTwist;
        uniform float uBreath;


        varying vec3 vViewPosition;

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

            vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);

            vViewPosition = mvPosition.xyz;

            gl_Position = projectionMatrix * mvPosition;
        }
    `,

    fragment: `
        uniform float uOpacity;
        uniform float uEdgeOpacity;

        uniform vec3 uColorBase;
        uniform vec3 uColorMid;
        uniform vec3 uColorTip;

        uniform sampler2D uNormalMap;
        uniform float uNormalStrength;

        uniform vec3 uKeyDirection;
        uniform vec3 uKeyColor;
        uniform float uKeyIntensity;

        uniform vec3 uFillDirection;
        uniform vec3 uFillColor;
        uniform float uFillIntensity;

        uniform vec3 uRimDirection;
        uniform vec3 uRimColor;
        uniform float uRimIntensity;

        uniform float uAmbient;

        varying vec2 vUv;
        varying vec3 vViewPosition;


        // Construct a tangent-space basis from
        // the actual deformed surface.
        mat3 getTBN(vec3 position, vec2 uv) {

            vec3 dp1 = dFdx(position);
            vec3 dp2 = dFdy(position);

            vec2 duv1 = dFdx(uv);
            vec2 duv2 = dFdy(uv);

            vec3 N = normalize(cross(dp1, dp2));

            if (!gl_FrontFacing) N = -N;

            vec3 T = normalize(
                dp1 * duv2.y - dp2 * duv1.y
            );

            vec3 B = normalize(
                -dp1 * duv2.x + dp2 * duv1.x
            );

            return mat3(T, B, N);
        }

        void main() {

            // --------------------------------
            // PALETTE GRADIENT
            // --------------------------------

            float y = vUv.y;

            vec3 color = mix(
                uColorBase,
                uColorMid,
                smoothstep(0.0, 0.55, y)
            );

            color = mix(
                color,
                uColorTip,
                smoothstep(0.45, 1.0, y)
            );

            float edge = abs(vUv.x - 0.5) * 2.0;
            color += edge * 0.12;


            // --------------------------------
            // NORMAL MAP
            // --------------------------------

            vec3 mapNormal =
                texture2D(uNormalMap, vUv).rgb * 2.0 - 1.0;

            mapNormal.xy *= uNormalStrength;
            mapNormal = normalize(mapNormal);

            mat3 TBN = getTBN(vViewPosition, vUv);

            vec3 N = normalize(cross(
                dFdx(vViewPosition),
                dFdy(vViewPosition)
            ));

            if (!gl_FrontFacing) N = -N;

            vec3 V = normalize(-vViewPosition);


            // --------------------------------
            // KEY LIGHT
            // --------------------------------

            vec3 keyDir = normalize(uKeyDirection);

            float keyDiffuse = max(dot(N, keyDir), 0.0);

            float keySpecular = pow(
                max(dot(N, normalize(keyDir + V)), 0.0),
                32.0
            );

            vec3 keyLight =
                uKeyColor *
                uKeyIntensity *
                (keyDiffuse + keySpecular * 0.25);


            // --------------------------------
            // FILL LIGHT
            // --------------------------------

            vec3 fillDir = normalize(uFillDirection);

            float fillDiffuse = max(dot(N, fillDir), 0.0);

            vec3 fillLight =
                uFillColor *
                uFillIntensity *
                fillDiffuse;


            // --------------------------------
            // RIM LIGHT
            // --------------------------------

            vec3 rimDir = normalize(uRimDirection);

            float rimFactor = pow(
                1.0 - max(dot(N, V), 0.0),
                2.5
            );

            float rimFacing = max(dot(N, rimDir), 0.0);

            vec3 rimLight =
                uRimColor *
                uRimIntensity *
                rimFactor *
                rimFacing;


            // --------------------------------
            // COMBINE LIGHTING
            // --------------------------------

            vec3 ambient = color * uAmbient;

            vec3 finalColor =
                ambient +
                color * keyLight +
                color * fillLight +
                rimLight * 0.5;

            // More transparent towards the petal edges
            float pedge = abs(vUv.x - 0.5) * 2.0;

            float alpha = uOpacity - pedge * uEdgeOpacity;

            alpha = clamp(alpha, 0.0, 1.0);

            gl_FragColor = vec4(finalColor, alpha);

                //gl_FragColor = vec4(finalColor, 1.0);

                #include <tonemapping_fragment>
                #include <colorspace_fragment>
        }
    `
};
