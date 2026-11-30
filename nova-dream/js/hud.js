
import {
    Group,
    RingGeometry,
    Mesh,
    MeshBasicMaterial,
    BufferGeometry,
    LineSegments,
    LineBasicMaterial,
    Vector3,
    MathUtils
} from 'three';

export default class HUD {
    constructor(camera) {
        this.camera = camera;
        this.group = new Group();

        const distance = 1;
        const radius = Math.tan(
            MathUtils.degToRad(camera.fov / 2)
        ) * 0.035 * 3;

        this.group.position.z = -distance;

        const circle = new Mesh(
            new RingGeometry(radius * 0.94, radius, 64),
            new MeshBasicMaterial({
                color: 0xffffff,
                transparent: true,
                opacity: 0.7,
                depthTest: false,
                depthWrite: false
            })
        );

        const crosshairLength = radius * 0.7;

        const crosshairGeometry = new BufferGeometry().setFromPoints([
            new Vector3(-crosshairLength, 0, 0),
            new Vector3(crosshairLength, 0, 0),
            new Vector3(0, -crosshairLength, 0),
            new Vector3(0, crosshairLength, 0)
        ]);

        const crosshair = new LineSegments(
            crosshairGeometry,
            new LineBasicMaterial({
                color: 0xffffff,
                transparent: true,
                opacity: 0.7,
                depthTest: false
            })
        );
        circle.renderOrder = 999;
        crosshair.renderOrder = 999;

        this.group.add(circle, crosshair);
        this.camera.add(this.group);
    }
}
