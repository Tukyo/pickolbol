/* 
══════════╗
| UPDATE
══════════╝
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
> Called when requestAnimationFrame is triggered; responsible for the core game loop.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/

import { CANVAS, WORLD, BALL, PADDLE, COURT, AUDIO, CONTESTANT } from './Config';
import { contestants, getPlayer, getBot, ball, getPaddle, resetBall, court, footstep } from './Game';
import { customLog, debugRay3D } from './Debug';
import { controls } from './Options';
import { Vec2, BallState, Contestant, Ray3D, Raycast3D, Vec3, Court, CourtZone, Curve } from './Defs';
import { determinePosition, ease, getCenterOffset, rotate } from './Utils';
import { triggerSound } from './Audio';
import { botMovementRally } from './Bot';
import { triggerVisual, updateParticles, updateWeather } from './VisualEffects';

// #region • ── Update ── •
/**
 * Handles all game updates - called from loop() when requestAnimationFrame is triggered.
 * Responsible for player and bot movement, paddle logic, and ball physics.
 */
export function update(ctx: CanvasRenderingContext2D) {
    if (!ctx) { throw new Error("CanvasRenderingContext2D is required for update function"); }

    const player = getPlayer();
    const bot = getBot();

    playerMovement(player);
    updatePaddleRotation(player);
    paddleHandler(ctx, player, true);

    botMovementRally(bot);
    updatePaddleRotation(bot);
    paddleHandler(ctx, bot, false);

    ballMovement();

    updateWeather();
    updateParticles();
}
// #endregion ▲ Update ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Player ── •
/**
 * Handles the player's movement and paddle logic.
 * The player can move with arrow keys and swing their paddle.
 */
function playerMovement(player: Contestant) {
    const p = player.physics;

    const accelX = controls.move.x * p.acceleration;
    const accelY = controls.move.y * p.acceleration;

    const proposedVX = p.velocity.x + accelX;
    const proposedVY = p.velocity.y + accelY;

    const netTop = CANVAS.HEIGHT / 1.75;
    const netBottom = CANVAS.HEIGHT / 2.25 + COURT.NET_WIDTH;
    const netLeft = court.kitchenZone.transform.x;
    const netRight = netLeft + court.kitchenZone.scale.x;

    const nextX = player.transform.x + proposedVX;
    const nextY = player.transform.y + proposedVY;
    const nextRight = nextX + player.scale.x;
    const nextBottom = nextY + player.scale.y;

    const xOverlap = nextRight > netLeft && nextX < netRight;
    const yOverlap = nextBottom > netTop && nextY < netBottom;

    let finalVX = proposedVX;
    let finalVY = proposedVY;

    if (xOverlap && player.transform.y + player.scale.y > netTop && player.transform.y < netBottom) {
        finalVX = 0;
    }
    if (yOverlap && player.transform.x + player.scale.x > netLeft && player.transform.x < netRight) {
        finalVY = 0;
    }

    // Apply movement
    player.transform.x += finalVX;
    player.transform.y += finalVY;

    // Save velocity for next frame and apply friction
    p.velocity.x = finalVX * (1 - p.friction);
    p.velocity.y = finalVY * (1 - p.friction);

    // Clamp to bounds
    player.transform.x = Math.max(-player.scale.x + CONTESTANT.EDGE_BUFFER, Math.min(CANVAS.WIDTH - CONTESTANT.EDGE_BUFFER, player.transform.x));
    player.transform.y = Math.max(-player.scale.y + CONTESTANT.EDGE_BUFFER, Math.min(CANVAS.HEIGHT - CONTESTANT.EDGE_BUFFER, player.transform.y));

    const positionInfo = determinePosition(player);
    footstep(player, positionInfo);

    const now = performance.now();
    const swingBufferElapsed = !player.lastSwingTime || now - player.lastSwingTime > PADDLE.SWING_BUFFER_MS;

    // Swing logic — triggered by SPACE (" ")
    if (swingBufferElapsed && controls.swing && !player.isSwinging) {
        const current = player.paddleRotation;
        const left = PADDLE.LEFT_POS * (Math.PI / 180);
        const right = PADDLE.RIGHT_POS * (Math.PI / 180);

        const deltaToLeft = Math.abs(current - left);
        const deltaToRight = Math.abs(current - right);

        const target = deltaToLeft < deltaToRight ? right : left; // Swing to opposite
        const delta = target - current;

        if (Math.abs(delta) > 0.05) {
            player.isSwinging = true;
            player.lastSwingTime = performance.now();
            player.swingTarget = target;
            triggerSound("swing");

            customLog({
                message: `Player swinging paddle to ${target.toFixed(2)} radians (Δ = ${delta.toFixed(2)})`,
                loud: false,
                type: "info",
                source: "update.ts"
            });
        }
    }

    customLog({
        message: `Player Position: (${player.transform.x.toFixed(2)}, ${player.transform.y.toFixed(2)})`,
        loud: true,
        type: "info",
        source: "update.ts"
    });
}
// #endregion ▲ Player ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Paddle ── •
/**
 * Updates the paddle rotation based on contestant input.
 */
