/* 
══════════╗
| Utility
══════════╝
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
> All reusable utility functions are in this script.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/

import { CANVAS, COURT, TIME } from "./Config";
import { Ball, Contestant, CurrentLocation, Curve, Ray2D, Raycast2D, SpriteSheet, Vec2, Velocity2D } from "./Defs";


// #region • ── General Utility ── •
export function retry(
    conditionFn: () => boolean | Promise<boolean>,
    retryInterval: number,
    retryTimeout: number
): Promise<void> {
    return new Promise((resolve, reject) => {
        const startTime = performance.now();

        const check = async () => {
            try {
                const result = await conditionFn();
                if (result) {
                    resolve();
                } else if (performance.now() - startTime < retryTimeout) {
                    setTimeout(check, retryInterval);
                } else {
                    reject(new Error("Retry timeout exceeded"));
                }
            } catch (err) {
                reject(err);
            }
        };

        check();
    });
}
// #endregion ▲ ── General Utility ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Window Utility ── •
// Tracks window interaction. Some code requires the user to
// interact with the page before it can run. This suppresses
// error messages and null references.
export let userInteracted = false;
function markInteraction() {
    userInteracted = true;
    window.removeEventListener("click", markInteraction);
    window.removeEventListener("keydown", markInteraction);
}
window.addEventListener("click", markInteraction);
window.addEventListener("keydown", markInteraction);
// #endregion ▲ ── Window Utility ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── File Utility ── •
export function merge<T>(target: T, source: Partial<T>): T {
    for (const key in source) {
        const sourceValue = source[key];
        const targetValue = target[key];

        if (
            sourceValue &&
            typeof sourceValue === "object" &&
            !Array.isArray(sourceValue) &&
            targetValue &&
            typeof targetValue === "object"
        ) {
            merge(targetValue, sourceValue);
        } else {
            (target as any)[key] = sourceValue;
        }
    }

    return target;
}
// #endregion ▲ ── File Utility ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Math Utility ── • 
export function clamp(value: number, min: number, max: number): number {
    if (value < min) return min;
    if (value > max) return max;
    return value;
}
export function ease(t: number, type: Curve = "inOut", power: number = 2): number {
    t = Math.max(0, Math.min(1, t));

    switch (type) {
        case "linear": return t;
        case "in": return Math.pow(t, power);
        case "out": return 1 - Math.pow(1 - t, power);
        case "inOut":
            return t < 0.5
                ? 0.5 * Math.pow(t * 2, power)
                : 1 - 0.5 * Math.pow(2 * (1 - t), power);
        case "sine": return 1 - Math.cos((t * Math.PI) / 2);
        case "exponential": return t === 0 ? 0 : Math.pow(2, 10 * (t - 1));
        case "quad": return t * t;
        case "quart": return t * t * t * t;
        case "back": {
            const c1 = 1.70158;
            const c3 = c1 + 1;
            return c3 * t * t * t - c1 * t * t;
        }
        case "bounce":
            if (t < 1 / 2.75) return 7.5625 * t * t;
            else if (t < 2 / 2.75) return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
            else if (t < 2.5 / 2.75) return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
            else return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
        default: return t;
    }
}
// Random
export function randomNumber(min: number, max: number): number {
    return Math.random() * (max - min) + min;
}
export function randomVector(): { x: number, y: number } {
    const angle = Math.random() * Math.PI * 2;
    return {
        x: Math.cos(angle),
        y: Math.sin(angle)
    };
}
//
// #endregion ▲ ── Math Utility ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Time Utility ── • 
export function getLocalTimestamp(): string {
    const now = new Date();
    return now.toLocaleString(undefined, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    }).replace(",", "");
}
export function setTimeScale(scale: number) {
    if (scale < 0) throw new Error("Time scale must be >= 0");
    TIME.timeScale = scale;
}
export function getTimeScale(): number {
    return TIME.timeScale;
}
// #endregion ▲ ── Time Utility ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Transform Utility ── •
/**
 * Smoothly rotates a value from its current position to a target position.
 */
export function rotate(current: number, target: number, speed: number): number { return current + (target - current) * speed; }
/**
 * Used to position rendered elements and logic relative to the center of the canvas.
 */
