/* 
══════════╗
| CONFIG
══════════╝
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
> All base configurations for constant variables in the game live here.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/

import { MatchState, MatchResults, RoundResults } from "./Defs";

// #region • ── Engine ── •
//
// ────────────────────────> CANVAS
//
export const CANVAS = {
    // Initialized in "initPickleball" - size of entire game canvas
    WIDTH: 0,
    HEIGHT: 0
};
//
// ────────────────────────> WORLD
//
export const WORLD = {
    // Global world values applied to all dynamic objects
    GRAVITY: -0.25,
    BOUNCE: 0.8,
    AIR_FRICTION: 0.99
};
//
// ────────────────────────> TIME
//
export const TIME = {
    // Global timescale - adjusts rate at which frames are drawn (no delta time rn)
    timeScale: 1
}
// #region • ── State ── •
export const DEFAULT_MATCH_STATE = {
    state: "waiting" as MatchState,
    matchResult: "unscored" as MatchResults,
    roundResults: [] as RoundResults[],
    currentRound: 0,
    currentScore: { player: 0, bot: 0 },
    currentServer: "player" as "player" | "bot",
    currentWaitingTime: 0,
    timeBetweenRounds: 3000
};
// #endregion ▲ Engine ▲
//
/// ༺═────────────────────────────═༻
//
// #endregion ▲ State ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Entity ── •
//
// ────────────────────────> COURT
//
export const COURT = {
    // Dimensions
    WIDTH: 500,
    HEIGHT: 800,

    KITCHEN_HEIGHT: 115, // Height of the kichen area

    SERVE_AREA_HEIGHT: 285, // Height of serving areas for contestants
    SERVE_AREA_WIDTH: CANVAS.WIDTH / 2, // Serving areas == 1/2 width of courth

    NET_WIDTH: 40, // Width of the net up and down on the court (length is court width)
    NET_VERTICAL: 30 // Vertical bounds of net that will deflect the ball
};
//
// ────────────────────────> CONTESTANT
//
export const CONTESTANT = {
    // Size
    WIDTH: 150,
    HEIGHT: 150,

    EDGE_BUFFER: 100, // How close to the edge of the canvas the contestants can be

    ACCELERATION: 1.5, // Velocity used to achieve desired max speed
    FRICTION: 0.175, // Friction of the player
    MAX_SPEED: 12.5, // Maximum speed the player can move
};
//
// ────────────────────────> PLAYER
//
export const PLAYER = {

};
//
// ────────────────────────> BOT
//
export const BOT = {
    // Thresholds
    MOVEMENT_THRESHOLD: 0.1, // Determines movement state
    BALL_THRESHOLD: 100, // Where the ball is within range
    ALIGNMENT_THRESHOLD: 20, // Determines the bot's horizontal alignment

    MIN_VERTICAL_HIT_DISTANCE: 10, // Determines if the ball is in range for hit
    POSITIONAL_OFFSET: 50, // Position offset for alignment based on the paddle pivot
    PREDICTION_DISTANCE: 10, // Forward looking distance to predict ball location

    SKILL: 0.5, // Base modifier added to specific properties of the ball or paddlea

    // Bot limits
    BACK_LIMIT: 55, // Hard enforced back limit
    WAIT_POSITION: 100, // How far from top bot waits when in defensive state
    FORWARD_LIMIT: 450, // How far the bot can move forward - buffer
    FORWARD_BUFFER: 40, // Limit to stop bot from moving too far forward

    // Movement smoothing 
    TARGET_VELOCITY_THRESHOLD: 0.75, // Threshold for bot to start decelerating
    DECELERATION_FACTOR: 0.188, // How quickly bot slows down when below above threshold
    VELOCITY_STOP_THRESHOLD: 0.5, // Velocity to cause stop preventing drift
    ROTATION_VELOCITY_THRESHOLD: 0.001, // Threshold for bot movement to cause body rotation

    // Movement fine-tuning
    INTERCEPT_DISTANCE: 300, // Pixel distance for ball to engage intercept mode
    CLOSE_RANGE_DISTANCE: 100, // Bot is close to the ball, fine tune movement
    VERTICAL_SEPARATION_MIN: 65, // Vertical threshold for fine tune adjusments
    DEAD_ZONE_STILL: 12, // Bot dead-zone when still
    DEAD_ZONE_MOVING: 6,// Bot dead-zone when moving
    DISTANCE_SCALE_FACTOR: 100, // Creates faster movement at close range to ball

    // Speed adjustments when ball is not approaching
    NON_APPROACHING_SPEED_X: 0.7,
    NON_APPROACHING_SPEED_Y: 0.6,

    DISTANCE_MULTIPLIER: 1.25 // Extends distance at which bot might swing
};
//
// ────────────────────────> BALL
//
export const BALL = {
    // Movement
    BASE_SPEED: 6.5, // Base speed for ball, can be increased by multipliers
    ACCELERATION: 1, // Acceleration effect: >1 = increase <1 = decrease

    // Physics
    FRICTION: 0.0025, // Friction of the ball (1 = very high)

    // Collisions
    RADIUS: 10, // Phyiscal radius of ball used for collisions 
    COLLISION_BUFFER_MS: 250 // Time to wait between collisions
};
//
// ────────────────────────> PADDLE
//
export const PADDLE = {
    // Size & depth
    WIDTH: 7.5,
    LENGTH: 75,
    VERTICAL_BOTTOM: 0,
    VERTICAL_TOP: 50,
    OFFSET: 45,

    // Placement & movement
    // Default holding positions
    LEFT_POS: -190,
    RIGHT_POS: 15,
    LERP_SPEED: 0.175, // Rotation speed of the paddle
    // When swinging, paddle speed is LERP_SPEED * SWING_SPEED
    // Swing
    SWING_SPEED: 1.75, // How fast a swing is performed
    SWING_BUFFER_MS: 200, // How often contestants can swing

    // Collisions
    COLLISION_THRESHOLD: 10, // Ball collision threshold based on speed
    COLLISION_RANGE_MULTIPLIER: 1.5, // Speed scaling factor

    // Static padding applied to each direction when swinging
    X_PADDING: 7.5,
    Y_PADDING: 7.5,
    Z_PADDING: 12.5,

    // Hit
    MIN_VOLLEY: 3.5, // Minimum vertical force
    MAX_VOLLEY: 10, // Maximum vertical force
    SPEED_RETENTION: 0.95, // Keep % of incoming speed
    RANDOMNESS: 0.275, // Add realistic variation
    ANGLE_INFLUENCE: 0.75, // Influence of swing angle on return volley - 1=100%

    PERFECT_HIT_THRESHOLD: 0.95, // Threshold to trigger a perfect hit boost
    PERFECT_HIT_ADJUSTMENT: 0.425, // Raw adjustment to values on perfect hit

    HIT_FORGIVENESS: 0.75, // Curve leniency for the paddle detection to trigger penalty or boost
    HIT_CURVE: "quad", // Curve type for the hit forgivness check
    RETURN_PENALTY: 1.05, // Maximum penalty for a bad hit
    RETURN_BOOST: 2, // Maximum return boost on a perfect swing
    HORIZONTAL_INFLUENCE: 0.275, // Sideways movement influence on ball direction
    VERTICAL_INFLUENCE: 0.25, // Forward and backwards movemnt effect on ball speed
    COURT_INFLUENCE: 0.1 // Direction based on the contestant's position relative to the court
};
// #endregion ▲ Entity ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Visuals ── •
//
// ────────────────────────> CONTESTANT VISUALS
export const CONTESTANT_VFX = {

};
//
// ────────────────────────> BALL VISUALS
// Values based on distance from camera
//
export const BALL_VFX = {
    // Max height the ball will appear visually
    MAX_HEIGHT: 150,

    // Ball size
    BALL_FAR_SIZE: 18,
    BALL_CLOSE_SIZE: 35,

    // Shadow size
    SHADOW_FAR_SIZE: 8,
    SHADOW_CLOSE_SIZE: 10,
    SHADOW_OFFSET: 10,

    // Shadow diffuse
    SHADOW_COLOR: "rgba(0, 0, 0, 1)",
    SHADOW_OPACITY: .75, // TODO: Remove use A from rgba u asshole
    SHADOW_FADE: 2.5
};
//
// ────────────────────────> PADDLE VISUALS
//
export const PADDLE_VFX = {
    // Paddle size
    SCALE: { x: 1, y: 5 },

    // Shadow diffuse
    SHADOW_OPACITY: 0.5,
    SHADOW_FADE: 2.5
};
//
// ────────────────────────> PARTICLES
//
export const WEATHER = {
    CURRENT_WEATHER: "Leaves",

    MIN_PARTICLES: 75,
    MAX_PARTICLES: 150,

    RANDOM_START_SPEED: 0,  // 0–100
    RANDOM_START_ROT: 180,   // degrees

    START_FRAME: 0,

    START_SCALE_MIN: 0.25,
    START_SCALE_MAX: 0.5,

    SPACE_BETWEEN: 10 // min spacing
};
export const LEAF = {
    // Transform
    MIN_SIZE: 24,
    MAX_SIZE: 96,

    MIN_SPEED: 20,
    MAX_SPEED: 120,

    MIN_ROT_SPEED: -0.05,
    MAX_ROT_SPEED: 0.05,

    // Movement
    BRUSH_RADIUS_MULTIPLIER: 1,
    BRUSH_FORCE: 0.005,
    BRUSH_RANDOMNESS: 1,
    MOVEMENT_THRESHOLD: 0.01,

    FRICTION: 0.1,
};
export const DUST = {
    MIN_SIZE: 42,
    MAX_SIZE: 64,
    SIZE_OVER_LIFETIME: 2,

    MIN_ROT_SPEED: -0.025,
    MAX_ROT_SPEED: 0.025,

    MIN_LIFETIME: 400,
    MAX_LIFETIME: 600,

    MIN_OPACITY: 0.1,
    MAX_OPACITY: 0.5,
    OPACITY_OVER_LIFETIME: 0,
};
// #endregion ▲ Visuals ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Audio ── •
export const AUDIO = {
    MIXER: {
        MASTER: 1.0,
        SFX: 1.0,
        MUSIC: 1.0,
        AMBIENCE: 1.0
    },
    BUFFER: {
        GLOBAL: 10, // Min time between all sounds
        POOL: 50, // Specific min time between sounds per pool
        SIZE: 3 // Audio player count per pool
    },
    BGM: {
        MIN_TIMER: 5000, // Min time to wait between background music 
        MAX_TIMER: 300000, // Max time to wait between background music
        TRACKS: [ // All tracks in the game
            "tukyo_kitchensink",
            "tukyo_quaternion",
        ]
    },
    FOOTSTEPS: {
        MIN_VOLUME: 0.0, // Min footstep volume possible
        MAX_VOLUME: 0.4, // Max footstep volume possible
        STEP_INTERVAL_MS: 150, // Time between steps altered by speed of contestant
        MIN_SPEED_THRESHOLD: 0.1 // Min speed required to start triggering footsteps
    },
    IMPACTS: {
        MIN_SPEED: 5.0, // Min speed to trigger impact sound
        MAX_VOLUME: 0.35, // Max possible volume for impact played
        MIN_VOLUME: 0.0 // Min volume for impact sound
    }
}
export const SFX_VARIATION = {
    PITCH: {
        MIN: 0.95,
        MAX: 1.15
    },
    VOLUME: {
        MIN: 0.9,
        MAX: 1.0
    }
}
// #endregion ▲ Audio ▲