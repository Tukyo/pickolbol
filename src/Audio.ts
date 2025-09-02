/* 
══════════╗
| AUDIO
══════════╝
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
> Handles background music loops and sound effect oneshots for the pickleball game.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/

import { customLog } from './Debug';
import { Resources } from './Sources';
import { audioPreferences } from './Options';
import { AUDIO } from './Config';
import { retry as attempt, userInteracted } from './Utils';
import { Mixer } from './Defs';

// #region • ── State ── •

// Core Web Audio context
const audioContext = new AudioContext();
const retryInterval = 5000;
const retryAttempts = 30000;

let ambienceSource: AudioBufferSourceNode | null = null;
let bgmSource: AudioBufferSourceNode | null = null;
let masterVolume: number = 0.25;
let sfxVolume: number = 0.8;
let lastGlobalOneShotTime: number = 0;
let bgmTimerHandle: number | null = null;
let lastPlayedTrack: string | null = null;

// Sound effect pool for better performance
const soundBuffers = new Map<string, AudioBuffer>();
// #endregion ▲ State ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Initialization ── •
/**
 * Initialize audio system (call this once at game start)
 */
export function initAudio() {
    try {
        attempt(() => userInteracted, retryInterval, retryAttempts)
            .then(() => {
                initBGM();
                playLoop("ambience", audioPreferences.ambience);
            })
            .catch(() => {
                customLog({
                    message: "User did not interact within timeout; ambience not started.",
                    type: "warn",
                    source: "Audio.ts",
                    loud: false
                });
            });

        // Discover all sound types from Resources
        const soundTypes = new Set<string>();
        Object.keys(Resources).forEach(key => {
            if (key.startsWith('sfx_')) {
                const parts = key.split('_');
                if (parts.length >= 2) {
                    soundTypes.add(parts[1]); // Extract type (footstep, ball_hit, etc.)
                }
            }
        });

        // Decode and cache audio buffers from Resources
        Object.entries(Resources).forEach(([key, resource]) => {
            if (key.startsWith("sfx_") && resource instanceof HTMLAudioElement) {
                fetch(resource.src)
                    .then(res => res.arrayBuffer())
                    .then(data => audioContext.decodeAudioData(data))
                    .then((buffer) => {
                        soundBuffers.set(key, buffer);
                    })
                    .catch((err) => {
                        customLog({
                            message: `❌ Failed to decode buffer for ${key}: ${err}`,
                            type: "error",
                            source: "Audio.ts",
                            loud: false
                        });
                    });
            }
        });

        customLog({
            message: `Audio system initialized - Cached buffers for: ${Array.from(soundTypes).join(', ')}`,
            type: "info",
            source: "Audio.ts",
            loud: false
        });

    } catch (error) {
        customLog({
            message: `Failed to initialize audio system: ${error}`,
            type: "error",
            source: "Audio.ts",
            loud: false
        });
    }
}
function initBGM() { startBGMTimerLoop(); }
// #endregion ▲ Initialization ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Loop ── •
/**
 * Plays a background music track on loop
 */
function playLoop(resourceKey: string, volume: number = masterVolume, isBGM: boolean = false): void {
    try {
        if (!userInteracted) return;

        const audio = Resources[resourceKey];
        if (!(audio instanceof HTMLAudioElement)) {
            customLog({
                message: `Invalid audio resource: ${resourceKey}`,
                type: "error",
                source: "Audio.ts",
                loud: false
            });
            return;
        }

        // Decode buffer from <audio> element
        fetch(audio.src)
            .then(res => res.arrayBuffer())
            .then(data => audioContext.decodeAudioData(data))
            .then((buffer: AudioBuffer) => {
                const source = audioContext.createBufferSource();
                source.buffer = buffer;
                source.loop = true;

                const channel: Mixer = isBGM ? "MUSIC" : "AMBIENCE";
                const gain = sendToMixer(channel, volume);
                source.connect(gain);

                source.start();

                // Store for tracking
                if (isBGM) {
                    if (bgmSource) bgmSource.stop();
                    bgmSource = source;
                } else {
                    if (ambienceSource) ambienceSource.stop();
                    ambienceSource = source;
                }

                customLog({
                    message: `Loop started: ${resourceKey} (${channel})`,
                    type: "info",
                    source: "Audio.ts",
                    loud: false
                });

                // If BGM, set up post-finish logic
                if (isBGM) {
                    source.onended = () => {
                        if (!userInteracted) return;

                        customLog({
                            message: `BGM finished: ${resourceKey}, starting silence timer`,
                            type: "info",
                            source: "Audio.ts",
                            loud: false
                        });

                        startBGMTimerLoop();
                    };
                }
            })
            .catch((error) => {
                customLog({
                    message: `Failed to decode audio buffer: ${error}`,
                    type: "error",
                    source: "Audio.ts",
                    loud: false
                });
            });

    } catch (error) {
        customLog({
            message: `Failed to play ${isBGM ? "BGM" : "ambience"}: ${error}`,
            type: "error",
            source: "Audio.ts",
            loud: false
        });
    }
}
/**
 * Stops the current background music
 */
