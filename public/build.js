// src/Config.ts
var CANVAS = {
  // Initialized in "initPickleball" - size of entire game canvas
  WIDTH: 0,
  HEIGHT: 0
};
var WORLD = {
  // Global world values applied to all dynamic objects
  GRAVITY: -0.25,
  BOUNCE: 0.8,
  AIR_FRICTION: 0.99
};
var TIME = {
  // Global timescale - adjusts rate at which frames are drawn (no delta time rn)
  timeScale: 1
};
var DEFAULT_MATCH_STATE = {
  state: "waiting",
  matchResult: "unscored",
  roundResults: [],
  currentRound: 0,
  currentScore: { player: 0, bot: 0 },
  currentServer: "player",
  currentWaitingTime: 0,
  timeBetweenRounds: 3e3
};
var COURT = {
  // Dimensions
  WIDTH: 500,
  HEIGHT: 800,
  KITCHEN_HEIGHT: 115,
  // Height of the kichen area
  SERVE_AREA_HEIGHT: 285,
  // Height of serving areas for contestants
  SERVE_AREA_WIDTH: CANVAS.WIDTH / 2,
  // Serving areas == 1/2 width of courth
  NET_WIDTH: 40,
  // Width of the net up and down on the court (length is court width)
  NET_VERTICAL: 30
  // Vertical bounds of net that will deflect the ball
};
var CONTESTANT = {
  // Size
  WIDTH: 150,
  HEIGHT: 150,
  EDGE_BUFFER: 100,
  // How close to the edge of the canvas the contestants can be
  ACCELERATION: 1.5,
  // Velocity used to achieve desired max speed
  FRICTION: 0.175,
  // Friction of the player
  MAX_SPEED: 12.5
  // Maximum speed the player can move
};
var BOT = {
  // Thresholds
  MOVEMENT_THRESHOLD: 0.1,
  // Determines movement state
  BALL_THRESHOLD: 100,
  // Where the ball is within range
  ALIGNMENT_THRESHOLD: 20,
  // Determines the bot's horizontal alignment
  MIN_VERTICAL_HIT_DISTANCE: 10,
  // Determines if the ball is in range for hit
  POSITIONAL_OFFSET: 50,
  // Position offset for alignment based on the paddle pivot
  PREDICTION_DISTANCE: 10,
  // Forward looking distance to predict ball location
  SKILL: 0.5,
  // Base modifier added to specific properties of the ball or paddlea
  // Bot limits
  BACK_LIMIT: 55,
  // Hard enforced back limit
  WAIT_POSITION: 100,
  // How far from top bot waits when in defensive state
  FORWARD_LIMIT: 450,
  // How far the bot can move forward - buffer
  FORWARD_BUFFER: 40,
  // Limit to stop bot from moving too far forward
  // Movement smoothing 
  TARGET_VELOCITY_THRESHOLD: 0.75,
  // Threshold for bot to start decelerating
  DECELERATION_FACTOR: 0.188,
  // How quickly bot slows down when below above threshold
  VELOCITY_STOP_THRESHOLD: 0.5,
  // Velocity to cause stop preventing drift
  ROTATION_VELOCITY_THRESHOLD: 1e-3,
  // Threshold for bot movement to cause body rotation
  // Movement fine-tuning
  INTERCEPT_DISTANCE: 300,
  // Pixel distance for ball to engage intercept mode
  CLOSE_RANGE_DISTANCE: 100,
  // Bot is close to the ball, fine tune movement
  VERTICAL_SEPARATION_MIN: 65,
  // Vertical threshold for fine tune adjusments
  DEAD_ZONE_STILL: 12,
  // Bot dead-zone when still
  DEAD_ZONE_MOVING: 6,
  // Bot dead-zone when moving
  DISTANCE_SCALE_FACTOR: 100,
  // Creates faster movement at close range to ball
  // Speed adjustments when ball is not approaching
  NON_APPROACHING_SPEED_X: 0.7,
  NON_APPROACHING_SPEED_Y: 0.6,
  DISTANCE_MULTIPLIER: 1.25
  // Extends distance at which bot might swing
};
var BALL = {
  // Movement
  BASE_SPEED: 6.5,
  // Base speed for ball, can be increased by multipliers
  ACCELERATION: 1,
  // Acceleration effect: >1 = increase <1 = decrease
  // Physics
  FRICTION: 25e-4,
  // Friction of the ball (1 = very high)
  // Collisions
  RADIUS: 10,
  // Phyiscal radius of ball used for collisions 
  COLLISION_BUFFER_MS: 250
  // Time to wait between collisions
};
var PADDLE = {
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
  LERP_SPEED: 0.175,
  // Rotation speed of the paddle
  // When swinging, paddle speed is LERP_SPEED * SWING_SPEED
  // Swing
  SWING_SPEED: 1.75,
  // How fast a swing is performed
  SWING_BUFFER_MS: 200,
  // How often contestants can swing
  // Collisions
  COLLISION_THRESHOLD: 10,
  // Ball collision threshold based on speed
  COLLISION_RANGE_MULTIPLIER: 1.5,
  // Speed scaling factor
  // Static padding applied to each direction when swinging
  X_PADDING: 7.5,
  Y_PADDING: 7.5,
  Z_PADDING: 12.5,
  // Hit
  MIN_VOLLEY: 3.5,
  // Minimum vertical force
  MAX_VOLLEY: 10,
  // Maximum vertical force
  SPEED_RETENTION: 0.95,
  // Keep % of incoming speed
  RANDOMNESS: 0.275,
  // Add realistic variation
  ANGLE_INFLUENCE: 0.75,
  // Influence of swing angle on return volley - 1=100%
  PERFECT_HIT_THRESHOLD: 0.95,
  // Threshold to trigger a perfect hit boost
  PERFECT_HIT_ADJUSTMENT: 0.425,
  // Raw adjustment to values on perfect hit
  HIT_FORGIVENESS: 0.75,
  // Curve leniency for the paddle detection to trigger penalty or boost
  HIT_CURVE: "quad",
  // Curve type for the hit forgivness check
  RETURN_PENALTY: 1.05,
  // Maximum penalty for a bad hit
  RETURN_BOOST: 2,
  // Maximum return boost on a perfect swing
  HORIZONTAL_INFLUENCE: 0.275,
  // Sideways movement influence on ball direction
  VERTICAL_INFLUENCE: 0.25,
  // Forward and backwards movemnt effect on ball speed
  COURT_INFLUENCE: 0.1
  // Direction based on the contestant's position relative to the court
};
var BALL_VFX = {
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
  SHADOW_OPACITY: 0.75,
  // TODO: Remove use A from rgba u asshole
  SHADOW_FADE: 2.5
};
var PADDLE_VFX = {
  // Paddle size
  SCALE: { x: 1, y: 5 },
  // Shadow diffuse
  SHADOW_OPACITY: 0.5,
  SHADOW_FADE: 2.5
};
var WEATHER = {
  CURRENT_WEATHER: "Leaves",
  MIN_PARTICLES: 75,
  MAX_PARTICLES: 150,
  RANDOM_START_SPEED: 0,
  // 0–100
  RANDOM_START_ROT: 180,
  // degrees
  START_FRAME: 0,
  START_SCALE_MIN: 0.25,
  START_SCALE_MAX: 0.5,
  SPACE_BETWEEN: 10
  // min spacing
};
var LEAF = {
  // Transform
  MIN_SIZE: 24,
  MAX_SIZE: 96,
  MIN_SPEED: 20,
  MAX_SPEED: 120,
  MIN_ROT_SPEED: -0.05,
  MAX_ROT_SPEED: 0.05,
  // Movement
  BRUSH_RADIUS_MULTIPLIER: 1,
  BRUSH_FORCE: 5e-3,
  BRUSH_RANDOMNESS: 1,
  MOVEMENT_THRESHOLD: 0.01,
  FRICTION: 0.1
};
var DUST = {
  MIN_SIZE: 42,
  MAX_SIZE: 64,
  SIZE_OVER_LIFETIME: 2,
  MIN_ROT_SPEED: -0.025,
  MAX_ROT_SPEED: 0.025,
  MIN_LIFETIME: 400,
  MAX_LIFETIME: 600,
  MIN_OPACITY: 0.1,
  MAX_OPACITY: 0.5,
  OPACITY_OVER_LIFETIME: 0
};
var AUDIO = {
  MIXER: {
    MASTER: 1,
    SFX: 1,
    MUSIC: 1,
    AMBIENCE: 1
  },
  BUFFER: {
    GLOBAL: 10,
    // Min time between all sounds
    POOL: 50,
    // Specific min time between sounds per pool
    SIZE: 3
    // Audio player count per pool
  },
  BGM: {
    MIN_TIMER: 5e3,
    // Min time to wait between background music 
    MAX_TIMER: 3e5,
    // Max time to wait between background music
    TRACKS: [
      // All tracks in the game
      "tukyo_kitchensink",
      "tukyo_quaternion"
    ]
  },
  FOOTSTEPS: {
    MIN_VOLUME: 0,
    // Min footstep volume possible
    MAX_VOLUME: 0.4,
    // Max footstep volume possible
    STEP_INTERVAL_MS: 150,
    // Time between steps altered by speed of contestant
    MIN_SPEED_THRESHOLD: 0.1
    // Min speed required to start triggering footsteps
  },
  IMPACTS: {
    MIN_SPEED: 5,
    // Min speed to trigger impact sound
    MAX_VOLUME: 0.35,
    // Max possible volume for impact played
    MIN_VOLUME: 0
    // Min volume for impact sound
  }
};

// src/Utils.ts
function retry(conditionFn, retryInterval2, retryTimeout) {
  return new Promise((resolve, reject) => {
    const startTime = performance.now();
    const check = async () => {
      try {
        const result = await conditionFn();
        if (result) {
          resolve();
        } else if (performance.now() - startTime < retryTimeout) {
          setTimeout(check, retryInterval2);
        } else {
          reject(new Error("Retry timeout exceeded"));
        }
      } catch (err) {
        reject(err);
      }
    };
    check();
  });
}
var userInteracted = false;
function markInteraction() {
  userInteracted = true;
  window.removeEventListener("click", markInteraction);
  window.removeEventListener("keydown", markInteraction);
}
window.addEventListener("click", markInteraction);
window.addEventListener("keydown", markInteraction);
function merge(target, source) {
  for (const key in source) {
    const sourceValue = source[key];
    const targetValue = target[key];
    if (sourceValue && typeof sourceValue === "object" && !Array.isArray(sourceValue) && targetValue && typeof targetValue === "object") {
      merge(targetValue, sourceValue);
    } else {
      target[key] = sourceValue;
    }
  }
  return target;
}
function ease(t, type = "inOut", power = 2) {
  t = Math.max(0, Math.min(1, t));
  switch (type) {
    case "linear":
      return t;
    case "in":
      return Math.pow(t, power);
    case "out":
      return 1 - Math.pow(1 - t, power);
    case "inOut":
      return t < 0.5 ? 0.5 * Math.pow(t * 2, power) : 1 - 0.5 * Math.pow(2 * (1 - t), power);
    case "sine":
      return 1 - Math.cos(t * Math.PI / 2);
    case "exponential":
      return t === 0 ? 0 : Math.pow(2, 10 * (t - 1));
    case "quad":
      return t * t;
    case "quart":
      return t * t * t * t;
    case "back": {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return c3 * t * t * t - c1 * t * t;
    }
    case "bounce":
      if (t < 1 / 2.75)
        return 7.5625 * t * t;
      else if (t < 2 / 2.75)
        return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
      else if (t < 2.5 / 2.75)
        return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
      else
        return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
    default:
      return t;
  }
}
function randomNumber(min, max) {
  return Math.random() * (max - min) + min;
}
function randomVector() {
  const angle = Math.random() * Math.PI * 2;
  return {
    x: Math.cos(angle),
    y: Math.sin(angle)
  };
}
function getLocalTimestamp() {
  const now = /* @__PURE__ */ new Date();
  return now.toLocaleString(void 0, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).replace(",", "");
}
function rotate(current, target, speed) {
  return current + (target - current) * speed;
}
function getCenterOffset() {
  return {
    x: (CANVAS.WIDTH - COURT.WIDTH) / 2,
    y: (CANVAS.HEIGHT - COURT.HEIGHT) / 2
  };
}
function determinePosition(entity) {
  const centerOffset = getCenterOffset();
  let centerX;
  let centerY;
  if ("scale" in entity) {
    centerX = entity.transform.x + entity.scale.x / 2;
    centerY = entity.transform.y + entity.scale.y / 2;
  } else {
    centerX = entity.transform.x;
    centerY = entity.transform.y;
  }
  const courtLeft = centerOffset.x;
  const courtRight = centerOffset.x + COURT.WIDTH;
  const courtTop = centerOffset.y;
  const courtBottom = centerOffset.y + COURT.HEIGHT;
  const isInCourt = centerX >= courtLeft && centerX <= courtRight && centerY >= courtTop && centerY <= courtBottom;
  const speed = Math.hypot(entity.physics.velocity.x, entity.physics.velocity.y);
  const isMoving = speed > 0.5;
  const normalizedSpeed = Math.min(speed / entity.physics.maxSpeed, 1);
  return {
    surface: isInCourt ? "court" : "grass",
    isMoving,
    speed,
    normalizedSpeed
  };
}
function parseSpriteSheet(filename) {
  const regex = /^(.+?)_(\d+)x(\d+)_((\d+)x(\d+))\./;
  const match = filename.match(regex);
  if (!match)
    return null;
  const framesX = parseInt(match[2], 10);
  const framesY = parseInt(match[3], 10);
  const frameSizeX = parseInt(match[5], 10);
  const frameSizeY = parseInt(match[6], 10);
  return {
    framesX,
    framesY,
    frameSize: { x: frameSizeX, y: frameSizeY }
  };
}
function createSpriteSheet(image2, filename, frameRate = 12) {
  const spriteInfo = parseSpriteSheet(filename);
  if (!spriteInfo) {
    throw new Error(`Invalid sprite sheet filename format: ${filename}`);
  }
  const { framesX, framesY, frameSize } = spriteInfo;
  return {
    image: image2,
    frameInfo: {
      totalFrames: framesX * framesY,
      currentFrame: 0,
      frameRate,
      frameSize,
      frameXY: { x: 0, y: 0 },
      lastFrameTime: performance.now(),
      loop: true
    }
  };
}
function animateSpriteSheet(spriteSheet2, overrideRate) {
  const now = performance.now();
  const { frameInfo } = spriteSheet2;
  const rate = Math.max(1, overrideRate ?? frameInfo.frameRate);
  const frameDuration = 1e3 / rate;
  if (now - frameInfo.lastFrameTime >= frameDuration) {
    frameInfo.currentFrame++;
    if (frameInfo.currentFrame >= frameInfo.totalFrames) {
      frameInfo.currentFrame = frameInfo.loop ? 0 : frameInfo.totalFrames - 1;
    }
    frameInfo.lastFrameTime = now;
  }
}
function getFrameBySpeed(speedInfo, resource) {
  const spriteSheet2 = resource;
  const velocity2D = Math.hypot(speedInfo.direction.x, speedInfo.direction.y);
  const speedFactor = Math.min(velocity2D / speedInfo.velocity, 1);
  if (velocity2D === 0) {
  } else {
    const animRate = spriteSheet2.frameInfo.frameRate * speedFactor;
    animateSpriteSheet(spriteSheet2, animRate);
  }
  const { frameInfo } = spriteSheet2;
  const framesPerRow = spriteSheet2.image.width / frameInfo.frameSize.x;
  const sx = frameInfo.currentFrame % framesPerRow * frameInfo.frameSize.x;
  const sy = Math.floor(frameInfo.currentFrame / framesPerRow) * frameInfo.frameSize.y;
  return {
    sx,
    sy,
    frameInfo,
    spriteSheet: spriteSheet2
  };
}