function updatePaddleRotation(contestant: Contestant) {
    const isPlayer = contestant.id === "player";

    const angleDegLeft = isPlayer ? PADDLE.LEFT_POS : -PADDLE.LEFT_POS;
    const angleDegRight = isPlayer ? PADDLE.RIGHT_POS : -PADDLE.RIGHT_POS;
    const angleRadLeft = angleDegLeft * (Math.PI / 180);
    const angleRadRight = angleDegRight * (Math.PI / 180);

    if (contestant.isSwinging && contestant.swingTarget != null) {
        const delta = contestant.swingTarget - contestant.paddleRotation;
        contestant.paddleRotation += delta * (PADDLE.LERP_SPEED * PADDLE.SWING_SPEED);

        // End swing when close enough
        if (Math.abs(delta) < 0.01) {
            contestant.paddleRotation = contestant.swingTarget;
            contestant.isSwinging = false;
            contestant.swingTarget = undefined;
            contestant.lastSwingTime = performance.now();
        }
        return;
    }

    const bufferElapsed = !contestant.lastSwingTime || performance.now() - contestant.lastSwingTime > PADDLE.SWING_BUFFER_MS;

    if (isPlayer) {
        if (bufferElapsed) {
            if (controls.hand.x < 0) {
                contestant.paddleRotation = rotate(contestant.paddleRotation, angleRadLeft, PADDLE.LERP_SPEED);
            } else if (controls.hand.x > 0) {
                contestant.paddleRotation = rotate(contestant.paddleRotation, angleRadRight, PADDLE.LERP_SPEED);
            }
        }
    } else {
        if (bufferElapsed) {
            const targetRad = ball.transform.x < contestant.transform.x + contestant.scale.x / 2
                ? angleRadLeft
                : angleRadRight;

            contestant.paddleRotation = rotate(contestant.paddleRotation, targetRad, PADDLE.LERP_SPEED);
        }
    }
}
/**
 * Handles paddle collision with the ball.
 */
