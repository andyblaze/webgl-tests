import { Manoeuvre, GazeDirection } from "./nav-command-classes.js";

export const navigationCommands = [
    [
        new Manoeuvre(3, { yaw: 24 }),
        new Manoeuvre(3, { yaw: -24 })
    ],
    [
        new Manoeuvre(2, { gaze: GazeDirection.angles(-12) }),
        new Manoeuvre(2, { gaze: GazeDirection.angles(-12, 8) }),
        new Manoeuvre(2, { gaze: GazeDirection.angles(12, 8) }),
        new Manoeuvre(2, { gaze: GazeDirection.angles(12) }),
        new Manoeuvre(2, { gaze: GazeDirection.angles(-12) }),
        new Manoeuvre(2, { gaze: GazeDirection.angles(-12, -8) }),
        new Manoeuvre(2, { gaze: GazeDirection.angles(12, -8) }),
        new Manoeuvre(2, { gaze: GazeDirection.FORWARD })
    ],
    [
        new Manoeuvre(5, { up: 9 } ),
        new Manoeuvre(5, { forward: 24 }),
        new Manoeuvre(5, { gaze: GazeDirection.DOWN }),
        new Manoeuvre(3, { hold: true })
    ],
    [
        new Manoeuvre(5, { down: 9, back: 18, gaze: GazeDirection.FORWARD })
    ],
    [
        new Manoeuvre(10, { forward: 1, yaw: 12, roll: 45, right: 6, up: 4, pitch: 6 }),
        new Manoeuvre(10, { back: 1, yaw: -12, roll: -45, left: 6, down: 4, pitch: -6 }),
    ],
    [
        new Manoeuvre(5, { forward: 6, right: 2.6 }),
        new Manoeuvre(1, { orbit: { angle: 90, rotations: 1, speed: 0.2 } }),
        new Manoeuvre(5, { back: 6, left: 2.6 })
    ],
    [
        new Manoeuvre(5, { forward: 14 }),
        new Manoeuvre(5, { yaw: 90 }),
        new Manoeuvre(5, { yaw: 90 }),
        new Manoeuvre(5, { yaw: 90 }),
        new Manoeuvre(5, { yaw: 90 }),
        new Manoeuvre(5, { pitch: 40 }),
        new Manoeuvre(15, { pitch: 280 }),
        new Manoeuvre(5, { pitch: 40 }),
        new Manoeuvre(5, { back: 20, roll: 360 })
    ],
    [
        new Manoeuvre(5, { forward: 20, up: 1.8, left: 1.5 }),
        new Manoeuvre(1, { orbit: { angle: 321, rotations: 1, speed: 0.2 } }),
        new Manoeuvre(5, { back: 20, down: 1.8, right: 1.5, gaze: GazeDirection.FORWARD })

    ],
    [
        new Manoeuvre(5, { forward: 20, up: 2.4 }),
        new Manoeuvre(1, { orbit: { angle: 0, rotations: 1, speed: 0.2 } }),
        new Manoeuvre(5, { back: 20, down: 2.4, gaze: GazeDirection.FORWARD })

    ],
    [
        new Manoeuvre(5, { forward: 20, right: 2.6 }),
        new Manoeuvre(1, { orbit: { angle: 90, rotations: 1, speed: 0.2 } }),
        new Manoeuvre(5, { back: 20, left: 2.6, gaze: GazeDirection.FORWARD })
    ],
    [
        new Manoeuvre(5, { forward: 20, down: 2.4 }),
        new Manoeuvre(1, { orbit: { angle: 180, rotations: 1, speed: 0.2 } }),
        new Manoeuvre(5, { back: 20, up: 2.4, gaze: GazeDirection.FORWARD })

    ],
    [
        new Manoeuvre(5, { forward: 20, left: 2.6 }),
        new Manoeuvre(1, { orbit: { angle: 270, rotations: 1, speed: 0.2 } }),
        new Manoeuvre(5, { back: 20, right: 2.6, gaze: GazeDirection.FORWARD })
    ],
    [
        new Manoeuvre(6, { yaw: -45 }),
        new Manoeuvre(12, { yaw: 90 }),
        new Manoeuvre(6, { yaw: -45 })
    ],
    [
        new Manoeuvre(6, { forward: 24, right: 6 }),
        new Manoeuvre(6, { gaze: GazeDirection.RIGHT }),
        new Manoeuvre(2, { hold: true }),
        new Manoeuvre(6, { back: 24, left: 6, gaze: GazeDirection.FORWARD }),
        new Manoeuvre(2, { hold: true })
    ],
    [
        new Manoeuvre(6, { forward: 24, down: 6 }),
        new Manoeuvre(6, { gaze: GazeDirection.UP }),
        new Manoeuvre(2, { hold: true }),
        new Manoeuvre(6, { back: 24, up: 6, gaze: GazeDirection.FORWARD }),
        new Manoeuvre(2, { hold: true })
    ],
    [
        new Manoeuvre(6, { right: 2, forward: 6, pitch: 2, roll: 10, gaze: GazeDirection.angles(7) }),
        new Manoeuvre(1, { hold: true }),
        new Manoeuvre(6, { right: 2, forward: 6, pitch: 2, roll: 10, gaze: GazeDirection.angles(11) }),
        new Manoeuvre(1, { hold: true }),
        new Manoeuvre(6, { right: 2, forward: 6, pitch: 2, roll: 10, gaze: GazeDirection.angles(15) }),
        new Manoeuvre(1, { hold: true }),
        new Manoeuvre(6, { right: 2, forward: 6, pitch: 2, roll: 10, gaze: GazeDirection.angles(20) }),
        new Manoeuvre(1, { hold: true }),
        new Manoeuvre(6, { left: 8, back: 24, pitch: -8, roll: -40, gaze: GazeDirection.FORWARD }),
        new Manoeuvre(3, { back: 12 }), 
        new Manoeuvre(6, { forward: 12, roll: 180 }),
        new Manoeuvre(12, { roll: 180 })
    ]
];
