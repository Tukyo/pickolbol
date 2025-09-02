import { getCanvas } from "./Main";

let backgroundDiv: HTMLDivElement | null = null;
let settingsVisible = false;

/**
 * Entry point to toggle settings UI
 */
export function toggleSettings(enabled: boolean): void {
  settingsVisible = enabled;
  toggleBackground(enabled);
  console.log("Settings toggled: ", enabled);
}

/**
 * Covers the canvas with a semi-transparent black overlay
 */
function toggleBackground(enabled: boolean): void {
  if (!backgroundDiv) {
    backgroundDiv = document.createElement("div");
    backgroundDiv.style.position = "absolute";
    backgroundDiv.style.top = "0";
    backgroundDiv.style.left = "0";
    backgroundDiv.style.width = "100%";
    backgroundDiv.style.height = "100%";
    backgroundDiv.style.background = "rgba(0, 0, 0, 0.85)";
    backgroundDiv.style.zIndex = "1000";
    backgroundDiv.style.pointerEvents = "auto";
    backgroundDiv.style.display = "none";
  }

  const canvas = getCanvas("game")
  if (!backgroundDiv.parentElement && canvas?.parentElement) {
    canvas.parentElement.appendChild(backgroundDiv);
  }

  backgroundDiv.style.display = enabled ? "block" : "none";
}

/**
 * Listen for "," key to toggle settings
 */
document.addEventListener("keydown", (e) => {
  if (e.key === ",") {
    toggleSettings(!settingsVisible);
  }
});