function paddleHandler(
    ctx: CanvasRenderingContext2D,
    contestant: typeof contestants[number],
    isPlayer: boolean
) {
    const now = performance.now();
    const lastHitTime = ball.ballState.lastTouch.time ?? 0;
    if (now - lastHitTime < BALL.COLLISION_BUFFER_MS) return;

    // Assign these exactly like this for mutation
    let adjustedCourtInfluence = PADDLE.COURT_INFLUENCE;
    let adjustedReturnBoost = PADDLE.RETURN_BOOST;

    const paddle = getPaddle({
        ctx,
        contestant,
        offset: PADDLE.OFFSET
    });
    if (!paddle) return;

    if (ball.transform.z < PADDLE.VERTICAL_BOTTOM || ball.transform.z > PADDLE.VERTICAL_TOP) return;
    if (!ballCheck(paddle.corners)) return;

    const incomingSpeed = Math.hypot(ball.physics.velocity.x, ball.physics.velocity.y);
    const returnSpeed = Math.max(BALL.BASE_SPEED, incomingSpeed * PADDLE.SPEED_RETENTION);

    const ballPos = {
        x: ball.transform.x,
        y: ball.transform.y - ball.transform.z
    };

    const distanceFromCenter = Math.hypot(ballPos.x - paddle.center.x, ballPos.y - paddle.center.y);
    const maxDistance = Math.hypot(PADDLE.LENGTH / 2, PADDLE.WIDTH / 2);
    const normalizedDistance = Math.min(distanceFromCenter / maxDistance, 1);

    const easedDistance = ease(normalizedDistance, PADDLE.HIT_CURVE as Curve, PADDLE.HIT_FORGIVENESS);

    // Quality of hit from center (used for boost + visual)
    const hitQualityT = 1 - easedDistance;
    const isPerfectHit = hitQualityT >= PADDLE.PERFECT_HIT_THRESHOLD;
    if (isPerfectHit) triggerVisual("PerfectHit");

    // Update values BEFORE using them
    adjustedCourtInfluence = isPerfectHit
        ? PADDLE.COURT_INFLUENCE + PADDLE.PERFECT_HIT_ADJUSTMENT
        : PADDLE.COURT_INFLUENCE;

    adjustedReturnBoost = isPerfectHit
        ? PADDLE.RETURN_BOOST + PADDLE.PERFECT_HIT_ADJUSTMENT
        : PADDLE.RETURN_BOOST;

    // Now calculate hit quality using adjustedReturnBoost
    const hitQualityMultiplier = adjustedReturnBoost -
        easedDistance * (adjustedReturnBoost - PADDLE.RETURN_PENALTY);

    const swingMultiplier = contestant.isSwinging ? 1 : 1.0;
    let finalSpeed = returnSpeed * swingMultiplier * hitQualityMultiplier;

    // ───── Determine swing intent ─────
    let directionX = 0;
    let directionY = isPlayer ? -1 : 1;

    let baseSwingDirection = 0;
    if (isPlayer) {
        baseSwingDirection = controls.hand.x < 0 ? -1 : controls.hand.x > 0 ? 1 : 0;
    } else {
        const ballRelativeToBot = ball.transform.x - (contestant.transform.x + contestant.scale.x / 2);
        baseSwingDirection = ballRelativeToBot < 0 ? 1 : -1;
    }

    directionX = baseSwingDirection * PADDLE.ANGLE_INFLUENCE;

    // ───── Horizontal movement influence ─────
    const movementDir = Math.sign(contestant.physics.velocity.x);
    const movementInfluence = movementDir * PADDLE.HORIZONTAL_INFLUENCE;
    directionX = directionX * (1 - PADDLE.HORIZONTAL_INFLUENCE) + movementInfluence;

    // ───── Forward/backward speed bonus ─────
    const returnVector = { x: directionX, y: directionY };
    const returnMag = Math.hypot(returnVector.x, returnVector.y) || 1;
    const normReturn = { x: returnVector.x / returnMag, y: returnVector.y / returnMag };

    const moveDot = contestant.physics.velocity.x * normReturn.x + contestant.physics.velocity.y * normReturn.y;
    if (moveDot > 0) {
        finalSpeed *= 1 + PADDLE.VERTICAL_INFLUENCE;
    }

    // ───── Court directional bias (pulls ball toward center) ─────
    const courtCenterX = CANVAS.WIDTH / 2;
    const contestantCenterX = contestant.transform.x + contestant.scale.x / 2;
    const courtBiasDir = Math.sign(courtCenterX - contestantCenterX);
    directionX = directionX * (1 - adjustedCourtInfluence) + courtBiasDir * adjustedCourtInfluence;

    // ───── Court distance power bonus (edge hits = stronger) ─────
    const courtOffsetRatio = Math.abs(contestantCenterX - courtCenterX) / (CANVAS.HEIGHT / 2);
    finalSpeed *= 1 + courtOffsetRatio * adjustedCourtInfluence;

    // ───── Final randomness applied to angle ─────
    const randomVariation = (Math.random() - 0.5) * PADDLE.RANDOMNESS;
    directionX += randomVariation;

    customLog({
        message: `${contestant.id} swing: ${baseSwingDirection === -1 ? 'LEFT' : baseSwingDirection === 1 ? 'RIGHT' : 'CENTER'}, final directionX: ${directionX.toFixed(2)}, hit quality: ${hitQualityMultiplier.toFixed(2)}`,
        type: "info",
        source: "paddle"
    });

    const magnitude = Math.hypot(directionX, directionY);
    ball.physics.velocity.x = (directionX / magnitude) * finalSpeed;
    ball.physics.velocity.y = (directionY / magnitude) * finalSpeed;

    // ───── Vertical pop / lift ─────
    // The more centered the hit (higher hitQualityMultiplier), the lower the vertical base.
    const verticalRange = PADDLE.MAX_VOLLEY - PADDLE.MIN_VOLLEY;
    const invertedT = 1 - Math.max(0, Math.min(1, hitQualityT)); // clamp and invert
    const verticalBase = PADDLE.MIN_VOLLEY + verticalRange * invertedT;

    const swingVerticalBonus = contestant.isSwinging ? 0.3 : 0;
    const speedVerticalBonus = Math.min(0.4, incomingSpeed * 0.05);
    ball.physics.velocity.z = verticalBase + swingVerticalBonus + speedVerticalBonus;

    // ───── Reposition ball just outside paddle ─────
    ball.transform.y = isPlayer
        ? Math.min(...paddle.corners.map(p => p.y)) - ball.radius
        : Math.max(...paddle.corners.map(p => p.y)) + ball.radius;

    ball.ballState.lastTouch.source = contestant;
    ball.ballState.lastTouch.time = now;
    triggerSound("ball_hit", "paddle");

    customLog({
        message: `Ball hit! Speed: ${finalSpeed.toFixed(1)}, Direction: (${ball.physics.velocity.x.toFixed(1)}, ${ball.physics.velocity.y.toFixed(1)})`,
        type: "info",
        source: "update.ts"
    });
}
// #endregion ▲ Paddle ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Ball ── •
/**
 * Handles the ball movement and physics.
 */
