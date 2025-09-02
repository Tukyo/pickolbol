/*
════════════╗
| DEBUGGING
════════════╝
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
> Processing and output for all visual debugging and custom logs.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/

import { CANVAS, BOT, PADDLE, COURT } from './Config';
import { ball, contestants, court, getPaddle } from './Game';
import { CustomLog, DebugRay2D, DebugRay3D, Vec2, Vec3 } from './Defs';
import { getBallCollisionRadius } from './Update';
import { getCenterOffset, getLocalTimestamp } from './Utils';

const debugRayQueue: DebugRay2D[] = [];
const MAX_DEBUG_RAYS = 256;

const frameTimestamps: number[] = [];
const MAX_DURATION = 1000; // 1 sec
let fps = 0;

let showDebugView = false;
let showRaycasts = true;
let showContestantDebugView = true;
let showCourtDebugView = true;
let showBallDebugView = true;

let showCustomLogs = true;
let quiet = true;

const logs: Record<string, { color: string; enabled: boolean }> = {
    "update.ts": { color: "#00ffff", enabled: false },
    "render.ts": { color: "#ffcc00", enabled: true },
    "game.ts": { color: "#2cdb2cff", enabled: true },
    "main.ts": { color: "#ff00ff", enabled: true },
    "debug.ts": { color: "#ffffff", enabled: true },
    "options.ts": { color: "#ff6600", enabled: true },
    "sources.ts": { color: "#ff0000", enabled: true },
    "audio.ts": { color: "#ee3481ff", enabled: true },
    "state.ts": { color: "#18ffc5ff", enabled: true }
};

const logTypeIcons: Record<string, string> = {
    "info": "ℹ️",
    "warn": "⚠️",
    "error": "❌"
};

const debugViewColors: Record<string, string> = {
    "botForwardFill": "rgba(255, 0, 0, 0.1)",
    "botForwardStroke": "rgba(255, 0, 0, 0.4)",
    "playerZoneFill": "rgba(0, 255, 0, 0.1)",
    "playerZoneStroke": "rgba(0, 255, 0, 0.4)",
    "paddleDebugFill": "rgba(255, 255, 255, 0.5)",
    "paddleDebugStroke": "rgba(255, 255, 255, 0.77)",
    "courtServeFill": "rgba(0, 0, 255, 0.1)",
    "courtServeStroke": "rgba(0, 0, 255, 0.4)",
    "courtKitchenFill": "rgba(0, 255, 255, 0.1)",
    "courtKitchenStroke": "rgba(0, 255, 255, 0.4)",
    "courtServePositionFill": "rgba(255, 255, 0, 0.1)",
    "courtServePositionStroke": "rgba(255, 255, 0, 0.4)"
};

const debugCanvas = document.createElement("canvas");
debugCanvas.id = "debug-canvas";
debugCanvas.width = 200;
debugCanvas.height = 40;
debugCanvas.style.position = "absolute";
debugCanvas.style.bottom = "0";
debugCanvas.style.left = "50%";
debugCanvas.style.transform = "translateX(-50%)";
debugCanvas.style.zIndex = "100";
debugCanvas.style.pointerEvents = "none";
document.body.appendChild(debugCanvas);

// #region • ── Custom Logging  ── •
export function customLog(log: CustomLog): void {
    if (!showCustomLogs) return;
    if (quiet && log.loud) return;

    const rawSource = log.source?.toLowerCase() || "unknown.ts";
    const config = logs[rawSource];
    if (!config || !config.enabled) return;

    const timestamp = getLocalTimestamp();
    const color = log.color || config.color || "#ffffff";
    const type = log.type || "info";
    const icon = logTypeIcons[type] || "";

    const displaySource = rawSource.replace(/\.ts$/i, '');
    const source = displaySource.charAt(0).toUpperCase() + displaySource.slice(1);
    const [date, time] = timestamp.split(" ");

    const labelStyle = `color: ${color}; font-family: monospace; text-decoration: underline;`;
    const normalStyle = `color: white; font-family: monospace;`;

    console.log(`%c${date} | ${time}\n%c${source}\n%c${icon} ${log.message}`, normalStyle, labelStyle, normalStyle);
}
// #endregion ▲ Custom Logging ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Debug: Processing  ── •
export function debugView(ctx: CanvasRenderingContext2D) {
    if (!showDebugView) return;
    if (!ctx) { throw new Error("CanvasRenderingContext2D is required for debugView function"); }

    dCanvas(ctx);
    dBot(ctx);
    dPlayer(ctx);
    dCourt(ctx)
    dPaddle(ctx);
    dBall(ctx);
    flushDebugRays(ctx);
    dFPS();
}
// #endregion ▲ Debug: Processing ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Debug: Raycast  ── •
// 2D
export function debugRay2D(
    start: Vec2,
    end: Vec2,
    color: string = "cyan",
    width: number = 2
): void {
    if (debugRayQueue.length >= MAX_DEBUG_RAYS) { debugRayQueue.shift(); }
    debugRayQueue.push({ start, end, color, width });
}
function drawDebugRay2D(
    ctx: CanvasRenderingContext2D,
    start: Vec2,
    end: Vec2,
    color: string = "cyan",
    width: number = 2
): void {
    if (!showRaycasts) return;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
    ctx.restore();
}
function flushDebugRays(ctx: CanvasRenderingContext2D): void {
    if (!showRaycasts) {
        debugRayQueue.length = 0;
        debugRayQueue3D.length = 0;
        return;
    }

    // Flush 2D rays
    for (let i = 0; i < debugRayQueue.length; i++) {
        const r = debugRayQueue[i];
        drawDebugRay2D(ctx, r.start, r.end, r.color, r.width);
    }
    debugRayQueue.length = 0;

    // Flush 3D rays
    for (let i = 0; i < debugRayQueue3D.length; i++) {
        drawDebugRay3D(ctx, debugRayQueue3D[i]);
    }
    debugRayQueue3D.length = 0;
}
//3D
const debugRayQueue3D: DebugRay3D[] = [];
const MAX_DEBUG_RAYS_3D = 256;
export function debugRay3D(
    start: Vec3,
    end: Vec3,
    color: string = "cyan",
    width: number = 2
): void {
    if (!showRaycasts) return;

    if (debugRayQueue3D.length >= MAX_DEBUG_RAYS_3D) {
        debugRayQueue3D.shift();
    }

    debugRayQueue3D.push({ start, end, color, width });
}
function drawDebugRay3D(ctx: CanvasRenderingContext2D, ray: DebugRay3D): void {
    const start2D: Vec2 = {
        x: ray.start.x,
        y: ray.start.y - ray.start.z
    };

    const end2D: Vec2 = {
        x: ray.end.x,
        y: ray.end.y - ray.end.z
    };

    ctx.save();
    ctx.strokeStyle = ray.color;
    ctx.lineWidth = ray.width;
    ctx.beginPath();
    ctx.moveTo(start2D.x, start2D.y);
    ctx.lineTo(end2D.x, end2D.y);
    ctx.stroke();
    ctx.restore();
}
// #endregion ▲ Debug: Raycast ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Debug: Canvas ── •
function dCanvas(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
    ctx.fillRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
    ctx.restore();
}
// #endregion ▲ Debug: Canvas ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Debug: Bot ── •
function dBot(ctx: CanvasRenderingContext2D) {
    if (!ctx || !showContestantDebugView) return;

    const botTop = BOT.BACK_LIMIT;
    const botHeight = BOT.FORWARD_LIMIT - BOT.BACK_LIMIT;

    ctx.fillStyle = debugViewColors["botForwardFill"];
    ctx.fillRect(0, botTop, CANVAS.WIDTH, botHeight);

    ctx.strokeStyle = debugViewColors["botForwardStroke"];
    ctx.beginPath();
    ctx.moveTo(0, botTop);
    ctx.lineTo(0 + CANVAS.WIDTH, botTop);
    ctx.moveTo(0, botTop + botHeight);
    ctx.lineTo(0 + CANVAS.WIDTH, botTop + botHeight);
    ctx.stroke();
}

// #endregion ▲ Debug: Bot ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Debug: Player ── •
function dPlayer(ctx: CanvasRenderingContext2D) {
    if (!ctx || !showContestantDebugView) return;

    const offset = getCenterOffset();

    // Net buffer is BELOW the middle of the court
    const netTop = offset.y + COURT.HEIGHT / 2;
    const netBottom = netTop + COURT.NET_WIDTH;

    ctx.fillStyle = "rgba(255, 0, 0, 0.1)";
    ctx.strokeStyle = "rgba(255, 0, 0, 0.5)";
    ctx.beginPath();
    ctx.fillRect(offset.x, netTop, COURT.WIDTH, COURT.NET_WIDTH);
    ctx.moveTo(offset.x, netBottom);
    ctx.lineTo(offset.x + COURT.WIDTH, netBottom);
    ctx.stroke();
}

// #endregion ▲ Debug: Player ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Debug: Court ── •
function dCourt(ctx: CanvasRenderingContext2D) {
    if (!ctx || !showCourtDebugView) return;

    // Kitchen
    ctx.fillStyle = debugViewColors["courtKitchenFill"];
    ctx.fillRect(
        court.kitchenZone.transform.x,
        court.kitchenZone.transform.y,
        court.kitchenZone.scale.x,
        court.kitchenZone.scale.y
    );
    ctx.strokeStyle = debugViewColors["courtKitchenStroke"];
    ctx.lineWidth = 2;
    ctx.strokeRect(
        court.kitchenZone.transform.x,
        court.kitchenZone.transform.y,
        court.kitchenZone.scale.x,
        court.kitchenZone.scale.y
    );

    // Serve Boxes
    ctx.fillStyle = debugViewColors["courtServeFill"];
    ctx.strokeStyle = debugViewColors["courtServeStroke"];
    ctx.lineWidth = 2;

    for (const box of court.serveBoxes) {
        ctx.fillRect(box.transform.x, box.transform.y, box.scale.x, box.scale.y);
        ctx.strokeRect(box.transform.x, box.transform.y, box.scale.x, box.scale.y);
    }

    // Center Line
    ctx.beginPath();
    ctx.moveTo(court.centerLine.startPos.x, court.centerLine.startPos.y);
    ctx.lineTo(court.centerLine.endPos.x, court.centerLine.endPos.y);
    ctx.stroke();

    // Mid Line
    ctx.beginPath();
    ctx.moveTo(court.midLine.startPos.x, court.midLine.startPos.y);
    ctx.lineTo(court.midLine.endPos.x, court.midLine.endPos.y);
    ctx.stroke();

    // Serve Positions
    ctx.fillStyle = debugViewColors["courtServePositionFill"];
    ctx.strokeStyle = debugViewColors["courtServePositionStroke"];
    ctx.lineWidth = 2;

    for (const zone of court.servePositions) {
        ctx.fillRect(zone.transform.x, zone.transform.y, zone.scale.x, zone.scale.y);
        ctx.strokeRect(zone.transform.x, zone.transform.y, zone.scale.x, zone.scale.y);
    }

}
// #endregion ▲ Debug: Court ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Debug: Paddle ── •
function dPaddle(ctx: CanvasRenderingContext2D) {
    if (!ctx || !showContestantDebugView) return;

    for (const contestant of contestants) {
        const paddle = getPaddle({
            ctx,
            contestant,
            offset: PADDLE.OFFSET
        });

        if (!paddle) continue;

        ctx.save();
        ctx.strokeStyle = debugViewColors["paddleDebugStroke"];
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(paddle.corners[0].x, paddle.corners[0].y);
        ctx.lineTo(paddle.corners[1].x, paddle.corners[1].y);
        ctx.lineTo(paddle.corners[2].x, paddle.corners[2].y);
        ctx.lineTo(paddle.corners[3].x, paddle.corners[3].y);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
    }
}
// #endregion ▲ Debug: Paddle ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Debug: Ball ── •
function dBall(ctx: CanvasRenderingContext2D) {
    if (!ctx || !showBallDebugView) return;

    const effectiveRadius = getBallCollisionRadius(ball.radius);

    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 0, 0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(ball.transform.x, ball.transform.y - ball.transform.z, effectiveRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Also draw the true visual radius for comparison
    ctx.save();
    ctx.strokeStyle = "rgba(255, 0, 0, 0.4)";
    ctx.setLineDash([4, 2]);
    ctx.beginPath();
    ctx.arc(ball.transform.x, ball.transform.y - ball.transform.z, ball.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
}
// #endregion ▲ Debug: Ball ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Debug: FPS  ── •
export function trackFPS(): void {
    const now = performance.now();
    frameTimestamps.push(now);

    while (frameTimestamps.length > 0 && frameTimestamps[0] < now - MAX_DURATION) {
        frameTimestamps.shift();
    }

    if (frameTimestamps.length >= 2) {
        const duration = frameTimestamps[frameTimestamps.length - 1] - frameTimestamps[0];
        const avgDelta = duration / (frameTimestamps.length - 1);
        fps = 1000 / avgDelta;
    } else {
        fps = 0;
    }
}
function getFPS(): number { return Math.round(fps); }
function dFPS() {
    const debugCtx = (document.getElementById("debug-canvas") as HTMLCanvasElement)?.getContext("2d");
    if (!debugCtx) return;

    if (showDebugView) {
        debugCanvas.style.display = "block";
        debugCtx.clearRect(0, 0, debugCanvas.width, debugCanvas.height);
        debugCtx.fillStyle = "#0f0";
        debugCtx.font = "16px monospace";
        debugCtx.textAlign = "center";
        debugCtx.fillText(`FPS: ${getFPS()}`, debugCanvas.width / 2, 25);
    } else {
        debugCanvas.style.display = "none";
    }
}
// #endregion ▲ Debug: FPS ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Events  ── •
window.addEventListener("keydown", (e: KeyboardEvent) => {
    if (!e.altKey || !e.shiftKey) return;

    switch (e.code) {
        case "KeyV":
            showDebugView = !showDebugView;
            debugCanvas.style.display = showDebugView ? "block" : "none";
            customLog({
                message: `Debug View ${showDebugView ? "Enabled" : "Disabled"}`,
                loud: true,
                type: "info",
                source: "debug.ts"
            });
            break;
        case "KeyL":
            showCustomLogs = !showCustomLogs;
            customLog({
                message: `Custom Logs ${showCustomLogs ? "Enabled" : "Disabled"}`,
                loud: true,
                type: "info",
                source: "debug.ts"
            });
            break;
        case "KeyQ":
            quiet = !quiet;
            customLog({
                message: `Quiet Mode ${quiet ? "Enabled" : "Disabled"}`,
                loud: true,
                type: "info",
                source: "debug.ts"
            });
            break;
    }
});
// #endregion ▲ Events ▲