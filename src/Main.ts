/* 
═══════╗
| MAIN
═══════╝
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
> This script is responsible for initializing the game, visuals and running the game loop.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/

import { CANVAS, TIME } from './Config';
import { initObjects } from './Game';
import { update } from './Update';
import { draw } from './Render';
import { customLog, trackFPS } from './Debug';
import { controls, initOptions } from './Options';
import { loadSources, Resources } from './Sources';
import { initAudio } from './Audio';
import { InitPrefs } from './Defs';
import { initMatchState } from './State';
import { generateWeather } from './VisualEffects';

// Main game canvas
let canvas: HTMLCanvasElement;
let ctx: CanvasRenderingContext2D;

// Prepass rendering canvas for calculating post-fx
let rendererCanvas: HTMLCanvasElement;
let rendererCtx: CanvasRenderingContext2D;

// Final dynamic pass before rendering to apply effects to motion influenced layer
let dynamicCanvas: HTMLCanvasElement;
let dynamicCtx: CanvasRenderingContext2D;

let finalCanvas: HTMLCanvasElement;
let finalCtx: CanvasRenderingContext2D;

// Keybindings for controls initialized from options
let keys: { [key: string]: boolean } = {};

// Update loop handler. Gets the current frame, accumulates the next and displays them on the defined interval
// Drawing at a higher rate increases speed of the game, but improves smoothness
let lastTime = performance.now();
let accumulator = 0;
const updateInterval = 1000 / 80; // Drawing interval

// #region • ── Global Initialization ── •
(window as any).initPickleball = function (initPrefs: InitPrefs) {
    if (!initPrefs || !initPrefs.target.container) {
        throw new Error("initPickleball: 'container' is required in InitOptions");
    }

    initCanvas(initPrefs);

    const scale = initPrefs.prefs.game.scale ?? 1;

    loadSources()
        .then(() => {
            initOptions(initPrefs.prefs ?? null);
            initAudio();

            scaleCanvas(scale);

            initMatchState();
            initObjects();

            generateWeather(Resources);

            loop();
            customLog({ message: "Starting game loop...", loud: false, type: "info", source: "Main.ts" });
        })
        .catch((err) => {
            customLog({ message: `Error loading resources: ${err}`, loud: false, type: "error", source: "Main.ts" });
        });
};
// #endregion ▲ Global Initialization ▲

// #region • ── Canvas Initialization ── •
function initCanvas(initPrefs: InitPrefs) {
    // Override CANVAS config directly
    CANVAS.WIDTH = initPrefs.target.width;
    CANVAS.HEIGHT = initPrefs.target.height;

    // Get the main game renderer
    canvas = document.createElement("canvas");
    canvas.id = "game";

    ctx = canvas.getContext("2d")!;
    if (!ctx) throw new Error("2D context not available on the canvas");

    // Get the prepass renderer
    rendererCanvas = document.createElement("canvas");
    rendererCanvas.width = CANVAS.WIDTH;
    rendererCanvas.height = CANVAS.HEIGHT;

    rendererCtx = rendererCanvas.getContext("2d")!;
    if (!rendererCtx) throw new Error("2D context not available on the renderer canvas");

    // Setup dynamic render layer
    dynamicCanvas = document.createElement("canvas");
    dynamicCanvas.width = CANVAS.WIDTH;
    dynamicCanvas.height = CANVAS.HEIGHT;

    dynamicCtx = dynamicCanvas.getContext("2d")!;
    if (!dynamicCtx) throw new Error("2D context not available on the dynamic renderer canvas");

    // Setup final pass renderer
    finalCanvas = document.createElement("canvas");
    finalCanvas.width = CANVAS.WIDTH;
    finalCanvas.height = CANVAS.HEIGHT;

    finalCtx = finalCanvas.getContext("2d")!;
    if (!finalCtx) throw new Error("2D context not available on the renderer canvas");

    initPrefs.target.container.appendChild(canvas);
}
export function scaleCanvas(scale: number): void {
    const width = CANVAS.WIDTH * scale;
    const height = CANVAS.HEIGHT * scale;

    canvas.width = width;
    canvas.height = height;
    rendererCanvas.width = width;
    rendererCanvas.height = height;
    dynamicCanvas.width = width;
    dynamicCanvas.height = height;
    finalCanvas.width = width;
    finalCanvas.height = height;

    canvas.style.width = `${CANVAS.WIDTH * scale}px`;
    canvas.style.height = `${CANVAS.HEIGHT * scale}px`;

    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    rendererCtx.setTransform(scale, 0, 0, scale, 0, 0);
    dynamicCtx.setTransform(scale, 0, 0, scale, 0, 0);

    customLog({ message: `All canvases resized for scale ${scale}`, loud: false, type: "info", source: "Main.ts" });
}
export function getCanvas(name: "game" | "renderer" | "dynamic" | "final"): HTMLCanvasElement | null {
  switch (name) {
    case "game":
      return canvas;
    case "renderer":
      return rendererCanvas;
    case "dynamic":
      return dynamicCanvas;
    case "final":
      return finalCanvas;
    default:
      return null;
  }
}
// #endregion ▲ Canvas Initialization ▲

// #region • ── Controls Initialization ── •
document.addEventListener("keydown", (e) => {
    keys[e.key] = true;

    if (e.key === " ") controls.swing = true; // TODO: Make on keyup and allow charge

    if (e.key === "ArrowLeft") controls.hand.x = -1;
    else if (e.key === "ArrowRight") controls.hand.x = 1;

    if (e.key === "a") controls.move.x = -1;
    else if (e.key === "d") controls.move.x = 1;
    else if (e.key === "w") controls.move.y = -1;
    else if (e.key === "s") controls.move.y = 1;
});
document.addEventListener("keyup", (e) => {
    keys[e.key] = false;

    if (e.key === " ") controls.swing = false; // TODO: Should be "TRUE" and trigger a charged hit

    if ((e.key === "ArrowLeft" && controls.hand.x === -1) ||
        (e.key === "ArrowRight" && controls.hand.x === 1)) {
        controls.hand.x = 0;
    }

    if ((e.key === "a" && controls.move.x === -1) ||
        (e.key === "d" && controls.move.x === 1)) {
        controls.move.x = 0;
    }

    if ((e.key === "w" && controls.move.y === -1) ||
        (e.key === "s" && controls.move.y === 1)) {
        controls.move.y = 0;
    }
});
// #endregion ▲ Controls Initialization ▲

// #region • ── Game Processing ── •
function loop(now = performance.now()) {
    requestAnimationFrame(loop);

    if (!ctx || !rendererCtx || !dynamicCtx) return;
    if (TIME.timeScale === 0) return;

    const interval = updateInterval / TIME.timeScale;
    accumulator += now - lastTime;
    lastTime = now;

    while (accumulator >= interval) {
        update(ctx);
        accumulator -= interval;
    }

    draw({
        ctx,
        renderer: rendererCtx,
        dynamicRenderer: dynamicCtx,
        finalRenderer: finalCtx
    });

    trackFPS();
}
// #endregion ▲ Game Processing ▲