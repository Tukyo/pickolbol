/* 
══════════╗
| RENDER
══════════╝
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
> Handles rendering of the game visuals.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/

import { CANVAS, BALL, BALL_VFX, PADDLE, COURT, PADDLE_VFX, TIME, CONTESTANT, BOT, LEAF, DUST } from './Config';
import { SpriteSheet, Vec2, Contestant, RenderInfo, PaddleSpriteFrame, RenderContext, Sprite, Resource, Velocity2D, Particle } from './Defs';
import { contestants, ball, getDynamicObjects } from './Game';
import { customLog, debugView } from './Debug';
import { Resources } from './Sources';
import { getCenterOffset, getFrameBySpeed } from './Utils';
import { visualPreferences } from './Options';
import { dustParticles, particles } from './VisualEffects';

const headRotations = new Map<any, number>();
const bodyRotations = new Map<any, number>();
const childRotations = new Map<Sprite, number>();

const childFollowSpeed = 0.5; // Speed that child limbs follow their parent
const minRotationDelta = 0.01; // Minumum change in rotation required to start rotating sprite

// #region • ── Entrypoint ── •
export function draw(renderContext: RenderContext) {
    if (!renderContext) throw new Error("RenderContext is required for graphics.");

    const renderInfo: RenderInfo = {
        renderContext,
        ball,
        contestants,
        resources: Resources
    };

    render(renderInfo);
}
// #endregion ▲ Entrypoint ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Central Render Function ── •
function render(info: RenderInfo) {
    const { renderContext } = info;

    renderContext.ctx.clearRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
    renderContext.renderer.clearRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
    renderContext.finalRenderer.clearRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
    if (!visualPreferences.effects.enabled || !visualPreferences.effects.motionBlur.enabled) {
        renderContext.dynamicRenderer.clearRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
    }

    if (renderContext.renderer && renderContext.renderer.canvas) {
        customLog({ message: `Renderer ready → renderContext.renderer.canvas.width + x  renderContext.renderer.canvas.height`, loud: true, type: "info", source: "Render.ts" });
    }

    // Render Static Layers
    renderBackground(info);
    renderCourt(info);
    particlePass(info);
    renderNet(info);

    dynamicPass(info);
    volumePass(info);
    composeLayers(info);

    colorCorrectionPass(info);
    bloomPass(info);
    chromaPass(info);
    vignettePass(info);

    renderDebug(info);
}
// #endregion ▲ Central Renderer ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Render: Background ── •
function renderBackground(info: RenderInfo) {
    const { renderContext, resources } = info;

    const grass = resources["grass"];
    if (grass instanceof HTMLImageElement) {
        renderContext.renderer.drawImage(
            grass,
            0, 0,
            CANVAS.WIDTH, CANVAS.HEIGHT
        );
    } else {
        renderContext.renderer.fillStyle = "#3e703e"; // fallback grass tone
        renderContext.renderer.fillRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
    }

    const grassOverlay = resources["grass_overlay"];
    if (grassOverlay instanceof HTMLImageElement) {
        renderContext.renderer.drawImage(
            grassOverlay,
            0, 0,
            CANVAS.WIDTH, CANVAS.HEIGHT
        );
    } else {
        return; // Don't draw overlay if not loaded
    }
}
// #endregion ▲ Render: Background ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Render: Court ── •
function renderCourt(info: RenderInfo) {
    const { renderContext, resources } = info;
    const centerOffset = getCenterOffset();

    const court = resources["court"];
    if (court instanceof HTMLImageElement) {
        renderContext.renderer.drawImage(
            court,
            centerOffset.x,
            centerOffset.y,
            COURT.WIDTH,
            COURT.HEIGHT
        );
    } else {
        renderContext.renderer.fillStyle = "#518c52";
        renderContext.renderer.fillRect(
            centerOffset.x,
            centerOffset.y,
            COURT.WIDTH,
            COURT.HEIGHT
        );
    }
}
function renderNet(info: RenderInfo) {
    const { renderContext, resources } = info;
    const centerOffset = getCenterOffset();

    const netY = centerOffset.y + COURT.HEIGHT / 2;

    const netShadow = resources["netshadow"];
    if (netShadow instanceof HTMLImageElement) {
        renderContext.renderer.drawImage(
            netShadow,
            centerOffset.x,
            netY,
            COURT.WIDTH,
            netShadow.height
        );
    }

    const net = resources["net"];
    if (net instanceof HTMLImageElement) {
        renderContext.renderer.drawImage(
            net,
            centerOffset.x,
            netY,
            COURT.WIDTH,
            net.height
        );
    }
}
// #endregion ▲ Render: Court ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Render: Contestants ── •
function renderContestants(info: RenderInfo) {
    const { renderContext, resources } = info;
    for (let contestant of contestants) {
        if (!contestant.parts) {
            contestant.parts = createContestantParts(resources as Record<string, HTMLImageElement>);
        }
        const origin = {
            x: contestant.transform.x + contestant.scale.x / 2,
            y: contestant.transform.y + contestant.scale.y / 2
        };
        for (const part of contestant.parts) {
            const isHead = part.sprite === resources["default_head"];
            let headRotation: number | undefined = undefined;
            if (isHead) {
                const dx = ball.transform.x - origin.x;
                const dy = ball.transform.y - origin.y;
                let targetRotation = Math.atan2(dy, dx) + Math.PI / 2;

                // Adjust head rotation for bot (since bot body is flipped 180)
                if (contestant.id === "bot") {
                    targetRotation -= Math.PI;
                }

                // Get current head rotation or initialize to 0
                const currentRotation = headRotations.get(contestant) || 0;

                // Calculate rotation difference
                let rotationDiff = targetRotation - currentRotation;

                // Normalize to [-PI, PI]
                while (rotationDiff > Math.PI) rotationDiff -= 2 * Math.PI;
                while (rotationDiff < -Math.PI) rotationDiff += 2 * Math.PI;

                // Limit to 45 degrees max change
                const maxRotation = Math.PI / 4;
                if (Math.abs(rotationDiff) > minRotationDelta) {
                    const clampedDiff = Math.max(-maxRotation, Math.min(maxRotation, rotationDiff));
                    const newRotation = currentRotation + clampedDiff * childFollowSpeed;
                    headRotations.set(contestant, Math.max(-maxRotation, Math.min(maxRotation, newRotation)));
                }
                headRotation = headRotations.get(contestant) ?? 0;
            }
            // Calculate body rotation based on movement
            const isBody = part.sprite === resources["default_body"]; //TODO: Update to get the current skin of the player
            if (isBody) {
                const velocityX = contestant.physics.velocity.x;
                let targetBodyRotation = 0;

                if (contestant.id === "bot") {
                    if (Math.abs(velocityX) > BOT.ROTATION_VELOCITY_THRESHOLD) {
                        targetBodyRotation = velocityX > 0 ? -Math.PI / 4 : Math.PI / 4;
                    }
                } else {
                    if (Math.abs(velocityX) > 0.1) {
                        targetBodyRotation = velocityX > 0 ? Math.PI / 4 : -Math.PI / 4;
                    }
                }

                const currentBodyRotation = bodyRotations.get(contestant) || 0;
                const bodyDelta = targetBodyRotation - currentBodyRotation;
                let newBodyRotation = currentBodyRotation;
                if (Math.abs(bodyDelta) > minRotationDelta) {
                    newBodyRotation = currentBodyRotation + bodyDelta * childFollowSpeed;
                    bodyRotations.set(contestant, newBodyRotation);
                }

                // Store in body's transform
                if (!part.transform) {
                    part.transform = {
                        position: { x: 0, y: 0 },
                        rotation: newBodyRotation,
                        scale: { x: 1, y: 1 }
                    };
                } else {
                    part.transform.rotation = newBodyRotation;
                }
            }
            // Rotate right arm to match paddle
            const isArmR = part.sprite === resources["default_arm_R"]; //TODO: Update to get the current skin of the player
            if (isArmR) {
                const isBot = contestant.id === "bot";
                const paddleRotation = contestant.paddleRotation;

                if (!part.transform) {
                    part.transform = {
                        position: { x: 0, y: 0 },
                        rotation: paddleRotation,
                        scale: { x: 1, y: 1 }
                    };
                } else {
                    if (isBot) {
                        const current = part.transform.rotation;
                        const delta = paddleRotation - current;

                        // Normalize [-PI, PI]
                        const angleDiff = ((delta + Math.PI) % (2 * Math.PI)) - Math.PI;

                        if (Math.abs(angleDiff) > BOT.ROTATION_VELOCITY_THRESHOLD) {
                            part.transform.rotation += angleDiff * childFollowSpeed;
                        }
                    } else {
                        part.transform.rotation = paddleRotation;
                    }
                }
            }
            drawContestantPart(renderContext.dynamicRenderer, part, origin, contestant, headRotation);
        }
    }
}
function createContestantParts(resources: Record<string, Resource>): Sprite[] { //TODO: Update to get the current skin of the player
    const body: Sprite = { sprite: resources["default_body"] as HTMLImageElement };
    const head: Sprite = { sprite: resources["default_head"] as HTMLImageElement, parent: body };
    const hat: Sprite = { sprite: resources["default_hat"] as HTMLImageElement, parent: head };
    const armL: Sprite = { sprite: resources["default_arm_L"] as HTMLImageElement, parent: body };
    const armR: Sprite = { sprite: resources["default_arm_R"] as HTMLImageElement, parent: body };

    return [armL, armR, body, head, hat];
}
function drawContestantPart(
    ctx: CanvasRenderingContext2D,
    part: Sprite,
    origin: Vec2,
    contestant: Contestant,
    overrideRotation?: number,
) {
    // Store the head rotation in the head sprite's transform
    if (overrideRotation !== undefined) {
        if (!part.transform) {
            part.transform = {
                position: { x: 0, y: 0 },
                rotation: overrideRotation,
                scale: { x: 1, y: 1 }
            };
        } else {
            part.transform.rotation = overrideRotation;
        }
    }

    let rotation = getInheritedRotation(part, 0);

    // Flip bot 180 degrees
    if (contestant?.id === "bot") {
        rotation += Math.PI;
    }

    ctx.save();
    ctx.translate(origin.x, origin.y);
    ctx.rotate(rotation);
    ctx.drawImage(
        part.sprite,
        -CONTESTANT.WIDTH / 2,
        -CONTESTANT.HEIGHT / 2,
        CONTESTANT.WIDTH,
        CONTESTANT.HEIGHT
    );
    ctx.restore();
}
function getInheritedRotation(sprite: Sprite, baseRotation: number): number {
    let rotation = baseRotation;

    // Add this sprite's own rotation if it has one
    if (sprite.transform?.rotation) {
        rotation += sprite.transform.rotation;
    }

    // Add parent rotations
    let current = sprite.parent;
    while (current) {
        if (current.transform?.rotation) {
            if (sprite.parent) {
                // This is a child - apply smoothing
                const currentChildRot = childRotations.get(sprite) || 0;
                const targetRot = current.transform.rotation;
                const newRot = currentChildRot + (targetRot - currentChildRot) * childFollowSpeed;
                childRotations.set(sprite, newRot);
                rotation += newRot;
            } else {
                rotation += current.transform.rotation;
            }
        }
        current = current.parent;
    }

    return rotation;
}
// #endregion ▲ Render: Contestants ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Render: Paddle ── •
const PADDLE_FRAMES: PaddleSpriteFrame[] = [
    { angleMin: -105, angleMax: -75, frameXY: { x: 0, y: 500 } },    // Frame 3: Player forward (-90°)
    { angleMin: -75, angleMax: -15, frameXY: { x: 0, y: 250 } },     // Frame 2: Between forward and horizontal
    { angleMin: -15, angleMax: 15, frameXY: { x: 0, y: 0 } },        // Frame 1: Horizontal (left/right)
    { angleMin: 15, angleMax: 75, frameXY: { x: 0, y: 250 } },       // Frame 2: Between horizontal and forward
    { angleMin: 75, angleMax: 105, frameXY: { x: 0, y: 500 } },      // Frame 3: Bot forward (90°)
    // Handle wrap-around cases
    { angleMin: 105, angleMax: Infinity, frameXY: { x: 0, y: 0 } },  // Back to horizontal
    { angleMin: -Infinity, angleMax: -105, frameXY: { x: 0, y: 0 } } // Back to horizontal
];
function renderAllPaddles(info: RenderInfo) {
    const { renderContext, contestants, resources } = info;

    for (const contestant of contestants) {
        renderPaddleShadow(info, contestant);
        renderPaddle({ renderContext, contestant, resources });
    }
}
function renderPaddle({
    renderContext,
    contestant,
    resources
}: {
    renderContext: RenderContext;
    contestant: Contestant;
    resources: Record<string, unknown>;
}): void {
    const resource = resources["paddle"];
    if (!resource || typeof resource !== "object" || !("frameInfo" in resource)) return;

    const spriteSheet = resource as SpriteSheet;
    const frameSize = spriteSheet.frameInfo.frameSize;

    const angle = contestant.paddleRotation;
    const angleDeg = angle * (180 / Math.PI);
    const frameXY = getPaddleFrame(angleDeg);

    const centerX = contestant.transform.x + contestant.scale.x / 2;
    const centerY = contestant.transform.y + contestant.scale.y / 2;

    // Get body rotation
    const bodyPart = contestant.parts?.find(part => part.sprite === resources["default_body"]);
    const bodyRotation = bodyPart?.transform?.rotation || 0;
    const adjustedBodyRotation = contestant.id === "bot" ? bodyRotation + Math.PI : bodyRotation;

    // Apply body rotation to paddle offset
    const rotatedOffsetX = Math.cos(adjustedBodyRotation) * PADDLE.OFFSET;
    const rotatedOffsetY = Math.sin(adjustedBodyRotation) * PADDLE.OFFSET;

    const rootX = centerX + Math.cos(angle) * rotatedOffsetX - Math.sin(angle) * rotatedOffsetY;
    const rootY = centerY + Math.sin(angle) * rotatedOffsetX + Math.cos(angle) * rotatedOffsetY;

    // Determine if we should flip vertically based on paddle position
    const shouldFlip = angleDeg < -15 || angleDeg > 165; // Left side positions
    const flipY = shouldFlip ? -1 : 1;

    renderContext.renderer.save();
    renderContext.renderer.translate(rootX, rootY);
    renderContext.renderer.rotate(angle + adjustedBodyRotation);
    renderContext.renderer.scale(PADDLE_VFX.SCALE.x, PADDLE_VFX.SCALE.y * flipY);
    renderContext.renderer.drawImage(
        spriteSheet.image,
        frameXY.x, frameXY.y,
        frameSize.x, frameSize.y,
        0, -PADDLE.WIDTH / 2,
        PADDLE.LENGTH, PADDLE.WIDTH
    );
    renderContext.renderer.restore();
}
function getPaddleFrame(paddleRotationDeg: number): Vec2 {
    for (const frame of PADDLE_FRAMES) {
        if (paddleRotationDeg >= frame.angleMin && paddleRotationDeg < frame.angleMax) {
            return frame.frameXY;
        }
    }
    return PADDLE_FRAMES[0].frameXY; // fallback
}
function renderPaddleShadow(info: RenderInfo, contestant: Contestant) {
    const { renderContext, resources } = info;

    const resource = resources["paddle"];
    if (!resource || typeof resource !== "object" || !("frameInfo" in resource)) return;

    const spriteSheet = resource as SpriteSheet;
    const frameSize = spriteSheet.frameInfo.frameSize;

    const angle = contestant.paddleRotation;
    const angleDeg = angle * (180 / Math.PI);
    const frameXY = getPaddleFrame(angleDeg);

    const centerX = contestant.transform.x + contestant.scale.x / 2;
    const centerY = contestant.transform.y + contestant.scale.y / 2;

    // Get body rotation
    const bodyPart = contestant.parts?.find(part => part.sprite === resources["default_body"]);
    const bodyRotation = bodyPart?.transform?.rotation || 0;
    const adjustedBodyRotation = contestant.id === "bot" ? bodyRotation + Math.PI : bodyRotation;

    // Apply body rotation to paddle offset
    const rotatedOffsetX = Math.cos(adjustedBodyRotation) * PADDLE.OFFSET;
    const rotatedOffsetY = Math.sin(adjustedBodyRotation) * PADDLE.OFFSET;

    const rootX = centerX + Math.cos(angle) * rotatedOffsetX - Math.sin(angle) * rotatedOffsetY;
    const rootY = centerY + Math.sin(angle) * rotatedOffsetX + Math.cos(angle) * rotatedOffsetY;

    renderContext.renderer.save();
    renderContext.renderer.translate(rootX + 3, rootY + 3); // Small shadow offset
    renderContext.renderer.rotate(angle + adjustedBodyRotation);
    renderContext.renderer.scale(PADDLE_VFX.SCALE.x, PADDLE_VFX.SCALE.y);

    // Apply shadow styling from PADDLE_VFX
    renderContext.renderer.globalAlpha = PADDLE_VFX.SHADOW_OPACITY;
    renderContext.renderer.filter = `blur(${PADDLE_VFX.SHADOW_FADE}px) brightness(0)`;

    renderContext.renderer.drawImage(
        spriteSheet.image,
        frameXY.x, frameXY.y,
        frameSize.x, frameSize.y,
        0, -PADDLE.WIDTH / 2,
        PADDLE.LENGTH, PADDLE.WIDTH
    );
    renderContext.renderer.restore();
}
// #endregion ▲ Render: Paddle ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Render: Ball ── •
function renderBallShadow(info: RenderInfo) {
    const { renderContext } = info;

    const clampedZ = Math.max(0, Math.min(ball.transform.z, BALL_VFX.MAX_HEIGHT));
    const t = 1 - clampedZ / BALL_VFX.MAX_HEIGHT;
    const shadowSize = BALL_VFX.SHADOW_FAR_SIZE + (BALL_VFX.SHADOW_CLOSE_SIZE - BALL_VFX.SHADOW_FAR_SIZE) * t;

    renderContext.renderer.save();
    renderContext.renderer.beginPath();
    renderContext.renderer.filter = `blur(${BALL_VFX.SHADOW_FADE}px)`;
    renderContext.renderer.globalAlpha = BALL_VFX.SHADOW_OPACITY;
    renderContext.renderer.fillStyle = BALL_VFX.SHADOW_COLOR;
    renderContext.renderer.ellipse(ball.transform.x, ball.transform.y + BALL_VFX.SHADOW_OFFSET, shadowSize, shadowSize / 3, 0, 0, Math.PI * 2);

    renderContext.renderer.fill();
    renderContext.renderer.restore();
}
function renderBall(info: RenderInfo) {
    const { renderContext, ball, resources } = info;

    const clampedZ = Math.max(0, Math.min(ball.transform.z, BALL_VFX.MAX_HEIGHT));
    const t = 1 - clampedZ / BALL_VFX.MAX_HEIGHT;
    const ballSize = BALL_VFX.BALL_CLOSE_SIZE + (BALL_VFX.BALL_FAR_SIZE - BALL_VFX.BALL_CLOSE_SIZE) * t;
    const ballY = ball.transform.y - ball.transform.z;

    const resource = resources["ball"] as SpriteSheet;

    if (
        typeof resource === "object" &&
        resource !== null &&
        "frameInfo" in resource
    ) {
        const speedInfo: Velocity2D = {
            direction: {
                x: ball.physics.velocity.x,
                y: ball.physics.velocity.y,
            },
            velocity: BALL.BASE_SPEED
        }
        const frameDetails = getFrameBySpeed(speedInfo, resource)

        renderContext.dynamicRenderer.drawImage(
            frameDetails.spriteSheet.image,
            frameDetails.sx, frameDetails.sy,
            frameDetails.frameInfo.frameSize.x, frameDetails.frameInfo.frameSize.y,
            ball.transform.x - ballSize / 2,
            ballY - ballSize / 2,
            ballSize, ballSize
        );
    } else {
        renderContext.dynamicRenderer.beginPath();
        renderContext.dynamicRenderer.fillStyle = ball.color;
        renderContext.dynamicRenderer.arc(ball.transform.x, ballY, ballSize, 0, Math.PI * 2);
        renderContext.dynamicRenderer.fill();
    }
}
// #endregion ▲ Render: Ball ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Render: Debug ── •
function renderDebug(info: RenderInfo) {
    const { renderContext } = info;

    debugView(renderContext.ctx);
}
// #endregion ▲ Render: Debug ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Render: Post Processing ── •
// ────────────────────────────────────────────────────────────────────> PASSES
function dynamicPass(info: RenderInfo) {
    const { renderContext } = info;

    const effectsEnabled = visualPreferences.effects.enabled;
    const motionBlur = visualPreferences.effects.motionBlur;

    if (effectsEnabled && motionBlur) { motionBlurPass(info); }

    renderContestants(info);
    renderAllPaddles(info);
    renderBallShadow(info);
    renderBall(info);

    renderContext.ctx.save();
    renderContext.ctx.drawImage(renderContext.dynamicRenderer.canvas, 0, 0);
    renderContext.ctx.restore();
}
function composeLayers(info: RenderInfo) {
    const { renderContext } = info;

    renderContext.ctx.save();
    renderContext.ctx.drawImage(renderContext.renderer.canvas, 0, 0);
    renderContext.ctx.drawImage(renderContext.dynamicRenderer.canvas, 0, 0);
    renderContext.ctx.drawImage(renderContext.finalRenderer.canvas, 0, 0);
    renderContext.ctx.restore();
}
// ────────────────────────────────────────────────────────────────────
//
// ────────────────────────────────────────────────────────────────────> BLOOM
function bloomPass(info: RenderInfo) {
    const bloom = visualPreferences.effects.bloom;
    const enabled = visualPreferences.effects.enabled && bloom.enabled;
    if (!enabled) return;

    const threshold = bloom.threshold;
    const intensity = bloom.intensity;
    const blurAmount = bloom.blurAmount;

    const { renderContext } = info;
    const srcCanvas = renderContext.renderer.canvas;
    const mainCtx = renderContext.ctx;

    const scale = 0.25;
    const smallW = Math.floor(CANVAS.WIDTH * scale);
    const smallH = Math.floor(CANVAS.HEIGHT * scale);

    // Step 1: Draw downscaled source image to temp canvas
    const smallCanvas = document.createElement("canvas");
    smallCanvas.width = smallW;
    smallCanvas.height = smallH;
    const smallCtx = smallCanvas.getContext("2d")!;
    smallCtx.drawImage(srcCanvas, 0, 0, smallW, smallH);

    // Step 2: Get small image data
    const src = smallCtx.getImageData(0, 0, smallW, smallH);
    const glow = smallCtx.createImageData(smallW, smallH);
    const srcData = new Uint32Array(src.data.buffer);
    const glowData = new Uint32Array(glow.data.buffer);

    for (let i = 0; i < srcData.length; i++) {
        const pixel = srcData[i];
        const r = pixel & 0xff;
        const g = (pixel >> 8) & 0xff;
        const b = (pixel >> 16) & 0xff;
        const brightness = 0.2126 * r + 0.7152 * g + 0.0722 * b;

        glowData[i] = (brightness >= threshold) ? pixel : 0;
    }

    smallCtx.putImageData(glow, 0, 0);

    // Step 3: Blur and blend back upscaled to full canvas
    mainCtx.save();
    mainCtx.globalAlpha = intensity;
    mainCtx.globalCompositeOperation = "lighter";
    mainCtx.filter = `blur(${blurAmount}px)`;
    mainCtx.drawImage(smallCanvas, 0, 0, CANVAS.WIDTH, CANVAS.HEIGHT); // upscale
    mainCtx.restore();
}
// ────────────────────────────────────────────────────────────────────
//
// ────────────────────────────────────────────────────────────────────> MOTION BLUR
let motionBlurFrameCounter = 0;
function motionBlurPass(info: RenderInfo) {
    const motionBlur = visualPreferences.effects.motionBlur;
    const enabled = visualPreferences.effects.enabled && motionBlur.enabled;
    if (!enabled) return;

    const { renderContext } = info;
    const dyn = renderContext.dynamicRenderer;

    motionBlurFrameCounter += motionBlur.quality;
    if (motionBlurFrameCounter < 1) return;
    motionBlurFrameCounter -= 1;

    // Fade the dynamic layer
    dyn.fillStyle = `rgba(0, 0, 0, ${1 - motionBlur.intensity})`;
    dyn.globalCompositeOperation = "destination-in";
    dyn.fillRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
    dyn.globalCompositeOperation = "source-over";

    const dynamicObjects = getDynamicObjects();

    // Smear objects along their velocity
    for (const obj of dynamicObjects) {
        const { transform, physics } = obj;

        // Compute smear position based on velocity
        const trailX = transform.x - physics.velocity.x * 2; // tune multiplier as needed
        const trailY = transform.y - physics.velocity.y * 2;

        // Render a faded circle trail — adapt if shape differs
        dyn.beginPath();
        dyn.arc(
            trailX + (transform as any).scale?.x / 2 || 0,
            trailY + (transform as any).scale?.y / 2 || 0,
            (transform as any).scale?.x / 2 || 8,
            0, Math.PI * 2
        );
        dyn.fillStyle = "rgba(255,255,255,0.25)"; // Or use obj.color with alpha
        dyn.fill();
    }
}
// ────────────────────────────────────────────────────────────────────
//
// ────────────────────────────────────────────────────────────────────> CHROMA WARP
function chromaPass(info: RenderInfo) {
    const chromaWarp = visualPreferences.effects.chromaWarp;
    const enabled = visualPreferences.effects.enabled && chromaWarp.enabled;
    if (!enabled || chromaWarp.intensity <= 0) return;

    const { ctx, renderer } = info.renderContext;
    const width = CANVAS.WIDTH;
    const height = CANVAS.HEIGHT;
    const scaleFactor = 0.5;
    const sw = Math.floor(width * scaleFactor);
    const sh = Math.floor(height * scaleFactor);

    const base = document.createElement("canvas");
    base.width = sw;
    base.height = sh;
    const baseCtx = base.getContext("2d")!;
    baseCtx.drawImage(renderer.canvas, 0, 0, width, height, 0, 0, sw, sh);

    const baseImage = baseCtx.getImageData(0, 0, sw, sh);
    const red = new ImageData(sw, sh);
    const green = new ImageData(sw, sh);
    const blue = new ImageData(sw, sh);

    const src = baseImage.data;
    const r = red.data, g = green.data, b = blue.data;

    for (let i = 0; i < src.length; i += 4) {
        const rVal = src[i];
        const gVal = src[i + 1];
        const bVal = src[i + 2];
        const aVal = src[i + 3];

        const maxChannel = Math.max(rVal, gVal, bVal);
        const minChannel = Math.min(rVal, gVal, bVal);
        const contrast = (maxChannel - minChannel) / 255;
        const brightness = 0.299 * rVal + 0.587 * gVal + 0.114 * bVal;
        const brightnessNorm = brightness / 255;

        const fade = chromaWarp.intensity * Math.pow(contrast, 0.8) * (1 - Math.pow(brightnessNorm, 1.5));

        r[i] = rVal * fade;
        r[i + 1] = 0;
        r[i + 2] = 0;
        r[i + 3] = aVal;

        g[i] = 0;
        g[i + 1] = gVal * fade;
        g[i + 2] = 0;
        g[i + 3] = aVal;

        b[i] = 0;
        b[i + 1] = 0;
        b[i + 2] = bVal * fade;
        b[i + 3] = aVal;
    }

    const redCanvas = imageDataToCanvas(red);
    const greenCanvas = imageDataToCanvas(green);
    const blueCanvas = imageDataToCanvas(blue);

    const pxOffset = Math.floor(chromaWarp.shift);
    if (pxOffset === 0) return;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.filter = "brightness(100%) saturate(100%)";
    ctx.drawImage(redCanvas, 0, 0, sw, sh, -pxOffset, 0, width, height);
    ctx.globalAlpha = 0.9;
    ctx.drawImage(greenCanvas, 0, 0, sw, sh, pxOffset, 0, width, height);
    ctx.globalAlpha = 0.7;
    ctx.drawImage(blueCanvas, 0, 0, sw, sh, 0, pxOffset, width, height);

    ctx.restore();
}
function imageDataToCanvas(imageData: ImageData): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.width = imageData.width;
    c.height = imageData.height;
    const cx = c.getContext("2d")!;
    cx.putImageData(imageData, 0, 0);
    return c;
}
// ────────────────────────────────────────────────────────────────────
//
// ────────────────────────────────────────────────────────────────────> FOG
/*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎨 Fog Rendering Modes
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

• "source-over"       – Default. Draws new content over existing content.
• "destination-over"  – Draws new content behind existing content.

• "source-in"         – Keeps the part of the new content that overlaps existing content.
• "destination-in"    – Keeps the part of the existing content that overlaps new content.

• "source-out"        – Keeps the part of the new content that doesn't overlap existing content.
• "destination-out"   – Keeps the part of the existing content that doesn't overlap new content.

• "source-atop"       – Draws new content only where it overlaps existing content.
• "destination-atop"  – Keeps existing content only where it overlaps new content.

• "lighter"           – Adds color values (brighten + glow effect).
• "copy"              – Only draws the new content, clears everything else.
• "xor"               – Keeps non-overlapping regions only.

• "multiply"          – Darkens by multiplying colors.
• "screen"            – Brightens by inverting, multiplying, and inverting again.
• "overlay"           – Mix of multiply and screen depending on base color.
• "darken"            – Uses darker of source or destination colors.
• "lighten"           – Uses lighter of source or destination colors.
• "color-dodge"       – Brightens the base color to reflect the blend color.
• "color-burn"        – Darkens the base color to reflect the blend color.
• "hard-light"        – Multiplies or screens based on blend color.
• "soft-light"        – Similar to hard-light but softer transitions.
• "difference"        – Subtracts darker color from lighter one.
• "exclusion"         – Like difference but with lower contrast.
• "hue"               – Uses hue of source, saturation/luminosity of destination.
• "saturation"        – Uses saturation of source, hue/luminosity of destination.
• "color"             – Uses hue/saturation of source, luminosity of destination.
• "luminosity"        – Uses luminosity of source, hue/saturation of destination.
*/
const fogLayerOffsets: Record<number, Vec2> = {};
function volumePass(info: RenderInfo) {
    const { renderContext, resources } = info;

    const fog = visualPreferences.effects.fog;
    if (!(visualPreferences.effects.enabled && fog.enabled)) return;

    const ctx = renderContext.finalRenderer;
    const canvasW = CANVAS.WIDTH;
    const canvasH = CANVAS.HEIGHT;

    for (let i = 0; i < fog.fogLayer.length; i++) {
        const layer = fog.fogLayer[i];
        if (!layer.enabled) continue;

        const textureKey = `cloud_overlay_0${i}`;
        const texture = resources[textureKey];
        if (!(texture instanceof HTMLImageElement)) continue;

        const scaledW = canvasW * 2;
        const scaledH = canvasH * 2;

        if (!fogLayerOffsets[i]) {
            fogLayerOffsets[i] = { x: 0, y: 0 };
        }

        const offset = fogLayerOffsets[i];
        offset.x = (offset.x + layer.direction.x * TIME.timeScale) % scaledW;
        offset.y = (offset.y + layer.direction.y * TIME.timeScale) % scaledH;

        ctx.globalAlpha = layer.opacity;
        ctx.globalCompositeOperation = layer.blendMode as GlobalCompositeOperation;

        for (let x = -scaledW; x < canvasW + scaledW; x += scaledW) {
            for (let y = -scaledH; y < canvasH + scaledH; y += scaledH) {
                ctx.drawImage(texture, x + offset.x, y + offset.y, scaledW, scaledH);
            }
        }

        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
    }
}
// ────────────────────────────────────────────────────────────────────
//
// ────────────────────────────────────────────────────────────────────> COLOR CORRECTION
function colorCorrectionPass(info: RenderInfo) {
    const { renderContext } = info;
    const ctx = renderContext.ctx;

    const effects = visualPreferences.effects;
    const enabled = effects.enabled;
    if (!enabled) return;

    const brightness = effects.colorCorrection.brightness;
    const saturation = effects.colorCorrection.saturation;

    if (brightness === 1 && saturation === 1) return;

    // Apply brightness and saturation filters
    const brightnessPercent = brightness * 100;
    const saturationPercent = saturation * 100;

    ctx.save();
    ctx.filter = `brightness(${brightnessPercent}%) saturate(${saturationPercent}%)`;

    // Draw the current canvas content back onto itself with the filter applied
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = CANVAS.WIDTH;
    tempCanvas.height = CANVAS.HEIGHT;
    const tempCtx = tempCanvas.getContext('2d')!;
    tempCtx.drawImage(ctx.canvas, 0, 0);

    ctx.clearRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
    ctx.drawImage(tempCanvas, 0, 0);

    ctx.restore();
}
//
// ────────────────────────────────────────────────────────────────────> VIGNETTE
function vignettePass(info: RenderInfo) {
    const { renderContext } = info;

    const vignette = visualPreferences.effects.vignette;
    const enabled = visualPreferences.effects.enabled && vignette.enabled;
    if (!enabled || vignette.intensity <= 0) return;

    const ctx = renderContext.ctx;
    const centerX = CANVAS.WIDTH / 2;
    const centerY = CANVAS.HEIGHT / 2;
    const maxDistance = Math.sqrt(centerX * centerX + centerY * centerY);
    const vignetteRadius = maxDistance * (1 - vignette.radius); // Flip the radius logic

    // Create radial gradient from center to edges
    const gradient = ctx.createRadialGradient(
        centerX, centerY, vignetteRadius,
        centerX, centerY, maxDistance
    );

    gradient.addColorStop(0, `rgba(0, 0, 0, 0)`);           // Clear in center
    gradient.addColorStop(1, `rgba(0, 0, 0, ${vignette.intensity})`); // Dark at edges

    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
    ctx.restore();
}
// ────────────────────────────────────────────────────────────────────
//
// ────────────────────────────────────────────────────────────────────> PARTICLES
function particlePass(info: RenderInfo) {
    groundCover(info);
    renderParticle(dustParticles, info);
}
function groundCover(info: RenderInfo) {
    const { renderContext } = info;

    for (const leaf of particles) {
        // 💨 Move leaf by velocity
        leaf.pos.x += leaf.vel.x;
        leaf.pos.y += leaf.vel.y;

        const frame = getFrameBySpeed({
            direction: leaf.vel,
            velocity: LEAF.MAX_SPEED
        }, leaf.sprite);

        const image = frame.spriteSheet.image;
        const sx = frame.sx;
        const sy = frame.sy;
        const sw = frame.frameInfo.frameSize.x;
        const sh = frame.frameInfo.frameSize.y;

        const dx = leaf.pos.x;
        const dy = leaf.pos.y;
        const dw = leaf.size;
        const dh = leaf.size;

        renderContext.renderer.save();
        renderContext.renderer.translate(dx, dy);
        renderContext.renderer.rotate(leaf.rot);
        renderContext.renderer.drawImage(image, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh);
        renderContext.renderer.restore();
    }
}
function renderParticle(particles: Particle[], info: RenderInfo) {
    const { renderContext } = info;
    const now = performance.now();

    for (const p of particles) {
        const f = p.sprite.frameInfo;
        const row = p.sprite.image.width / f.frameSize.x;
        const sx = (f.currentFrame % row) * f.frameSize.x;
        const sy = Math.floor(f.currentFrame / row) * f.frameSize.y;

        const lifetimeProgress = p.lifetime && p.birthTime !== undefined
            ? Math.min((now - p.birthTime) / p.lifetime, 1)
            : 0;

        const growthFactor = 1 + (DUST.SIZE_OVER_LIFETIME - 1) * lifetimeProgress; // TODO: Modularize the size over lifetime to be for any type of particle
        const currentSize = p.size * growthFactor;

        const initialOpacity = p.opacity ?? 1;
        const fadedOpacity = initialOpacity * (1 - lifetimeProgress * (1 - DUST.OPACITY_OVER_LIFETIME));

        renderContext.renderer.save();
        renderContext.renderer.globalAlpha = fadedOpacity;
        renderContext.renderer.translate(p.pos.x, p.pos.y);
        renderContext.renderer.rotate(p.rot);
        renderContext.renderer.drawImage(
            p.sprite.image,
            sx, sy, f.frameSize.x, f.frameSize.y,
            -currentSize / 2, -currentSize / 2,
            currentSize, currentSize
        );
        renderContext.renderer.restore();
    }
}
// ────────────────────────────────────────────────────────────────────
//
// #endregion ▲ Post Processing ▲