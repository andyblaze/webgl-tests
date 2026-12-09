
class StutterLerp {
    constructor({
        from,
        to,
        duration = 3,
        lerp = null,
        minSpeed = 0,
        maxSpeed = 2.5,
        correctionStrength = 2.0
    }) {
        this.from = from;
        this.to = to;
        this.duration = Math.max(0.001, duration);

        this.lerp = lerp || StutterLerp.defaultLerp;

        this.minSpeed = minSpeed;
        this.maxSpeed = maxSpeed;
        this.correctionStrength = correctionStrength;

        // Motion state
        this.elapsed = 0;
        this.progress = 0;
        this.speed = 1;
        this.targetSpeed = 1;

        this.finished = false;

        // Duration determines behavioural complexity
        this.complexity = this.getComplexity(duration);

        // Behaviour state
        this.decisionTimer = 0;
        this.pauseChance = 0.25;
        this.acceleration = 3;
    }

    static defaultLerp(a, b, t) {
        if (typeof a === "number" && typeof b === "number") {
            return a + (b - a) * t;
        }

        if (Array.isArray(a) && Array.isArray(b)) {
            return a.map((v, i) =>
                v + (b[i] - v) * t
            );
        }

        throw new Error(
            "Provide a custom lerp function for this value type."
        );
    }

    random(min, max) {
        return min + Math.random() * (max - min);
    }

    getComplexity(duration) {
        const t = Math.max(0, Math.min(1, (duration - 2) / 8));
        return t * t * (3 - 2 * t);
    }

    updateBehaviour(dt) {
        if (this.complexity <= 0) {
            this.targetSpeed = 1;
            return;
        }

        this.decisionTimer -= dt;

        if (this.decisionTimer > 0) return;

        // Longer movements allow more behavioural variation
        const minInterval = this.random(0.4, 0.8);
        const maxInterval = this.random(1.0, 2.5);

        this.decisionTimer = this.random(
            minInterval,
            maxInterval
        ) / Math.max(0.35, this.complexity);

        // Occasionally pause
        if (Math.random() < this.pauseChance * this.complexity) {
            this.targetSpeed = 0;
            return;
        }

        // Choose a new speed intention
        this.targetSpeed = this.random(
            this.minSpeed,
            this.maxSpeed
        );
    }

    updateVelocity(dt) {
        const difference = this.targetSpeed - this.speed;

        const change = this.acceleration * dt;

        this.speed += Math.sign(difference) *
            Math.min(Math.abs(difference), change);
    }

    updateTiming(dt) {
        const remainingTime = this.duration - this.elapsed;
        const remainingDistance = 1 - this.progress;

        if (remainingTime <= 0) return;

        const expectedProgress = this.elapsed / this.duration;

        const timingError = expectedProgress - this.progress;

        // Gentle feedback correction
        const correction = timingError *
            this.correctionStrength;

        // Adjust desired speed, preserving autonomous behaviour
        this.speed = Math.max(
            0,
            this.speed + correction * dt
        );

        // Avoid allowing the system to become irrecoverably late.
        // This is a soft safety mechanism, not normal behaviour.
        const requiredAverageSpeed =
            remainingDistance / remainingTime;

        if (this.speed < requiredAverageSpeed * 0.5) {
            this.speed = Math.max(
                this.speed,
                requiredAverageSpeed * 0.5
            );
        }
    }

    update(dt) {
        if (this.finished) {
            return this.to;
        }

        if (dt <= 0) {
            return this.lerp(
                this.from,
                this.to,
                this.progress
            );
        }

        this.elapsed += dt;

        // Mandatory arrival
        if (this.elapsed >= this.duration) {
            this.progress = 1;
            this.finished = true;
            return this.to;
        }

        // Autonomous behaviour
        this.updateBehaviour(dt);

        // Evolve velocity
        this.updateVelocity(dt);

        // Timing feedback
        this.updateTiming(dt);

        // Advance interpolation progress
        this.progress +=
            (this.speed * dt) / this.duration;

        this.progress = Math.max(
            0,
            Math.min(1, this.progress)
        );

        return this.lerp(
            this.from,
            this.to,
            this.progress
        );
    }

    reset() {
        this.elapsed = 0;
        this.progress = 0;
        this.speed = 1;
        this.targetSpeed = 1;
        this.decisionTimer = 0;
        this.finished = false;
    }

    get value() {
        return this.lerp(
            this.from,
            this.to,
            this.progress
        );
    }
}

const motion = new StutterLerp({
    from: 0,
    to: 100,
    duration: 5
});

// Animation loop
const value = motion.update(deltaTime);