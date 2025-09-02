/*
════════════╗
| BOT
════════════╝
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
> Handles bot logic dependant on current state.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/

import { triggerSound } from "./Audio";
import { PADDLE, CANVAS, BOT, CONTESTANT } from "./Config";
import { customLog } from "./Debug";
import { BallPrediction, Contestant, DesiredPosition, SwingDecision, Vec2 } from "./Defs";
import { ball, court, getPlayer, footstep } from "./Game";
import { drawBallRaycast } from "./Update";
import { determinePosition } from "./Utils";

// #region • ── Movement States ── •
export function botMovementRally(bot: Contestant) {
    const prediction = calculateBallPrediction(ball, bot); // Analyze ball and predict

    // Determine where we want to be
    const desiredPosition = determineDesiredPosition(ball, bot, prediction);
    const targetVelocity = calculateVelocity(desiredPosition.position, bot, prediction);

    calculatePhysics(bot, targetVelocity); // Apply physics and movement

    // Handle audio and position info
    const positionInfo = determinePosition(bot);
    footstep(bot, positionInfo);

    // Check if we should swing
    const swingDecision = swingCheck(ball, bot, prediction);
    if (swingDecision.shouldSwing && swingDecision.targetRotation !== undefined) {
        executeSwing(bot, swingDecision.targetRotation);
    }

    customLog({
        message: `Bot: (${bot.transform.x.toFixed(1)}, ${bot.transform.y.toFixed(1)}) Speed: (${bot.physics.velocity.x.toFixed(1)}, ${bot.physics.velocity.y.toFixed(1)}) Target: (${desiredPosition.position.x.toFixed(1)}, ${desiredPosition.position.y.toFixed(1)}) Mode: ${desiredPosition.mode}`,
        loud: true,
        type: "info",
        source: "smooth_bot"
    });
}
// #endregion ▲ ── Movement States ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Ball Prediction ── •
export function calculateBallPrediction(ball: any, bot: Contestant): BallPrediction {
    // Calculate current paddle position
    const angle = bot.paddleRotation;
    const botCenterX = bot.transform.x + bot.scale.x / 2;
    const botCenterY = bot.transform.y + bot.scale.y / 2;
    const paddleCenterX = botCenterX + Math.cos(angle) * (PADDLE.OFFSET + PADDLE.LENGTH / 2);
    const paddleCenterY = botCenterY + Math.sin(angle) * (PADDLE.OFFSET + PADDLE.LENGTH / 2);

    // Ball state analysis
    const ballApproaching = ball.physics.velocity.y < 0;
    const ballSpeed = Math.sqrt(ball.physics.velocity.x ** 2 + ball.physics.velocity.y ** 2);

    // Smart prediction
    const lookAheadFrames = Math.min(25, Math.max(8, ballSpeed * 1.5));
    const predictedX = ball.transform.x + ball.physics.velocity.x * lookAheadFrames;
    const predictedY = ball.transform.y + ball.physics.velocity.y * lookAheadFrames;

    // Use raycast if available
    const cast = drawBallRaycast();
    const targetX = cast ? cast.end.x : predictedX;
    const targetY = cast ? cast.end.y - cast.end.z : predictedY;

    // Distance to ball
    const distanceToPaddle = Math.sqrt(
        (ball.transform.x - paddleCenterX) ** 2 +
        (ball.transform.y - paddleCenterY) ** 2
    );

    return {
        target: { x: targetX, y: targetY },
        isApproaching: ballApproaching,
        speed: ballSpeed,
        distanceToPaddle
    };
}
// #endregion ▲ ── Ball Prediction ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Desired Position ── •
function determineDesiredPosition(
    ball: any,
    bot: Contestant,
    prediction: BallPrediction
): DesiredPosition {
    const angle = bot.paddleRotation;
    const botCenterY = bot.transform.y + bot.scale.y / 2;
    const paddleCenterY = botCenterY + Math.sin(angle) * (PADDLE.OFFSET + PADDLE.LENGTH / 2);

    // Strategic court positions
    const OPTIMAL_CENTER_X = CANVAS.WIDTH / 2;
    const READY_POSITION_Y = BOT.BACK_LIMIT + BOT.WAIT_POSITION;

    if (prediction.isApproaching && prediction.distanceToPaddle < BOT.INTERCEPT_DISTANCE) {
        // INTERCEPT MODE
        let desiredX = prediction.target.x;
        let desiredY = Math.max(BOT.BACK_LIMIT, prediction.target.y - BOT.POSITIONAL_OFFSET); // TODO: What is the +20

        // Close range adjustments
        if (prediction.distanceToPaddle < BOT.CLOSE_RANGE_DISTANCE) {
            const verticalSeparation = ball.transform.y - paddleCenterY;
            if (verticalSeparation > BOT.VERTICAL_SEPARATION_MIN && paddleCenterY < BOT.FORWARD_LIMIT - BOT.FORWARD_BUFFER) {
                desiredY = paddleCenterY - BOT.VERTICAL_SEPARATION_MIN;
            }
        }

        return { position: { x: desiredX, y: desiredY }, mode: 'intercept' };

    } else if (!prediction.isApproaching) {
        // RETREAT MODE
        return {
            position: { x: OPTIMAL_CENTER_X, y: READY_POSITION_Y },
            mode: 'retreat'
        };

    } else {
        // TRACKING MODE
        return {
            position: { x: ball.transform.x, y: READY_POSITION_Y },
            mode: 'tracking'
        };
    }
}
// #endregion ▲ ── Desired Position ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Movement Calculations ── •
function calculateVelocity(
    desiredPos: { x: number; y: number },
    bot: Contestant,
    prediction: BallPrediction
): Vec2 {
    const angle = bot.paddleRotation;
    const botCenterX = bot.transform.x + bot.scale.x / 2;
    const botCenterY = bot.transform.y + bot.scale.y / 2;
    const paddleCenterX = botCenterX + Math.cos(angle) * (PADDLE.OFFSET + PADDLE.LENGTH / 2);
    const paddleCenterY = botCenterY + Math.sin(angle) * (PADDLE.OFFSET + PADDLE.LENGTH / 2);

    const deltaX = desiredPos.x - paddleCenterX;
    const deltaY = desiredPos.y - paddleCenterY;

    // Dynamic dead zones to prevent jittering
    const p = bot.physics;
    const isMovingX = Math.abs(p.velocity.x) > BOT.MOVEMENT_THRESHOLD;
    const isMovingY = Math.abs(p.velocity.y) > BOT.MOVEMENT_THRESHOLD;

    const deadZoneX = isMovingX ? BOT.DEAD_ZONE_MOVING : BOT.DEAD_ZONE_STILL;
    const deadZoneY = isMovingY ? BOT.DEAD_ZONE_MOVING : BOT.DEAD_ZONE_STILL;

    let targetVX = 0;
    let targetVY = 0;

    // Horizontal movement with anti-jitter
    if (Math.abs(deltaX) > deadZoneX) {
        const speedRatio = Math.min(1, Math.abs(deltaX) / BOT.DISTANCE_SCALE_FACTOR);
        const baseSpeed = p.maxSpeed * speedRatio;
        targetVX = deltaX > 0 ? baseSpeed : -baseSpeed;

        if (!prediction.isApproaching) {
            targetVX *= BOT.NON_APPROACHING_SPEED_X;
        }
    }

    // Vertical movement with anti-jitter
    if (Math.abs(deltaY) > deadZoneY) {
        const speedRatio = Math.min(1, Math.abs(deltaY) / BOT.DISTANCE_SCALE_FACTOR);
        const baseSpeed = p.maxSpeed * speedRatio;
        targetVY = deltaY > 0 ? baseSpeed : -baseSpeed;

        if (!prediction.isApproaching) {
            targetVY *= BOT.NON_APPROACHING_SPEED_Y;
        }
    }

    return { x: targetVX, y: targetVY };
}
function calculatePhysics(bot: Contestant, targetVelocity: Vec2): void {
    const p = bot.physics;
    const accel = p.acceleration;

    // Smooth velocity transitions for X
    if (Math.abs(targetVelocity.x) < BOT.TARGET_VELOCITY_THRESHOLD) {
        p.velocity.x *= BOT.DECELERATION_FACTOR;
        if (Math.abs(p.velocity.x) < BOT.VELOCITY_STOP_THRESHOLD) p.velocity.x = 0;
    } else {
        if (p.velocity.x < targetVelocity.x) {
            p.velocity.x += accel;
        } else if (p.velocity.x > targetVelocity.x) {
            p.velocity.x -= accel;
        }
    }

    // Smooth velocity transitions for Y
    if (Math.abs(targetVelocity.y) < BOT.TARGET_VELOCITY_THRESHOLD) {
        p.velocity.y *= BOT.DECELERATION_FACTOR;
        if (Math.abs(p.velocity.y) < BOT.VELOCITY_STOP_THRESHOLD) p.velocity.y = 0;
    } else {
        if (p.velocity.y < targetVelocity.y) {
            p.velocity.y += accel;
        } else if (p.velocity.y > targetVelocity.y) {
            p.velocity.y -= accel;
        }
    }

    // Speed clamping
    p.velocity.x = Math.max(-p.maxSpeed, Math.min(p.maxSpeed, p.velocity.x));
    p.velocity.y = Math.max(-p.maxSpeed, Math.min(p.maxSpeed, p.velocity.y));

    // Apply movement
    bot.transform.x += p.velocity.x;
    bot.transform.y += p.velocity.y;

    // Apply friction
    p.velocity.x *= (1 - p.friction);
    p.velocity.y *= (1 - p.friction);

    // Boundary enforcement
    bot.transform.x = Math.max(-bot.scale.x + CONTESTANT.EDGE_BUFFER, Math.min(CANVAS.WIDTH - CONTESTANT.EDGE_BUFFER, bot.transform.x));
    bot.transform.y = Math.max(BOT.BACK_LIMIT, Math.min(BOT.FORWARD_LIMIT - CONTESTANT.EDGE_BUFFER, bot.transform.y));
}
// #endregion ▲ ── Movement Calculations ── ▲s
//
/// ༺═────────────────────────────═༻
//
// #region • ── Swing ── •
function swingCheck(ball: any, bot: Contestant, prediction: BallPrediction): SwingDecision {
    const now = performance.now();
    const angle = bot.paddleRotation;
    const botCenterX = bot.transform.x + bot.scale.x / 2;
    const botCenterY = bot.transform.y + bot.scale.y / 2;
    const paddleCenterX = botCenterX + Math.cos(angle) * (PADDLE.OFFSET + PADDLE.LENGTH / 2);
    const paddleCenterY = botCenterY + Math.sin(angle) * (PADDLE.OFFSET + PADDLE.LENGTH / 2);

    // All existing conditions (unchanged)
    const swingBufferElapsed = !bot.lastSwingTime || now - bot.lastSwingTime > PADDLE.SWING_BUFFER_MS;
    const horizontalAlignment = Math.abs(ball.transform.x - paddleCenterX) < BOT.ALIGNMENT_THRESHOLD;
    const verticalDistance = Math.abs(ball.transform.y - paddleCenterY);
    const ballInRange = verticalDistance < BOT.BALL_THRESHOLD && verticalDistance > BOT.MIN_VERTICAL_HIT_DISTANCE;
    const ballInHeight = ball.transform.z >= PADDLE.VERTICAL_BOTTOM && ball.transform.z <= PADDLE.VERTICAL_TOP;
    const ballAboveBot = ball.transform.y > paddleCenterY;
    const inSwingDistance = prediction.distanceToPaddle < BOT.BALL_THRESHOLD * BOT.DISTANCE_MULTIPLIER;

    if (!prediction.isApproaching || !ballInRange || !ballAboveBot || !horizontalAlignment || 
        !ballInHeight || !swingBufferElapsed || bot.isSwinging || !inSwingDistance) {
        return { shouldSwing: false };
    }

    let targetX, targetY;
    
    // Always aim for player's side of court first
    const courtCenterX = court.centerLine.startPos.x;
    const playerSide = court.serveBoxes.filter(box => box.name.startsWith("bottom"));
    
    // Then choose left/right based on player position
    const player = getPlayer();
    const playerCenterX = player.transform.x + player.scale.x / 2;
    const playerOnLeft = playerCenterX < courtCenterX;
    
    const targetBox = playerOnLeft ? 
        playerSide.find(box => box.name === "bottomRight")! :
        playerSide.find(box => box.name === "bottomLeft")!;
    
    targetX = targetBox.transform.x + targetBox.scale.x / 2;
    targetY = targetBox.transform.y + targetBox.scale.y / 2;
    
    const dx = targetX - ball.transform.x;
    const dy = targetY - ball.transform.y;
    const targetRotation = Math.atan2(dy, dx);
    
    return { shouldSwing: true, targetRotation };
}
function executeSwing(bot: Contestant, targetRotation: number): void {
    const now = performance.now();

    bot.isSwinging = true;
    bot.lastSwingTime = now;
    bot.swingTarget = targetRotation;
    triggerSound("swing");

    const currentAngleDegrees = bot.paddleRotation * (180 / Math.PI);
    const paddleOnLeftSide = currentAngleDegrees > 0;

    customLog({
        message: `Swing! Paddle was at ${currentAngleDegrees.toFixed(1)}°, swinging to ${paddleOnLeftSide ? 'RIGHT' : 'LEFT'} side`,
        loud: false,
        type: "info",
        source: "smooth_bot"
    });
}
// #endregion ▲ ── Swing ── ▲