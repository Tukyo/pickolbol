/* 
══════════════╗
| DEFINITIONS
══════════════╝
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
> Library of all definitions for the game. Types, interfaces and all 
> other complicated data structures are defined here.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/

// #region • ── Sources ── •
export type Resource = HTMLImageElement | HTMLAudioElement | HTMLVideoElement | SpriteSheet;
export type ResourceType = "image" | "audio" | "video" | "spritesheet";
export interface ResourceEntry {
    key: string;
    src: string;
    type: ResourceType;
    frameRate?: number; // Optional param for spritesheets
};
// #endregion ▲ ── Sources ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Math ── •
//
// ─────────────────> Vectors
export type Vec2 = {
    x: number;
    y: number;
};
export type Vec3 = {
    x: number;
    y: number;
    z: number;
};
export type Vec4 = {
    x: number;
    y: number;
    z: number;
    w: number;
}
// ─────────────────
//
// ─────────────────> Rays
export type Ray3D = {
    origin: Vec3;
    direction: Vec3;
    distance: number;
};
export type Raycast3D = {
    start: Vec3;
    end: Vec3;
    ray: Ray2D;
};
export type DebugRay3D = {
    start: Vec3;
    end: Vec3;
    color: string;
    width: number;
};
export type Ray2D = {
    origin: Vec2;
    direction: Vec2;
    distance: number;
};
export type Raycast2D = {
    start: Vec2;
    end: Vec2;
    ray: Ray2D;
};
export type DebugRay2D = {
    start: Vec2;
    end: Vec2;
    color: string;
    width: number;
};
// ─────────────────
export type Curve =
    "linear" |
    "in" |
    "out" |
    "inOut" |
    "bounce" |
    "sine" |
    "exponential" |
    "quad" |
    "quart" |
    "back";
// #endregion ▲ ── Math ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Render ── •
//
// ─────────────────> Rendering General
export type RenderContext = {
    ctx: CanvasRenderingContext2D;
    renderer: CanvasRenderingContext2D;
    dynamicRenderer: CanvasRenderingContext2D;
    finalRenderer: CanvasRenderingContext2D;
}
export enum RenderLayer {
    Static = "static",
    Dynamic = "dynamic"
}
export type RenderResources = Record<string, unknown>;
export type RenderInfo = {
    renderContext: RenderContext;
    ball: Ball;
    contestants: Contestant[];
    resources: RenderResources;
}
// ─────────────────
//
// ─────────────────> Post-Effects
export type PostEffects = {
    enabled: boolean;
    colorCorrection: {
        brightness: number;
        saturation: number;
    },
    bloom: {
        enabled: boolean;
        threshold: number;
        intensity: number;
        blurAmount: number;
    };
    motionBlur: {
        enabled: boolean;
        intensity: number;
        quality: number;
    };
    chromaWarp: {
        enabled: boolean;
        intensity: number;
        shift: number;
    },
    fog: {
        enabled: boolean;
        fogLayer: FogLayer[];
    },
    vignette: {
        enabled: boolean;
        intensity: number;
        radius: number;
    }
}
export type FogLayer = {
    enabled: boolean;
    opacity: number;
    direction: Vec2;
    blendMode: string;
}
// ─────────────────
//
// ─────────────────> SpriteSheets
export interface SpriteFrameInfo {
    totalFrames: number;
    currentFrame: number;
    frameRate: number;
    frameSize: Vec2;
    frameXY: Vec2;
    lastFrameTime: number;
    loop: boolean;
}
export interface SpriteSheet {
    image: HTMLImageElement;
    frameInfo: SpriteFrameInfo;
}
export type Sprite = {
    sprite: HTMLImageElement;
    transform?: Parent;
    parent?: Sprite;
};
// ─────────────────
//
// #endregion ▲ ── Render ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Audio ── •
export type Mixer = "MASTER" | "SFX" | "MUSIC" | "AMBIENCE";
export interface MixerChannel {
    gain: GainNode;
}
// #endregion ▲ ── Audio ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Logs ── •
export type CustomLog = {
    message: string;
    type: 'info' | 'warn' | 'error';
    loud?: boolean;
    source?: string;
    color?: string;
};
// #endregion ▲ ── Logs ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Prefs ── •
export type Preferences = {
    game: GamePrefs;
    audio: AudioPrefs;
    graphics: VisualPrefs;
    controls: Controls;
};
export type GamePrefs = {
    scale: number;
    world: World;
};
export type AudioPrefs = {
    bgm: number;
    ambience: number;
    sfx: number;
}
export type VisualPrefs = {
    effects: PostEffects
}
export type Controls = {
    move: Vec2,
    swing: boolean;
    hand: Vec2
};
// #endregion ▲ ── Prefs ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Init ── •
export interface InitPrefs {
    target: InitTarget;
    prefs: Preferences;
}
type InitTarget = {
    container: HTMLElement;
    width: number;
    height: number;
};
// #endregion ▲ ── Init ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── World ── •
export type World = {
    gravity: number;
    bounce: number;
    airFriction: number;
    timeScale: number;
}
// #endregion ▲ ── World ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Game ── •
export type GameState = {
    appState: AppState;
    matchState: MatchState;
    rallyState: RallyState;
}
export type Results = {
    matchResults: MatchResults;
    roundResults: RoundResults;
}
export type AppState =
    "running" |  // Game is actively being played (rallies are happening)
    "paused";   // Game is temporarily suspended (e.g., user opened a pause menu)
export type MatchState =
    | "waiting"  // Game initialized but not started
    | "playing"  // Match is ongoing
    | "ended";   // Match is over, someone won
export type RallyState =
    | "idle"       // No rally started yet or just ended
    | "serving"    // Serve phase
    | "rallying"   // Ball is in play
    | "scoring";   // Score phase after rally ends
export type MatchResults =
    "unscored" |      // Game is still ongoing, no winner yet
    "player_won" |      // Player won the game
    "bot_won";         // Bot won the game
export type RoundResults =
    "inprogress" |     // A rally is currently ongoing, no result yet
    "player_scored" |     // Player won the rally and scored a point
    "player_fault" |     // Player committed a fault (e.g., net, out, double bounce)
    "player_sideout" |     // Player's serve ended (due to fault or losing rally), now bot's serve
    "bot_scored" |     // Bot won the rally and scored a point
    "bot_fault" |     // Bot committed a fault
    "bot_sideout";        // Bot's serve ended, now player's serve
// #endregion ▲ ── Game ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Physics ── •
export type Physics = {
    velocity: Vec3;
    acceleration: number;
    friction: number;
    maxSpeed: number;
};
export type Velocity2D = {
    direction: {
        x: number;
        y: number;
    },
    velocity: number;
}
// #endregion ▲ ── Physics ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Location ── •
export type SurfaceType = "court" | "grass";
export interface CurrentLocation {
    surface: SurfaceType;
    isMoving: boolean;
    speed: number;
    normalizedSpeed: number;
}
export type Parent = {
    position: Vec2;
    rotation: number;
    scale: Vec2;
};
// #endregion ▲ ── Location ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Court ── •
export type CourtZone = {
    name: string;
    transform: Vec2;
    scale: Vec2;
};
type Line = {
    startPos: Vec2;
    endPos: Vec2;
};
export type Court = {
    renderLayer: RenderLayer;
    centerY: number;
    courtWidth: number;
    serveBoxes: CourtZone[];
    servePositions: CourtZone[];
    kitchenZone: CourtZone;
    centerLine: Line;
    midLine: Line;
};
// #endregion ▲ ── Court ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Contestant ── •
export type Contestant = {
    renderLayer: RenderLayer;
    id: "player" | "bot",
    transform: Vec3,
    scale: Vec2,
    physics: Physics,
    paddleRotation: number,
    lastSwingTime: number,
    isSwinging?: boolean;
    swingTarget?: number;
    parts?: Sprite[],
};
// #endregion ▲ ── Contestant ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Bot ── •
export interface DesiredPosition {
    position: Vec2;
    mode: 'intercept' | 'retreat' | 'tracking';
}
export interface BallPrediction {
    target: Vec2;
    isApproaching: boolean;
    speed: number;
    distanceToPaddle: number;
}
export interface SwingDecision {
    shouldSwing: boolean;
    targetRotation?: number;
}
// #endregion ▲ ── Bot ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Ball ── •
export type BallState = {
    currentState: "inBounds" | "inKitchen" | "fault",
    lastTouch: {
        source: Contestant | null;
        time?: number;
    }
    location: CourtZone | null;
    bounceHistory: Array<{
        pos: Vec2;
        time: number;
        location: CourtZone | null;
    }>;
};
export type Ball = {
    renderLayer: RenderLayer;
    transform: Vec3,
    physics: Physics,
    radius: number;
    color: string;
    ballState: BallState;
}
// #endregion ▲ ── Ball ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Paddle ── •
export type Paddle = {
    corners: [Vec2, Vec2, Vec2, Vec2],
    center: Vec2
};
export interface PaddleRect {
    x: number;
    y: number;
    width: number;
    height: number;
};
export interface PaddleOptions {
    ctx: CanvasRenderingContext2D;
    contestant: Contestant;
    offset: number;
};
export type PaddleSpriteFrame = {
    angleMin: number;
    angleMax: number;
    frameXY: Vec2;
};
// #endregion ▲ ── Paddle ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Particles ── •
export type Particle = {
    pos: Vec2;
    vel: Vec2;
    size: number;
    rot: number;
    rotSpeed: number;
    sprite: SpriteSheet;
    opacity?: number;
    lifetime?: number;
    birthTime?: number;
    initialSize?: number;
};
// #endregion ▲ ── Particles ── ▲
//
/// ༺═────────────────────────────═༻
//