// src/Options.ts
function initOptions(prefs) {
  if (prefs == null) {
    initGamePrefs(gamePreferences);
    initAudioPrefs(audioPreferences);
    initVisualPrefs(visualPreferences);
    initControls(controls);
    customLog({
      message: "Default game options and controls initialized.",
      loud: false,
      type: "info",
      source: "Options.ts"
    });
  } else {
    if (prefs.game)
      initGamePrefs(prefs.game);
    if (prefs.audio)
      initAudioPrefs(prefs.audio);
    if (prefs.graphics)
      initVisualPrefs(prefs.graphics);
    if (prefs.controls)
      initControls(prefs.controls);
  }
  applyPrefs();
}
function applyPrefs() {
  WORLD.GRAVITY = gamePreferences.world.gravity;
  WORLD.BOUNCE = gamePreferences.world.bounce;
  WORLD.AIR_FRICTION = gamePreferences.world.airFriction;
  TIME.timeScale = gamePreferences.world.timeScale;
}
var gamePreferences = {
  scale: 1,
  world: {
    gravity: -0.25,
    bounce: 0.8,
    airFriction: 0.99,
    timeScale: 1
  }
};
function initGamePrefs(customPrefs) {
  merge(gamePreferences, customPrefs);
}
var audioPreferences = {
  bgm: 0.1,
  ambience: 0.05,
  sfx: 0.5
};
function initAudioPrefs(customPrefs) {
  merge(audioPreferences, customPrefs);
}
var visualPreferences = {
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
    chromaWarp: {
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
function initVisualPrefs(customPrefs) {
  merge(visualPreferences, customPrefs);
}
var controls = {
  move: { x: 0, y: 0 },
  hand: { x: 0, y: 0 },
  swing: false
};
function initControls(customControls) {
  merge(controls, customControls);
}

// src/Bot.ts
function botMovementRally(bot) {
  const prediction = calculateBallPrediction(ball, bot);
  const desiredPosition = determineDesiredPosition(ball, bot, prediction);
  const targetVelocity = calculateVelocity(desiredPosition.position, bot, prediction);
  calculatePhysics(bot, targetVelocity);
  const positionInfo = determinePosition(bot);
  footstep(bot, positionInfo);
  const swingDecision = swingCheck(ball, bot, prediction);
  if (swingDecision.shouldSwing && swingDecision.targetRotation !== void 0) {
    executeSwing(bot, swingDecision.targetRotation);
  }
  customLog({
    message: `Bot: (${bot.transform.x.toFixed(1)}, ${bot.transform.y.toFixed(1)}) Speed: (${bot.physics.velocity.x.toFixed(1)}, ${bot.physics.velocity.y.toFixed(1)}) Target: (${desiredPosition.position.x.toFixed(1)}, ${desiredPosition.position.y.toFixed(1)}) Mode: ${desiredPosition.mode}`,
    loud: true,
    type: "info",
    source: "smooth_bot"
  });
}
function calculateBallPrediction(ball2, bot) {
  const angle = bot.paddleRotation;
  const botCenterX = bot.transform.x + bot.scale.x / 2;
  const botCenterY = bot.transform.y + bot.scale.y / 2;
  const paddleCenterX = botCenterX + Math.cos(angle) * (PADDLE.OFFSET + PADDLE.LENGTH / 2);
  const paddleCenterY = botCenterY + Math.sin(angle) * (PADDLE.OFFSET + PADDLE.LENGTH / 2);
  const ballApproaching = ball2.physics.velocity.y < 0;
  const ballSpeed = Math.sqrt(ball2.physics.velocity.x ** 2 + ball2.physics.velocity.y ** 2);
  const lookAheadFrames = Math.min(25, Math.max(8, ballSpeed * 1.5));
  const predictedX = ball2.transform.x + ball2.physics.velocity.x * lookAheadFrames;
  const predictedY = ball2.transform.y + ball2.physics.velocity.y * lookAheadFrames;
  const cast = drawBallRaycast();
  const targetX = cast ? cast.end.x : predictedX;
  const targetY = cast ? cast.end.y - cast.end.z : predictedY;
  const distanceToPaddle = Math.sqrt(
    (ball2.transform.x - paddleCenterX) ** 2 + (ball2.transform.y - paddleCenterY) ** 2
  );
  return {
    target: { x: targetX, y: targetY },
    isApproaching: ballApproaching,
    speed: ballSpeed,
    distanceToPaddle
  };
}
function determineDesiredPosition(ball2, bot, prediction) {
  const angle = bot.paddleRotation;
  const botCenterY = bot.transform.y + bot.scale.y / 2;
  const paddleCenterY = botCenterY + Math.sin(angle) * (PADDLE.OFFSET + PADDLE.LENGTH / 2);
  const OPTIMAL_CENTER_X = CANVAS.WIDTH / 2;
  const READY_POSITION_Y = BOT.BACK_LIMIT + BOT.WAIT_POSITION;
  if (prediction.isApproaching && prediction.distanceToPaddle < BOT.INTERCEPT_DISTANCE) {
    let desiredX = prediction.target.x;
    let desiredY = Math.max(BOT.BACK_LIMIT, prediction.target.y - BOT.POSITIONAL_OFFSET);
    if (prediction.distanceToPaddle < BOT.CLOSE_RANGE_DISTANCE) {
      const verticalSeparation = ball2.transform.y - paddleCenterY;
      if (verticalSeparation > BOT.VERTICAL_SEPARATION_MIN && paddleCenterY < BOT.FORWARD_LIMIT - BOT.FORWARD_BUFFER) {
        desiredY = paddleCenterY - BOT.VERTICAL_SEPARATION_MIN;
      }
    }
    return { position: { x: desiredX, y: desiredY }, mode: "intercept" };
  } else if (!prediction.isApproaching) {
    return {
      position: { x: OPTIMAL_CENTER_X, y: READY_POSITION_Y },
      mode: "retreat"
    };
  } else {
    return {
      position: { x: ball2.transform.x, y: READY_POSITION_Y },
      mode: "tracking"
    };
  }
}
function calculateVelocity(desiredPos, bot, prediction) {
  const angle = bot.paddleRotation;
  const botCenterX = bot.transform.x + bot.scale.x / 2;
  const botCenterY = bot.transform.y + bot.scale.y / 2;
  const paddleCenterX = botCenterX + Math.cos(angle) * (PADDLE.OFFSET + PADDLE.LENGTH / 2);
  const paddleCenterY = botCenterY + Math.sin(angle) * (PADDLE.OFFSET + PADDLE.LENGTH / 2);
  const deltaX = desiredPos.x - paddleCenterX;
  const deltaY = desiredPos.y - paddleCenterY;
  const p = bot.physics;
  const isMovingX = Math.abs(p.velocity.x) > BOT.MOVEMENT_THRESHOLD;
  const isMovingY = Math.abs(p.velocity.y) > BOT.MOVEMENT_THRESHOLD;
  const deadZoneX = isMovingX ? BOT.DEAD_ZONE_MOVING : BOT.DEAD_ZONE_STILL;
  const deadZoneY = isMovingY ? BOT.DEAD_ZONE_MOVING : BOT.DEAD_ZONE_STILL;
  let targetVX = 0;
  let targetVY = 0;
  if (Math.abs(deltaX) > deadZoneX) {
    const speedRatio = Math.min(1, Math.abs(deltaX) / BOT.DISTANCE_SCALE_FACTOR);
    const baseSpeed = p.maxSpeed * speedRatio;
    targetVX = deltaX > 0 ? baseSpeed : -baseSpeed;
    if (!prediction.isApproaching) {
      targetVX *= BOT.NON_APPROACHING_SPEED_X;
    }
  }
  if (Math.abs(deltaY) > deadZoneY) {
    const speedRatio = Math.min(1, Math.abs(deltaY) / BOT.DISTANCE_SCALE_FACTOR);
    const baseSpeed = p.maxSpeed * speedRatio;
    targetVY = deltaY > 0 ? baseSpeed : -baseSpeed;
    if (!prediction.isApproaching) {
      targetVY *= BOT.NON_APPROACHING_SPEED_Y;
    }
  }
  return { x: targetVX, y: targetVY };
}
function calculatePhysics(bot, targetVelocity) {
  const p = bot.physics;
  const accel = p.acceleration;
  if (Math.abs(targetVelocity.x) < BOT.TARGET_VELOCITY_THRESHOLD) {
    p.velocity.x *= BOT.DECELERATION_FACTOR;
    if (Math.abs(p.velocity.x) < BOT.VELOCITY_STOP_THRESHOLD)
      p.velocity.x = 0;
  } else {
    if (p.velocity.x < targetVelocity.x) {
      p.velocity.x += accel;
    } else if (p.velocity.x > targetVelocity.x) {
      p.velocity.x -= accel;
    }
  }
  if (Math.abs(targetVelocity.y) < BOT.TARGET_VELOCITY_THRESHOLD) {
    p.velocity.y *= BOT.DECELERATION_FACTOR;
    if (Math.abs(p.velocity.y) < BOT.VELOCITY_STOP_THRESHOLD)
      p.velocity.y = 0;
  } else {
    if (p.velocity.y < targetVelocity.y) {
      p.velocity.y += accel;
    } else if (p.velocity.y > targetVelocity.y) {
      p.velocity.y -= accel;
    }
  }
  p.velocity.x = Math.max(-p.maxSpeed, Math.min(p.maxSpeed, p.velocity.x));
  p.velocity.y = Math.max(-p.maxSpeed, Math.min(p.maxSpeed, p.velocity.y));
  bot.transform.x += p.velocity.x;
  bot.transform.y += p.velocity.y;
  p.velocity.x *= 1 - p.friction;
  p.velocity.y *= 1 - p.friction;
  bot.transform.x = Math.max(-bot.scale.x + CONTESTANT.EDGE_BUFFER, Math.min(CANVAS.WIDTH - CONTESTANT.EDGE_BUFFER, bot.transform.x));
  bot.transform.y = Math.max(BOT.BACK_LIMIT, Math.min(BOT.FORWARD_LIMIT - CONTESTANT.EDGE_BUFFER, bot.transform.y));
}
function swingCheck(ball2, bot, prediction) {
  const now = performance.now();
  const angle = bot.paddleRotation;
  const botCenterX = bot.transform.x + bot.scale.x / 2;
  const botCenterY = bot.transform.y + bot.scale.y / 2;
  const paddleCenterX = botCenterX + Math.cos(angle) * (PADDLE.OFFSET + PADDLE.LENGTH / 2);
  const paddleCenterY = botCenterY + Math.sin(angle) * (PADDLE.OFFSET + PADDLE.LENGTH / 2);
  const swingBufferElapsed = !bot.lastSwingTime || now - bot.lastSwingTime > PADDLE.SWING_BUFFER_MS;
  const horizontalAlignment = Math.abs(ball2.transform.x - paddleCenterX) < BOT.ALIGNMENT_THRESHOLD;
  const verticalDistance = Math.abs(ball2.transform.y - paddleCenterY);
  const ballInRange = verticalDistance < BOT.BALL_THRESHOLD && verticalDistance > BOT.MIN_VERTICAL_HIT_DISTANCE;
  const ballInHeight = ball2.transform.z >= PADDLE.VERTICAL_BOTTOM && ball2.transform.z <= PADDLE.VERTICAL_TOP;
  const ballAboveBot = ball2.transform.y > paddleCenterY;
  const inSwingDistance = prediction.distanceToPaddle < BOT.BALL_THRESHOLD * BOT.DISTANCE_MULTIPLIER;
  if (!prediction.isApproaching || !ballInRange || !ballAboveBot || !horizontalAlignment || !ballInHeight || !swingBufferElapsed || bot.isSwinging || !inSwingDistance) {
    return { shouldSwing: false };
  }
  let targetX, targetY;
  const courtCenterX = court.centerLine.startPos.x;
  const playerSide = court.serveBoxes.filter((box) => box.name.startsWith("bottom"));
  const player = getPlayer();
  const playerCenterX = player.transform.x + player.scale.x / 2;
  const playerOnLeft = playerCenterX < courtCenterX;
  const targetBox = playerOnLeft ? playerSide.find((box) => box.name === "bottomRight") : playerSide.find((box) => box.name === "bottomLeft");
  targetX = targetBox.transform.x + targetBox.scale.x / 2;
  targetY = targetBox.transform.y + targetBox.scale.y / 2;
  const dx = targetX - ball2.transform.x;
  const dy = targetY - ball2.transform.y;
  const targetRotation = Math.atan2(dy, dx);
  return { shouldSwing: true, targetRotation };
}
function executeSwing(bot, targetRotation) {
  const now = performance.now();
  bot.isSwinging = true;
  bot.lastSwingTime = now;
  bot.swingTarget = targetRotation;
  triggerSound("swing");
  const currentAngleDegrees = bot.paddleRotation * (180 / Math.PI);
  const paddleOnLeftSide = currentAngleDegrees > 0;
  customLog({
    message: `Swing! Paddle was at ${currentAngleDegrees.toFixed(1)}\xB0, swinging to ${paddleOnLeftSide ? "RIGHT" : "LEFT"} side`,
    loud: false,
    type: "info",
    source: "smooth_bot"
  });
}

// src/VisualEffects.ts
var particles = [];
var dustParticles = [];
var vfx = /* @__PURE__ */ new Map();
var VISUAL_EFFECTS = {
  PerfectHit: {
    effects: [
      {
        effect: "bloom",
        changes: {
          intensity: 0.125,
          threshold: 100
        },
        duration: 850,
        blend: 300,
        curve: "out"
      },
      {
        effect: "motionBlur",
        changes: {
          intensity: 0.05
        },
        duration: 600,
        blend: 200,
        curve: "sine"
      },
      {
        effect: "colorCorrection",
        changes: {
          brightness: 1.15,
          saturation: 1.05
        },
        duration: 800,
        blend: 200,
        curve: "sine"
      },
      {
        effect: "timeScale",
        changes: {
          timeScale: 0.5
        },
        duration: 500,
        blend: 100,
        curve: "sine"
      }
    ]
  }
};
function triggerVisual(triggerName) {
  const definition = VISUAL_EFFECTS[triggerName];
  if (!definition)
    return;
  for (const entry of definition.effects) {
    let fadeInStep2 = function() {
      const now = performance.now();
      const t = Math.min((now - fadeInStart) / blend, 1);
      const eased = ease(t, curve);
      for (const key of keys2) {
        const from = originals[key];
        const to = targets[key];
        group[key] = from + (to - from) * eased;
      }
      if (t < 1)
        requestAnimationFrame(fadeInStep2);
    };
    var fadeInStep = fadeInStep2;
    const { effect, changes, duration, blend, curve } = entry;
    let group;
    if (effect === "timeScale") {
      group = TIME;
    } else {
      group = visualPreferences.effects[effect];
    }
    if (!group || typeof changes !== "object")
      continue;
    if (!vfx.has(effect)) {
      vfx.set(effect, {});
    }
    const memory = vfx.get(effect);
    const keys2 = Object.keys(changes);
    const targets = {};
    const originals = {};
    for (const key of keys2) {
      if (!(key in memory)) {
        memory[key] = group[key];
      }
      originals[key] = memory[key];
      targets[key] = changes[key];
    }
    const fadeInStart = performance.now();
    const holdDuration = Math.max(duration - 2 * blend, 0);
    const fadeOutStart = fadeInStart + blend + holdDuration;
    requestAnimationFrame(fadeInStep2);
    setTimeout(() => {
      function fadeOutStep() {
        const now = performance.now();
        const t = Math.min((now - fadeOutStart) / blend, 1);
        const eased = ease(t, curve);
        for (const key of keys2) {
          const from = targets[key];
          const to = originals[key];
          group[key] = from + (to - from) * eased;
        }
        if (t < 1) {
          requestAnimationFrame(fadeOutStep);
        } else {
          for (const key of keys2) {
            group[key] = originals[key];
          }
          vfx.delete(effect);
        }
      }
      requestAnimationFrame(fadeOutStep);
    }, blend + holdDuration);
  }
}
function spawnParticle(position, baseSprite) {
  const size = randomNumber(DUST.MIN_SIZE, DUST.MAX_SIZE);
  const rot = randomNumber(0, Math.PI * 2);
  const rotSpeed = randomNumber(DUST.MIN_ROT_SPEED, DUST.MAX_ROT_SPEED);
  const lifetime = randomNumber(DUST.MIN_LIFETIME, DUST.MAX_LIFETIME);
  const opacity = randomNumber(DUST.MIN_OPACITY, DUST.MAX_OPACITY);
  const now = performance.now();
  const spriteInstance = {
    image: baseSprite.image,
    frameInfo: {
      totalFrames: baseSprite.frameInfo.totalFrames,
      currentFrame: 0,
      frameRate: baseSprite.frameInfo.frameRate,
      frameSize: { ...baseSprite.frameInfo.frameSize },
      frameXY: { x: 0, y: 0 },
      lastFrameTime: now,
      loop: false
    }
  };
  dustParticles.push({
    pos: { x: position.x, y: position.y },
    vel: { x: 0, y: 0 },
    size,
    rot,
    rotSpeed,
    sprite: spriteInstance,
    lifetime,
    birthTime: now,
    initialSize: size,
    opacity
  });
}
function updateParticles() {
  const now = performance.now();
  for (let i = dustParticles.length - 1; i >= 0; i--) {
    const p = dustParticles[i];
    const info = p.sprite.frameInfo;
    const duration = 1e3 / info.frameRate;
    const shouldAnimate = now - info.lastFrameTime >= duration;
    const shouldExpire = p.lifetime !== void 0 && p.birthTime !== void 0 && now - p.birthTime >= p.lifetime;
    if (shouldAnimate) {
      info.currentFrame++;
      info.lastFrameTime = now;
      if (info.currentFrame >= info.totalFrames) {
        dustParticles.splice(i, 1);
        continue;
      }
    }
    if (shouldExpire) {
      dustParticles.splice(i, 1);
      continue;
    }
    p.rot += p.rotSpeed;
  }
}
function generateWeather(resources) {
  if (WEATHER.CURRENT_WEATHER !== "Leaves")
    return;
  const rawLeaf = resources["leaf"];
  if (!rawLeaf || !("frameInfo" in rawLeaf)) {
    console.warn("Leaf sprite not found or invalid");
    return;
  }
  const leafSprite = rawLeaf;
  const count = Math.floor(randomNumber(WEATHER.MIN_PARTICLES, WEATHER.MAX_PARTICLES));
  for (let i = 0; i < count; i++) {
    const spacing = WEATHER.SPACE_BETWEEN;
    const x = Math.random() * (CANVAS.WIDTH - spacing * 2) + spacing;
    const y = Math.random() * (CANVAS.HEIGHT - spacing * 2) + spacing;
    const randomSpeedScalar = WEATHER.RANDOM_START_SPEED / 100;
    const randomDirection = randomVector();
    const speed = randomNumber(LEAF.MIN_SPEED, LEAF.MAX_SPEED) * randomSpeedScalar;
    const velocity = {
      x: randomDirection.x * speed,
      y: randomDirection.y * speed
    };
    const sizeFactor = randomNumber(WEATHER.START_SCALE_MIN, WEATHER.START_SCALE_MAX);
    const baseSize = randomNumber(LEAF.MIN_SIZE, LEAF.MAX_SIZE);
    const finalSize = baseSize * sizeFactor;
    const rotationRange = WEATHER.RANDOM_START_ROT;
    const rotation = rotationRange > 0 ? randomNumber(0, rotationRange) : 0;
    const rotSpeed = randomNumber(LEAF.MIN_ROT_SPEED, LEAF.MAX_ROT_SPEED);
    const spriteInstance = {
      ...leafSprite,
      frameInfo: {
        ...leafSprite.frameInfo,
        currentFrame: Math.floor(randomNumber(0, leafSprite.frameInfo.totalFrames))
      }
    };
    particles.push({
      pos: { x, y },
      vel: velocity,
      size: finalSize,
      rot: rotation,
      rotSpeed,
      sprite: spriteInstance
    });
  }
}
function updateWeather() {
  brushLeaves(contestants);
  for (const leaf of particles) {
    leaf.pos.x += leaf.vel.x;
    leaf.pos.y += leaf.vel.y;
    leaf.vel.x *= 1 - LEAF.FRICTION;
    leaf.vel.y *= 1 - LEAF.FRICTION;
    if (Math.abs(leaf.vel.x) < LEAF.MOVEMENT_THRESHOLD)
      leaf.vel.x = 0;
    if (Math.abs(leaf.vel.y) < LEAF.MOVEMENT_THRESHOLD)
      leaf.vel.y = 0;
    const movementSpeed = Math.hypot(leaf.vel.x, leaf.vel.y);
    if (movementSpeed > 0.01) {
      const randomFactor = (Math.random() - 0.5) * 0.02;
      const speedFactor = movementSpeed * 15e-4;
      leaf.rot += randomFactor + speedFactor;
    }
  }
}
function brushLeaves(contestants3) {
  for (const contestant of contestants3) {
    const cx = contestant.transform.x + contestant.scale.x / 2;
    const cy = contestant.transform.y + contestant.scale.y / 2;
    const cv = contestant.physics.velocity;
    for (const leaf of particles) {
      const dx = leaf.pos.x - cx;
      const dy = leaf.pos.y - cy;
      const dist = Math.hypot(dx, dy);
      const radius = leaf.size * LEAF.BRUSH_RADIUS_MULTIPLIER;
      if (dist < radius) {
        leaf.vel.x += cv.x * LEAF.BRUSH_FORCE + (Math.random() - 0.5) * LEAF.BRUSH_RANDOMNESS;
        leaf.vel.y += cv.y * LEAF.BRUSH_FORCE + (Math.random() - 0.5) * LEAF.BRUSH_RANDOMNESS;
        leaf.rotSpeed += (Math.random() - 0.5) * 0.05;
      }
    }
  }
}

// src/Update.ts
function update(ctx2) {
  if (!ctx2) {
    throw new Error("CanvasRenderingContext2D is required for update function");
  }
  const player = getPlayer();
  const bot = getBot();
  playerMovement(player);
  updatePaddleRotation(player);
  paddleHandler(ctx2, player, true);
  botMovementRally(bot);
  updatePaddleRotation(bot);
  paddleHandler(ctx2, bot, false);
  ballMovement();
  updateWeather();
  updateParticles();
}
function playerMovement(player) {
  const p = player.physics;
  const accelX = controls.move.x * p.acceleration;
  const accelY = controls.move.y * p.acceleration;
  const proposedVX = p.velocity.x + accelX;
  const proposedVY = p.velocity.y + accelY;
  const netTop = CANVAS.HEIGHT / 1.75;
  const netBottom = CANVAS.HEIGHT / 2.25 + COURT.NET_WIDTH;
  const netLeft = court.kitchenZone.transform.x;
  const netRight = netLeft + court.kitchenZone.scale.x;
  const nextX = player.transform.x + proposedVX;
  const nextY = player.transform.y + proposedVY;
  const nextRight = nextX + player.scale.x;
  const nextBottom = nextY + player.scale.y;
  const xOverlap = nextRight > netLeft && nextX < netRight;
  const yOverlap = nextBottom > netTop && nextY < netBottom;
  let finalVX = proposedVX;
  let finalVY = proposedVY;
  if (xOverlap && player.transform.y + player.scale.y > netTop && player.transform.y < netBottom) {
    finalVX = 0;
  }
  if (yOverlap && player.transform.x + player.scale.x > netLeft && player.transform.x < netRight) {
    finalVY = 0;
  }
  player.transform.x += finalVX;
  player.transform.y += finalVY;
  p.velocity.x = finalVX * (1 - p.friction);
  p.velocity.y = finalVY * (1 - p.friction);
  player.transform.x = Math.max(-player.scale.x + CONTESTANT.EDGE_BUFFER, Math.min(CANVAS.WIDTH - CONTESTANT.EDGE_BUFFER, player.transform.x));
  player.transform.y = Math.max(-player.scale.y + CONTESTANT.EDGE_BUFFER, Math.min(CANVAS.HEIGHT - CONTESTANT.EDGE_BUFFER, player.transform.y));
  const positionInfo = determinePosition(player);
  footstep(player, positionInfo);
  const now = performance.now();
  const swingBufferElapsed = !player.lastSwingTime || now - player.lastSwingTime > PADDLE.SWING_BUFFER_MS;
  if (swingBufferElapsed && controls.swing && !player.isSwinging) {
    const current = player.paddleRotation;
    const left = PADDLE.LEFT_POS * (Math.PI / 180);
    const right = PADDLE.RIGHT_POS * (Math.PI / 180);
    const deltaToLeft = Math.abs(current - left);
    const deltaToRight = Math.abs(current - right);
    const target = deltaToLeft < deltaToRight ? right : left;
    const delta = target - current;
    if (Math.abs(delta) > 0.05) {
      player.isSwinging = true;
      player.lastSwingTime = performance.now();
      player.swingTarget = target;
      triggerSound("swing");
      customLog({
        message: `Player swinging paddle to ${target.toFixed(2)} radians (\u0394 = ${delta.toFixed(2)})`,
        loud: false,
        type: "info",
        source: "update.ts"
      });
    }
  }
  customLog({
    message: `Player Position: (${player.transform.x.toFixed(2)}, ${player.transform.y.toFixed(2)})`,
    loud: true,
    type: "info",
    source: "update.ts"
  });
}
function updatePaddleRotation(contestant) {
  const isPlayer = contestant.id === "player";
  const angleDegLeft = isPlayer ? PADDLE.LEFT_POS : -PADDLE.LEFT_POS;
  const angleDegRight = isPlayer ? PADDLE.RIGHT_POS : -PADDLE.RIGHT_POS;
  const angleRadLeft = angleDegLeft * (Math.PI / 180);
  const angleRadRight = angleDegRight * (Math.PI / 180);
  if (contestant.isSwinging && contestant.swingTarget != null) {
    const delta = contestant.swingTarget - contestant.paddleRotation;
    contestant.paddleRotation += delta * (PADDLE.LERP_SPEED * PADDLE.SWING_SPEED);
    if (Math.abs(delta) < 0.01) {
      contestant.paddleRotation = contestant.swingTarget;
      contestant.isSwinging = false;
      contestant.swingTarget = void 0;
      contestant.lastSwingTime = performance.now();
    }
    return;
  }
  const bufferElapsed = !contestant.lastSwingTime || performance.now() - contestant.lastSwingTime > PADDLE.SWING_BUFFER_MS;
  if (isPlayer) {
    if (bufferElapsed) {
      if (controls.hand.x < 0) {
        contestant.paddleRotation = rotate(contestant.paddleRotation, angleRadLeft, PADDLE.LERP_SPEED);
      } else if (controls.hand.x > 0) {
        contestant.paddleRotation = rotate(contestant.paddleRotation, angleRadRight, PADDLE.LERP_SPEED);
      }
    }
  } else {
    if (bufferElapsed) {
      const targetRad = ball.transform.x < contestant.transform.x + contestant.scale.x / 2 ? angleRadLeft : angleRadRight;
      contestant.paddleRotation = rotate(contestant.paddleRotation, targetRad, PADDLE.LERP_SPEED);
    }
  }
}
function paddleHandler(ctx2, contestant, isPlayer) {
  const now = performance.now();
  const lastHitTime = ball.ballState.lastTouch.time ?? 0;
  if (now - lastHitTime < BALL.COLLISION_BUFFER_MS)
    return;
  let adjustedCourtInfluence = PADDLE.COURT_INFLUENCE;
  let adjustedReturnBoost = PADDLE.RETURN_BOOST;
  const paddle = getPaddle({
    ctx: ctx2,
    contestant,
    offset: PADDLE.OFFSET
  });
  if (!paddle)
    return;
  if (ball.transform.z < PADDLE.VERTICAL_BOTTOM || ball.transform.z > PADDLE.VERTICAL_TOP)
    return;
  if (!ballCheck(paddle.corners))
    return;
  const incomingSpeed = Math.hypot(ball.physics.velocity.x, ball.physics.velocity.y);
  const returnSpeed = Math.max(BALL.BASE_SPEED, incomingSpeed * PADDLE.SPEED_RETENTION);
  const ballPos = {
    x: ball.transform.x,
    y: ball.transform.y - ball.transform.z
  };
  const distanceFromCenter = Math.hypot(ballPos.x - paddle.center.x, ballPos.y - paddle.center.y);
  const maxDistance = Math.hypot(PADDLE.LENGTH / 2, PADDLE.WIDTH / 2);
  const normalizedDistance = Math.min(distanceFromCenter / maxDistance, 1);
  const easedDistance = ease(normalizedDistance, PADDLE.HIT_CURVE, PADDLE.HIT_FORGIVENESS);
  const hitQualityT = 1 - easedDistance;
  const isPerfectHit = hitQualityT >= PADDLE.PERFECT_HIT_THRESHOLD;
  if (isPerfectHit)
    triggerVisual("PerfectHit");
  adjustedCourtInfluence = isPerfectHit ? PADDLE.COURT_INFLUENCE + PADDLE.PERFECT_HIT_ADJUSTMENT : PADDLE.COURT_INFLUENCE;
  adjustedReturnBoost = isPerfectHit ? PADDLE.RETURN_BOOST + PADDLE.PERFECT_HIT_ADJUSTMENT : PADDLE.RETURN_BOOST;
  const hitQualityMultiplier = adjustedReturnBoost - easedDistance * (adjustedReturnBoost - PADDLE.RETURN_PENALTY);
  const swingMultiplier = contestant.isSwinging ? 1 : 1;
  let finalSpeed = returnSpeed * swingMultiplier * hitQualityMultiplier;
  let directionX = 0;
  let directionY = isPlayer ? -1 : 1;
  let baseSwingDirection = 0;
  if (isPlayer) {
    baseSwingDirection = controls.hand.x < 0 ? -1 : controls.hand.x > 0 ? 1 : 0;
  } else {
    const ballRelativeToBot = ball.transform.x - (contestant.transform.x + contestant.scale.x / 2);
    baseSwingDirection = ballRelativeToBot < 0 ? 1 : -1;
  }
  directionX = baseSwingDirection * PADDLE.ANGLE_INFLUENCE;
  const movementDir = Math.sign(contestant.physics.velocity.x);
  const movementInfluence = movementDir * PADDLE.HORIZONTAL_INFLUENCE;
  directionX = directionX * (1 - PADDLE.HORIZONTAL_INFLUENCE) + movementInfluence;
  const returnVector = { x: directionX, y: directionY };
  const returnMag = Math.hypot(returnVector.x, returnVector.y) || 1;
  const normReturn = { x: returnVector.x / returnMag, y: returnVector.y / returnMag };
  const moveDot = contestant.physics.velocity.x * normReturn.x + contestant.physics.velocity.y * normReturn.y;
  if (moveDot > 0) {
    finalSpeed *= 1 + PADDLE.VERTICAL_INFLUENCE;
  }
  const courtCenterX = CANVAS.WIDTH / 2;
  const contestantCenterX = contestant.transform.x + contestant.scale.x / 2;
  const courtBiasDir = Math.sign(courtCenterX - contestantCenterX);
  directionX = directionX * (1 - adjustedCourtInfluence) + courtBiasDir * adjustedCourtInfluence;
  const courtOffsetRatio = Math.abs(contestantCenterX - courtCenterX) / (CANVAS.HEIGHT / 2);
  finalSpeed *= 1 + courtOffsetRatio * adjustedCourtInfluence;
  const randomVariation = (Math.random() - 0.5) * PADDLE.RANDOMNESS;
  directionX += randomVariation;
  customLog({
    message: `${contestant.id} swing: ${baseSwingDirection === -1 ? "LEFT" : baseSwingDirection === 1 ? "RIGHT" : "CENTER"}, final directionX: ${directionX.toFixed(2)}, hit quality: ${hitQualityMultiplier.toFixed(2)}`,
    type: "info",
    source: "paddle"
  });
  const magnitude = Math.hypot(directionX, directionY);
  ball.physics.velocity.x = directionX / magnitude * finalSpeed;
  ball.physics.velocity.y = directionY / magnitude * finalSpeed;
  const verticalRange = PADDLE.MAX_VOLLEY - PADDLE.MIN_VOLLEY;
  const invertedT = 1 - Math.max(0, Math.min(1, hitQualityT));
  const verticalBase = PADDLE.MIN_VOLLEY + verticalRange * invertedT;
  const swingVerticalBonus = contestant.isSwinging ? 0.3 : 0;
  const speedVerticalBonus = Math.min(0.4, incomingSpeed * 0.05);
  ball.physics.velocity.z = verticalBase + swingVerticalBonus + speedVerticalBonus;
  ball.transform.y = isPlayer ? Math.min(...paddle.corners.map((p) => p.y)) - ball.radius : Math.max(...paddle.corners.map((p) => p.y)) + ball.radius;
  ball.ballState.lastTouch.source = contestant;
  ball.ballState.lastTouch.time = now;
  triggerSound("ball_hit", "paddle");
  customLog({
    message: `Ball hit! Speed: ${finalSpeed.toFixed(1)}, Direction: (${ball.physics.velocity.x.toFixed(1)}, ${ball.physics.velocity.y.toFixed(1)})`,
    type: "info",
    source: "update.ts"
  });
}
function ballMovement() {
  ball.physics.velocity.x *= WORLD.AIR_FRICTION;
  ball.physics.velocity.y *= WORLD.AIR_FRICTION;
  ball.physics.velocity.z *= WORLD.AIR_FRICTION;
  ball.physics.velocity.x *= 1 - ball.physics.friction;
  ball.physics.velocity.y *= 1 - ball.physics.friction;
  ball.physics.velocity.z *= 1 - ball.physics.friction;
  if (ball.physics.acceleration !== 1) {
    ball.physics.velocity.x *= ball.physics.acceleration;
    ball.physics.velocity.y *= ball.physics.acceleration;
  }
  ball.transform.x += ball.physics.velocity.x;
  ball.transform.y += ball.physics.velocity.y;
  const previousY = ball.transform.y - ball.physics.velocity.y;
  ball.physics.velocity.z += WORLD.GRAVITY;
  ball.transform.z += ball.physics.velocity.z;
  const offset = getCenterOffset();
  const netY = CANVAS.HEIGHT / 1.85;
  const ballCenterX = ball.transform.x;
  const ballHeightZ = ball.transform.z;
  debugRay3D(
    // TODO: Move to debug.ts
    { x: offset.x, y: netY, z: COURT.NET_VERTICAL },
    { x: offset.x + COURT.WIDTH, y: netY, z: COURT.NET_VERTICAL },
    "red",
    2
  );
  const crossedNet = previousY > netY && ball.transform.y <= netY || // top → bottom
  previousY < netY && ball.transform.y >= netY;
  const netHit = ballCenterX >= offset.x && ballCenterX <= offset.x + COURT.WIDTH && crossedNet && ballHeightZ < COURT.NET_VERTICAL;
  if (netHit) {
    ball.physics.velocity.y *= -WORLD.BOUNCE * 0.5;
    ball.physics.velocity.z *= 0.5;
    ball.transform.y = netY + 1;
    customLog({
      message: `Ball hit net.`,
      type: "info",
      source: "update.ts"
    });
  }
  if (ball.transform.z < 0) {
    ball.transform.z = 0;
    ball.physics.velocity.z *= -WORLD.BOUNCE;
    const bouncePos = { x: ball.transform.x, y: ball.transform.y };
    const currentPosition = ball.ballState.location;
    ball.ballState.bounceHistory.push({
      pos: bouncePos,
      time: performance.now(),
      location: currentPosition
    });
    const lastBy = ball.ballState.lastTouch.source;
    let bouncesSinceTouch = 0;
    if (lastBy) {
      for (let i = ball.ballState.bounceHistory.length - 1; i >= 0; i--) {
        const bounce = ball.ballState.bounceHistory[i];
        const ballPosition = determinePosition(ball);
        if (ballPosition.speed >= AUDIO.IMPACTS.MIN_SPEED) {
          const volume = AUDIO.IMPACTS.MIN_VOLUME + ballPosition.normalizedSpeed * (AUDIO.IMPACTS.MAX_VOLUME - AUDIO.IMPACTS.MIN_VOLUME);
          triggerSound("ball_hit", ballPosition.surface, volume);
        }
        const bounceSide = determineSideFromPosition(bounce.location, court);
        bouncesSinceTouch++;
        break;
      }
    }
    customLog({
      message: `Ball bounced at (${bouncePos.x.toFixed(2)}, ${bouncePos.y.toFixed(2)}), zone: ${currentPosition?.name ?? "out-of-bounds"}`,
      type: "info",
      source: "update.ts"
    });
    if (bouncesSinceTouch >= 2) {
      customLog({
        message: `Resetting ball after 2 bounces by ${lastBy?.id ?? "unknown"}`,
        type: "info",
        source: "update.ts"
      });
      resetBall();
      return;
    }
  }
  if (ball.transform.x - ball.radius < 0 || ball.transform.x + ball.radius > CANVAS.WIDTH || ball.transform.y < 0 || ball.transform.y > CANVAS.HEIGHT) {
    customLog({
      message: `Ball out of bounds. Resetting.`,
      type: "info",
      source: "update.ts"
    });
    resetBall();
    return;
  }
  drawBallRaycast();
  ball.ballState = computeBallState();
}
function determineSideFromPosition(position, court2) {
  if (!position)
    return "player";
  return position.transform.y < court2.midLine.startPos.y ? "player" : "bot";
}
function ballCheck(corners) {
  const [bl, br, tr] = corners;
  const edge1 = { x: br.x - bl.x, y: br.y - bl.y };
  const edge2 = { x: tr.x - br.x, y: tr.y - br.y };
  ``;
  const axis1Len = Math.hypot(edge1.x, edge1.y);
  const axis2Len = Math.hypot(edge2.x, edge2.y);
  const axis1 = { x: edge1.x / axis1Len, y: edge1.y / axis1Len };
  const axis2 = { x: edge2.x / axis2Len, y: edge2.y / axis2Len };
  const r2 = getBallCollisionRadius(ball.radius);
  const cx = ball.transform.x;
  const cy = ball.transform.y - ball.transform.z;
  const dx = cx - bl.x;
  const dy = cy - bl.y;
  const proj1 = dx * axis1.x + dy * axis1.y;
  const proj2 = dx * axis2.x + dy * axis2.y;
  return proj1 >= -r2 && proj1 <= axis1Len + r2 && proj2 >= -r2 && proj2 <= axis2Len + r2;
}
function getBallCollisionRadius(baseRadius) {
  const velocity = Math.hypot(ball.physics.velocity.x, ball.physics.velocity.y);
  return Math.max(PADDLE.COLLISION_THRESHOLD, baseRadius + velocity * PADDLE.COLLISION_RANGE_MULTIPLIER);
}
function computeBallState() {
  const location = determineCurrentZone(ball.transform, court);
  let currentState;
  const lastBounce = ball.ballState.bounceHistory[ball.ballState.bounceHistory.length - 1];
  if (lastBounce && !lastBounce.location) {
    currentState = "fault";
  } else if (location === court.kitchenZone) {
    currentState = "inKitchen";
  } else {
    currentState = "inBounds";
  }
  const ballState = {
    currentState,
    lastTouch: {
      source: ball.ballState.lastTouch.source,
      time: ball.ballState.lastTouch.time
    },
    location,
    bounceHistory: [...ball.ballState.bounceHistory]
  };
  return ballState;
}
function determineCurrentZone(transform, court2) {
  if (checkZone(transform, court2.kitchenZone)) {
    return court2.kitchenZone;
  }
  for (const zone of court2.serveBoxes) {
    if (checkZone(transform, zone)) {
      return zone;
    }
  }
  for (const zone of court2.servePositions) {
    if (checkZone(transform, zone)) {
      return zone;
    }
  }
  return null;
}
function checkZone(point, zone) {
  return point.x >= zone.transform.x && point.x <= zone.transform.x + zone.scale.x && point.y >= zone.transform.y && point.y <= zone.transform.y + zone.scale.y;
}
function drawBallRaycast() {
  const vx = ball.physics.velocity.x;
  const vy = ball.physics.velocity.y;
  const vz = ball.physics.velocity.z;
  const speed = Math.hypot(vx, vy, vz);
  if (speed === 0)
    return null;
  const dir = { x: vx / speed, y: vy / speed, z: vz / speed };
  const horizonFrames = 10;
  const distance = ball.radius + speed * horizonFrames;
  const ray = {
    origin: { x: ball.transform.x, y: ball.transform.y, z: ball.transform.z },
    direction: dir,
    distance
  };
  const cast = {
    start: ray.origin,
    end: {
      x: ray.origin.x + ray.direction.x * ray.distance,
      y: ray.origin.y + ray.direction.y * ray.distance,
      z: ray.origin.z + ray.direction.z * ray.distance
    },
    ray
  };
  debugRay3D(cast.start, cast.end, "cyan", 2);
  return cast;
}

// src/Debug.ts
var debugRayQueue = [];
var frameTimestamps = [];
var MAX_DURATION = 1e3;
var fps = 0;
var showDebugView = false;
var showRaycasts = true;
var showContestantDebugView = true;
var showCourtDebugView = true;
var showBallDebugView = true;
var showCustomLogs = true;
var quiet = true;
var logs = {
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
var logTypeIcons = {
  "info": "\u2139\uFE0F",
  "warn": "\u26A0\uFE0F",
  "error": "\u274C"
};
var debugViewColors = {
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
var debugCanvas = document.createElement("canvas");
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
function customLog(log) {
  if (!showCustomLogs)
    return;
  if (quiet && log.loud)
    return;
  const rawSource = log.source?.toLowerCase() || "unknown.ts";
  const config = logs[rawSource];
  if (!config || !config.enabled)
    return;
  const timestamp = getLocalTimestamp();
  const color = log.color || config.color || "#ffffff";
  const type = log.type || "info";
  const icon = logTypeIcons[type] || "";
  const displaySource = rawSource.replace(/\.ts$/i, "");
  const source = displaySource.charAt(0).toUpperCase() + displaySource.slice(1);
  const [date, time] = timestamp.split(" ");
  const labelStyle = `color: ${color}; font-family: monospace; text-decoration: underline;`;
  const normalStyle = `color: white; font-family: monospace;`;
  console.log(`%c${date} | ${time}
%c${source}
%c${icon} ${log.message}`, normalStyle, labelStyle, normalStyle);
}
function debugView(ctx2) {
  if (!showDebugView)
    return;
  if (!ctx2) {
    throw new Error("CanvasRenderingContext2D is required for debugView function");
  }
  dCanvas(ctx2);
  dBot(ctx2);
  dPlayer(ctx2);
  dCourt(ctx2);
  dPaddle(ctx2);
  dBall(ctx2);
  flushDebugRays(ctx2);
  dFPS();
}
function drawDebugRay2D(ctx2, start, end, color = "cyan", width = 2) {
  if (!showRaycasts)
    return;
  ctx2.save();
  ctx2.strokeStyle = color;
  ctx2.lineWidth = width;
  ctx2.beginPath();
  ctx2.moveTo(start.x, start.y);
  ctx2.lineTo(end.x, end.y);
  ctx2.stroke();
  ctx2.restore();
}
function flushDebugRays(ctx2) {
  if (!showRaycasts) {
    debugRayQueue.length = 0;
    debugRayQueue3D.length = 0;
    return;
  }
  for (let i = 0; i < debugRayQueue.length; i++) {
    const r2 = debugRayQueue[i];
    drawDebugRay2D(ctx2, r2.start, r2.end, r2.color, r2.width);
  }
  debugRayQueue.length = 0;
  for (let i = 0; i < debugRayQueue3D.length; i++) {
    drawDebugRay3D(ctx2, debugRayQueue3D[i]);
  }
  debugRayQueue3D.length = 0;
}
var debugRayQueue3D = [];
var MAX_DEBUG_RAYS_3D = 256;
function debugRay3D(start, end, color = "cyan", width = 2) {
  if (!showRaycasts)
    return;
  if (debugRayQueue3D.length >= MAX_DEBUG_RAYS_3D) {
    debugRayQueue3D.shift();
  }
  debugRayQueue3D.push({ start, end, color, width });
}
function drawDebugRay3D(ctx2, ray) {
  const start2D = {
    x: ray.start.x,
    y: ray.start.y - ray.start.z
  };
  const end2D = {
    x: ray.end.x,
    y: ray.end.y - ray.end.z
  };
  ctx2.save();
  ctx2.strokeStyle = ray.color;
  ctx2.lineWidth = ray.width;
  ctx2.beginPath();
  ctx2.moveTo(start2D.x, start2D.y);
  ctx2.lineTo(end2D.x, end2D.y);
  ctx2.stroke();
  ctx2.restore();
}
function dCanvas(ctx2) {
  ctx2.save();
  ctx2.fillStyle = "rgba(255, 255, 255, 0.2)";
  ctx2.fillRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
  ctx2.restore();
}
function dBot(ctx2) {
  if (!ctx2 || !showContestantDebugView)
    return;
  const botTop = BOT.BACK_LIMIT;
  const botHeight = BOT.FORWARD_LIMIT - BOT.BACK_LIMIT;
  ctx2.fillStyle = debugViewColors["botForwardFill"];
  ctx2.fillRect(0, botTop, CANVAS.WIDTH, botHeight);
  ctx2.strokeStyle = debugViewColors["botForwardStroke"];
  ctx2.beginPath();
  ctx2.moveTo(0, botTop);
  ctx2.lineTo(0 + CANVAS.WIDTH, botTop);
  ctx2.moveTo(0, botTop + botHeight);
  ctx2.lineTo(0 + CANVAS.WIDTH, botTop + botHeight);
  ctx2.stroke();
}
function dPlayer(ctx2) {
  if (!ctx2 || !showContestantDebugView)
    return;
  const offset = getCenterOffset();
  const netTop = offset.y + COURT.HEIGHT / 2;
  const netBottom = netTop + COURT.NET_WIDTH;
  ctx2.fillStyle = "rgba(255, 0, 0, 0.1)";
  ctx2.strokeStyle = "rgba(255, 0, 0, 0.5)";
  ctx2.beginPath();
  ctx2.fillRect(offset.x, netTop, COURT.WIDTH, COURT.NET_WIDTH);
  ctx2.moveTo(offset.x, netBottom);
  ctx2.lineTo(offset.x + COURT.WIDTH, netBottom);
  ctx2.stroke();
}
function dCourt(ctx2) {
  if (!ctx2 || !showCourtDebugView)
    return;
  ctx2.fillStyle = debugViewColors["courtKitchenFill"];
  ctx2.fillRect(
    court.kitchenZone.transform.x,
    court.kitchenZone.transform.y,
    court.kitchenZone.scale.x,
    court.kitchenZone.scale.y
  );
  ctx2.strokeStyle = debugViewColors["courtKitchenStroke"];
  ctx2.lineWidth = 2;
  ctx2.strokeRect(
    court.kitchenZone.transform.x,
    court.kitchenZone.transform.y,
    court.kitchenZone.scale.x,
    court.kitchenZone.scale.y
  );
  ctx2.fillStyle = debugViewColors["courtServeFill"];
  ctx2.strokeStyle = debugViewColors["courtServeStroke"];
  ctx2.lineWidth = 2;
  for (const box of court.serveBoxes) {
    ctx2.fillRect(box.transform.x, box.transform.y, box.scale.x, box.scale.y);
    ctx2.strokeRect(box.transform.x, box.transform.y, box.scale.x, box.scale.y);
  }
  ctx2.beginPath();
  ctx2.moveTo(court.centerLine.startPos.x, court.centerLine.startPos.y);
  ctx2.lineTo(court.centerLine.endPos.x, court.centerLine.endPos.y);
  ctx2.stroke();
  ctx2.beginPath();
  ctx2.moveTo(court.midLine.startPos.x, court.midLine.startPos.y);
  ctx2.lineTo(court.midLine.endPos.x, court.midLine.endPos.y);
  ctx2.stroke();
  ctx2.fillStyle = debugViewColors["courtServePositionFill"];
  ctx2.strokeStyle = debugViewColors["courtServePositionStroke"];
  ctx2.lineWidth = 2;
  for (const zone of court.servePositions) {
    ctx2.fillRect(zone.transform.x, zone.transform.y, zone.scale.x, zone.scale.y);
    ctx2.strokeRect(zone.transform.x, zone.transform.y, zone.scale.x, zone.scale.y);
  }
}
function dPaddle(ctx2) {
  if (!ctx2 || !showContestantDebugView)
    return;
  for (const contestant of contestants) {
    const paddle = getPaddle({
      ctx: ctx2,
      contestant,
      offset: PADDLE.OFFSET
    });
    if (!paddle)
      continue;
    ctx2.save();
    ctx2.strokeStyle = debugViewColors["paddleDebugStroke"];
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.moveTo(paddle.corners[0].x, paddle.corners[0].y);
    ctx2.lineTo(paddle.corners[1].x, paddle.corners[1].y);
    ctx2.lineTo(paddle.corners[2].x, paddle.corners[2].y);
    ctx2.lineTo(paddle.corners[3].x, paddle.corners[3].y);
    ctx2.closePath();
    ctx2.stroke();
    ctx2.restore();
  }
}
function dBall(ctx2) {
  if (!ctx2 || !showBallDebugView)
    return;
  const effectiveRadius = getBallCollisionRadius(ball.radius);
  ctx2.save();
  ctx2.strokeStyle = "rgba(255, 255, 0, 0.5)";
  ctx2.lineWidth = 1;
  ctx2.beginPath();
  ctx2.arc(ball.transform.x, ball.transform.y - ball.transform.z, effectiveRadius, 0, Math.PI * 2);
  ctx2.stroke();
  ctx2.restore();
  ctx2.save();
  ctx2.strokeStyle = "rgba(255, 0, 0, 0.4)";
  ctx2.setLineDash([4, 2]);
  ctx2.beginPath();
  ctx2.arc(ball.transform.x, ball.transform.y - ball.transform.z, ball.radius, 0, Math.PI * 2);
  ctx2.stroke();
  ctx2.setLineDash([]);
  ctx2.restore();
}
function trackFPS() {
  const now = performance.now();
  frameTimestamps.push(now);
  while (frameTimestamps.length > 0 && frameTimestamps[0] < now - MAX_DURATION) {
    frameTimestamps.shift();
  }
  if (frameTimestamps.length >= 2) {
    const duration = frameTimestamps[frameTimestamps.length - 1] - frameTimestamps[0];
    const avgDelta = duration / (frameTimestamps.length - 1);
    fps = 1e3 / avgDelta;
  } else {
    fps = 0;
  }
}
function getFPS() {
  return Math.round(fps);
}
function dFPS() {
  const debugCtx = document.getElementById("debug-canvas")?.getContext("2d");
  if (!debugCtx)
    return;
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
window.addEventListener("keydown", (e) => {
  if (!e.altKey || !e.shiftKey)
    return;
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

// src/Sources.ts
var r = "./assets";
var img = "/img/";
var sprite = "/sprites/";
var a = "/audio/";
var music = "music/";
var sfx = "sfx/";
var ballHit = "sfx_ball_hit_";
var footstep2 = "sfx_footstep_";
var swing = "sfx_swing_";
var Resources = {};
var ResourceEntries = [
  // Images
  image("grass", "grass.png"),
  image("grass_overlay", "grass_overlay.png"),
  image("court", "court.png"),
  image("net", "net.png"),
  image("netshadow", "net_shadow.png"),
  image("cloud_overlay_00", "cloud_overlay_00.png"),
  image("cloud_overlay_01", "cloud_overlay_01.png"),
  // > Default contestant
  image("default_head", "contestant/default/head.png"),
  image("default_body", "contestant/default/body.png"),
  image("default_hat", "contestant/default/hat.png"),
  image("default_arm_L", "contestant/default/arm_L.png"),
  image("default_arm_R", "contestant/default/arm_R.png"),
  image("default_head_gore", "contestant/default/head_gore.png"),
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
  ...mapSFX(footstep2, "court_", 11),
  ...mapSFX(footstep2, "grass_", 10),
  ...mapSFX(swing, "", 8)
];
function image(key, file) {
  return { key, src: `${r}${img}${file}`, type: "image" };
}
function spriteSheet(key, file, frameRate) {
  return { key, src: `${r}${sprite}${file}`, type: "spritesheet", frameRate };
}
function audio(key, file) {
  return { key, src: `${r}${a}${file}`, type: "audio" };
}
function musicTrack(key, file) {
  return audio(key, `${music}${file}`);
}
function sfxTrack(key, file) {
  return audio(key, `${sfx}${file}`);
}
function mapSFX(prefix, suffix, count) {
  const entries = [];
  for (let i = 0; i < count; i++) {
    const index = i.toString().padStart(2, "0");
    const key = `${prefix}${suffix}${index}`;
    const file = `${prefix}${suffix}${index}.mp3`;
    entries.push(sfxTrack(key, file));
  }
  return entries;
}
function loadSources() {
  customLog({ message: `Loading resources... ${ResourceEntries.length} entries`, loud: false, type: "info", source: "Sources.ts" });
  return Promise.all(
    ResourceEntries.map(({ key, src, type, frameRate }) => {
      return new Promise((resolve, reject) => {
        if (type === "image" || type === "spritesheet") {
          const img2 = new Image();
          img2.onload = () => {
            const fileName = src.split("/").pop();
            Resources[key] = type === "spritesheet" ? createSpriteSheet(img2, fileName, frameRate) : img2;
            resolve();
          };
          img2.onerror = () => reject(new Error(`Failed to load image: ${src}`));
          img2.src = src;
        } else if (type === "audio") {
          const audio2 = new Audio();
          audio2.onloadeddata = () => {
            Resources[key] = audio2;
            resolve();
          };
          audio2.onerror = () => reject(new Error(`Failed to load audio: ${src}`));
          audio2.src = src;
        } else if (type === "video") {
          const video = document.createElement("video");
          video.onloadeddata = () => {
            Resources[key] = video;
            resolve();
          };
          video.onerror = () => reject(new Error(`Failed to load video: ${src}`));
          video.src = src;
        } else {
          reject(new Error(`Unsupported type: ${type}`));
        }
      });
    })
  ).then(() => {
    customLog({
      message: `\u2705 All resources loaded: ${Object.keys(Resources).join(", ")}`,
      loud: false,
      type: "info",
      source: "Sources.ts"
    });
  });
}

// src/Audio.ts
var audioContext = new AudioContext();
var retryInterval = 5e3;
var retryAttempts = 3e4;
var ambienceSource = null;
var bgmSource = null;
var masterVolume = 0.25;
var sfxVolume = 0.8;
var lastGlobalOneShotTime = 0;
var bgmTimerHandle = null;
var lastPlayedTrack = null;
var soundBuffers = /* @__PURE__ */ new Map();
function initAudio() {
  try {
    retry(() => userInteracted, retryInterval, retryAttempts).then(() => {
      initBGM();
      playLoop("ambience", audioPreferences.ambience);
    }).catch(() => {
      customLog({
        message: "User did not interact within timeout; ambience not started.",
        type: "warn",
        source: "Audio.ts",
        loud: false
      });
    });
    const soundTypes = /* @__PURE__ */ new Set();
    Object.keys(Resources).forEach((key) => {
      if (key.startsWith("sfx_")) {
        const parts = key.split("_");
        if (parts.length >= 2) {
          soundTypes.add(parts[1]);
        }
      }
    });
    Object.entries(Resources).forEach(([key, resource]) => {
      if (key.startsWith("sfx_") && resource instanceof HTMLAudioElement) {
        fetch(resource.src).then((res) => res.arrayBuffer()).then((data) => audioContext.decodeAudioData(data)).then((buffer) => {
          soundBuffers.set(key, buffer);
        }).catch((err) => {
          customLog({
            message: `\u274C Failed to decode buffer for ${key}: ${err}`,
            type: "error",
            source: "Audio.ts",
            loud: false
          });
        });
      }
    });
    customLog({
      message: `Audio system initialized - Cached buffers for: ${Array.from(soundTypes).join(", ")}`,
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
function initBGM() {
  startBGMTimerLoop();
}
function playLoop(resourceKey, volume = masterVolume, isBGM = false) {
  try {
    if (!userInteracted)
      return;
    const audio2 = Resources[resourceKey];
    if (!(audio2 instanceof HTMLAudioElement)) {
      customLog({
        message: `Invalid audio resource: ${resourceKey}`,
        type: "error",
        source: "Audio.ts",
        loud: false
      });
      return;
    }
    fetch(audio2.src).then((res) => res.arrayBuffer()).then((data) => audioContext.decodeAudioData(data)).then((buffer) => {
      const source = audioContext.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const channel = isBGM ? "MUSIC" : "AMBIENCE";
      const gain = sendToMixer(channel, volume);
      source.connect(gain);
      source.start();
      if (isBGM) {
        if (bgmSource)
          bgmSource.stop();
        bgmSource = source;
      } else {
        if (ambienceSource)
          ambienceSource.stop();
        ambienceSource = source;
      }
      customLog({
        message: `Loop started: ${resourceKey} (${channel})`,
        type: "info",
        source: "Audio.ts",
        loud: false
      });
      if (isBGM) {
        source.onended = () => {
          if (!userInteracted)
            return;
          customLog({
            message: `BGM finished: ${resourceKey}, starting silence timer`,
            type: "info",
            source: "Audio.ts",
            loud: false
          });
          startBGMTimerLoop();
        };
      }
    }).catch((error) => {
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
var lastSoundTypePlayTime = /* @__PURE__ */ new Map();
function playOneShot(soundKey, volume = sfxVolume, soundType = "general") {
  const now = performance.now();
  if (now - lastGlobalOneShotTime < AUDIO.BUFFER.GLOBAL)
    return;
  const lastTypePlay = lastSoundTypePlayTime.get(soundType) || 0;
  if (now - lastTypePlay < AUDIO.BUFFER.POOL)
    return;
  if (!userInteracted)
    return;
  const buffer = soundBuffers.get(soundKey);
  if (!buffer) {
    customLog({
      message: `\u26A0\uFE0F Sound buffer not found for: ${soundKey}`,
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
function triggerSound(type, subType, volume = sfxVolume) {
  const candidates = getMatchingSFXKeys(type, subType);
  if (candidates.length === 0) {
    customLog({
      message: `\u26A0\uFE0F No SFX found for type "${type}" ${subType ? `with subtype "${subType}"` : ""}`,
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
      message: `\u26A0\uFE0F Resource key "${selectedKey}" is not a valid audio element`,
      type: "error",
      source: "Audio.ts",
      loud: false
    });
    return;
  }
  playOneShot(selectedKey, volume, type);
}
function getMatchingSFXKeys(type, subType) {
  const pattern = subType ? `sfx_${type}_${subType}_` : `sfx_${type}_`;
  return Object.keys(Resources).filter((key) => key.startsWith(pattern));
}
function sendToMixer(channel, baseVolume) {
  const input = Math.max(0, Math.min(1, baseVolume));
  const mixed = input * AUDIO.MIXER[channel] * AUDIO.MIXER.MASTER;
  const gain = audioContext.createGain();
  gain.gain.value = mixed;
  gain.connect(audioContext.destination);
  return gain;
}
function getRandomBGMTrack() {
  if (AUDIO.BGM.TRACKS.length === 0)
    return null;
  if (AUDIO.BGM.TRACKS.length === 1)
    return AUDIO.BGM.TRACKS[0];
  let candidates = AUDIO.BGM.TRACKS.filter((track) => track !== lastPlayedTrack);
  if (candidates.length === 0)
    candidates = AUDIO.BGM.TRACKS;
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
      playLoop(track, audioPreferences.bgm, true);
    }
  }, delay);
}

// src/Game.ts
var lastFootstepTime = /* @__PURE__ */ new Map();
function initObjects() {
  court = createCourt();
  contestants = createContestants();
  ball = createBall();
}
function getDynamicObjects() {
  return [ball, ...contestants];
}
var court;
function createCourt() {
  const centerOffset = getCenterOffset();
  return {
    renderLayer: "static" /* Static */,
    centerY: centerOffset.y + COURT.HEIGHT / 2,
    courtWidth: COURT.WIDTH,
    kitchenZone: {
      name: "kitchen",
      transform: {
        x: centerOffset.x,
        y: centerOffset.y + COURT.HEIGHT / 2 - COURT.KITCHEN_HEIGHT
      },
      scale: {
        x: COURT.WIDTH,
        y: COURT.KITCHEN_HEIGHT * 2
      }
    },
    serveBoxes: [
      {
        name: "topLeft",
        transform: { x: centerOffset.x, y: centerOffset.y },
        scale: { x: COURT.WIDTH / 2, y: COURT.SERVE_AREA_HEIGHT }
      },
      {
        name: "topRight",
        transform: { x: centerOffset.x + COURT.WIDTH / 2, y: centerOffset.y },
        scale: { x: COURT.WIDTH / 2, y: COURT.SERVE_AREA_HEIGHT }
      },
      {
        name: "bottomLeft",
        transform: { x: centerOffset.x, y: centerOffset.y + COURT.HEIGHT - COURT.SERVE_AREA_HEIGHT },
        scale: { x: COURT.WIDTH / 2, y: COURT.SERVE_AREA_HEIGHT }
      },
      {
        name: "bottomRight",
        transform: { x: centerOffset.x + COURT.WIDTH / 2, y: centerOffset.y + COURT.HEIGHT - COURT.SERVE_AREA_HEIGHT },
        scale: { x: COURT.WIDTH / 2, y: COURT.SERVE_AREA_HEIGHT }
      }
    ],
    servePositions: [
      {
        name: "topLeftServe",
        transform: {
          x: centerOffset.x,
          y: 0
          // start at top of canvas
        },
        scale: {
          x: COURT.WIDTH / 2,
          y: centerOffset.y
          // height from 0 to court start
        }
      },
      {
        name: "topRightServe",
        transform: {
          x: centerOffset.x + COURT.WIDTH / 2,
          y: 0
        },
        scale: {
          x: COURT.WIDTH / 2,
          y: centerOffset.y
        }
      },
      {
        name: "bottomLeftServe",
        transform: {
          x: centerOffset.x,
          y: centerOffset.y + COURT.HEIGHT
          // start at bottom of court
        },
        scale: {
          x: COURT.WIDTH / 2,
          y: CANVAS.HEIGHT - (centerOffset.y + COURT.HEIGHT)
          // fill to canvas bottom
        }
      },
      {
        name: "bottomRightServe",
        transform: {
          x: centerOffset.x + COURT.WIDTH / 2,
          y: centerOffset.y + COURT.HEIGHT
        },
        scale: {
          x: COURT.WIDTH / 2,
          y: CANVAS.HEIGHT - (centerOffset.y + COURT.HEIGHT)
        }
      }
    ],
    centerLine: {
      startPos: { x: centerOffset.x + COURT.WIDTH / 2, y: centerOffset.y },
      endPos: { x: centerOffset.x + COURT.WIDTH / 2, y: centerOffset.y + COURT.HEIGHT }
    },
    midLine: {
      startPos: { x: centerOffset.x, y: centerOffset.y + COURT.HEIGHT / 2 },
      endPos: { x: centerOffset.x + COURT.WIDTH, y: centerOffset.y + COURT.HEIGHT / 2 }
    }
  };
}
var contestants;
function createContestants() {
  const { servePositions } = court;
  const playerZone = servePositions.find((p) => p.name === "bottomRightServe");
  const botZone = servePositions.find((p) => p.name === "topLeftServe");
  return [
    {
      renderLayer: "dynamic" /* Dynamic */,
      id: "player",
      transform: {
        x: playerZone.transform.x + playerZone.scale.x / 2 - CONTESTANT.WIDTH / 2,
        y: playerZone.transform.y + playerZone.scale.y / 2 - CONTESTANT.HEIGHT / 2,
        z: 0
      },
      scale: { x: CONTESTANT.WIDTH, y: CONTESTANT.HEIGHT },
      physics: {
        velocity: { x: 0, y: 0, z: 0 },
        acceleration: CONTESTANT.ACCELERATION,
        friction: CONTESTANT.FRICTION,
        maxSpeed: CONTESTANT.MAX_SPEED
      },
      paddleRotation: 0,
      lastSwingTime: 0
    },
    {
      renderLayer: "dynamic" /* Dynamic */,
      id: "bot",
      transform: {
        x: botZone.transform.x + botZone.scale.x / 2 - CONTESTANT.WIDTH / 2,
        y: botZone.transform.y + botZone.scale.y / 2 - CONTESTANT.HEIGHT / 2,
        z: 0
      },
      scale: { x: CONTESTANT.WIDTH, y: CONTESTANT.HEIGHT },
      physics: {
        velocity: { x: 0, y: 0, z: 0 },
        acceleration: CONTESTANT.ACCELERATION,
        friction: CONTESTANT.FRICTION,
        maxSpeed: CONTESTANT.MAX_SPEED
      },
      paddleRotation: 0,
      lastSwingTime: 0
    }
  ];
}
function getPlayer() {
  return contestants.find((c) => c.id === "player");
}
function getBot() {
  return contestants.find((c) => c.id === "bot");
}
function footstep(contestant, currentLocation) {
  if (!currentLocation.isMoving || currentLocation.speed < AUDIO.FOOTSTEPS.MIN_SPEED_THRESHOLD) {
    return;
  }
  const now = performance.now();
  const lastStep = lastFootstepTime.get(contestant.id) || 0;
  const speedMultiplier = Math.max(0.5, currentLocation.normalizedSpeed);
  const adjustedInterval = AUDIO.FOOTSTEPS.STEP_INTERVAL_MS / speedMultiplier;
  if (now - lastStep >= adjustedInterval) {
    const px = contestant.transform.x + contestant.scale.x / 2;
    const py = contestant.transform.y + contestant.scale.y / 2;
    const volume = AUDIO.FOOTSTEPS.MIN_VOLUME + currentLocation.normalizedSpeed * (AUDIO.FOOTSTEPS.MAX_VOLUME - AUDIO.FOOTSTEPS.MIN_VOLUME);
    triggerSound("footstep", currentLocation.surface, volume);
    spawnParticle({ x: px, y: py }, Resources["smoke"]);
    lastFootstepTime.set(contestant.id, now);
    customLog({
      message: `${contestant.id} footstep on ${currentLocation.surface} at volume ${volume.toFixed(2)}`,
      type: "info",
      source: "Audio.ts",
      loud: true
    });
  }
}
var ball;
function createBall() {
  const centerOffset = getCenterOffset();
  return {
    renderLayer: "dynamic" /* Dynamic */,
    transform: {
      x: centerOffset.x + COURT.WIDTH / 2,
      y: centerOffset.y + COURT.HEIGHT / 2,
      z: 0
    },
    physics: {
      velocity: {
        x: BALL.BASE_SPEED * (Math.random() > 0.5 ? 1 : -1),
        y: BALL.BASE_SPEED * (Math.random() > 0.5 ? 1 : -1),
        z: 5 + Math.random() * 3
      },
      acceleration: BALL.ACCELERATION,
      friction: BALL.FRICTION,
      maxSpeed: BALL.BASE_SPEED
    },
    radius: BALL.RADIUS,
    color: "#fff",
    ballState: {
      currentState: "inBounds",
      lastTouch: {
        source: null,
        time: 0
      },
      location: null,
      bounceHistory: []
    }
  };
}
function resetBall() {
  ball = createBall();
}
function getPaddle(options) {
  const { contestant, offset } = options;
  if (!contestant.isSwinging)
    return;
  const angle = contestant.paddleRotation;
  const centerX = contestant.transform.x + contestant.scale.x / 2;
  const centerY = contestant.transform.y + contestant.scale.y / 2;
  const rootX = centerX + Math.cos(angle) * offset;
  const rootY = centerY + Math.sin(angle) * offset;
  const paddedLength = PADDLE.LENGTH + PADDLE.Y_PADDING * 2;
  const paddedWidth = PADDLE.WIDTH + PADDLE.X_PADDING * 2;
  const paddedDx = Math.cos(angle) * paddedLength;
  const paddedDy = Math.sin(angle) * paddedLength;
  const paddedPerpX = -Math.sin(angle) * (paddedWidth / 2);
  const paddedPerpY = Math.cos(angle) * (paddedWidth / 2);
  const paddedRootX = rootX - Math.cos(angle) * PADDLE.Y_PADDING;
  const paddedRootY = rootY - Math.sin(angle) * PADDLE.Y_PADDING;
  const corners = [
    { x: paddedRootX + paddedPerpX, y: paddedRootY + paddedPerpY },
    // Top Left
    { x: paddedRootX - paddedPerpX, y: paddedRootY - paddedPerpY },
    // Bottom Left
    { x: paddedRootX + paddedDx - paddedPerpX, y: paddedRootY + paddedDy - paddedPerpY },
    // Bottom Right
    { x: paddedRootX + paddedDx + paddedPerpX, y: paddedRootY + paddedDy + paddedPerpY }
    // Top Right
  ];
  const center = {
    x: (corners[0].x + corners[2].x) / 2,
    y: (corners[0].y + corners[2].y) / 2
  };
  return { corners, center };
}

// src/Render.ts
var headRotations = /* @__PURE__ */ new Map();
var bodyRotations = /* @__PURE__ */ new Map();
var childRotations = /* @__PURE__ */ new Map();
var childFollowSpeed = 0.5;
var minRotationDelta = 0.01;
function draw(renderContext) {
  if (!renderContext)
    throw new Error("RenderContext is required for graphics.");
  const renderInfo = {
    renderContext,
    ball,
    contestants,
    resources: Resources
  };
  render(renderInfo);
}
function render(info) {
  const { renderContext } = info;
  renderContext.ctx.clearRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
  renderContext.renderer.clearRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
  renderContext.finalRenderer.clearRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
  if (!visualPreferences.effects.enabled || !visualPreferences.effects.motionBlur.enabled) {
    renderContext.dynamicRenderer.clearRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
  }
  if (renderContext.renderer && renderContext.renderer.canvas) {
    customLog({ message: `Renderer ready \u2192 renderContext.renderer.canvas.width + x  renderContext.renderer.canvas.height`, loud: true, type: "info", source: "Render.ts" });
  }
  renderBackground(info);
  renderCourt(info);
  particlePass(info);
  renderNet(info);
  dynamicPass(info);
  volumePass(info);
  composeLayers(info);
  colorCorrectionPass(info);
  bloomPass(info);
  chromaPass(info);
  vignettePass(info);
  renderDebug(info);
}
function renderBackground(info) {
  const { renderContext, resources } = info;
  const grass = resources["grass"];
  if (grass instanceof HTMLImageElement) {
    renderContext.renderer.drawImage(
      grass,
      0,
      0,
      CANVAS.WIDTH,
      CANVAS.HEIGHT
    );
  } else {
    renderContext.renderer.fillStyle = "#3e703e";
    renderContext.renderer.fillRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
  }
  const grassOverlay = resources["grass_overlay"];
  if (grassOverlay instanceof HTMLImageElement) {
    renderContext.renderer.drawImage(
      grassOverlay,
      0,
      0,
      CANVAS.WIDTH,
      CANVAS.HEIGHT
    );
  } else {
    return;
  }
}
function renderCourt(info) {
  const { renderContext, resources } = info;
  const centerOffset = getCenterOffset();
  const court2 = resources["court"];
  if (court2 instanceof HTMLImageElement) {
    renderContext.renderer.drawImage(
      court2,
      centerOffset.x,
      centerOffset.y,
      COURT.WIDTH,
      COURT.HEIGHT
    );
  } else {
    renderContext.renderer.fillStyle = "#518c52";
    renderContext.renderer.fillRect(
      centerOffset.x,
      centerOffset.y,
      COURT.WIDTH,
      COURT.HEIGHT
    );
  }
}
function renderNet(info) {
  const { renderContext, resources } = info;
  const centerOffset = getCenterOffset();
  const netY = centerOffset.y + COURT.HEIGHT / 2;
  const netShadow = resources["netshadow"];
  if (netShadow instanceof HTMLImageElement) {
    renderContext.renderer.drawImage(
      netShadow,
      centerOffset.x,
      netY,
      COURT.WIDTH,
      netShadow.height
    );
  }
  const net = resources["net"];
  if (net instanceof HTMLImageElement) {
    renderContext.renderer.drawImage(
      net,
      centerOffset.x,
      netY,
      COURT.WIDTH,
      net.height
    );
  }
}
function renderContestants(info) {
  const { renderContext, resources } = info;
  for (let contestant of contestants) {
    if (!contestant.parts) {
      contestant.parts = createContestantParts(resources);
    }
    const origin = {
      x: contestant.transform.x + contestant.scale.x / 2,
      y: contestant.transform.y + contestant.scale.y / 2
    };
    for (const part of contestant.parts) {
      const isHead = part.sprite === resources["default_head"];
      let headRotation = void 0;
      if (isHead) {
        const dx = ball.transform.x - origin.x;
        const dy = ball.transform.y - origin.y;
        let targetRotation = Math.atan2(dy, dx) + Math.PI / 2;
        if (contestant.id === "bot") {
          targetRotation -= Math.PI;
        }
        const currentRotation = headRotations.get(contestant) || 0;
        let rotationDiff = targetRotation - currentRotation;
        while (rotationDiff > Math.PI)
          rotationDiff -= 2 * Math.PI;
        while (rotationDiff < -Math.PI)
          rotationDiff += 2 * Math.PI;
        const maxRotation = Math.PI / 4;
        if (Math.abs(rotationDiff) > minRotationDelta) {
          const clampedDiff = Math.max(-maxRotation, Math.min(maxRotation, rotationDiff));
          const newRotation = currentRotation + clampedDiff * childFollowSpeed;
          headRotations.set(contestant, Math.max(-maxRotation, Math.min(maxRotation, newRotation)));
        }
        headRotation = headRotations.get(contestant) ?? 0;
      }
      const isBody = part.sprite === resources["default_body"];
      if (isBody) {
        const velocityX = contestant.physics.velocity.x;
        let targetBodyRotation = 0;
        if (contestant.id === "bot") {
          if (Math.abs(velocityX) > BOT.ROTATION_VELOCITY_THRESHOLD) {
            targetBodyRotation = velocityX > 0 ? -Math.PI / 4 : Math.PI / 4;
          }
        } else {
          if (Math.abs(velocityX) > 0.1) {
            targetBodyRotation = velocityX > 0 ? Math.PI / 4 : -Math.PI / 4;
          }
        }
        const currentBodyRotation = bodyRotations.get(contestant) || 0;
        const bodyDelta = targetBodyRotation - currentBodyRotation;
        let newBodyRotation = currentBodyRotation;
        if (Math.abs(bodyDelta) > minRotationDelta) {
          newBodyRotation = currentBodyRotation + bodyDelta * childFollowSpeed;
          bodyRotations.set(contestant, newBodyRotation);
        }
        if (!part.transform) {
          part.transform = {
            position: { x: 0, y: 0 },
            rotation: newBodyRotation,
            scale: { x: 1, y: 1 }
          };
        } else {
          part.transform.rotation = newBodyRotation;
        }
      }
      const isArmR = part.sprite === resources["default_arm_R"];
      if (isArmR) {
        const isBot = contestant.id === "bot";
        const paddleRotation = contestant.paddleRotation;
        if (!part.transform) {
          part.transform = {
            position: { x: 0, y: 0 },
            rotation: paddleRotation,
            scale: { x: 1, y: 1 }
          };
        } else {
          if (isBot) {
            const current = part.transform.rotation;
            const delta = paddleRotation - current;
            const angleDiff = (delta + Math.PI) % (2 * Math.PI) - Math.PI;
            if (Math.abs(angleDiff) > BOT.ROTATION_VELOCITY_THRESHOLD) {
              part.transform.rotation += angleDiff * childFollowSpeed;
            }
          } else {
            part.transform.rotation = paddleRotation;
          }
        }
      }
      drawContestantPart(renderContext.dynamicRenderer, part, origin, contestant, headRotation);
    }
  }
}
function createContestantParts(resources) {
  const body = { sprite: resources["default_body"] };
  const head = { sprite: resources["default_head"], parent: body };
  const hat = { sprite: resources["default_hat"], parent: head };
  const armL = { sprite: resources["default_arm_L"], parent: body };
  const armR = { sprite: resources["default_arm_R"], parent: body };
  return [armL, armR, body, head, hat];
}
function drawContestantPart(ctx2, part, origin, contestant, overrideRotation) {
  if (overrideRotation !== void 0) {
    if (!part.transform) {
      part.transform = {
        position: { x: 0, y: 0 },
        rotation: overrideRotation,
        scale: { x: 1, y: 1 }
      };
    } else {
      part.transform.rotation = overrideRotation;
    }
  }
  let rotation = getInheritedRotation(part, 0);
  if (contestant?.id === "bot") {
    rotation += Math.PI;
  }
  ctx2.save();
  ctx2.translate(origin.x, origin.y);
  ctx2.rotate(rotation);
  ctx2.drawImage(
    part.sprite,
    -CONTESTANT.WIDTH / 2,
    -CONTESTANT.HEIGHT / 2,
    CONTESTANT.WIDTH,
    CONTESTANT.HEIGHT
  );
  ctx2.restore();
}
function getInheritedRotation(sprite2, baseRotation) {
  let rotation = baseRotation;
  if (sprite2.transform?.rotation) {
    rotation += sprite2.transform.rotation;
  }
  let current = sprite2.parent;
  while (current) {
    if (current.transform?.rotation) {
      if (sprite2.parent) {
        const currentChildRot = childRotations.get(sprite2) || 0;
        const targetRot = current.transform.rotation;
        const newRot = currentChildRot + (targetRot - currentChildRot) * childFollowSpeed;
        childRotations.set(sprite2, newRot);
        rotation += newRot;
      } else {
        rotation += current.transform.rotation;
      }
    }
    current = current.parent;
  }
  return rotation;
}
var PADDLE_FRAMES = [
  { angleMin: -105, angleMax: -75, frameXY: { x: 0, y: 500 } },
  // Frame 3: Player forward (-90°)
  { angleMin: -75, angleMax: -15, frameXY: { x: 0, y: 250 } },
  // Frame 2: Between forward and horizontal
  { angleMin: -15, angleMax: 15, frameXY: { x: 0, y: 0 } },
  // Frame 1: Horizontal (left/right)
  { angleMin: 15, angleMax: 75, frameXY: { x: 0, y: 250 } },
  // Frame 2: Between horizontal and forward
  { angleMin: 75, angleMax: 105, frameXY: { x: 0, y: 500 } },
  // Frame 3: Bot forward (90°)
  // Handle wrap-around cases
  { angleMin: 105, angleMax: Infinity, frameXY: { x: 0, y: 0 } },
  // Back to horizontal
  { angleMin: -Infinity, angleMax: -105, frameXY: { x: 0, y: 0 } }
  // Back to horizontal
];
function renderAllPaddles(info) {
  const { renderContext, contestants: contestants3, resources } = info;
  for (const contestant of contestants3) {
    renderPaddleShadow(info, contestant);
    renderPaddle({ renderContext, contestant, resources });
  }
}
function renderPaddle({
  renderContext,
  contestant,
  resources
}) {
  const resource = resources["paddle"];
  if (!resource || typeof resource !== "object" || !("frameInfo" in resource))
    return;
  const spriteSheet2 = resource;
  const frameSize = spriteSheet2.frameInfo.frameSize;
  const angle = contestant.paddleRotation;
  const angleDeg = angle * (180 / Math.PI);
  const frameXY = getPaddleFrame(angleDeg);
  const centerX = contestant.transform.x + contestant.scale.x / 2;
  const centerY = contestant.transform.y + contestant.scale.y / 2;
  const bodyPart = contestant.parts?.find((part) => part.sprite === resources["default_body"]);
  const bodyRotation = bodyPart?.transform?.rotation || 0;
  const adjustedBodyRotation = contestant.id === "bot" ? bodyRotation + Math.PI : bodyRotation;
  const rotatedOffsetX = Math.cos(adjustedBodyRotation) * PADDLE.OFFSET;
  const rotatedOffsetY = Math.sin(adjustedBodyRotation) * PADDLE.OFFSET;
  const rootX = centerX + Math.cos(angle) * rotatedOffsetX - Math.sin(angle) * rotatedOffsetY;
  const rootY = centerY + Math.sin(angle) * rotatedOffsetX + Math.cos(angle) * rotatedOffsetY;
  const shouldFlip = angleDeg < -15 || angleDeg > 165;
  const flipY = shouldFlip ? -1 : 1;
  renderContext.renderer.save();
  renderContext.renderer.translate(rootX, rootY);
  renderContext.renderer.rotate(angle + adjustedBodyRotation);
  renderContext.renderer.scale(PADDLE_VFX.SCALE.x, PADDLE_VFX.SCALE.y * flipY);
  renderContext.renderer.drawImage(
    spriteSheet2.image,
    frameXY.x,
    frameXY.y,
    frameSize.x,
    frameSize.y,
    0,
    -PADDLE.WIDTH / 2,
    PADDLE.LENGTH,
    PADDLE.WIDTH
  );
  renderContext.renderer.restore();
}
function getPaddleFrame(paddleRotationDeg) {
  for (const frame of PADDLE_FRAMES) {
    if (paddleRotationDeg >= frame.angleMin && paddleRotationDeg < frame.angleMax) {
      return frame.frameXY;
    }
  }
  return PADDLE_FRAMES[0].frameXY;
}
function renderPaddleShadow(info, contestant) {
  const { renderContext, resources } = info;
  const resource = resources["paddle"];
  if (!resource || typeof resource !== "object" || !("frameInfo" in resource))
    return;
  const spriteSheet2 = resource;
  const frameSize = spriteSheet2.frameInfo.frameSize;
  const angle = contestant.paddleRotation;
  const angleDeg = angle * (180 / Math.PI);
  const frameXY = getPaddleFrame(angleDeg);
  const centerX = contestant.transform.x + contestant.scale.x / 2;
  const centerY = contestant.transform.y + contestant.scale.y / 2;
  const bodyPart = contestant.parts?.find((part) => part.sprite === resources["default_body"]);
  const bodyRotation = bodyPart?.transform?.rotation || 0;
  const adjustedBodyRotation = contestant.id === "bot" ? bodyRotation + Math.PI : bodyRotation;
  const rotatedOffsetX = Math.cos(adjustedBodyRotation) * PADDLE.OFFSET;
  const rotatedOffsetY = Math.sin(adjustedBodyRotation) * PADDLE.OFFSET;
  const rootX = centerX + Math.cos(angle) * rotatedOffsetX - Math.sin(angle) * rotatedOffsetY;
  const rootY = centerY + Math.sin(angle) * rotatedOffsetX + Math.cos(angle) * rotatedOffsetY;
  renderContext.renderer.save();
  renderContext.renderer.translate(rootX + 3, rootY + 3);
  renderContext.renderer.rotate(angle + adjustedBodyRotation);
  renderContext.renderer.scale(PADDLE_VFX.SCALE.x, PADDLE_VFX.SCALE.y);
  renderContext.renderer.globalAlpha = PADDLE_VFX.SHADOW_OPACITY;
  renderContext.renderer.filter = `blur(${PADDLE_VFX.SHADOW_FADE}px) brightness(0)`;
  renderContext.renderer.drawImage(
    spriteSheet2.image,
    frameXY.x,
    frameXY.y,
    frameSize.x,
    frameSize.y,
    0,
    -PADDLE.WIDTH / 2,
    PADDLE.LENGTH,
    PADDLE.WIDTH
  );
  renderContext.renderer.restore();
}
function renderBallShadow(info) {
  const { renderContext } = info;
  const clampedZ = Math.max(0, Math.min(ball.transform.z, BALL_VFX.MAX_HEIGHT));
  const t = 1 - clampedZ / BALL_VFX.MAX_HEIGHT;
  const shadowSize = BALL_VFX.SHADOW_FAR_SIZE + (BALL_VFX.SHADOW_CLOSE_SIZE - BALL_VFX.SHADOW_FAR_SIZE) * t;
  renderContext.renderer.save();
  renderContext.renderer.beginPath();
  renderContext.renderer.filter = `blur(${BALL_VFX.SHADOW_FADE}px)`;
  renderContext.renderer.globalAlpha = BALL_VFX.SHADOW_OPACITY;
  renderContext.renderer.fillStyle = BALL_VFX.SHADOW_COLOR;
  renderContext.renderer.ellipse(ball.transform.x, ball.transform.y + BALL_VFX.SHADOW_OFFSET, shadowSize, shadowSize / 3, 0, 0, Math.PI * 2);
  renderContext.renderer.fill();
  renderContext.renderer.restore();
}
function renderBall(info) {
  const { renderContext, ball: ball2, resources } = info;
  const clampedZ = Math.max(0, Math.min(ball2.transform.z, BALL_VFX.MAX_HEIGHT));
  const t = 1 - clampedZ / BALL_VFX.MAX_HEIGHT;
  const ballSize = BALL_VFX.BALL_CLOSE_SIZE + (BALL_VFX.BALL_FAR_SIZE - BALL_VFX.BALL_CLOSE_SIZE) * t;
  const ballY = ball2.transform.y - ball2.transform.z;
  const resource = resources["ball"];
  if (typeof resource === "object" && resource !== null && "frameInfo" in resource) {
    const speedInfo = {
      direction: {
        x: ball2.physics.velocity.x,
        y: ball2.physics.velocity.y
      },
      velocity: BALL.BASE_SPEED
    };
    const frameDetails = getFrameBySpeed(speedInfo, resource);
    renderContext.dynamicRenderer.drawImage(
      frameDetails.spriteSheet.image,
      frameDetails.sx,
      frameDetails.sy,
      frameDetails.frameInfo.frameSize.x,
      frameDetails.frameInfo.frameSize.y,
      ball2.transform.x - ballSize / 2,
      ballY - ballSize / 2,
      ballSize,
      ballSize
    );
  } else {
    renderContext.dynamicRenderer.beginPath();
    renderContext.dynamicRenderer.fillStyle = ball2.color;
    renderContext.dynamicRenderer.arc(ball2.transform.x, ballY, ballSize, 0, Math.PI * 2);
    renderContext.dynamicRenderer.fill();
  }
}
function renderDebug(info) {
  const { renderContext } = info;
  debugView(renderContext.ctx);
}
function dynamicPass(info) {
  const { renderContext } = info;
  const effectsEnabled = visualPreferences.effects.enabled;
  const motionBlur = visualPreferences.effects.motionBlur;
  if (effectsEnabled && motionBlur) {
    motionBlurPass(info);
  }
  renderContestants(info);
  renderAllPaddles(info);
  renderBallShadow(info);
  renderBall(info);
  renderContext.ctx.save();
  renderContext.ctx.drawImage(renderContext.dynamicRenderer.canvas, 0, 0);
  renderContext.ctx.restore();
}
function composeLayers(info) {
  const { renderContext } = info;
  renderContext.ctx.save();
  renderContext.ctx.drawImage(renderContext.renderer.canvas, 0, 0);
  renderContext.ctx.drawImage(renderContext.dynamicRenderer.canvas, 0, 0);
  renderContext.ctx.drawImage(renderContext.finalRenderer.canvas, 0, 0);
  renderContext.ctx.restore();
}
function bloomPass(info) {
  const bloom = visualPreferences.effects.bloom;
  const enabled = visualPreferences.effects.enabled && bloom.enabled;
  if (!enabled)
    return;
  const threshold = bloom.threshold;
  const intensity = bloom.intensity;
  const blurAmount = bloom.blurAmount;
  const { renderContext } = info;
  const srcCanvas = renderContext.renderer.canvas;
  const mainCtx = renderContext.ctx;
  const scale = 0.25;
  const smallW = Math.floor(CANVAS.WIDTH * scale);
  const smallH = Math.floor(CANVAS.HEIGHT * scale);
  const smallCanvas = document.createElement("canvas");
  smallCanvas.width = smallW;
  smallCanvas.height = smallH;
  const smallCtx = smallCanvas.getContext("2d");
  smallCtx.drawImage(srcCanvas, 0, 0, smallW, smallH);
  const src = smallCtx.getImageData(0, 0, smallW, smallH);
  const glow = smallCtx.createImageData(smallW, smallH);
  const srcData = new Uint32Array(src.data.buffer);
  const glowData = new Uint32Array(glow.data.buffer);
  for (let i = 0; i < srcData.length; i++) {
    const pixel = srcData[i];
    const r2 = pixel & 255;
    const g = pixel >> 8 & 255;
    const b = pixel >> 16 & 255;
    const brightness = 0.2126 * r2 + 0.7152 * g + 0.0722 * b;
    glowData[i] = brightness >= threshold ? pixel : 0;
  }
  smallCtx.putImageData(glow, 0, 0);
  mainCtx.save();
  mainCtx.globalAlpha = intensity;
  mainCtx.globalCompositeOperation = "lighter";
  mainCtx.filter = `blur(${blurAmount}px)`;
  mainCtx.drawImage(smallCanvas, 0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
  mainCtx.restore();
}
var motionBlurFrameCounter = 0;
function motionBlurPass(info) {
  const motionBlur = visualPreferences.effects.motionBlur;
  const enabled = visualPreferences.effects.enabled && motionBlur.enabled;
  if (!enabled)
    return;
  const { renderContext } = info;
  const dyn = renderContext.dynamicRenderer;
  motionBlurFrameCounter += motionBlur.quality;
  if (motionBlurFrameCounter < 1)
    return;
  motionBlurFrameCounter -= 1;
  dyn.fillStyle = `rgba(0, 0, 0, ${1 - motionBlur.intensity})`;
  dyn.globalCompositeOperation = "destination-in";
  dyn.fillRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
  dyn.globalCompositeOperation = "source-over";
  const dynamicObjects = getDynamicObjects();
  for (const obj of dynamicObjects) {
    const { transform, physics } = obj;
    const trailX = transform.x - physics.velocity.x * 2;
    const trailY = transform.y - physics.velocity.y * 2;
    dyn.beginPath();
    dyn.arc(
      trailX + transform.scale?.x / 2 || 0,
      trailY + transform.scale?.y / 2 || 0,
      transform.scale?.x / 2 || 8,
      0,
      Math.PI * 2
    );
    dyn.fillStyle = "rgba(255,255,255,0.25)";
    dyn.fill();
  }
}
function chromaPass(info) {
  const chromaWarp = visualPreferences.effects.chromaWarp;
  const enabled = visualPreferences.effects.enabled && chromaWarp.enabled;
  if (!enabled || chromaWarp.intensity <= 0)
    return;
  const { ctx: ctx2, renderer } = info.renderContext;
  const width = CANVAS.WIDTH;
  const height = CANVAS.HEIGHT;
  const scaleFactor = 0.5;
  const sw = Math.floor(width * scaleFactor);
  const sh = Math.floor(height * scaleFactor);
  const base = document.createElement("canvas");
  base.width = sw;
  base.height = sh;
  const baseCtx = base.getContext("2d");
  baseCtx.drawImage(renderer.canvas, 0, 0, width, height, 0, 0, sw, sh);
  const baseImage = baseCtx.getImageData(0, 0, sw, sh);
  const red = new ImageData(sw, sh);
  const green = new ImageData(sw, sh);
  const blue = new ImageData(sw, sh);
  const src = baseImage.data;
  const r2 = red.data, g = green.data, b = blue.data;
  for (let i = 0; i < src.length; i += 4) {
    const rVal = src[i];
    const gVal = src[i + 1];
    const bVal = src[i + 2];
    const aVal = src[i + 3];
    const maxChannel = Math.max(rVal, gVal, bVal);
    const minChannel = Math.min(rVal, gVal, bVal);
    const contrast = (maxChannel - minChannel) / 255;
    const brightness = 0.299 * rVal + 0.587 * gVal + 0.114 * bVal;
    const brightnessNorm = brightness / 255;
    const fade = chromaWarp.intensity * Math.pow(contrast, 0.8) * (1 - Math.pow(brightnessNorm, 1.5));
    r2[i] = rVal * fade;
    r2[i + 1] = 0;
    r2[i + 2] = 0;
    r2[i + 3] = aVal;
    g[i] = 0;
    g[i + 1] = gVal * fade;
    g[i + 2] = 0;
    g[i + 3] = aVal;
    b[i] = 0;
    b[i + 1] = 0;
    b[i + 2] = bVal * fade;
    b[i + 3] = aVal;
  }
  const redCanvas = imageDataToCanvas(red);
  const greenCanvas = imageDataToCanvas(green);
  const blueCanvas = imageDataToCanvas(blue);
  const pxOffset = Math.floor(chromaWarp.shift);
  if (pxOffset === 0)
    return;
  ctx2.save();
  ctx2.globalCompositeOperation = "lighter";
  ctx2.filter = "brightness(100%) saturate(100%)";
  ctx2.drawImage(redCanvas, 0, 0, sw, sh, -pxOffset, 0, width, height);
  ctx2.globalAlpha = 0.9;
  ctx2.drawImage(greenCanvas, 0, 0, sw, sh, pxOffset, 0, width, height);
  ctx2.globalAlpha = 0.7;
  ctx2.drawImage(blueCanvas, 0, 0, sw, sh, 0, pxOffset, width, height);
  ctx2.restore();
}
function imageDataToCanvas(imageData) {
  const c = document.createElement("canvas");
  c.width = imageData.width;
  c.height = imageData.height;
  const cx = c.getContext("2d");
  cx.putImageData(imageData, 0, 0);
  return c;
}
var fogLayerOffsets = {};
function volumePass(info) {
  const { renderContext, resources } = info;
  const fog = visualPreferences.effects.fog;
  if (!(visualPreferences.effects.enabled && fog.enabled))
    return;
  const ctx2 = renderContext.finalRenderer;
  const canvasW = CANVAS.WIDTH;
  const canvasH = CANVAS.HEIGHT;
  for (let i = 0; i < fog.fogLayer.length; i++) {
    const layer = fog.fogLayer[i];
    if (!layer.enabled)
      continue;
    const textureKey = `cloud_overlay_0${i}`;
    const texture = resources[textureKey];
    if (!(texture instanceof HTMLImageElement))
      continue;
    const scaledW = canvasW * 2;
    const scaledH = canvasH * 2;
    if (!fogLayerOffsets[i]) {
      fogLayerOffsets[i] = { x: 0, y: 0 };
    }
    const offset = fogLayerOffsets[i];
    offset.x = (offset.x + layer.direction.x * TIME.timeScale) % scaledW;
    offset.y = (offset.y + layer.direction.y * TIME.timeScale) % scaledH;
    ctx2.globalAlpha = layer.opacity;
    ctx2.globalCompositeOperation = layer.blendMode;
    for (let x = -scaledW; x < canvasW + scaledW; x += scaledW) {
      for (let y = -scaledH; y < canvasH + scaledH; y += scaledH) {
        ctx2.drawImage(texture, x + offset.x, y + offset.y, scaledW, scaledH);
      }
    }
    ctx2.globalAlpha = 1;
    ctx2.globalCompositeOperation = "source-over";
  }
}
function colorCorrectionPass(info) {
  const { renderContext } = info;
  const ctx2 = renderContext.ctx;
  const effects = visualPreferences.effects;
  const enabled = effects.enabled;
  if (!enabled)
    return;
  const brightness = effects.colorCorrection.brightness;
  const saturation = effects.colorCorrection.saturation;
  if (brightness === 1 && saturation === 1)
    return;
  const brightnessPercent = brightness * 100;
  const saturationPercent = saturation * 100;
  ctx2.save();
  ctx2.filter = `brightness(${brightnessPercent}%) saturate(${saturationPercent}%)`;
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = CANVAS.WIDTH;
  tempCanvas.height = CANVAS.HEIGHT;
  const tempCtx = tempCanvas.getContext("2d");
  tempCtx.drawImage(ctx2.canvas, 0, 0);
  ctx2.clearRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
  ctx2.drawImage(tempCanvas, 0, 0);
  ctx2.restore();
}
function vignettePass(info) {
  const { renderContext } = info;
  const vignette = visualPreferences.effects.vignette;
  const enabled = visualPreferences.effects.enabled && vignette.enabled;
  if (!enabled || vignette.intensity <= 0)
    return;
  const ctx2 = renderContext.ctx;
  const centerX = CANVAS.WIDTH / 2;
  const centerY = CANVAS.HEIGHT / 2;
  const maxDistance = Math.sqrt(centerX * centerX + centerY * centerY);
  const vignetteRadius = maxDistance * (1 - vignette.radius);
  const gradient = ctx2.createRadialGradient(
    centerX,
    centerY,
    vignetteRadius,
    centerX,
    centerY,
    maxDistance
  );
  gradient.addColorStop(0, `rgba(0, 0, 0, 0)`);
  gradient.addColorStop(1, `rgba(0, 0, 0, ${vignette.intensity})`);
  ctx2.save();
  ctx2.globalCompositeOperation = "multiply";
  ctx2.fillStyle = gradient;
  ctx2.fillRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
  ctx2.restore();
}
function particlePass(info) {
  groundCover(info);
  renderParticle(dustParticles, info);
}
function groundCover(info) {
  const { renderContext } = info;
  for (const leaf of particles) {
    leaf.pos.x += leaf.vel.x;
    leaf.pos.y += leaf.vel.y;
    const frame = getFrameBySpeed({
      direction: leaf.vel,
      velocity: LEAF.MAX_SPEED
    }, leaf.sprite);
    const image2 = frame.spriteSheet.image;
    const sx = frame.sx;
    const sy = frame.sy;
    const sw = frame.frameInfo.frameSize.x;
    const sh = frame.frameInfo.frameSize.y;
    const dx = leaf.pos.x;
    const dy = leaf.pos.y;
    const dw = leaf.size;
    const dh = leaf.size;
    renderContext.renderer.save();
    renderContext.renderer.translate(dx, dy);
    renderContext.renderer.rotate(leaf.rot);
    renderContext.renderer.drawImage(image2, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh);
    renderContext.renderer.restore();
  }
}
function renderParticle(particles2, info) {
  const { renderContext } = info;
  const now = performance.now();
  for (const p of particles2) {
    const f = p.sprite.frameInfo;
    const row = p.sprite.image.width / f.frameSize.x;
    const sx = f.currentFrame % row * f.frameSize.x;
    const sy = Math.floor(f.currentFrame / row) * f.frameSize.y;
    const lifetimeProgress = p.lifetime && p.birthTime !== void 0 ? Math.min((now - p.birthTime) / p.lifetime, 1) : 0;
    const growthFactor = 1 + (DUST.SIZE_OVER_LIFETIME - 1) * lifetimeProgress;
    const currentSize = p.size * growthFactor;
    const initialOpacity = p.opacity ?? 1;
    const fadedOpacity = initialOpacity * (1 - lifetimeProgress * (1 - DUST.OPACITY_OVER_LIFETIME));
    renderContext.renderer.save();
    renderContext.renderer.globalAlpha = fadedOpacity;
    renderContext.renderer.translate(p.pos.x, p.pos.y);
    renderContext.renderer.rotate(p.rot);
    renderContext.renderer.drawImage(
      p.sprite.image,
      sx,
      sy,
      f.frameSize.x,
      f.frameSize.y,
      -currentSize / 2,
      -currentSize / 2,
      currentSize,
      currentSize
    );
    renderContext.renderer.restore();
  }
}

// src/State.ts
var initMatchState = () => {
  resetMatchState();
  resetRallyState();
  resetResults();
  setCurrentServer(DEFAULT_MATCH_STATE.currentServer);
  customLog({
    message: `Game initialized \u2014 server: ${DEFAULT_MATCH_STATE.currentServer}, round: ${DEFAULT_MATCH_STATE.currentRound}, score: ${DEFAULT_MATCH_STATE.currentScore.player}-${DEFAULT_MATCH_STATE.currentScore.bot}`,
    type: "info",
    source: "state.ts",
    loud: false
  });
};
var state = DEFAULT_MATCH_STATE.state;
var currentRound = DEFAULT_MATCH_STATE.currentRound;
var currentScore = { ...DEFAULT_MATCH_STATE.currentScore };
var currentServer = DEFAULT_MATCH_STATE.currentServer;
var currentWaitingTime = DEFAULT_MATCH_STATE.currentWaitingTime;
var timeBetweenRounds = DEFAULT_MATCH_STATE.timeBetweenRounds;
var setCurrentServer = (s) => currentServer = s;
var resetMatchState = () => {
  state = DEFAULT_MATCH_STATE.state;
  currentRound = DEFAULT_MATCH_STATE.currentRound;
  currentScore.player = DEFAULT_MATCH_STATE.currentScore.player;
  currentScore.bot = DEFAULT_MATCH_STATE.currentScore.bot;
  currentServer = DEFAULT_MATCH_STATE.currentServer;
  currentWaitingTime = DEFAULT_MATCH_STATE.currentWaitingTime;
};
var rallyState = "idle";
var resetRallyState = () => rallyState = "idle";
var matchResults = DEFAULT_MATCH_STATE.matchResult;
var roundResults = [...DEFAULT_MATCH_STATE.roundResults];
var resetResults = () => {
  matchResults = DEFAULT_MATCH_STATE.matchResult;
  roundResults = [...DEFAULT_MATCH_STATE.roundResults];
};

// src/Main.ts
var canvas;
var ctx;
var rendererCanvas;
var rendererCtx;
var dynamicCanvas;
var dynamicCtx;
var finalCanvas;
var finalCtx;
var keys = {};
var lastTime = performance.now();
var accumulator = 0;
var updateInterval = 1e3 / 80;
window.initPickleball = function(initPrefs) {
  if (!initPrefs || !initPrefs.target.container) {
    throw new Error("initPickleball: 'container' is required in InitOptions");
  }
  initCanvas(initPrefs);
  const scale = initPrefs.prefs.game.scale ?? 1;
  loadSources().then(() => {
    initOptions(initPrefs.prefs ?? null);
    initAudio();
    scaleCanvas(scale);
    initMatchState();
    initObjects();
    generateWeather(Resources);
    loop();
    customLog({ message: "Starting game loop...", loud: false, type: "info", source: "Main.ts" });
  }).catch((err) => {
    customLog({ message: `Error loading resources: ${err}`, loud: false, type: "error", source: "Main.ts" });
  });
};
function initCanvas(initPrefs) {
  CANVAS.WIDTH = initPrefs.target.width;
  CANVAS.HEIGHT = initPrefs.target.height;
  canvas = document.createElement("canvas");
  canvas.id = "game";
  ctx = canvas.getContext("2d");
  if (!ctx)
    throw new Error("2D context not available on the canvas");
  rendererCanvas = document.createElement("canvas");
  rendererCanvas.width = CANVAS.WIDTH;
  rendererCanvas.height = CANVAS.HEIGHT;
  rendererCtx = rendererCanvas.getContext("2d");
  if (!rendererCtx)
    throw new Error("2D context not available on the renderer canvas");
  dynamicCanvas = document.createElement("canvas");
  dynamicCanvas.width = CANVAS.WIDTH;
  dynamicCanvas.height = CANVAS.HEIGHT;
  dynamicCtx = dynamicCanvas.getContext("2d");
  if (!dynamicCtx)
    throw new Error("2D context not available on the dynamic renderer canvas");
  finalCanvas = document.createElement("canvas");
  finalCanvas.width = CANVAS.WIDTH;
  finalCanvas.height = CANVAS.HEIGHT;
  finalCtx = finalCanvas.getContext("2d");
  if (!finalCtx)
    throw new Error("2D context not available on the renderer canvas");
  initPrefs.target.container.appendChild(canvas);
}
function scaleCanvas(scale) {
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
function getCanvas(name) {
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
document.addEventListener("keydown", (e) => {
  keys[e.key] = true;
  if (e.key === " ")
    controls.swing = true;
  if (e.key === "ArrowLeft")
    controls.hand.x = -1;
  else if (e.key === "ArrowRight")
    controls.hand.x = 1;
  if (e.key === "a")
    controls.move.x = -1;
  else if (e.key === "d")
    controls.move.x = 1;
  else if (e.key === "w")
    controls.move.y = -1;
  else if (e.key === "s")
    controls.move.y = 1;
});
document.addEventListener("keyup", (e) => {
  keys[e.key] = false;
  if (e.key === " ")
    controls.swing = false;
  if (e.key === "ArrowLeft" && controls.hand.x === -1 || e.key === "ArrowRight" && controls.hand.x === 1) {
    controls.hand.x = 0;
  }
  if (e.key === "a" && controls.move.x === -1 || e.key === "d" && controls.move.x === 1) {
    controls.move.x = 0;
  }
  if (e.key === "w" && controls.move.y === -1 || e.key === "s" && controls.move.y === 1) {
    controls.move.y = 0;
  }
});
function loop(now = performance.now()) {
  requestAnimationFrame(loop);
  if (!ctx || !rendererCtx || !dynamicCtx)
    return;
  if (TIME.timeScale === 0)
    return;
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
export {
  getCanvas,
  scaleCanvas
};
//# sourceMappingURL=build.js.map
