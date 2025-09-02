/*
══════════╗
| Options
══════════╝
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
> Here, we manage the game options. This includes controls and gameplay changes.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/

import { WORLD, TIME } from "./Config";
import { customLog } from "./Debug";
import { Preferences, GamePrefs, VisualPrefs, Controls, AudioPrefs } from "./Defs";
import { merge } from "./Utils";

// #region • ── Init ── •
export function initOptions(prefs: Preferences | null) {
    if (prefs == null) {
        initGamePrefs(gamePreferences);
        initAudioPrefs(audioPreferences)
        initVisualPrefs(visualPreferences);
        initControls(controls);

        // initUserPrefs(userPrefs); // Initialize custom user preferences last to overwrite
        
        customLog({
            message: "Default game options and controls initialized.",
            loud: false,
            type: "info",
            source: "Options.ts"
        });
    } else {
        if (prefs.game) initGamePrefs(prefs.game);
        if (prefs.audio) initAudioPrefs(prefs.audio);
        if (prefs.graphics) initVisualPrefs(prefs.graphics);
        if (prefs.controls) initControls(prefs.controls);
    }
    applyPrefs();
}
function applyPrefs() {
    WORLD.GRAVITY = gamePreferences.world.gravity;
    WORLD.BOUNCE = gamePreferences.world.bounce;
    WORLD.AIR_FRICTION = gamePreferences.world.airFriction;
    TIME.timeScale = gamePreferences.world.timeScale;
}
// #endregion ▲ ── Init ── ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Game Prefs ── •
export const gamePreferences: GamePrefs = {
    scale: 1.0,
    world: {
        gravity: -0.25,
        bounce: 0.8,
        airFriction: 0.99,
        timeScale: 1
    }
};
function initGamePrefs(customPrefs: Partial<GamePrefs>) {
    merge(gamePreferences, customPrefs);
}
// #endregion ▲ ── Game Prefs ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Audio Prefs ── •
export const audioPreferences: AudioPrefs = {
    bgm: 0.1,
    ambience: 0.05,
    sfx: 0.5
}
function initAudioPrefs(customPrefs: Partial<AudioPrefs>) {
    merge(audioPreferences, customPrefs);
}
// #endregion ▲ ── Audio Prefs ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Visual Prefs ── •
export const visualPreferences: VisualPrefs = {
    effects: {
        enabled: true,
        colorCorrection: {
            brightness: 1,
            saturation: 1
        },
        bloom: {
            enabled: true,
            threshold: 100,
            intensity: 0.75,
            blurAmount: 6
        },
        motionBlur: {
            enabled: false,
            intensity: 0.5,
            quality: 0.25
        },
        chromaWarp:
        {
            enabled: true,
            intensity: 0,
            shift: 0
        },
        fog: {
            enabled: false,
            fogLayer: [
                {
                    enabled: true,
                    opacity: 0.05,
                    direction: { x: 0.1, y: 0 },
                    blendMode: "screen"
                },
                {
                    enabled: true,
                    opacity: 0.025,
                    direction: { x: -0.05, y: 0 },
                    blendMode: "screen"
                }
            ]
        },
        vignette: {
            enabled: false,
            intensity: 0,
            radius: 0
        }
    }
};
function initVisualPrefs(customPrefs: Partial<VisualPrefs>) {
    merge(visualPreferences, customPrefs);
}
// #endregion ▲ ── Visual Prefs ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Controls ── •
export const controls: Controls = {
    move: { x: 0, y: 0 },
    hand: { x: 0, y: 0 },
    swing: false
};
function initControls(customControls: Partial<Controls>) {
    merge(controls, customControls);
}
// #endregion ▲ ── Controls ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── User ── •
//
// TODO: Implement some way to save user prefs like controls, contestant customization or anything else
// > Probably use the wallet ID to get the unique user, and check with lunchbox for persistent data
// > or just use temp browser cache
//
// export const userPrefs: CustomUserPrefs = {

// }
// function initUserPrefs(customUserPrefs: Partial<CustomUserPrefs>){
//     merge(initUserPrefs, customUserPrefs);
// }
// #endregion ▲ ── User ▲