/* 
═════════╗
| EVENTS
═════════╝
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━═
> Responsible for all event emission regarding the pickleball app.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━═
*/

// #region • ── Event Types ── •
/**
 * Enum representing different types of game events.
 */
enum GameEventType {
    Init,
    Play,
    Pause,
    MatchStart,
    MatchEnd,
    ServeStart,
    RoundStart,
    RoundEnd,
    BallBounce,
    BallHit,
    BallOut,
    PointScored,
    PlayerMove,
    PlayerSwing  
}
export interface GameEvent<TType extends GameEventType, TData> {
    type: TType;
    timestamp: number;
    data: TData;
}
// #endregion ▲ Event Types ▲
//
/// ༺═────────────────────────────═༻
//