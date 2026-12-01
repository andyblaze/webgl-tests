export const shader = {
    vertex :`
        varying vec3 vPosition;
        void main() {
            vPosition = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
        }`,

    fragment :`
        varying vec3 vPosition;

        uniform vec3 topColor;
        uniform vec3 bottomColor;

        void main() {
            float h = normalize(vPosition).y * 0.5 + 0.5;
            vec3 colour = mix(bottomColor, topColor, smoothstep(0.0,1.0,h));
            gl_FragColor = vec4(colour,1.0);
        }`
};