function stopLoop() {
    if (bgmSource) {
        try {
            bgmSource.stop();
        } catch (_) {
            // Node may already be stopped — ignore silently
        }
        bgmSource = null;

        customLog({
            message: "BGM stopped",
            type: "info",
            source: "Audio.ts",
            loud: false
        });
    }
}
// #endregion ▲ Loop ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── One-Shot ── •
/**
 * Plays a one-shot sound effect
 */
// Track per-type cooldown
const lastSoundTypePlayTime = new Map<string, number>();

function playOneShot(soundKey: string, volume: number = sfxVolume, soundType: string = "general"): void {
    const now = performance.now();

    // Global buffer cooldown
    if (now - lastGlobalOneShotTime < AUDIO.BUFFER.GLOBAL) return;

    // Per-type cooldown
    const lastTypePlay = lastSoundTypePlayTime.get(soundType) || 0;
    if (now - lastTypePlay < AUDIO.BUFFER.POOL) return;

    if (!userInteracted) return;

    const buffer = soundBuffers.get(soundKey);
    if (!buffer) {
        customLog({
            message: `⚠️ Sound buffer not found for: ${soundKey}`,
            type: "warn",
            source: "Audio.ts",
            loud: false
        });
        return;
    }

    try {
        const source = audioContext.createBufferSource();
        source.buffer = buffer;

        const gainNode = sendToMixer("SFX", volume);
        source.connect(gainNode);

        source.start();

        lastGlobalOneShotTime = now;
        lastSoundTypePlayTime.set(soundType, now);

        customLog({
            message: `Played one-shot: ${soundKey} (type: ${soundType})`,
            type: "info",
            source: "Audio.ts",
            loud: false
        });

    } catch (error) {
        customLog({
            message: `Failed to play sound effect (${soundKey}): ${error}`,
            type: "error",
            source: "Audio.ts",
            loud: true
        });
    }
}

export function triggerSound(type: string, subType?: string, volume: number = sfxVolume): void {
    const candidates = getMatchingSFXKeys(type, subType);

    if (candidates.length === 0) {
        customLog({
            message: `⚠️ No SFX found for type "${type}" ${subType ? `with subtype "${subType}"` : ""}`,
            type: "warn",
            source: "Audio.ts",
            loud: false
        });
        return;
    }

    const selectedKey = candidates[Math.floor(Math.random() * candidates.length)];
    const resource = Resources[selectedKey];

    if (!(resource instanceof HTMLAudioElement)) {
        customLog({
            message: `⚠️ Resource key "${selectedKey}" is not a valid audio element`,
            type: "error",
            source: "Audio.ts",
            loud: false
        });
        return;
    }

    playOneShot(selectedKey, volume, type);
}
function getMatchingSFXKeys(type: string, subType?: string): string[] {
    const pattern = subType ? `sfx_${type}_${subType}_` : `sfx_${type}_`;
    return Object.keys(Resources).filter(key => key.startsWith(pattern));
}
// #endregion ▲ One-Shot ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Utility ── •
/**
 * Passes audio to correct mixers, then to master.
 */
function sendToMixer(channel: keyof typeof AUDIO.MIXER, baseVolume: number): GainNode {
    const input = Math.max(0, Math.min(1, baseVolume));
    const mixed = input * AUDIO.MIXER[channel] * AUDIO.MIXER.MASTER;

    const gain = audioContext.createGain();
    gain.gain.value = mixed;
    gain.connect(audioContext.destination);
    return gain;
}
/**
 * Cleanup all audio resources
 */
function cleanup(): void {
    stopLoop();

    // Clear cached decoded audio buffers
    soundBuffers.clear();

    customLog({
        message: "Audio system cleaned up",
        type: "info",
        source: "Audio.ts",
        loud: false
    });
}
// #endregion ▲ Utility ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── BGM ── •
function getRandomBGMTrack(): string | null {
    if (AUDIO.BGM.TRACKS.length === 0) return null;
    if (AUDIO.BGM.TRACKS.length === 1) return AUDIO.BGM.TRACKS[0];

    let candidates = AUDIO.BGM.TRACKS.filter(track => track !== lastPlayedTrack);
    if (candidates.length === 0) candidates = AUDIO.BGM.TRACKS;

    const index = Math.floor(Math.random() * candidates.length);
    return candidates[index];
}
function startBGMTimerLoop() {
    if (bgmTimerHandle) {
        clearTimeout(bgmTimerHandle);
        bgmTimerHandle = null;
    }

    const delay = Math.random() * (AUDIO.BGM.MAX_TIMER - AUDIO.BGM.MIN_TIMER) + AUDIO.BGM.MIN_TIMER;

    customLog({
        message: `Next BGM track in ${Math.floor(delay)}ms`,
        type: "info",
        source: "Audio.ts",
        loud: false
    });

    bgmTimerHandle = window.setTimeout(() => {
        const track = getRandomBGMTrack();
        if (track) {
            lastPlayedTrack = track;
            playLoop(track, audioPreferences.bgm, true); // Marked as BGM
        }
    }, delay);
}
// #endregion ▲ BGM ▲
//
/// ༺═────────────────────────────═༻
//