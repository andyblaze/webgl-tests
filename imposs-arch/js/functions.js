/*import { 
    WebGLRenderer, SRGBColorSpace, ACESFilmicToneMapping,
    PerspectiveCamera, Scene, Color
} from "three";*/

export function qsAll(sel) {
    return document.querySelectorAll(sel);
}

export function qs(sel) {
    return document.querySelector(sel);
}

export function byId(id) {
    return document.getElementById(id);
}


export function makeRenderer(canvas) {
    const rdr = new WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
    });

    rdr.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    rdr.setSize(window.innerWidth, window.innerHeight);

    // Colour management
    rdr.outputColorSpace = SRGBColorSpace;

    rdr.toneMapping = ACESFilmicToneMapping;
    rdr.toneMappingExposure = 1.0;

    // Black background
    rdr.setClearColor(0x000000, 1);
    return rdr;
}

export function makeCamera() {
    const cam = new PerspectiveCamera(
        55,                                     // FOV
        window.innerWidth / window.innerHeight,
        0.1,                                    // Near clipping
        1000                                    // Far clipping
    );

    cam.position.set(0, 0, 24);

    cam.lookAt(0, 0, 0);  
    return cam;  
}

export function makeScene() {
    const s = new Scene();
    s.background = new Color(0x000000);
    return s;
}