function ballMovement() {
    // Apply air drag from the world
    ball.physics.velocity.x *= WORLD.AIR_FRICTION;
    ball.physics.velocity.y *= WORLD.AIR_FRICTION;
    ball.physics.velocity.z *= WORLD.AIR_FRICTION;

    // Apply ball's own friction
    ball.physics.velocity.x *= (1 - ball.physics.friction);
    ball.physics.velocity.y *= (1 - ball.physics.friction);
    ball.physics.velocity.z *= (1 - ball.physics.friction);

    // Apply acceleration
    if (ball.physics.acceleration !== 1) {
        ball.physics.velocity.x *= ball.physics.acceleration;
        ball.physics.velocity.y *= ball.physics.acceleration;
    }

    // Move Ball
    ball.transform.x += ball.physics.velocity.x;
    ball.transform.y += ball.physics.velocity.y;
    const previousY = ball.transform.y - ball.physics.velocity.y;


    // Apply gravity
    ball.physics.velocity.z += WORLD.GRAVITY;
    ball.transform.z += ball.physics.velocity.z;

    const offset = getCenterOffset();

    const netY = CANVAS.HEIGHT / 1.85;
    const ballCenterX = ball.transform.x;
    const ballHeightZ = ball.transform.z;

    // Debug line (court is drawn starting at offset.x horizontally)
    debugRay3D( // TODO: Move to debug.ts
        { x: offset.x, y: netY, z: COURT.NET_VERTICAL },
        { x: offset.x + COURT.WIDTH, y: netY, z: COURT.NET_VERTICAL },
        "red",
        2
    );

    const crossedNet = (
        (previousY > netY && ball.transform.y <= netY) || // top → bottom
        (previousY < netY && ball.transform.y >= netY)    // bottom → top
    );

    const netHit = (
        ballCenterX >= offset.x &&
        ballCenterX <= offset.x + COURT.WIDTH &&
        crossedNet &&
        ballHeightZ < COURT.NET_VERTICAL
    );

    if (netHit) {
        ball.physics.velocity.y *= -WORLD.BOUNCE * 0.5; // bounce backward with dampening
        ball.physics.velocity.z *= 0.5; // optional vertical dampening
        ball.transform.y = netY + 1; // prevent re-trigger

        customLog({
            message: `Ball hit net.`,
            type: "info",
            source: "update.ts"
        });
    }

    // Ground bounce
    if (ball.transform.z < 0) {
        ball.transform.z = 0;
        ball.physics.velocity.z *= -WORLD.BOUNCE;

        const bouncePos: Vec2 = { x: ball.transform.x, y: ball.transform.y };
        const currentPosition = ball.ballState.location; // CourtZone | null

        ball.ballState.bounceHistory.push({
            pos: bouncePos,
            time: performance.now(),
            location: currentPosition
        });

        // Bounce
        const lastBy = ball.ballState.lastTouch.source;
        let bouncesSinceTouch = 0;
        if (lastBy) {
            for (let i = ball.ballState.bounceHistory.length - 1; i >= 0; i--) {
                const bounce = ball.ballState.bounceHistory[i];

                const ballPosition = determinePosition(ball);

                if (ballPosition.speed >= AUDIO.IMPACTS.MIN_SPEED) {

                    const volume = AUDIO.IMPACTS.MIN_VOLUME +
                        (ballPosition.normalizedSpeed * (AUDIO.IMPACTS.MAX_VOLUME - AUDIO.IMPACTS.MIN_VOLUME));

                    triggerSound("ball_hit", ballPosition.surface, volume);
                }

                const bounceSide = determineSideFromPosition(bounce.location, court);
                bouncesSinceTouch++;
                break;
            }
        }

        customLog({
            message: `Ball bounced at (${bouncePos.x.toFixed(2)}, ${bouncePos.y.toFixed(2)}), zone: ${currentPosition?.name ?? "out-of-bounds"}`,
            type: "info",
            source: "update.ts"
        });

        if (bouncesSinceTouch >= 2) {
            customLog({
                message: `Resetting ball after 2 bounces by ${lastBy?.id ?? "unknown"}`,
                type: "info",
                source: "update.ts"
            });
            resetBall();
            return;
        }
    }

    // Out-of-bounds check (left, right, top, bottom)
    if (
        ball.transform.x - ball.radius < 0 ||
        ball.transform.x + ball.radius > CANVAS.WIDTH ||
        ball.transform.y < 0 ||
        ball.transform.y > CANVAS.HEIGHT
    ) {
        customLog({
            message: `Ball out of bounds. Resetting.`,
            type: "info",
            source: "update.ts"
        });
        resetBall();
        return;
    }

    // Continue processing ball state
    drawBallRaycast();
    ball.ballState = computeBallState();
}
function determineSideFromPosition(position: CourtZone | null, court: Court): "player" | "bot" {
    if (!position) return "player"; // Default for out of bounds
    // Compare position to midLine to determine which side
    return position.transform.y < court.midLine.startPos.y ? "player" : "bot";
}
function ballCheck(corners: { x: number, y: number }[]): boolean {
    const [bl, br, tr] = corners;

    // OBB side vectors
    const edge1 = { x: br.x - bl.x, y: br.y - bl.y };
    const edge2 = { x: tr.x - br.x, y: tr.y - br.y }; ``

    // Axis lengths
    const axis1Len = Math.hypot(edge1.x, edge1.y);
    const axis2Len = Math.hypot(edge2.x, edge2.y);

    // Normalized axes
    const axis1 = { x: edge1.x / axis1Len, y: edge1.y / axis1Len };
    const axis2 = { x: edge2.x / axis2Len, y: edge2.y / axis2Len };

    const r = getBallCollisionRadius(ball.radius);

    // Use correct Y (vertical offset applied)
    const cx = ball.transform.x;
    const cy = ball.transform.y - ball.transform.z;

    // Vector from bottom-left to ball
    const dx = cx - bl.x;
    const dy = cy - bl.y;

    // Project onto axes
    const proj1 = dx * axis1.x + dy * axis1.y;
    const proj2 = dx * axis2.x + dy * axis2.y;

    return (
        proj1 >= -r && proj1 <= axis1Len + r &&
        proj2 >= -r && proj2 <= axis2Len + r
    );
}
export function getBallCollisionRadius(baseRadius: number): number {
    const velocity = Math.hypot(ball.physics.velocity.x, ball.physics.velocity.y);
    return Math.max(PADDLE.COLLISION_THRESHOLD, baseRadius + velocity * PADDLE.COLLISION_RANGE_MULTIPLIER);
}
function computeBallState(): BallState {
    // Determine which zone the ball is currently in
    const location = determineCurrentZone(ball.transform, court);

    let currentState: "inBounds" | "inKitchen" | "fault";

    // Check if last bounce was out of bounds
    const lastBounce = ball.ballState.bounceHistory[ball.ballState.bounceHistory.length - 1];
    if (lastBounce && !lastBounce.location) {
        currentState = "fault"; // Last bounce was out of bounds
    } else if (location === court.kitchenZone) {
        currentState = "inKitchen";
    } else {
        currentState = "inBounds";
    }

    const ballState: BallState = {
        currentState,
        lastTouch: {
            source: ball.ballState.lastTouch.source,
            time: ball.ballState.lastTouch.time
        },
        location,
        bounceHistory: [...ball.ballState.bounceHistory],
    };

    // console.log(`Ball State: Position(${ball.transform.x.toFixed(2)}, ${ball.transform.y.toFixed(2)}, ${ball.transform.z.toFixed(2)}) | Zone: ${location?.name ?? "out-of-bounds"} | CurrentState: ${ballState.currentState} | Last Touch: ${ballState.lastTouch.source?.id} | Last Bounce: ${lastBounce?.location?.name ?? "none"} `);

    //    customLog({ 
    //        message: `Ball State: Position(${ball.transform.x.toFixed(2)}, ${ball.transform.y.toFixed(2)}, ${ball.transform.z.toFixed(2)}) | Zone: ${location?.name ?? "out-of-bounds"} | Bounces: ${ballState.bouncesSinceTouch} | Last Touch: ${ballState.lastTouch.source?.id ?? "none"}`, 
    //        loud: true, 
    //        type: "info", 
    //        source: "update.ts" 
    //    });

    return ballState;
}
function determineCurrentZone(transform: Vec3, court: Court): CourtZone | null {
    // Kitchen zone
    if (checkZone(transform, court.kitchenZone)) {
        return court.kitchenZone;
    }
    // Serve boxes
    for (const zone of court.serveBoxes) {
        if (checkZone(transform, zone)) {
            return zone;
        }
    }
    // Serve positions
    for (const zone of court.servePositions) {
        if (checkZone(transform, zone)) {
            return zone;
        }
    }
    // Out of bounds
    return null;
}
function checkZone(point: Vec3, zone: CourtZone): boolean {
    return point.x >= zone.transform.x &&
        point.x <= zone.transform.x + zone.scale.x &&
        point.y >= zone.transform.y &&
        point.y <= zone.transform.y + zone.scale.y;
}
export function drawBallRaycast(): Raycast3D | null {
    const vx = ball.physics.velocity.x;
    const vy = ball.physics.velocity.y;
    const vz = ball.physics.velocity.z;
    const speed = Math.hypot(vx, vy, vz);
    if (speed === 0) return null;

    const dir: Vec3 = { x: vx / speed, y: vy / speed, z: vz / speed };
    const horizonFrames = 10;
    const distance = ball.radius + speed * horizonFrames;

    const ray: Ray3D = {
        origin: { x: ball.transform.x, y: ball.transform.y, z: ball.transform.z },
        direction: dir,
        distance
    };

    const cast: Raycast3D = {
        start: ray.origin,
        end: {
            x: ray.origin.x + ray.direction.x * ray.distance,
            y: ray.origin.y + ray.direction.y * ray.distance,
            z: ray.origin.z + ray.direction.z * ray.distance
        },
        ray
    };
    debugRay3D(cast.start, cast.end, "cyan", 2);
    return cast;
}
// #endregion ▲ Ball ▲