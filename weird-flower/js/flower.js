import { Group, MathUtils } from "three";
import Hub from "./hub.js";
import Petal from "./petal.js";

export default class Flower {
    constructor(cfg, lightingManager) {
        this.petals = [];
        this.hubRadius = cfg.hubRadius;
        this.group = new Group();
        this.hub = new Hub(cfg.hubRadius);
        this.addHub(this.hub.mesh);
        for ( const petalSet of cfg.petalSets ) {
            this.addPetals(petalSet, lightingManager);
        }
    }
    addHub(hub) {
        this.group.add(hub);
    }
    addPetals(cfg, lightingManager) {
        for ( let i = 0; i < cfg.count; i++ ) {
            const petal = new Petal(cfg, lightingManager);

            const angle = (360 / cfg.count) * i;
            const angleRad = MathUtils.degToRad(angle);

            // Position the petal base around the hub
            const x = Math.cos(angleRad) * this.hubRadius;
            const y = Math.sin(angleRad) * this.hubRadius;

            // Slight variation in height
            const height = Math.sin(i * 1.7) * 0.35;

            // Slight variation in elevation
            const elevation = 15 + Math.sin(i * 1.3) * 12;

            petal.setPosition(x, y, height);

            // Rotate outward, with a little individual variation
            petal.setRotation(elevation, 0, angle - 90);
            this.group.add(petal.mesh);
            this.petals.push(petal);
        }
    }
    setPaletteManager(pm) {
        this.paletteManager = pm;
    }
    update(dt) {
        this.hub.update(dt);
        for ( const petal of this.petals ) {
            petal.setPalette(this.paletteManager.getSystemColors("filaments"));
            petal.update(dt);
        }        
    }
}
