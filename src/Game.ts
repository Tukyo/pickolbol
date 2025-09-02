/* 
═══════╗
| GAME
═══════╝
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
> Logic for managing game state, contestants, and ball physics.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/

import { triggerSound } from './Audio';
import { CANVAS, CONTESTANT, BALL, PADDLE, COURT, AUDIO } from './Config';
import { customLog } from './Debug';
import { Contestant, Ball, PaddleOptions, RenderLayer, Court, Paddle, Vec2, CurrentLocation, SpriteSheet } from './Defs';
import { Resources } from './Sources';
import { getCenterOffset } from './Utils';
import { spawnParticle } from './VisualEffects';

const lastFootstepTime = new Map<string, number>();

// #region • ── Object Management ── •
export function initObjects() {
    court = createCourt();
    contestants = createContestants();
    ball = createBall();
}
export function getDynamicObjects() { // Storing all dynamic objects for external use uniformly
    return [ball, ...contestants];
}
// #endregion ▲ Object Management ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Court Management ── •
export let court: Court;
export function createCourt(): Court {
    const centerOffset = getCenterOffset();
    return {
        renderLayer: RenderLayer.Static,

        centerY: centerOffset.y + COURT.HEIGHT / 2,
        courtWidth: COURT.WIDTH,

        kitchenZone: {
            name: "kitchen",
            transform: {
                x: centerOffset.x,
                y: centerOffset.y + COURT.HEIGHT / 2 - COURT.KITCHEN_HEIGHT
            },
            scale: {
                x: COURT.WIDTH,
                y: COURT.KITCHEN_HEIGHT * 2
            }
        },

        serveBoxes: [
            {
                name: "topLeft",
                transform: { x: centerOffset.x, y: centerOffset.y },
                scale: { x: COURT.WIDTH / 2, y: COURT.SERVE_AREA_HEIGHT }
            },
            {
                name: "topRight",
                transform: { x: centerOffset.x + COURT.WIDTH / 2, y: centerOffset.y },
                scale: { x: COURT.WIDTH / 2, y: COURT.SERVE_AREA_HEIGHT }
            },
            {
                name: "bottomLeft",
                transform: { x: centerOffset.x, y: centerOffset.y + COURT.HEIGHT - COURT.SERVE_AREA_HEIGHT },
                scale: { x: COURT.WIDTH / 2, y: COURT.SERVE_AREA_HEIGHT }
            },
            {
                name: "bottomRight",
                transform: { x: centerOffset.x + COURT.WIDTH / 2, y: centerOffset.y + COURT.HEIGHT - COURT.SERVE_AREA_HEIGHT },
                scale: { x: COURT.WIDTH / 2, y: COURT.SERVE_AREA_HEIGHT }
            }
        ],

        servePositions: [
            {
                name: "topLeftServe",
                transform: {
                    x: centerOffset.x,
                    y: 0 // start at top of canvas
                },
                scale: {
                    x: COURT.WIDTH / 2,
                    y: centerOffset.y // height from 0 to court start
                }
            },
            {
                name: "topRightServe",
                transform: {
                    x: centerOffset.x + COURT.WIDTH / 2,
                    y: 0
                },
                scale: {
                    x: COURT.WIDTH / 2,
                    y: centerOffset.y
                }
            },
            {
                name: "bottomLeftServe",
                transform: {
                    x: centerOffset.x,
                    y: centerOffset.y + COURT.HEIGHT // start at bottom of court
                },
                scale: {
                    x: COURT.WIDTH / 2,
                    y: CANVAS.HEIGHT - (centerOffset.y + COURT.HEIGHT) // fill to canvas bottom
                }
            },
            {
                name: "bottomRightServe",
                transform: {
                    x: centerOffset.x + COURT.WIDTH / 2,
                    y: centerOffset.y + COURT.HEIGHT
                },
                scale: {
                    x: COURT.WIDTH / 2,
                    y: CANVAS.HEIGHT - (centerOffset.y + COURT.HEIGHT)
                }
            }
        ],

        centerLine: {
            startPos: { x: centerOffset.x + COURT.WIDTH / 2, y: centerOffset.y },
            endPos: { x: centerOffset.x + COURT.WIDTH / 2, y: centerOffset.y + COURT.HEIGHT }
        },

        midLine: {
            startPos: { x: centerOffset.x, y: centerOffset.y + COURT.HEIGHT / 2 },
            endPos: { x: centerOffset.x + COURT.WIDTH, y: centerOffset.y + COURT.HEIGHT / 2 }
        }
    }
};
// #endregion ▲ Court Management ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Contestant Management ── •
export let contestants: Contestant[];
export function createContestants(): Contestant[] {
    const { servePositions } = court;

    const playerZone = servePositions.find(p => p.name === "bottomRightServe")!;
    const botZone = servePositions.find(p => p.name === "topLeftServe")!;

    return [
        {
            renderLayer: RenderLayer.Dynamic,
            id: "player",
            transform: {
                x: playerZone.transform.x + playerZone.scale.x / 2 - CONTESTANT.WIDTH / 2,
                y: playerZone.transform.y + playerZone.scale.y / 2 - CONTESTANT.HEIGHT / 2,
                z: 0
            },
            scale: { x: CONTESTANT.WIDTH, y: CONTESTANT.HEIGHT },
            physics: {
                velocity: { x: 0, y: 0, z: 0 },
                acceleration: CONTESTANT.ACCELERATION,
                friction: CONTESTANT.FRICTION,
                maxSpeed: CONTESTANT.MAX_SPEED
            },
            paddleRotation: 0,
            lastSwingTime: 0
        },
        {
            renderLayer: RenderLayer.Dynamic,
            id: "bot",
            transform: {
                x: botZone.transform.x + botZone.scale.x / 2 - CONTESTANT.WIDTH / 2,
                y: botZone.transform.y + botZone.scale.y / 2 - CONTESTANT.HEIGHT / 2,
                z: 0
            },
            scale: { x: CONTESTANT.WIDTH, y: CONTESTANT.HEIGHT },
            physics: {
                velocity: { x: 0, y: 0, z: 0 },
                acceleration: CONTESTANT.ACCELERATION,
                friction: CONTESTANT.FRICTION,
                maxSpeed: CONTESTANT.MAX_SPEED
            },
            paddleRotation: 0,
            lastSwingTime: 0
        }
    ];
}
export function getPlayer() { return contestants.find(c => c.id === "player")!; }
export function getBot() { return contestants.find(c => c.id === "bot")!; }
export function footstep(contestant: Contestant, currentLocation: CurrentLocation) {
    if (!currentLocation.isMoving || currentLocation.speed < AUDIO.FOOTSTEPS.MIN_SPEED_THRESHOLD) {
        return; // No footsteps when not moving or moving too slowly
    }

    const now = performance.now();
    const lastStep = lastFootstepTime.get(contestant.id) || 0;

    // Adjust step interval based on speed (faster = more frequent steps)
    const speedMultiplier = Math.max(0.5, currentLocation.normalizedSpeed);
    const adjustedInterval = AUDIO.FOOTSTEPS.STEP_INTERVAL_MS / speedMultiplier;

    if (now - lastStep >= adjustedInterval) {
        const px = contestant.transform.x + contestant.scale.x / 2;
        const py = contestant.transform.y + contestant.scale.y / 2;
        const volume = AUDIO.FOOTSTEPS.MIN_VOLUME +
            (currentLocation.normalizedSpeed * (AUDIO.FOOTSTEPS.MAX_VOLUME - AUDIO.FOOTSTEPS.MIN_VOLUME));

        triggerSound("footstep", currentLocation.surface, volume);
        spawnParticle({ x: px, y: py }, Resources["smoke"] as SpriteSheet);

        lastFootstepTime.set(contestant.id, now);

        customLog({
            message: `${contestant.id} footstep on ${currentLocation.surface} at volume ${volume.toFixed(2)}`,
            type: "info",
            source: "Audio.ts",
            loud: true
        });
    }
}
// #endregion ▲ Contestant Management ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Ball Management ── •
export let ball: Ball;
export function createBall(): Ball {
    const centerOffset = getCenterOffset();

    return {
        renderLayer: RenderLayer.Dynamic,
        transform: {
            x: centerOffset.x + COURT.WIDTH / 2,
            y: centerOffset.y + COURT.HEIGHT / 2,
            z: 0
        },
        physics: {
            velocity: {
                x: BALL.BASE_SPEED * (Math.random() > 0.5 ? 1 : -1),
                y: BALL.BASE_SPEED * (Math.random() > 0.5 ? 1 : -1),
                z: 5 + Math.random() * 3
            },
            acceleration: BALL.ACCELERATION,
            friction: BALL.FRICTION,
            maxSpeed: BALL.BASE_SPEED
        },
        radius: BALL.RADIUS,
        color: "#fff",
        ballState: {
            currentState: "inBounds",
            lastTouch: {
                source: null,
                time: 0
            },
            location: null,
            bounceHistory: []
        }
    };
}
export function resetBall() { ball = createBall(); }
// #endregion ▲ Ball Management ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Paddle Management ── •
export function getPaddle(options: PaddleOptions): Paddle | undefined {
    const { contestant, offset } = options;
    if (!contestant.isSwinging) return;

    const angle = contestant.paddleRotation;

    // Create pivot point at contestant's center
    const centerX = contestant.transform.x + contestant.scale.x / 2;
    const centerY = contestant.transform.y + contestant.scale.y / 2;
    const rootX = centerX + Math.cos(angle) * offset;
    const rootY = centerY + Math.sin(angle) * offset;

    const paddedLength = PADDLE.LENGTH + PADDLE.Y_PADDING * 2;
    const paddedWidth = PADDLE.WIDTH + PADDLE.X_PADDING * 2;

    const paddedDx = Math.cos(angle) * paddedLength;
    const paddedDy = Math.sin(angle) * paddedLength;

    const paddedPerpX = -Math.sin(angle) * (paddedWidth / 2);
    const paddedPerpY = Math.cos(angle) * (paddedWidth / 2);

    const paddedRootX = rootX - Math.cos(angle) * PADDLE.Y_PADDING;
    const paddedRootY = rootY - Math.sin(angle) * PADDLE.Y_PADDING;

    const corners: [Vec2, Vec2, Vec2, Vec2] = [
        { x: paddedRootX + paddedPerpX, y: paddedRootY + paddedPerpY }, // Top Left
        { x: paddedRootX - paddedPerpX, y: paddedRootY - paddedPerpY }, // Bottom Left
        { x: paddedRootX + paddedDx - paddedPerpX, y: paddedRootY + paddedDy - paddedPerpY }, // Bottom Right
        { x: paddedRootX + paddedDx + paddedPerpX, y: paddedRootY + paddedDy + paddedPerpY }  // Top Right
    ];

    const center: Vec2 = {
        x: (corners[0].x + corners[2].x) / 2,
        y: (corners[0].y + corners[2].y) / 2
    };

    return { corners, center };
}
// #endregion ▲ Paddle Management ▲