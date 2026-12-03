import { Vector3, MathUtils } from "three";

class Manoeuvre {
    constructor(duration, instructions = {}) {
        this.duration = duration;
        this.instructions = instructions;
    }
}

class GazeDirection {
    static angles(horizontal = 0, vertical = 0) {
        const h = MathUtils.degToRad(horizontal);
        const v = MathUtils.degToRad(vertical);

        return new Vector3(
            Math.sin(h) * Math.cos(v),
            Math.sin(v),
            -Math.cos(h) * Math.cos(v)
        ).normalize();
    }

    static get FORWARD() {
        return this.angles(0, 0);
    }

    static get LEFT() {
        return this.angles(-90, 0);
    }

    static get RIGHT() {
        return this.angles(90, 0);
    }

    static get UP() {
        return this.angles(0, 90);
    }

    static get DOWN() {
        return this.angles(0, -90);
    }
}


export const commands = [
    [
        new Manoeuvre(6, { gaze: GazeDirection.angles(-45) }),
        new Manoeuvre(1, { hold: true }),
        new Manoeuvre(6, { forward: 12, yaw: -31 }),
        new Manoeuvre(1, { hold: true }),
        new Manoeuvre(6, { back: 12, yaw: 31 }),
        new Manoeuvre(1, { hold: true }),
        new Manoeuvre(6, { gaze: GazeDirection.angles(45) }),
        new Manoeuvre(1, { hold: true })
    ],
    [
        new Manoeuvre(1, { gaze: GazeDirection.FORWARD }),
        new Manoeuvre(1, { hold: true }),
        new Manoeuvre(8, { gaze: GazeDirection.angles(20, 0) }),
        new Manoeuvre(1, { hold: true }),
        new Manoeuvre(8, { gaze: GazeDirection.FORWARD })
    ],
    [
        new Manoeuvre(4, { left: 12, yaw: -12, forward: 6 }),
        new Manoeuvre(4, { right: 12, yaw: 12, back: 6 }),
        new Manoeuvre(4, { right: 8, yaw: -8, forward: 6 }),
        new Manoeuvre(4, { left: 8, yaw: 8, back: 6 }),
        new Manoeuvre(4, { up: 6, pitch: -6, forward: 4 }),
        new Manoeuvre(4, { down: 6, pitch: 6, back: 4 }),
        new Manoeuvre(4, { down: 6, pitch: 6, forward: 4 }),
        new Manoeuvre(4, { up: 6, pitch: -6, back: 4 }),
        new Manoeuvre(4, { hold: true })
    ],
    [
        new Manoeuvre(4, { up: 12, forward: 24 }),
        new Manoeuvre(4, { down: 12, forward: 12 }),
        new Manoeuvre(8, { yaw: 180 }),
        new Manoeuvre(16, { roll: 360, back: 12 }),
        new Manoeuvre(4, { forward: 12 }),
        new Manoeuvre(4, { up: 2.5, forward: 12 }),
        new Manoeuvre(4, { hold: true }),
        new Manoeuvre(4, { down: 2.5, back: 12 }),
        new Manoeuvre(2, { hold: true }),
        new Manoeuvre(4, { left: 4, forward: 12 }),
        new Manoeuvre(4, { hold: true }),
        new Manoeuvre(4, { right: 4, back: 12 }),
        new Manoeuvre(4, { hold: true })
        // ends at 12 units behind atom, centred on it
    ],
    [
        new Manoeuvre(8, { right: 4, back: 12 }),
        new Manoeuvre(16, { left: 4, forward: 24, roll: 180 }),
        new Manoeuvre(4, { right: 4, back: 12 }),
        new Manoeuvre(4, { hold: true }),
        new Manoeuvre(4, { roll: 180, back: 12 }),
        new Manoeuvre(2, { hold: true }),
        new Manoeuvre(4, { down: 2.5 })
        // ends at 24 units in front of atom, centred on it ( starting pos )
    ]
];

            /*
            // Orient itself, almost nervously
            new Manoeuvre(2, { yaw: 2 }),
            new Manoeuvre(2, { hold: true }),

            // First tentative approach
            new Manoeuvre(1, { forward: 2 }),
            new Manoeuvre(2, { hold: true }),

            // A little retreat, as if reconsidering
            new Manoeuvre(1, { back: 0.8 }),
            new Manoeuvre(2, { hold: true }),

            // Try again, slightly more confidently
            new Manoeuvre(1, { forward: 3 }),
            new Manoeuvre(3, { hold: true }),

            // Nervous sideways adjustment
            new Manoeuvre(1, { right: 1 }),
            new Manoeuvre(1, { left: 0.5 }),
            new Manoeuvre(2, { hold: true }),

            // Another cautious advance
            new Manoeuvre(1, { forward: 3 }),
            new Manoeuvre(3, { hold: true }),

            // Sudden little panic
            new Manoeuvre(1, { back: 1 }),
            new Manoeuvre(2, { hold: true }),

            // One last tentative approach
            new Manoeuvre(1, { forward: 6 }),
            new Manoeuvre(4, { hold: true }),*/

        /*const sequence = [
            new Manoeuvre(3, { up: 6  }),
            new Manoeuvre(3, { down: 6  }),
            new Manoeuvre(3, { left: 12  }),
            new Manoeuvre(3, { right: 12  }),
            new Manoeuvre(3, { yaw: 12 }),
            new Manoeuvre(1, { forward: 3 }),
            new Manoeuvre(1, { hold: true }),
            new Manoeuvre(1, { forward: 3 }),
            new Manoeuvre(1, { hold: true }),
            new Manoeuvre(1, { forward: 3 }),
            new Manoeuvre(3, { hold: true }),
            new Manoeuvre(3, { right: 12  }),
            new Manoeuvre(3, { hold: true }),
            new Manoeuvre(3, { forward: 3 })
            new Manoeuvre(16, { forward: 12, gaze: new Vector3(0.4, 0, -1) })
            new Manoeuvre(6, { up: 12  }),
            new Manoeuvre(2, { hold: true }),
            new Manoeuvre(6, { down: 12  })
            new Manoeuvre(6, { left: 12  }),
            new Manoeuvre(2, { hold: true }),
            new Manoeuvre(6, { right: 12  }),
            new Manoeuvre(2, { hold: true }),
            new Manoeuvre(6, { yaw: 24, pitch: -8, roll: 40 }),
            new Manoeuvre(2, { hold: true }),
            new Manoeuvre(6, { roll: -40, pitch: 8, yaw: -24 }),
            new Manoeuvre(2, { hold: true }),
            new Manoeuvre(2, { forward: 9 }),
            new Manoeuvre(2, { hold: true }),
            new Manoeuvre(2, { back: 9 }),
            new Manoeuvre(2, { hold: true }),
            new Manoeuvre(6, { forward: 12, roll: 180 }),
            new Manoeuvre(6, { left: 12 }),
            new Manoeuvre(6, { yaw: -48 })
        ];*/