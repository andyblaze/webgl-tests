export default class StutterLerp {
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
        this.elapsed = 0;
        this.progress = 0;
        this.speed = 1;
        this.targetSpeed = 1;
        this.finished = false;
        this.complexity = this.getComplexity(duration);
        this.decisionTimer = 0;
        this.pauseChance = 0.25;
        this.acceleration = 3;
    }

    static defaultLerp(a, b, t) {
        if (typeof a === "number" && typeof b === "number") return a + (b - a) * t;

        if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => v + (b[i] - v) * t);

        if (a.isVector3 && b.isVector3) {
            return a.clone().lerp(b, t);
        }

        throw new Error("Provide a custom lerp function for this value type.");
    }
    random(min, max) { return min + Math.random() * (max - min); }
    getComplexity(duration) {
        const t = Math.max(0, Math.min(1, (duration - 2) / 8));
        return t * t * (3 - 2 * t);
    }
    updateBehaviour(dt) {
        if (this.complexity <= 0) { this.targetSpeed = 1; return; }
        this.decisionTimer -= dt;
        if (this.decisionTimer > 0) return;
        const minInterval = this.random(0.4, 0.8);
        const maxInterval = this.random(1.0, 2.5);
        this.decisionTimer = this.random(minInterval, maxInterval) / Math.max(0.35, this.complexity);
        if (Math.random() < this.pauseChance * this.complexity) { this.targetSpeed = 0; return; }
        this.targetSpeed = this.random(this.minSpeed, this.maxSpeed);
    }
    updateVelocity(dt) {
        const difference = this.targetSpeed - this.speed;
        const change = this.acceleration * dt;
        this.speed += Math.sign(difference) * Math.min(Math.abs(difference), change);
    }
    updateTiming(dt) {
        const remainingTime = this.duration - this.elapsed;
        const remainingDistance = 1 - this.progress;
        if (remainingTime <= 0) return;

        const expectedProgress = this.elapsed / this.duration;
        const timingError = expectedProgress - this.progress;

        // Gentle continuous feedback.
        const correction = timingError * this.correctionStrength;
        this.speed = Math.max(0, this.speed + correction * dt);

        // Convert the remaining progress-per-second into the speed multiplier
        // used by progress += (speed * dt) / duration.
        // The old code omitted "* this.duration", underestimating the
        // necessary catch-up speed by a factor equal to the duration.
        const requiredAverageSpeed =
            (remainingDistance * this.duration) / remainingTime;

        // Let small, intentional hesitations happen. Once we're meaningfully
        // behind schedule, maintain at least the pace needed to arrive evenly,
        // rather than leaving the correction until the final few frames.
        const behindTolerance = 0.025; // 2.5% of the interpolation
        if (timingError > behindTolerance) {
            this.speed = Math.max(this.speed, requiredAverageSpeed);
        }
    }
    update(dt) {
        if (this.finished) return this.to;
        if (dt <= 0) return this.lerp(this.from, this.to, this.progress);
        this.elapsed += dt;
        if (this.elapsed >= this.duration) {
            this.progress = 1;
            this.finished = true;
            return this.to;
        }
        this.updateBehaviour(dt);
        this.updateVelocity(dt);
        this.updateTiming(dt);
        this.progress += (this.speed * dt) / this.duration;
        this.progress = Math.max(0, Math.min(1, this.progress));
        return this.lerp(this.from, this.to, this.progress);
    }
    reset() {
        this.elapsed = 0; this.progress = 0; this.speed = 1;
        this.targetSpeed = 1; this.decisionTimer = 0; this.finished = false;
    }
    get value() { return this.lerp(this.from, this.to, this.progress); }
}
