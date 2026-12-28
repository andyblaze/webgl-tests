import { Group, MathUtils, PlaneGeometry } from "three";
import Hub from "./hub.js";
import Petal from "./petal.js";
import Stem from "./stem.js";

export default class Flower {
    constructor(cfg, mesh, petalMaterial, geometry) {
        this.petals = [];
        this.hubRadius = cfg.hubRadius;
        this.group = new Group();

        this.hub = new Hub(cfg.hubRadius);
        this.addHub(this.hub.mesh);

        for ( const petalSet of cfg.petalSets ) {
            this.addPetals(petalSet, mesh, petalMaterial.material, geometry);
        }
        this.stem = new Stem(cfg.stem);
        this.addStem(this.stem.mesh);
    }
    addStem(stem) {
        this.group.add(stem);
    }
    addHub(hub) {
        this.group.add(hub);
    }
    addPetals(cfg, mesh, material, geometry) {
        /*const geometry = new PlaneGeometry(
            cfg.width,
            cfg.length,
            20,
            20
        );

        // PlaneGeometry runs from -Y to +Y.
        // We want the base at Y=0 and tip at Y=length.
        geometry.translate(0, cfg.length * 0.5, 0);*/

        for ( let i = 0; i < cfg.count; i++ ) {
            const petal = new Petal(cfg, mesh, material, geometry);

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
    setPosition(x = 0, y = 0, z = 0) {
        this.group.position.set(x, y, z);
        return this;
    }
    setRotation(x = 0, y = 0, z = 0) {
        this.group.rotation.set(
            MathUtils.degToRad(x),
            MathUtils.degToRad(y),
            MathUtils.degToRad(z)
        );
        return this;
    }
    setScale(x = 1, y = 1, z = 1) {
        this.group.scale.set(x, y, z);
        return this;
    }
    setPaletteManager(pm) {
        this.paletteManager = pm;
    }
    update(dt) {
        this.hub.update(dt, this.paletteManager);
        this.stem.update(dt);
        for ( const petal of this.petals ) {
            petal.setPalette(this.paletteManager.getSystemColors("filaments"));
            petal.update(dt);
        }        
    }
}
