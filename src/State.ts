/* 
══════════╗
| STATE
══════════╝
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
> Manages the game state, match state, and other specific states.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/

import { DEFAULT_MATCH_STATE, TIME } from "./Config";
import { customLog } from "./Debug";
import { AppState, MatchState, RallyState, RoundResults, MatchResults } from "./Defs";
import { setTimeScale } from "./Utils";

// #region • ── Helpers ── •
export const initMatchState = () => {
    resetMatchState();
    resetRallyState();
    resetResults();
    setCurrentServer(DEFAULT_MATCH_STATE.currentServer);

    customLog({
        message: `Game initialized — server: ${DEFAULT_MATCH_STATE.currentServer}, round: ${DEFAULT_MATCH_STATE.currentRound}, score: ${DEFAULT_MATCH_STATE.currentScore.player}-${DEFAULT_MATCH_STATE.currentScore.bot}`,
        type: "info",
        source: "state.ts",
        loud: false
    });
};
export const resetStates = () => {
    resetMatchState();
    resetRallyState();
    resetResults();

    customLog({
        message: "All game states reset.",
        type: "info",
        source: "state.ts",
        loud: false
    });
};

// #endregion ▲ Helpers ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Application State ── •
export let appState: AppState = "running";
export const getAppState = () => appState;
export const setAppState = (state: AppState) => {
    appState = state;
    setTimeScale(state === "paused" ? 0 : TIME.timeScale);
};
// #endregion ▲ Application State ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Match State ── •
let state = DEFAULT_MATCH_STATE.state;
let currentRound = DEFAULT_MATCH_STATE.currentRound;
let currentScore = { ...DEFAULT_MATCH_STATE.currentScore };
let currentServer = DEFAULT_MATCH_STATE.currentServer;
let currentWaitingTime = DEFAULT_MATCH_STATE.currentWaitingTime;
const timeBetweenRounds = DEFAULT_MATCH_STATE.timeBetweenRounds;

const MATCH_STATE = {
    get state() { return state; },
    get currentRound() { return currentRound; },
    get currentScore() { return currentScore; },
    get currentServer() { return currentServer; },
    get currentWaitingTime() { return currentWaitingTime; },
    get timeBetweenRounds() { return timeBetweenRounds; }
};

export const getMatchState = () => ({ ...MATCH_STATE });
export const setMatchState = (s: MatchState) => state = s;
export const setCurrentServer = (s: "player" | "bot") => currentServer = s;
export const incrementCurrentRound = () => currentRound++;
export const setCurrentWaitingTime = (ms: number) => currentWaitingTime = ms;
export const resetMatchState = () => {
    state = DEFAULT_MATCH_STATE.state;
    currentRound = DEFAULT_MATCH_STATE.currentRound;
    currentScore.player = DEFAULT_MATCH_STATE.currentScore.player;
    currentScore.bot = DEFAULT_MATCH_STATE.currentScore.bot;
    currentServer = DEFAULT_MATCH_STATE.currentServer;
    currentWaitingTime = DEFAULT_MATCH_STATE.currentWaitingTime;
};

// #endregion ▲ Match State ▲
//
/// ༺═────────────────────────────═༻
//
// #region • ── Rally State ── •
export let rallyState: RallyState = "idle";
export const getRallyState = () => rallyState;
export const setRallyState = (state: RallyState) => rallyState = state;
export const resetRallyState = () => rallyState = "idle";
// #endregion ▲ Rally State ▲

// #region • ── Results State ── •
export let matchResults: MatchResults = DEFAULT_MATCH_STATE.matchResult;
export let roundResults: RoundResults[] = [...DEFAULT_MATCH_STATE.roundResults];

export const getResults = () => ({ matchResults, roundResults });
export const setMatchResults = (r: MatchResults) => matchResults = r;
export const setRoundResults = (r: RoundResults[]) => roundResults = r;
export const resetResults = () => {
    matchResults = DEFAULT_MATCH_STATE.matchResult;
    roundResults = [...DEFAULT_MATCH_STATE.roundResults];
};
// #endregion ▲ Results State ▲