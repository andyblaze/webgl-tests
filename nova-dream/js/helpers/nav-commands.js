import { Manoeuvre, GazeDirection } from "./nav-command-classes.js";

    /*[
        new Manoeuvre(5, { forward: 20, down: 2.4 }),
        new Manoeuvre(1, { enterOrbit: { rotations: 1, speed: 0.2 } })
    ],
    [
        new Manoeuvre(5, { hold: true }),
        new Manoeuvre(5, { moveto: new Vector3(0, 0, 24) })
        //new Manoeuvre(5, { back: 20 })
    ],
    [
        //new Manoeuvre(1, { leaveOrbit: true }),
        new Manoeuvre(5, { hold: true }),
        new Manoeuvre(5, { back: 20, up: 2.4, gaze: GazeDirection.FORWARD })
    ],*/


export const navigationCommands = [
    [
        new Manoeuvre(5, { forward: 20 }),
        new Manoeuvre(5, { yaw: 90 }),
        new Manoeuvre(5, { yaw: 90 }),
        new Manoeuvre(5, { yaw: 90 }),
        new Manoeuvre(5, { yaw: 90 }),
        new Manoeuvre(5, { back: 20 })
    ],
    [
        new Manoeuvre(5, { forward: 20, down: 1.8, left: 1.5 }),
        //new Manoeuvre(9, { hold: true }),
        new Manoeuvre(1, { enterOrbit: { angle: 321, rotations: 1, speed: 0.2 } }),
        new Manoeuvre(5, { back: 20, up: 1.8, right: 1.5, gaze: GazeDirection.FORWARD })

    ],
    [
        new Manoeuvre(5, { forward: 20, down: 2.4 }),
        new Manoeuvre(1, { enterOrbit: { angle: 0, rotations: 1, speed: 0.2 } }),
        new Manoeuvre(5, { back: 20, up: 2.4, gaze: GazeDirection.FORWARD })

    ],
    [
        new Manoeuvre(5, { forward: 20, right: 2.6 }),
        new Manoeuvre(1, { enterOrbit: { angle: 90, rotations: 1, speed: 0.2 } }),
        new Manoeuvre(5, { back: 20, left: 2.6, gaze: GazeDirection.FORWARD })
    ],
    [
        new Manoeuvre(5, { forward: 20, up: 2.4 }),
        new Manoeuvre(1, { enterOrbit: { angle: 180, rotations: 1, speed: 0.2 } }),
        new Manoeuvre(5, { back: 20, down: 2.4, gaze: GazeDirection.FORWARD })

    ],
    [
        new Manoeuvre(5, { forward: 20, left: 2.6 }),
        new Manoeuvre(1, { enterOrbit: { angle: 270, rotations: 1, speed: 0.2 } }),
        new Manoeuvre(5, { back: 20, right: 2.6, gaze: GazeDirection.FORWARD })
    ],
    [
        new Manoeuvre(6, { yaw: -45 }),
        new Manoeuvre(12, { yaw: 90 }),
        new Manoeuvre(6, { yaw: -45 })
    ],
    [
        new Manoeuvre(6, { forward: 24, left: 6 }),
        new Manoeuvre(6, { gaze: GazeDirection.RIGHT }),
        new Manoeuvre(2, { hold: true }),
        new Manoeuvre(6, { back: 24, right: 6, gaze: GazeDirection.FORWARD }),
        new Manoeuvre(2, { hold: true })
    ],
    [
        new Manoeuvre(6, { forward: 24, up: 6 }),
        new Manoeuvre(6, { gaze: GazeDirection.UP }),
        new Manoeuvre(2, { hold: true }),
        new Manoeuvre(6, { back: 24, down: 6, gaze: GazeDirection.FORWARD }),
        new Manoeuvre(2, { hold: true })
    ],
    [
        new Manoeuvre(6, { left: 2, forward: 6, pitch: 2, roll: 10, gaze: GazeDirection.angles(7) }),
        new Manoeuvre(1, { hold: true }),
        new Manoeuvre(6, { left: 2, forward: 6, pitch: 2, roll: 10, gaze: GazeDirection.angles(11) }),
        new Manoeuvre(1, { hold: true }),
        new Manoeuvre(6, { left: 2, forward: 6, pitch: 2, roll: 10, gaze: GazeDirection.angles(15) }),
        new Manoeuvre(1, { hold: true }),
        new Manoeuvre(6, { left: 2, forward: 6, pitch: 2, roll: 10, gaze: GazeDirection.angles(20) }),
        new Manoeuvre(1, { hold: true }),
        new Manoeuvre(6, { right: 8, back: 24, pitch: -8, roll: -40, gaze: GazeDirection.FORWARD }),
        new Manoeuvre(3, { back: 12 }), 
        new Manoeuvre(6, { forward: 12, roll: 180 }),
        new Manoeuvre(12, { roll: 180 })
    ]/*,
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
        new Manoeuvre(5, { gaze: GazeDirection.FORWARD }),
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
    ]*/
];

