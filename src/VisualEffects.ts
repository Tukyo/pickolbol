/* 
═════════════════╗
| Visual Effects
═════════════════╝
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
> Processes VFX and atmosphere for the game.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/

import { CANVAS, DUST, LEAF, TIME, WEATHER } from "./Config";
import { PostEffects, Curve, SpriteSheet, Resource, Particle, Contestant, Vec2 } from "./Defs";
import { contestants } from "./Game";
import { visualPreferences } from "./Options";
import { ease, randomNumber, randomVector } from "./Utils";

export const particles: Particle[] = [];
export const dustParticles: Particle[] = [];
const vfx = new Map<string, Record<string, number>>();

// #region • ── Visual Effects ── •
const VISUAL_EFFECTS: Record<string, {
    effects: {
        effect: keyof PostEffects | "timeScale";
        changes: Partial<Record<string, number>>;
        duration: number; // total: fadeIn + hold + fadeOut
        blend: number;    // fade in/out ms
        curve: Curve;
    }[];
}> = {
    PerfectHit: {
        effects: [
            {
                effect: "bloom",
                changes: {
                    intensity: 0.125,
                    threshold: 100
                },
                duration: 850,
                blend: 300,
                curve: "out"
            },
            {
                effect: "motionBlur",
                changes: {
                    intensity: 0.05
                },
                duration: 600,
                blend: 200,
                curve: "sine"
            },
            {
                effect: "colorCorrection",
                changes: {
                    brightness: 1.15,
                    saturation: 1.05
                },
                duration: 800,
                blend: 200,
                curve: "sine"
            },
            {
                effect: "timeScale",
                changes: {
                    timeScale: 0.5
                },
                duration: 500,
                blend: 100,
                curve: "sine"
            }
        ]
    }
};
export function triggerVisual(triggerName: string): void {
    const definition = VISUAL_EFFECTS[triggerName];
    if (!definition) return;

    for (const entry of definition.effects) {
        const { effect, changes, duration, blend, curve } = entry;

        // Grab correct group from either visualPreferences or gamePreferences
        let group: any;
        if (effect === "timeScale") {
            group = TIME;
        } else {
            group = visualPreferences.effects[effect];
        }

        if (!group || typeof changes !== "object") continue;

        if (!vfx.has(effect)) {
            vfx.set(effect, {});
        }

        const memory = vfx.get(effect)!;
        const keys = Object.keys(changes);
        const targets: Record<string, number> = {};
        const originals: Record<string, number> = {};

        // Save original + define targets
        for (const key of keys) {
            if (!(key in memory)) {
                memory[key] = group[key];
            }

            originals[key] = memory[key];
            targets[key] = changes[key]!;
        }

        // ───── Fade In ─────
        const fadeInStart = performance.now();
        const holdDuration = Math.max(duration - 2 * blend, 0);
        const fadeOutStart = fadeInStart + blend + holdDuration;

        function fadeInStep() {
            const now = performance.now();
            const t = Math.min((now - fadeInStart) / blend, 1);
            const eased = ease(t, curve);

            for (const key of keys) {
                const from = originals[key];
                const to = targets[key];
                group[key] = from + (to - from) * eased;
            }

            if (t < 1) requestAnimationFrame(fadeInStep);
        }

        requestAnimationFrame(fadeInStep);

        // ───── Fade Out ─────
        setTimeout(() => {
            function fadeOutStep() {
                const now = performance.now();
                const t = Math.min((now - fadeOutStart) / blend, 1);
                const eased = ease(t, curve);

                for (const key of keys) {
                    const from = targets[key];
                    const to = originals[key];
                    group[key] = from + (to - from) * eased;
                }

                if (t < 1) {
                    requestAnimationFrame(fadeOutStep);
                } else {
                    for (const key of keys) {
                        group[key] = originals[key];
                    }
                    vfx.delete(effect);
                }
            }

            requestAnimationFrame(fadeOutStep);
        }, blend + holdDuration);
    }
}
// #endregion ▲ Visual Effects ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Particles ── •
export function spawnParticle(position: Vec2, baseSprite: SpriteSheet) {
    const size = randomNumber(DUST.MIN_SIZE, DUST.MAX_SIZE);
    const rot = randomNumber(0, Math.PI * 2);
    const rotSpeed = randomNumber(DUST.MIN_ROT_SPEED, DUST.MAX_ROT_SPEED);
    const lifetime = randomNumber(DUST.MIN_LIFETIME, DUST.MAX_LIFETIME);
    const opacity = randomNumber(DUST.MIN_OPACITY, DUST.MAX_OPACITY);
    const now = performance.now();

    const spriteInstance: SpriteSheet = {
        image: baseSprite.image,
        frameInfo: {
            totalFrames: baseSprite.frameInfo.totalFrames,
            currentFrame: 0,
            frameRate: baseSprite.frameInfo.frameRate,
            frameSize: { ...baseSprite.frameInfo.frameSize },
            frameXY: { x: 0, y: 0 },
            lastFrameTime: now,
            loop: false
        }
    };

    dustParticles.push({
        pos: { x: position.x, y: position.y },
        vel: { x: 0, y: 0 },
        size,
        rot,
        rotSpeed,
        sprite: spriteInstance,
        lifetime,
        birthTime: now,
        initialSize: size,
        opacity
    });
}
export function updateParticles() {
    const now = performance.now();

    for (let i = dustParticles.length - 1; i >= 0; i--) {
        const p = dustParticles[i];

        const info = p.sprite.frameInfo;
        const duration = 1000 / info.frameRate;

        const shouldAnimate = now - info.lastFrameTime >= duration;
        const shouldExpire = p.lifetime !== undefined && p.birthTime !== undefined && now - p.birthTime >= p.lifetime;

        if (shouldAnimate) {
            info.currentFrame++;
            info.lastFrameTime = now;

            if (info.currentFrame >= info.totalFrames) {
                dustParticles.splice(i, 1);
                continue;
            }
        }

        if (shouldExpire) {
            dustParticles.splice(i, 1);
            continue;
        }

        p.rot += p.rotSpeed;
    }
}
// #endregion ▲ Visual Effects ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Weather ── •
export function generateWeather(resources: Partial<Record<string, Resource>>) {
    if (WEATHER.CURRENT_WEATHER !== "Leaves") return;

    const rawLeaf = resources["leaf"];
    if (!rawLeaf || !("frameInfo" in rawLeaf)) {
        console.warn("Leaf sprite not found or invalid");
        return;
    }
    const leafSprite = rawLeaf as SpriteSheet;

    const count = Math.floor(randomNumber(WEATHER.MIN_PARTICLES, WEATHER.MAX_PARTICLES));

    for (let i = 0; i < count; i++) {
        const spacing = WEATHER.SPACE_BETWEEN;
        const x = Math.random() * (CANVAS.WIDTH - spacing * 2) + spacing;
        const y = Math.random() * (CANVAS.HEIGHT - spacing * 2) + spacing;

        const randomSpeedScalar = WEATHER.RANDOM_START_SPEED / 100;
        const randomDirection = randomVector(); // normalized
        const speed = randomNumber(LEAF.MIN_SPEED, LEAF.MAX_SPEED) * randomSpeedScalar;

        const velocity = {
            x: randomDirection.x * speed,
            y: randomDirection.y * speed
        };

        const sizeFactor = randomNumber(WEATHER.START_SCALE_MIN, WEATHER.START_SCALE_MAX);
        const baseSize = randomNumber(LEAF.MIN_SIZE, LEAF.MAX_SIZE);
        const finalSize = baseSize * sizeFactor;

        const rotationRange = WEATHER.RANDOM_START_ROT;
        const rotation = rotationRange > 0 ? randomNumber(0, rotationRange) : 0;

        const rotSpeed = randomNumber(LEAF.MIN_ROT_SPEED, LEAF.MAX_ROT_SPEED);

        const spriteInstance = {
            ...leafSprite,
            frameInfo: {
                ...leafSprite.frameInfo,
                currentFrame: Math.floor(randomNumber(0, leafSprite.frameInfo.totalFrames))
            }
        };

        particles.push({
            pos: { x, y },
            vel: velocity,
            size: finalSize,
            rot: rotation,
            rotSpeed: rotSpeed,
            sprite: spriteInstance
        });
    }
}
export function updateWeather() {
    brushLeaves(contestants);

    for (const leaf of particles) {

        // Apply velocity
        leaf.pos.x += leaf.vel.x;
        leaf.pos.y += leaf.vel.y;

        // Apply friction
        leaf.vel.x *= 1 - LEAF.FRICTION;
        leaf.vel.y *= 1 - LEAF.FRICTION;

        if (Math.abs(leaf.vel.x) < LEAF.MOVEMENT_THRESHOLD) leaf.vel.x = 0;
        if (Math.abs(leaf.vel.y) < LEAF.MOVEMENT_THRESHOLD) leaf.vel.y = 0;

        const movementSpeed = Math.hypot(leaf.vel.x, leaf.vel.y);
        if (movementSpeed > 0.01) {
            const randomFactor = (Math.random() - 0.5) * 0.02; // ~[-0.01, 0.01]
            const speedFactor = movementSpeed * 0.0015;        // scale movement into radians
            leaf.rot += randomFactor + speedFactor;
        }
    }
}
function brushLeaves(contestants: Contestant[]) {
    for (const contestant of contestants) {
        const cx = contestant.transform.x + contestant.scale.x / 2;
        const cy = contestant.transform.y + contestant.scale.y / 2;
        const cv = contestant.physics.velocity;

        for (const leaf of particles) {
            const dx = leaf.pos.x - cx;
            const dy = leaf.pos.y - cy;
            const dist = Math.hypot(dx, dy);
            const radius = leaf.size * LEAF.BRUSH_RADIUS_MULTIPLIER;

            if (dist < radius) {
                // Apply brushing force based on contestant velocity + randomness
                leaf.vel.x += (cv.x * LEAF.BRUSH_FORCE) + (Math.random() - 0.5) * LEAF.BRUSH_RANDOMNESS;
                leaf.vel.y += (cv.y * LEAF.BRUSH_FORCE) + (Math.random() - 0.5) * LEAF.BRUSH_RANDOMNESS;

                // Optional: Apply rotational brushing too
                leaf.rotSpeed += ((Math.random() - 0.5) * 0.05);
            }
        }
    }
}
// #endregion ▲ Weather ▲