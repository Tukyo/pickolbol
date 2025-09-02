/* 
══════════╗
| SOURCES
══════════╝
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
> Loads and manages game resources such as images, audio, and video.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/

import { customLog } from "./Debug";
import { Resource, ResourceEntry } from "./Defs";
import { createSpriteSheet } from "./Utils";

const r = "./assets"
const img = "/img/"
const sprite = "/sprites/"
const a = "/audio/"
const music = "music/"
const sfx = "sfx/"

const ballHit = "sfx_ball_hit_";
const footstep = "sfx_footstep_";
const swing = "sfx_swing_";

// #region • ── Resources ── •
export const Resources: Partial<Record<string, Resource>> = {};
const ResourceEntries: ResourceEntry[] = [
    // Images
    image("grass", "grass.png"),
    image("grass_overlay", "grass_overlay.png"),
    image("court", "court.png"),
    image("net", "net.png"),
    image("netshadow", "net_shadow.png"),
    image("cloud_overlay_00", "cloud_overlay_00.png"),
    image("cloud_overlay_01", "cloud_overlay_01.png"),

    // > Default contestant
    image("default_head","contestant/default/head.png"),
    image("default_body","contestant/default/body.png"),
    image("default_hat","contestant/default/hat.png"),
    image("default_arm_L","contestant/default/arm_L.png"),
    image("default_arm_R","contestant/default/arm_R.png"),
    image("default_head_gore","contestant/default/head_gore.png"),

    // Spritesheets
    spriteSheet("ball", "ball_10x1_512x512.png", 60),
    spriteSheet("paddle", "paddle_1x3_500x250.png", 1),
    spriteSheet("leaf", "leaf_5x1_256x256.png", 1),
    spriteSheet("smoke", "smoke_8x8_128x128.png", 60),

    // Music / Ambience
    audio("ambience", "ambience.mp3"),
    musicTrack("tukyo_kitchensink", "Tukyo_KitchenSink.mp3"),
    musicTrack("tukyo_quaternion", "Tukyo_Vector.mp3"),

    // SFX
    // > Ball Hit
    ...mapSFX(ballHit, "court_", 8),
    ...mapSFX(ballHit, "grass_", 8),
    ...mapSFX(ballHit, "paddle_", 12),

    // Footsteps
    ...mapSFX(footstep, "court_", 11),
    ...mapSFX(footstep, "grass_", 10),

    ...mapSFX(swing, "", 8),
];
// #endregion ▲ Resources ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Load Sources ── •
// ─────────────────> Loading Utility
function image(key: string, file: string): ResourceEntry {
    return { key, src: `${r}${img}${file}`, type: "image" };
}
function spriteSheet(key: string, file: string, frameRate: number): ResourceEntry {
    return { key, src: `${r}${sprite}${file}`, type: "spritesheet", frameRate };
}
function audio(key: string, file: string): ResourceEntry {
    return { key, src: `${r}${a}${file}`, type: "audio" };
}
function musicTrack(key: string, file: string): ResourceEntry {
    return audio(key, `${music}${file}`);
}
function sfxTrack(key: string, file: string): ResourceEntry {
    return audio(key, `${sfx}${file}`);
}
function mapSFX(prefix: string, suffix: string, count: number): ResourceEntry[] {
    const entries: ResourceEntry[] = [];
    for (let i = 0; i < count; i++) {
        const index = i.toString().padStart(2, "0");
        const key = `${prefix}${suffix}${index}`;
        const file = `${prefix}${suffix}${index}.mp3`;
        entries.push(sfxTrack(key, file));
    }
    return entries;
}
// ─────────────────
export function loadSources(): Promise<void> {
    customLog({ message: `Loading resources... ${ResourceEntries.length} entries`, loud: false, type: "info", source: "Sources.ts" });

    return Promise.all(
        ResourceEntries.map(({ key, src, type, frameRate }) => {
            return new Promise<void>((resolve, reject) => {
                if (type === "image" || type === "spritesheet") {
                    const img = new Image();
                    img.onload = () => {
                        const fileName = src.split("/").pop()!;
                        Resources[key] = (type === "spritesheet")
                            ? createSpriteSheet(img, fileName, frameRate)
                            : img;
                        resolve();
                    };
                    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
                    img.src = src;
                }

                else if (type === "audio") {
                    const audio = new Audio();
                    audio.onloadeddata = () => {
                        Resources[key] = audio;
                        resolve();
                    };
                    audio.onerror = () => reject(new Error(`Failed to load audio: ${src}`));
                    audio.src = src;
                }

                else if (type === "video") {
                    const video = document.createElement("video");
                    video.onloadeddata = () => {
                        Resources[key] = video;
                        resolve();
                    };
                    video.onerror = () => reject(new Error(`Failed to load video: ${src}`));
                    video.src = src;
                }

                else {
                    reject(new Error(`Unsupported type: ${type}`));
                }
            });
        })
    ).then(() => {
        customLog({
            message: `✅ All resources loaded: ${Object.keys(Resources).join(", ")}`,
            loud: false,
            type: "info",
            source: "Sources.ts"
        });
    });
}
// #endregion ▲ Load Sources ▲