export function getCenterOffset() {
    return {
        x: (CANVAS.WIDTH - COURT.WIDTH) / 2,
        y: (CANVAS.HEIGHT - COURT.HEIGHT) / 2
    };
}
export function determinePosition(entity: Contestant | Ball): CurrentLocation {
    const centerOffset = getCenterOffset();

    // Get entity center point
    let centerX: number;
    let centerY: number;

    if ('scale' in entity) {
        // Contestant - has scale property
        centerX = entity.transform.x + entity.scale.x / 2;
        centerY = entity.transform.y + entity.scale.y / 2;
    } else {
        // Ball - position is already center point
        centerX = entity.transform.x;
        centerY = entity.transform.y;
    }

    // Full court bounds (the actual playable court area)
    const courtLeft = centerOffset.x;
    const courtRight = centerOffset.x + COURT.WIDTH;
    const courtTop = centerOffset.y;
    const courtBottom = centerOffset.y + COURT.HEIGHT;

    const isInCourt = (
        centerX >= courtLeft &&
        centerX <= courtRight &&
        centerY >= courtTop &&
        centerY <= courtBottom
    );

    // Calculate movement (contestants have physics, ball has physics)
    const speed = Math.hypot(entity.physics.velocity.x, entity.physics.velocity.y);
    const isMoving = speed > 0.5;
    const normalizedSpeed = Math.min(speed / entity.physics.maxSpeed, 1);

    return {
        surface: isInCourt ? "court" : "grass",
        isMoving,
        speed,
        normalizedSpeed
    };
}
// #endregion ▲ ── Transform Utility ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Raycast Utility ── •
export function castRay(ray: Ray2D): Raycast2D {
    const normalizedDirection: Vec2 = {
        x: ray.direction.x,
        y: ray.direction.y
    };

    const magnitude: number = Math.sqrt(
        normalizedDirection.x * normalizedDirection.x +
        normalizedDirection.y * normalizedDirection.y
    );

    if (magnitude === 0) throw new Error("Direction vector cannot be zero.");

    normalizedDirection.x /= magnitude;
    normalizedDirection.y /= magnitude;

    const end: Vec2 = {
        x: ray.origin.x + normalizedDirection.x * ray.distance,
        y: ray.origin.y + normalizedDirection.y * ray.distance
    };

    const normalizedRay: Ray2D = {
        origin: { ...ray.origin },
        direction: normalizedDirection,
        distance: ray.distance
    };

    return {
        start: { ...ray.origin },
        end,
        ray: normalizedRay
    };
}
// #endregion ▲ ── Raycast Utility ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Spritesheet Utility ── •
/**
 * Parses the spritesheet from the determined naming convention for the file.
 */
function parseSpriteSheet(filename: string): { framesX: number, framesY: number, frameSize: Vec2 } | null {
    // Supports: name_10x10_512x512.png
    const regex = /^(.+?)_(\d+)x(\d+)_((\d+)x(\d+))\./;
    const match = filename.match(regex);

    if (!match) return null;

    const framesX = parseInt(match[2], 10);
    const framesY = parseInt(match[3], 10);
    const frameSizeX = parseInt(match[5], 10);
    const frameSizeY = parseInt(match[6], 10);

    return {
        framesX,
        framesY,
        frameSize: { x: frameSizeX, y: frameSizeY }
    };
}
/**
 * Creates the actual spritesheet object for rendering purposes.
 */
export function createSpriteSheet(image: HTMLImageElement, filename: string, frameRate: number = 12): SpriteSheet {
    const spriteInfo = parseSpriteSheet(filename);
    if (!spriteInfo) {
        throw new Error(`Invalid sprite sheet filename format: ${filename}`);
    }

    const { framesX, framesY, frameSize } = spriteInfo;

    return {
        image,
        frameInfo: {
            totalFrames: framesX * framesY,
            currentFrame: 0,
            frameRate: frameRate,
            frameSize,
            frameXY: { x: 0, y: 0 },
            lastFrameTime: performance.now(),
            loop: true
        }
    };
}
/**
 * Animates the spritesheet object using the frames and spritesheet information.
 */
export function animateSpriteSheet(spriteSheet: SpriteSheet, overrideRate?: number): void {
    const now = performance.now();
    const { frameInfo } = spriteSheet;
    const rate = Math.max(1, overrideRate ?? frameInfo.frameRate); // ensure >= 1
    const frameDuration = 1000 / rate;

    if (now - frameInfo.lastFrameTime >= frameDuration) {
        frameInfo.currentFrame++;
        if (frameInfo.currentFrame >= frameInfo.totalFrames) {
            frameInfo.currentFrame = frameInfo.loop ? 0 : frameInfo.totalFrames - 1;
        }
        frameInfo.lastFrameTime = now;
    }
}
/**
 * Animates the spritesheet by the speed of the object it is rendered for.
 */
export function getFrameBySpeed(speedInfo: Velocity2D, resource: SpriteSheet) {
    const spriteSheet = resource as SpriteSheet;

    const velocity2D = Math.hypot(speedInfo.direction.x, speedInfo.direction.y);
    const speedFactor = Math.min(velocity2D / speedInfo.velocity, 1);

    if (velocity2D === 0) {
        // Don't animate at all — freeze on current frame
    } else {
        const animRate = spriteSheet.frameInfo.frameRate * speedFactor;
        animateSpriteSheet(spriteSheet, animRate);
    }

    const { frameInfo } = spriteSheet;
    const framesPerRow = spriteSheet.image.width / frameInfo.frameSize.x;
    const sx = (frameInfo.currentFrame % framesPerRow) * frameInfo.frameSize.x;
    const sy = Math.floor(frameInfo.currentFrame / framesPerRow) * frameInfo.frameSize.y;

    return {
        sx, sy, frameInfo, spriteSheet
    };
}
/**
 * Plays all frames in a spritesheet once, over the lifetime of the sprite.
 */
export function spriteSheetOneShot(spriteSheet: SpriteSheet): boolean {
    const now = performance.now();
    const frameInfo = spriteSheet.frameInfo;
    const frameDuration = 1000 / frameInfo.frameRate;

    // Loop until we catch up
    while (now - frameInfo.lastFrameTime >= frameDuration) {
        frameInfo.currentFrame++;
        frameInfo.lastFrameTime += frameDuration;

        if (frameInfo.currentFrame >= frameInfo.totalFrames) {
            return true;
        }
    }

    return false;
}
// #endregion ▲ ── Spritesheet Utility ── ▲