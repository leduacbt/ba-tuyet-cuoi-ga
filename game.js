/* ============================================================
 * game.js — "Bà Tuyết Cưỡi Gà" (Diamond Flappy Pixel)
 * Tight 2D pixel arcade engine inspired by classic Flappy Bird
 * with authentic Vietnamese countryside vibes & juicy game feel.
 * ============================================================ */

(function () {
  'use strict';

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const W = 288;
  const H = 512;
  const GROUND_Y = 434; // Top surface of ground strip (78px tall)
  const HERO_SIZE = 46;

  // Compile all crisp pixel-art sprites once
  const SPRITES = window.GAME_SPRITES.compileAll();
  const AUDIO = window.GAME_AUDIO;

  // DOM UI refs
  const titleOverlay = document.getElementById('titleOverlay');
  const readyOverlay = document.getElementById('readyOverlay');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const gameoverOverlay = document.getElementById('gameoverOverlay');
  const liveScoreEl = document.getElementById('liveScore');
  const bestPillEl = document.getElementById('bestPill');
  const playBtn = document.getElementById('playBtn');
  const retryBtn = document.getElementById('retryBtn');
  const resumeBtn = document.getElementById('resumeBtn');
  const pauseHomeBtn = document.getElementById('pauseHomeBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const sfxBtn = document.getElementById('sfxBtn');
  const musicBtn = document.getElementById('musicBtn');
  const medalSlot = document.getElementById('medalSlot');
  const medalTierName = document.getElementById('medalTierName');
  const finalScoreEl = document.getElementById('finalScore');
  const finalBestEl = document.getElementById('finalBest');
  const newBestBadge = document.getElementById('newBestBadge');
  const drumstickChip = document.getElementById('drumstickChip');
  const diamondChip = document.getElementById('diamondChip');
  const rankQuoteEl = document.getElementById('rankQuote');

  // Inject crisp pixel icons into scoreboard loot chips
  function injectMiniCanvas(parent, spriteCanvas) {
    const clone = document.createElement('canvas');
    clone.width = spriteCanvas.width;
    clone.height = spriteCanvas.height;
    const c = clone.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.drawImage(spriteCanvas, 0, 0);
    parent.insertBefore(clone, parent.firstChild);
  }
  injectMiniCanvas(drumstickChip, SPRITES.drumstick);
  injectMiniCanvas(diamondChip, SPRITES.diamond);

  // Tuned arcade physics constants (pixels / second)
  const PHYSICS = {
    gravity: 900,
    flapVy: -278,
    maxFallVy: 460,
    baseSpeed: 102,
    maxSpeed: 142,
    pipeWidth: 50,
    pipeGapBase: 136,
    pipeGapMin: 114,
    pipeSpacing: 176,
    playerX: 74,
  };

  // Game state machine: 'title' | 'ready' | 'playing' | 'paused' | 'dying' | 'gameover'
  let state = 'title';
  let score = 0;
  let bestScore = 0;
  let drumsticks = 0;
  let diamonds = 0;
  let isNewBest = false;
  let gameOverLock = 0; // Prevents accidental instant restart on panic tap
  let lastTimestamp = 0;
  let elapsedTime = 0;

  // Juice / FX state
  let hitStopTimer = 0;
  let flashAlpha = 0;
  let shakeTimer = 0;
  let shakeStrength = 0;
  let scoreBumpTimer = 0;

  // World scroll offsets
  let groundScroll = 0;
  let villageScroll = 0;
  let hillsScroll = 0;
  let cloudScroll = 0;

  // Entities
  const player = {
    x: PHYSICS.playerX,
    y: 210,
    vy: 0,
    rot: 0,
    wingTimer: 0,
    wingPhase: 0, // 0=mid, 1=down, 2=up
    flapBoostTimer: 0,
    squashX: 1,
    squashY: 1,
    bonked: false,
    dizzyAngle: 0,
  };

  let pipes = [];
  let pickups = [];
  let particles = [];
  let callouts = [];

  // Load persisted high score
  try {
    bestScore = parseInt(localStorage.getItem('batuyet_best_score') || '0', 10) || 0;
  } catch (_) {}
  updateBestPill();
  syncAudioButtons();

  // Ambient village props generated deterministically so the village feels handcrafted
  const CLOUDS = [
    { x: 18, y: 48, w: 46, h: 16, speed: 0.16 },
    { x: 120, y: 84, w: 36, h: 13, speed: 0.11 },
    { x: 212, y: 38, w: 54, h: 18, speed: 0.19 },
    { x: 295, y: 102, w: 40, h: 14, speed: 0.13 },
  ];

  // Twinkling stars for dusk/night sky cycle
  const STARS = Array.from({ length: 28 }, (_, i) => ({
    x: (i * 53 + 17) % W,
    y: (i * 37 + 11) % 210,
    phase: i * 1.1,
    big: i % 5 === 0,
  }));

  // Repeating Vietnamese village skyline tile (384px wide)
  // Inspired by the uploaded photo: white two-story house with columns & balcony,
  // tiled-roof rural homes, iron picket fence, lush village trees & bamboo!
  const VILLAGE_TILE_W = 384;

  // Milestone Vietnamese callouts
  const MILESTONES = {
    1: 'KHỞI ĐẦU ĐỈNH!',
    5: 'TUYỆT VỜI!',
    10: 'GÀ BAY CAO!',
    15: 'QUÁ ĐÃ LUÔN!',
    20: 'KIM CƯƠNG!',
    30: 'SIÊU PHẨM!',
    50: 'HUYỀN THOẠI!',
  };

  function getSpeed() {
    if (score < 8) return PHYSICS.baseSpeed;
    return Math.min(PHYSICS.maxSpeed, PHYSICS.baseSpeed + (score - 8) * 1.15);
  }

  function getGapHeight() {
    return Math.max(PHYSICS.pipeGapMin, PHYSICS.pipeGapBase - score * 0.55);
  }

  function updateBestPill() {
    bestPillEl.textContent = `🏆 ${bestScore}`;
  }

  function syncAudioButtons() {
    const sfxOn = AUDIO.isSfxEnabled();
    sfxBtn.textContent = sfxOn ? '🔊' : '🔇';
    sfxBtn.classList.toggle('is-off', !sfxOn);

    const musicOn = AUDIO.isMusicEnabled();
    musicBtn.textContent = musicOn ? '🎵' : '🎶';
    musicBtn.classList.toggle('is-off', !musicOn);
  }

  function setOverlayState(newState) {
    state = newState;
    titleOverlay.classList.toggle('hidden', state !== 'title');
    readyOverlay.classList.toggle('hidden', state !== 'ready');
    pauseOverlay.classList.toggle('hidden', state !== 'paused');
    gameoverOverlay.classList.toggle('hidden', state !== 'gameover');

    const showLiveScore = state === 'playing' || state === 'paused' || state === 'dying';
    liveScoreEl.classList.toggle('hidden', !showLiveScore);

    pauseBtn.style.display = state === 'playing' || state === 'paused' ? 'flex' : 'none';
    pauseBtn.textContent = state === 'paused' ? '▶' : '⏸';
    bestPillEl.style.display = state === 'title' ? 'block' : 'none';
  }

  function resetRun() {
    score = 0;
    drumsticks = 0;
    diamonds = 0;
    isNewBest = false;
    pipes = [];
    pickups = [];
    particles = [];
    callouts = [];
    hitStopTimer = 0;
    flashAlpha = 0;
    shakeTimer = 0;
    liveScoreEl.textContent = '0';

    player.x = PHYSICS.playerX;
    player.y = 212;
    player.vy = 0;
    player.rot = 0;
    player.wingTimer = 0;
    player.wingPhase = 0;
    player.flapBoostTimer = 0;
    player.squashX = 1;
    player.squashY = 1;
    player.bonked = false;
    player.dizzyAngle = 0;
  }

  function startReady() {
    AUDIO.unlock();
    AUDIO.click();
    resetRun();
    setOverlayState('ready');
    AUDIO.resumeMusic();
  }

  function startPlayingFromReady() {
    setOverlayState('playing');
    // Seed initial bamboo pillars nicely ahead of player
    spawnPipe(W + 66);
    flap();
  }

  function flap() {
    AUDIO.unlock();
    player.vy = PHYSICS.flapVy;
    player.flapBoostTimer = 0.2;
    player.squashX = 0.88;
    player.squashY = 1.14;
    AUDIO.flap();
    spawnFeatherPuff(player.x - 10, player.y + 8, 3);
  }

  function spawnPipe(xPos) {
    const gapH = getGapHeight();
    const minTop = 58;
    const maxTop = GROUND_Y - gapH - 58;
    const topH = Math.floor(minTop + Math.random() * (maxTop - minTop));
    const hasLeaf = Math.random() < 0.65;
    const leafSide = Math.random() < 0.5 ? -1 : 1;

    pipes.push({
      x: xPos,
      topH,
      gapH,
      passed: false,
      hasLeaf,
      leafSide,
    });

    // ~62% chance to spawn a bonus snack/diamond inside the gap!
    if (Math.random() < 0.62) {
      const isDiamond = Math.random() < 0.34;
      const offsetY = (Math.random() - 0.5) * (gapH * 0.42);
      pickups.push({
        x: xPos + PHYSICS.pipeWidth / 2,
        y: topH + gapH / 2 + offsetY,
        baseY: topH + gapH / 2 + offsetY,
        type: isDiamond ? 'diamond' : 'drumstick',
        collected: false,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function spawnFeatherPuff(x, y, count) {
    for (let i = 0; i < count; i++) {
      particles.push({
        kind: 'feather',
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 8,
        vx: -28 - Math.random() * 44,
        vy: -12 + Math.random() * 52,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 7,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
      });
    }
  }

  function spawnSparkles(x, y, count, color = '#ffe866') {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 42 + Math.random() * 58;
      particles.push({
        kind: i % 2 === 0 ? 'sparkle' : 'dot',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        color,
        life: 0.42 + Math.random() * 0.25,
        maxLife: 0.67,
      });
    }
  }

  function spawnCallout(text, x, y, color = '#ffe866', size = 14) {
    callouts.push({
      text,
      x,
      y,
      vy: -38,
      color,
      size,
      life: 1.05,
      maxLife: 1.05,
    });
  }

  function triggerShake(strength = 4.5, duration = 0.24) {
    shakeStrength = strength;
    shakeTimer = duration;
  }

  function addScore(points, popupLabel = null, popupColor = '#ffe866') {
    score += points;
    liveScoreEl.textContent = String(score);
    scoreBumpTimer = 0.14;
    liveScoreEl.classList.add('bump');
    setTimeout(() => liveScoreEl.classList.remove('bump'), 100);

    if (MILESTONES[score]) {
      AUDIO.milestone();
      spawnCallout(MILESTONES[score], W / 2, 130, '#7ee354', 18);
      spawnSparkles(player.x + 8, player.y - 6, 10, '#7ee354');
    } else if (popupLabel) {
      spawnCallout(popupLabel, player.x + 12, player.y - 24, popupColor, 14);
    }
  }

  function triggerCrash(fromGround = false) {
    if (state !== 'playing') return;
    player.bonked = true;
    player.vy = fromGround ? 0 : -155;
    hitStopTimer = 0.075;
    flashAlpha = 0.78;
    triggerShake(5.5, 0.3);
    AUDIO.hit();
    spawnFeatherPuff(player.x, player.y, 12);
    spawnSparkles(player.x + 6, player.y - 8, 8, '#ff7755');

    if (fromGround) {
      AUDIO.thud();
      finishGameOver();
    } else {
      setOverlayState('dying');
    }
  }

  function finishGameOver() {
    if (state === 'gameover') return;
    isNewBest = score > bestScore && score > 0;
    if (isNewBest) {
      bestScore = score;
      try { localStorage.setItem('batuyet_best_score', String(bestScore)); } catch (_) {}
      updateBestPill();
    }

    // Populate retro wooden scoreboard
    finalScoreEl.textContent = String(score);
    finalBestEl.textContent = String(bestScore);
    newBestBadge.classList.toggle('hidden', !isNewBest);
    drumstickChip.querySelector('span').textContent = String(drumsticks);
    diamondChip.querySelector('span').textContent = String(diamonds);

    // Medal calculation
    medalSlot.innerHTML = '';
    let tier = null;
    let tierLabel = 'CHƯA CÓ';
    if (score >= 50) { tier = 'diamond'; tierLabel = 'KIM CƯƠNG'; }
    else if (score >= 30) { tier = 'gold'; tierLabel = 'VÀNG'; }
    else if (score >= 15) { tier = 'silver'; tierLabel = 'BẠC'; }
    else if (score >= 5) { tier = 'bronze'; tierLabel = 'ĐỒNG'; }

    if (tier) {
      const m = document.createElement('canvas');
      m.width = SPRITES.medals[tier].width;
      m.height = SPRITES.medals[tier].height;
      const mc = m.getContext('2d');
      mc.imageSmoothingEnabled = false;
      mc.drawImage(SPRITES.medals[tier], 0, 0);
      medalSlot.appendChild(m);
    }
    medalTierName.textContent = tierLabel;

    // Hilarious Vietnamese rank phrase
    let quote = '“Gà còn ngái ngủ, bay lại nha!”';
    if (score >= 50) quote = '“Huyền thoại Diamond! Không ai cản nổi!”';
    else if (score >= 30) quote = '“Đỉnh nóc kịch trần! Gà bay xuyên mây!”';
    else if (score >= 15) quote = '“Xuất sắc quá bà Tuyết ơi! 👍”';
    else if (score >= 5) quote = '“Cũng mượt đấy, làm vài cái đùi gà!”';
    else if (score >= 1) quote = '“Gà mới tập cất cánh, cố lên!”';
    rankQuoteEl.textContent = quote;

    gameOverLock = 0.36;
    setOverlayState('gameover');
  }

  function togglePause() {
    if (state === 'playing') {
      AUDIO.click();
      AUDIO.pauseMusic();
      setOverlayState('paused');
    } else if (state === 'paused') {
      AUDIO.click();
      AUDIO.resumeMusic();
      lastTimestamp = performance.now();
      setOverlayState('playing');
    }
  }

  function handlePrimaryAction() {
    if (state === 'title') {
      startReady();
    } else if (state === 'ready') {
      startPlayingFromReady();
    } else if (state === 'playing') {
      flap();
    } else if (state === 'gameover' && gameOverLock <= 0) {
      startReady();
    }
  }

  // ===== Event Listeners =====
  playBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startReady();
  });

  retryBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (gameOverLock <= 0) startReady();
  });

  resumeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePause();
  });

  pauseHomeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    AUDIO.click();
    AUDIO.pauseMusic();
    resetRun();
    setOverlayState('title');
  });

  pauseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePause();
  });

  sfxBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    AUDIO.toggleSfx();
    syncAudioButtons();
  });

  musicBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    AUDIO.toggleMusic();
    syncAudioButtons();
  });

  // Pointer input on canvas (works cleanly for both desktop click & mobile touch!)
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (state === 'ready' || state === 'playing') {
      handlePrimaryAction();
    }
  });

  readyOverlay.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (state === 'ready') startPlayingFromReady();
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      handlePrimaryAction();
    } else if (e.code === 'Enter') {
      if (state === 'title' || (state === 'gameover' && gameOverLock <= 0)) {
        e.preventDefault();
        startReady();
      } else if (state === 'paused') {
        e.preventDefault();
        togglePause();
      }
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      if (state === 'playing' || state === 'paused') {
        e.preventDefault();
        togglePause();
      }
    } else if (e.code === 'KeyM') {
      AUDIO.toggleSfx();
      syncAudioButtons();
    }
  });

  // Auto-pause gracefully when switching tabs
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === 'playing') {
      togglePause();
    }
  });

  // ===== Simulation Update =====
  function update(dt) {
    elapsedTime += dt;

    if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - dt * 3.1);
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    if (gameOverLock > 0) gameOverLock = Math.max(0, gameOverLock - dt);
    if (hitStopTimer > 0) {
      hitStopTimer = Math.max(0, hitStopTimer - dt);
      return;
    }

    // Update particles & floating callouts in all non-paused states
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      if (p.kind === 'feather') {
        p.x += p.vx * dt;
        p.y += p.vy * dt + Math.sin(elapsedTime * 11 + i) * 18 * dt;
        p.vy += 40 * dt;
        p.rot += p.vrot * dt;
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 120 * dt;
      }
    }

    for (let i = callouts.length - 1; i >= 0; i--) {
      const c = callouts[i];
      c.life -= dt;
      c.y += c.vy * dt;
      c.vy *= 0.94;
      if (c.life <= 0) callouts.splice(i, 1);
    }

    // Smoothly return squash-stretch back to 1
    player.squashX += (1 - player.squashX) * Math.min(1, dt * 14);
    player.squashY += (1 - player.squashY) * Math.min(1, dt * 14);

    if (state === 'paused') return;

    // Gentle scrolling on title/ready for a vibrant living world
    const scrollSpd = state === 'playing' ? getSpeed() : (state === 'title' || state === 'ready' ? 42 : 0);
    groundScroll = (groundScroll + scrollSpd * dt) % 32;
    villageScroll = (villageScroll + scrollSpd * 0.42 * dt) % VILLAGE_TILE_W;
    hillsScroll = (hillsScroll + scrollSpd * 0.2 * dt) % 192;
    cloudScroll += dt * 12;

    if (state === 'title') {
      // Hero cruises joyfully on the title screen
      player.x = W / 2;
      player.y = 248 + Math.sin(elapsedTime * 3.4) * 11;
      player.rot = Math.cos(elapsedTime * 3.4) * 0.08;
      player.wingTimer += dt;
      if (player.wingTimer > 0.11) {
        player.wingTimer = 0;
        player.wingPhase = (player.wingPhase + 1) % 3;
      }
      return;
    }

    if (state === 'ready') {
      player.x = PHYSICS.playerX;
      player.y = 216 + Math.sin(elapsedTime * 4.2) * 8;
      player.rot = Math.cos(elapsedTime * 4.2) * 0.05;
      player.wingTimer += dt;
      if (player.wingTimer > 0.11) {
        player.wingTimer = 0;
        player.wingPhase = (player.wingPhase + 1) % 3;
      }
      return;
    }

    if (state === 'dying') {
      player.vy = Math.min(PHYSICS.maxFallVy + 60, player.vy + PHYSICS.gravity * 1.15 * dt);
      player.y += player.vy * dt;
      player.rot = Math.min(Math.PI * 0.48, player.rot + 5.8 * dt);
      player.dizzyAngle += dt * 6;
      if (player.y + 18 >= GROUND_Y) {
        player.y = GROUND_Y - 18;
        AUDIO.thud();
        triggerShake(3.5, 0.16);
        finishGameOver();
      }
      return;
    }

    if (state !== 'playing') {
      player.dizzyAngle += dt * 5;
      return;
    }

    // === Active Playing Physics ===
    player.vy = Math.min(PHYSICS.maxFallVy, player.vy + PHYSICS.gravity * dt);
    player.y += player.vy * dt;

    // Wing flap animation: energetic downstroke right after flap!
    if (player.flapBoostTimer > 0) {
      player.flapBoostTimer -= dt;
      player.wingPhase = 1; // Power downstroke + squawking beak!
    } else {
      player.wingTimer += dt;
      if (player.wingTimer > 0.11) {
        player.wingTimer = 0;
        player.wingPhase = player.vy < 40 ? ((player.wingPhase === 2) ? 0 : 2) : 0;
      }
    }

    // Smooth nose-up on climb / nose-dive on fall (authentic Flappy feel)
    const targetRot = player.vy < 0
      ? Math.max(-0.42, player.vy / 650)
      : Math.min(1.12, (player.vy / 420) * 1.08);
    player.rot += (targetRot - player.rot) * Math.min(1, dt * 11);

    // Ceiling clamp (keep bà Tuyết's hair nicely inside the top border!)
    if (player.y < 28) {
      player.y = 28;
      if (player.vy < 0) player.vy = 0;
    }

    // Spawn & advance bamboo pillars
    const speed = getSpeed();
    if (pipes.length === 0 || pipes[pipes.length - 1].x < W - PHYSICS.pipeSpacing) {
      spawnPipe(W + 18);
    }

    // Forgiving centered hitbox inside the 46x46 sprite so grazing a feather feels fair!
    const hb = {
      left: player.x - 12,
      right: player.x + 12,
      top: player.y - 10,
      bottom: player.y + 15,
    };

    for (let i = pipes.length - 1; i >= 0; i--) {
      const p = pipes[i];
      p.x -= speed * dt;

      // Score check when chicken crosses pillar center
      if (!p.passed && p.x + PHYSICS.pipeWidth * 0.5 < player.x) {
        p.passed = true;
        AUDIO.score();
        addScore(1);
      }

      // Collision check
      const overlapX = hb.right > p.x + 3 && hb.left < p.x + PHYSICS.pipeWidth - 3;
      if (overlapX) {
        const hitTop = hb.top < p.topH;
        const hitBottom = hb.bottom > p.topH + p.gapH;
        if (hitTop || hitBottom) {
          triggerCrash(false);
          return;
        }
      }

      if (p.x + PHYSICS.pipeWidth < -24) {
        pipes.splice(i, 1);
      }
    }

    // Advance & collect drumsticks / diamonds
    for (let i = pickups.length - 1; i >= 0; i--) {
      const pk = pickups[i];
      pk.x -= speed * dt;
      pk.y = pk.baseY + Math.sin(elapsedTime * 5 + pk.phase) * 4.5;

      const dx = pk.x - player.x;
      const dy = pk.y - player.y;
      if (!pk.collected && dx * dx + dy * dy < 24 * 24) {
        pk.collected = true;
        if (pk.type === 'diamond') {
          diamonds++;
          AUDIO.pickup(true);
          spawnSparkles(pk.x, pk.y, 10, '#6be8ff');
          addScore(2, '+2 DIAMOND!', '#7de8ff');
        } else {
          drumsticks++;
          AUDIO.pickup(false);
          spawnSparkles(pk.x, pk.y, 7, '#ffd35c');
          addScore(1, '+1 NGON!', '#ffe066');
        }
      }

      if (pk.collected || pk.x < -28) {
        pickups.splice(i, 1);
      }
    }

    // Ground collision
    if (hb.bottom >= GROUND_Y) {
      player.y = GROUND_Y - 15;
      triggerCrash(true);
    }
  }

  // ===== Color Interpolation Helper (for Day -> Sunset -> Twilight sky!) =====
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpColor(c1, c2, t) {
    const r = Math.round(lerp(c1[0], c2[0], t));
    const g = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return `rgb(${r},${g},${b})`;
  }

  function getSkyPalette() {
    // Smooth cycle based on score: 0..10 bright day, 10..24 golden sunset, 24+ starry dusk!
    const day = {
      top: [82, 184, 242],
      mid: [148, 222, 250],
      bot: [224, 247, 212],
      nightAmt: 0,
    };
    const sunset = {
      top: [232, 128, 86],
      mid: [248, 188, 112],
      bot: [255, 232, 178],
      nightAmt: 0.25,
    };
    const dusk = {
      top: [32, 46, 92],
      mid: [68, 76, 134],
      bot: [188, 112, 118],
      nightAmt: 1,
    };

    if (score <= 10) {
      const t = Math.min(1, Math.max(0, (score - 5) / 5));
      return {
        top: lerpColor(day.top, sunset.top, t),
        mid: lerpColor(day.mid, sunset.mid, t),
        bot: lerpColor(day.bot, sunset.bot, t),
        nightAmt: lerp(0, 0.25, t),
        sunsetAmt: t,
      };
    } else if (score <= 26) {
      const t = Math.min(1, (score - 10) / 16);
      return {
        top: lerpColor(sunset.top, dusk.top, t),
        mid: lerpColor(sunset.mid, dusk.mid, t),
        bot: lerpColor(sunset.bot, dusk.bot, t),
        nightAmt: lerp(0.25, 1, t),
        sunsetAmt: 1 - t,
      };
    }
    return {
      top: lerpColor(dusk.top, dusk.top, 1),
      mid: lerpColor(dusk.mid, dusk.mid, 1),
      bot: lerpColor(dusk.bot, dusk.bot, 1),
      nightAmt: 1,
      sunsetAmt: 0,
    };
  }

  // ===== Pixel Art Drawing Routines =====
  function drawSky(pal) {
    // Stepped retro pixel gradient bands (authentic 16-bit SNES sky!)
    ctx.fillStyle = pal.top;
    ctx.fillRect(0, 0, W, 130);
    ctx.fillStyle = pal.mid;
    ctx.fillRect(0, 130, W, 140);
    ctx.fillStyle = pal.bot;
    ctx.fillRect(0, 270, W, GROUND_Y - 270);

    // Subtle pixel dither strip between sky bands
    ctx.fillStyle = pal.mid;
    for (let x = 0; x < W; x += 4) {
      ctx.fillRect(x, 126, 2, 2);
      ctx.fillRect(x + 2, 128, 2, 2);
    }
    ctx.fillStyle = pal.bot;
    for (let x = 0; x < W; x += 4) {
      ctx.fillRect(x, 266, 2, 2);
      ctx.fillRect(x + 2, 268, 2, 2);
    }

    // Twinkling pixel stars when evening approaches
    if (pal.nightAmt > 0.25) {
      const aBase = Math.min(1, (pal.nightAmt - 0.25) / 0.65);
      for (const s of STARS) {
        const twinkle = 0.45 + 0.55 * Math.sin(elapsedTime * 3.5 + s.phase);
        ctx.fillStyle = `rgba(255, 250, 210, ${aBase * twinkle})`;
        ctx.fillRect(s.x, s.y, s.big ? 3 : 2, s.big ? 3 : 2);
      }
    }

    // Sun or crescent moon
    if (pal.nightAmt < 0.7) {
      const sunY = Math.round(62 + pal.sunsetAmt * 145);
      ctx.fillStyle = 'rgba(255, 240, 160, 0.32)';
      ctx.fillRect(218 - 4, sunY - 4, 34, 34);
      ctx.fillStyle = '#fff5b8';
      ctx.fillRect(218, sunY, 26, 26);
      ctx.fillStyle = '#ffd94d';
      ctx.fillRect(221, sunY + 3, 20, 20);
    } else {
      ctx.fillStyle = '#fff8cf';
      ctx.fillRect(218, 52, 22, 22);
      ctx.fillStyle = pal.top;
      ctx.fillRect(224, 50, 18, 18);
    }

    // Puffy pixel clouds
    const cloudColor = pal.nightAmt > 0.65 ? '#596394' : (pal.sunsetAmt > 0.4 ? '#ffe4bf' : '#ffffff');
    const cloudShade = pal.nightAmt > 0.65 ? '#434b78' : (pal.sunsetAmt > 0.4 ? '#f2ba8d' : '#d8effa');
    for (const c of CLOUDS) {
      const cx = Math.floor(((c.x - cloudScroll * c.speed * 4) % (W + 76) + (W + 76)) % (W + 76)) - 56;
      ctx.fillStyle = cloudColor;
      ctx.fillRect(cx, c.y + 4, c.w, c.h - 4);
      ctx.fillRect(cx + 6, c.y, c.w - 14, 6);
      ctx.fillRect(cx + 12, c.y - 4, Math.max(10, c.w - 28), 6);
      ctx.fillStyle = cloudShade;
      ctx.fillRect(cx + 2, c.y + c.h - 3, c.w - 4, 3);
    }
  }

  function drawHillsAndVillage(pal) {
    // Distant rolling bamboo hills
    const hillColor = pal.nightAmt > 0.6 ? '#2a424d' : (pal.sunsetAmt > 0.45 ? '#6e945e' : '#78b86a');
    const hillTop = pal.nightAmt > 0.6 ? '#375861' : (pal.sunsetAmt > 0.45 ? '#8eb06e' : '#94cf7e');
    for (let rep = -1; rep <= 2; rep++) {
      const ox = Math.floor(rep * 192 - hillsScroll);
      ctx.fillStyle = hillColor;
      ctx.fillRect(ox, 336, 192, GROUND_Y - 336);
      // Rounded hill bumps
      ctx.fillRect(ox + 16, 322, 62, 16);
      ctx.fillRect(ox + 28, 314, 38, 10);
      ctx.fillRect(ox + 108, 318, 66, 20);
      ctx.fillRect(ox + 122, 308, 36, 12);
      ctx.fillStyle = hillTop;
      ctx.fillRect(ox + 28, 314, 38, 3);
      ctx.fillRect(ox + 122, 308, 36, 3);
    }

    // Vietnamese countryside village skyline (inspired by bà Tuyết's uploaded photo!)
    const windowGlow = pal.nightAmt > 0.45 ? '#ffd86b' : '#4f6d82';
    for (let rep = -1; rep <= 1; rep++) {
      const ox = Math.floor(rep * VILLAGE_TILE_W - villageScroll);

      // 1. Lush village trees & bamboo clump
      drawTree(ox + 10, 356, pal.nightAmt > 0.6);
      drawTree(ox + 114, 360, pal.nightAmt > 0.6);
      drawTree(ox + 236, 352, pal.nightAmt > 0.6);
      drawTree(ox + 340, 358, pal.nightAmt > 0.6);

      // 2. Classic Vietnamese rural house with red tiled roof
      ctx.fillStyle = pal.nightAmt > 0.6 ? '#877f75' : '#ede1ca';
      ctx.fillRect(ox + 44, 380, 62, 54);
      // Roof
      ctx.fillStyle = pal.nightAmt > 0.6 ? '#6b2a22' : '#c94c38';
      ctx.fillRect(ox + 38, 372, 74, 10);
      ctx.fillRect(ox + 46, 364, 58, 9);
      ctx.fillRect(ox + 56, 358, 38, 7);
      // Windows & wooden door
      ctx.fillStyle = '#5c3b20';
      ctx.fillRect(ox + 68, 404, 16, 30);
      ctx.fillStyle = windowGlow;
      ctx.fillRect(ox + 52, 392, 10, 10);
      ctx.fillRect(ox + 88, 392, 10, 10);

      // 3. White two-story village villa with balcony & columns (directly echoing the uploaded photo!)
      ctx.fillStyle = pal.nightAmt > 0.6 ? '#8c94a3' : '#f2f0eb';
      ctx.fillRect(ox + 150, 344, 78, 90);
      // Second floor cornice & balcony rail
      ctx.fillStyle = pal.nightAmt > 0.6 ? '#646c7a' : '#cfc9bf';
      ctx.fillRect(ox + 145, 340, 88, 6);
      ctx.fillRect(ox + 148, 380, 82, 5);
      // Balcony picket shadow
      ctx.fillStyle = '#7c8491';
      for (let bx = 152; bx < 224; bx += 6) {
        ctx.fillRect(ox + bx, 373, 2, 7);
      }
      // Classic side columns
      ctx.fillStyle = '#dedad2';
      ctx.fillRect(ox + 152, 346, 6, 88);
      ctx.fillRect(ox + 220, 346, 6, 88);
      // Windows
      ctx.fillStyle = windowGlow;
      ctx.fillRect(ox + 168, 356, 12, 14);
      ctx.fillRect(ox + 196, 356, 12, 14);
      ctx.fillRect(ox + 168, 396, 12, 14);
      ctx.fillRect(ox + 196, 396, 12, 14);

      // 4. Iron picket fence (hàng rào sắt just like behind bà Tuyết!)
      ctx.fillStyle = pal.nightAmt > 0.6 ? '#3f4652' : '#5e6b78';
      ctx.fillRect(ox + 230, 412, 108, 2);
      ctx.fillRect(ox + 230, 424, 108, 2);
      for (let fx = 232; fx < 338; fx += 6) {
        ctx.fillRect(ox + fx, 405, 2, 29);
      }

      // 5. Little bamboo hut / awning shop ("Quán Bà Tuyết")
      ctx.fillStyle = '#d4aa6a';
      ctx.fillRect(ox + 266, 390, 56, 44);
      ctx.fillStyle = '#4d8536';
      ctx.fillRect(ox + 262, 382, 64, 10);
      ctx.fillStyle = '#ffe24d';
      ctx.fillRect(ox + 272, 384, 44, 5);
      ctx.fillStyle = windowGlow;
      ctx.fillRect(ox + 274, 398, 18, 14);
      ctx.fillStyle = '#6b4116';
      ctx.fillRect(ox + 298, 400, 14, 34);
    }
  }

  function drawTree(x, y, isNight) {
    ctx.fillStyle = '#5c3c22';
    ctx.fillRect(x + 12, y + 36, 8, 42);
    ctx.fillStyle = isNight ? '#214231' : '#356e31';
    ctx.fillRect(x + 2, y + 14, 28, 26);
    ctx.fillRect(x + 6, y + 4, 20, 14);
    ctx.fillStyle = isNight ? '#2d593e' : '#559c41';
    ctx.fillRect(x + 4, y + 10, 18, 16);
    ctx.fillRect(x + 8, y + 4, 12, 8);
  }

  function drawGround() {
    // Lush green grass border strip
    ctx.fillStyle = '#1a1418';
    ctx.fillRect(0, GROUND_Y, W, 2);
    ctx.fillStyle = '#6ab83b';
    ctx.fillRect(0, GROUND_Y + 2, W, 8);
    ctx.fillStyle = '#8ad94f';
    ctx.fillRect(0, GROUND_Y + 2, W, 3);
    ctx.fillStyle = '#448228';
    ctx.fillRect(0, GROUND_Y + 10, W, 4);

    // Repeating village dirt path stripes + pebbles + grass tufts
    for (let x = -32; x < W + 32; x += 32) {
      const gx = Math.floor(x - groundScroll);
      // Angled chevron pattern along grass trim
      ctx.fillStyle = '#529c31';
      ctx.fillRect(gx + 2, GROUND_Y + 5, 10, 5);
      ctx.fillRect(gx + 18, GROUND_Y + 5, 8, 5);
    }

    // Warm sandy-ochre village lane below grass
    ctx.fillStyle = '#e0be79';
    ctx.fillRect(0, GROUND_Y + 14, W, H - GROUND_Y - 14);
    ctx.fillStyle = '#c9a15a';
    ctx.fillRect(0, GROUND_Y + 14, W, 3);
    ctx.fillStyle = '#cfa962';
    ctx.fillRect(0, GROUND_Y + 46, W, H - (GROUND_Y + 46));

    // Tiny pebbles & grass tufts scrolling at ground speed
    for (let x = -32; x < W + 32; x += 32) {
      const gx = Math.floor(x - groundScroll);
      ctx.fillStyle = '#ab8443';
      ctx.fillRect(gx + 6, GROUND_Y + 24, 5, 3);
      ctx.fillRect(gx + 20, GROUND_Y + 36, 4, 3);
      ctx.fillStyle = '#f2d99d';
      ctx.fillRect(gx + 6, GROUND_Y + 24, 3, 1);
      ctx.fillRect(gx + 14, GROUND_Y + 56, 6, 3);
    }
  }

  // Lush segmented Vietnamese bamboo pillar obstacle (instant Flappy Bird readability!)
  function drawBambooPipe(p) {
    const x = Math.round(p.x);
    const pw = PHYSICS.pipeWidth;
    const capH = 22;
    const capOverhang = 3;

    // Helper to draw one vertical bamboo pipe section
    function drawSegment(yStart, height, capAtBottom) {
      if (height <= 0) return;
      // Main body
      ctx.fillStyle = '#4e9133';
      ctx.fillRect(x, yStart, pw, height);
      // Left highlight shine
      ctx.fillStyle = '#78c94c';
      ctx.fillRect(x + 4, yStart, 10, height);
      ctx.fillStyle = '#a4e874';
      ctx.fillRect(x + 6, yStart, 4, height);
      // Right shadow
      ctx.fillStyle = '#316320';
      ctx.fillRect(x + pw - 13, yStart, 10, height);
      ctx.fillStyle = '#224715';
      ctx.fillRect(x + pw - 5, yStart, 5, height);
      // Vertical outline borders
      ctx.fillStyle = '#1a1418';
      ctx.fillRect(x, yStart, 2, height);
      ctx.fillRect(x + pw - 2, yStart, 2, height);

      // Horizontal bamboo joint rings every ~44px
      for (let jy = yStart + 36; jy < yStart + height - 24; jy += 44) {
        ctx.fillStyle = '#2a5219';
        ctx.fillRect(x + 2, jy, pw - 4, 3);
        ctx.fillStyle = '#92de64';
        ctx.fillRect(x + 4, jy + 3, pw - 16, 2);
      }

      // Optional cute sprouting bamboo leaf on side
      if (p.hasLeaf && height > 64) {
        const ly = capAtBottom ? yStart + height - 56 : yStart + 44;
        const lx = p.leafSide > 0 ? x + pw - 2 : x - 12;
        ctx.fillStyle = '#1a1418';
        ctx.fillRect(lx, ly, 14, 7);
        ctx.fillStyle = '#78c94c';
        ctx.fillRect(lx + 1, ly + 1, 12, 4);
        ctx.fillStyle = '#4e9133';
        ctx.fillRect(lx + 2, ly + 4, 10, 2);
      }

      // Crisp flat end-cap rim wrapped with golden village twine!
      const cy = capAtBottom ? yStart + height - capH : yStart;
      ctx.fillStyle = '#4e9133';
      ctx.fillRect(x - capOverhang, cy, pw + capOverhang * 2, capH);
      ctx.fillStyle = '#78c94c';
      ctx.fillRect(x - capOverhang + 4, cy + 2, 11, capH - 4);
      ctx.fillStyle = '#a4e874';
      ctx.fillRect(x - capOverhang + 6, cy + 2, 4, capH - 4);
      ctx.fillStyle = '#316320';
      ctx.fillRect(x + pw - 11, cy + 2, 11, capH - 4);
      // Golden twine ribbon band
      ctx.fillStyle = '#e6a825';
      ctx.fillRect(x - capOverhang + 2, cy + (capAtBottom ? 3 : capH - 7), pw + capOverhang * 2 - 4, 4);
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(x - capOverhang + 4, cy + (capAtBottom ? 3 : capH - 7), 14, 2);
      // Outer dark pixel outline on cap
      ctx.fillStyle = '#1a1418';
      ctx.fillRect(x - capOverhang, cy, pw + capOverhang * 2, 2);
      ctx.fillRect(x - capOverhang, cy + capH - 2, pw + capOverhang * 2, 2);
      ctx.fillRect(x - capOverhang, cy, 2, capH);
      ctx.fillRect(x + pw + capOverhang - 2, cy, 2, capH);
    }

    drawSegment(0, p.topH, true);
    const botY = p.topH + p.gapH;
    drawSegment(botY, GROUND_Y - botY, false);
  }

  function drawPickups() {
    for (const pk of pickups) {
      if (pk.collected) continue;
      const sprite = pk.type === 'diamond' ? SPRITES.diamond : SPRITES.drumstick;
      const x = Math.round(pk.x - sprite.width / 2);
      const y = Math.round(pk.y - sprite.height / 2);

      // Soft pulsing pixel halo for readability
      const halo = 0.28 + 0.2 * Math.sin(elapsedTime * 7 + pk.phase);
      ctx.fillStyle = pk.type === 'diamond'
        ? `rgba(120, 232, 255, ${halo})`
        : `rgba(255, 224, 110, ${halo})`;
      ctx.fillRect(x - 2, y - 2, sprite.width + 4, sprite.height + 4);

      ctx.drawImage(sprite, x, y);
    }
  }

  function drawPlayer() {
    let frameKey = 'mid';
    if (player.bonked) frameKey = 'hurt';
    else if (player.wingPhase === 1) frameKey = 'down';
    else if (player.wingPhase === 2) frameKey = 'up';

    const sprite = SPRITES.hero[frameKey];

    // Ground contact shadow when close to ground
    const alt = Math.max(0, GROUND_Y - player.y);
    const shadowAlpha = Math.max(0, 0.28 * (1 - alt / 260));
    if (shadowAlpha > 0.03) {
      const sw = Math.max(12, 34 - alt * 0.08);
      ctx.fillStyle = `rgba(30, 24, 18, ${shadowAlpha})`;
      ctx.fillRect(Math.round(player.x - sw / 2), GROUND_Y + 3, Math.round(sw), 5);
    }

    ctx.save();
    ctx.translate(Math.round(player.x), Math.round(player.y));
    ctx.rotate(player.rot);
    ctx.scale(player.squashX, player.squashY);
    ctx.drawImage(sprite, -Math.round(HERO_SIZE / 2), -Math.round(HERO_SIZE / 2) - 4);
    ctx.restore();

    // Swirling dizzy stars above Bà Tuyết's head when bonked!
    if (player.bonked) {
      for (let i = 0; i < 3; i++) {
        const a = player.dizzyAngle + (Math.PI * 2 * i) / 3;
        const sx = Math.round(player.x + Math.cos(a) * 14 - 3);
        const sy = Math.round(player.y - 26 + Math.sin(a) * 4 - 3);
        ctx.drawImage(SPRITES.sparkle, sx, sy);
      }
    }
  }

  function drawParticles() {
    for (const p of particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.kind === 'feather') {
        ctx.translate(Math.round(p.x), Math.round(p.y));
        ctx.rotate(p.rot);
        ctx.drawImage(SPRITES.feather, -3, -2);
      } else if (p.kind === 'sparkle') {
        ctx.drawImage(SPRITES.sparkle, Math.round(p.x - 3), Math.round(p.y - 3));
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - 1), Math.round(p.y - 1), 3, 3);
      }
      ctx.restore();
    }
  }

  function drawCallouts() {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const c of callouts) {
      const alpha = Math.min(1, (c.life / c.maxLife) * 1.5);
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${c.size}px "Handjet", "Chakra Petch", sans-serif`;
      const cx = Math.round(c.x);
      const cy = Math.round(c.y);
      ctx.fillStyle = '#1a1418';
      ctx.fillText(c.text, cx - 1, cy - 1);
      ctx.fillText(c.text, cx + 1, cy - 1);
      ctx.fillText(c.text, cx - 1, cy + 1);
      ctx.fillText(c.text, cx + 1, cy + 1);
      ctx.fillText(c.text, cx, cy + 2);
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, cx, cy);
    }
    ctx.restore();
  }

  function render() {
    ctx.save();
    if (shakeTimer > 0) {
      const sx = Math.round((Math.random() - 0.5) * 2 * shakeStrength);
      const sy = Math.round((Math.random() - 0.5) * 2 * shakeStrength);
      ctx.translate(sx, sy);
    }

    const pal = getSkyPalette();
    drawSky(pal);
    drawHillsAndVillage(pal);

    for (const p of pipes) {
      drawBambooPipe(p);
    }
    drawPickups();
    drawGround();
    drawPlayer();
    drawParticles();
    drawCallouts();

    // Brief white impact flash on crash
    if (flashAlpha > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
      ctx.fillRect(-10, -10, W + 20, H + 20);
    }

    ctx.restore();
  }

  function loop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const rawDt = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Kick off game loop cleanly!
  setOverlayState('title');
  requestAnimationFrame(loop);
})();
