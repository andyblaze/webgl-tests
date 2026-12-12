import { WebGLRenderer } from "three";

export default class Renderer {
    constructor() {
        this.renderer = null;
    }
    init(cfg) {
        this.renderer = new WebGLRenderer({ antialias: true });
        this.renderer.setSize(cfg.innerW, cfg.innerH);
        return this.renderer;
    }
}