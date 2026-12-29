/**
 * Core Game controller managing states, main menu, level loading, and loop.
 */
class Game {
  constructor(canvas, renderer, input) {
    this.canvas = canvas;
    this.renderer = renderer;
    this.input = input;
    this.audio = new AudioManager();

    this.state = 'MENU'; // MENU, LEVEL_SELECT, PLAYING, PAUSED, LEVEL_COMPLETE, GAME_OVER, VICTORY
    this.currentLevelIndex = 0;
    this.score = 0;
    this.elapsedTime = 0;
    this.saveData = this.loadProgress();

    this.player = null;
    this.floorZones = [];
    this.walls = [];
    this.obstacles = [];
    this.hidingSpots = [];
    this.machines = [];
    this.drones = [];
    this.cameras = [];
    this.hazardZones = [];
    this.movingMachinery = [];
    this.alarm = { active: false, x: 0, y: 0, timer: 0, radius: 360 };
    this.particles = [];

    this.menuButtons = [
      { id: 'continue', label: 'CONTINUE', x: 320, y: 230, w: 320, h: 46 },
      { id: 'play', label: 'NEW GAME', x: 320, y: 288, w: 320, h: 46 },
      { id: 'level_select', label: 'LEVEL SELECT', x: 320, y: 346, w: 320, h: 46 },
      { id: 'sound', label: 'SOUND: ON', x: 320, y: 404, w: 320, h: 46 }
    ];

    this.levelSelectButtons = [
      { id: 'play_l1', label: 'LEVEL 1: THE BOILER ROOM', x: 290, y: 245, w: 380, h: 48 },
      { id: 'play_l2', label: 'LEVEL 2: THE CLOCKWORK VAULT', x: 290, y: 310, w: 380, h: 48 },
      { id: 'back', label: 'BACK TO MENU', x: 350, y: 385, w: 260, h: 44 }
    ];

    this.pauseButtons = [
      { id: 'resume', label: 'RESUME', x: 340, y: 200, w: 280, h: 46 },
      { id: 'restart', label: 'RESTART LEVEL', x: 340, y: 260, w: 280, h: 46 },
      { id: 'sound', label: 'SOUND: ON', x: 340, y: 320, w: 280, h: 46 },
      { id: 'menu', label: 'MAIN MENU', x: 340, y: 380, w: 280, h: 46 }
    ];

    this.lastTime = 0;
  }

  loadProgress() {
    try {
      const raw = localStorage.getItem('silent_mechanic_save');
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      // Ignore storage errors
    }
    return { unlockedLevel: 0, completedLevels: [], bestScores: {} };
  }

  saveProgress(levelIndex, score) {
    if (!this.saveData.completedLevels.includes(levelIndex)) {
      this.saveData.completedLevels.push(levelIndex);
    }
    this.saveData.unlockedLevel = Math.max(
      this.saveData.unlockedLevel,
      Math.min(LEVELS.length - 1, levelIndex + 1)
    );
    const prevBest = this.saveData.bestScores[levelIndex] || 0;
    if (score > prevBest) {
      this.saveData.bestScores[levelIndex] = score;
    }
    try {
      localStorage.setItem('silent_mechanic_save', JSON.stringify(this.saveData));
    } catch (e) {
      // Ignore storage errors
    }
  }

  start() {
    this.lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;

      this.update(dt);
      this.render();
      this.input.endFrame();

      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  loadLevel(index) {
    this.audio.startMusic();
    this.currentLevelIndex = index;
    if (index === 0) {
      this.score = 0;
      this.elapsedTime = 0;
    }
    const data = LEVELS[index];

    this.player = new Player(data.playerStart.x, data.playerStart.y);
    this.floorZones = (data.floorZones || []).map((z) => ({ ...z }));
    this.walls = data.walls.map((w) => ({ ...w }));
    this.obstacles = (data.obstacles || []).map((o) => ({ ...o }));
    this.hidingSpots = (data.hidingSpots || []).map((s) => ({ ...s }));
    this.machines = data.machines.map((m) => {
      const machine = new Machine(m.x, m.y, m.repairTime, m.stages || 1);
      machine.label = m.label || null;
      return machine;
    });
    this.drones = data.drones.map(
      (d) => new PatrolDrone(d.waypoints, d.speed, d.visionRange)
    );
    this.cameras = (data.cameras || []).map(
      (c) => new SecurityCamera(c.x, c.y, c.baseAngle, c.sweepRange, c.sweepSpeed, c.visionRange)
    );
    this.hazardZones = (data.hazardZones || []).map((h) => ({ ...h }));
    this.movingMachinery = (data.movingMachinery || []).map(
      (m) => new MovingMachinery(m.x, m.y, m.w, m.h, m.endX, m.endY, m.speed)
    );
    this.alarm = { active: false, x: 0, y: 0, timer: 0, radius: 360 };
    this.particles = [];
    this.state = 'PLAYING';
  }

  triggerAlarm(x, y) {
    this.alarm.active = true;
    this.alarm.x = x;
    this.alarm.y = y;
    this.alarm.timer = 5.0;
    this.audio.playAlert();

    // Alert nearby workers to investigate the alarm location
    for (const d of this.drones) {
      const dist = Math.hypot(d.x - x, d.y - y);
      if (dist <= this.alarm.radius && d.state !== 'CHASE') {
        d.suspiciousTarget = { x, y };
        d.investigateTimer = 2.5;
        d.state = 'INVESTIGATE';
      }
    }
  }

  spawnSparkParticles(x, y, color = '#38bdf8', count = 10) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 90;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 2.5,
        color,
        life: 0.4 + Math.random() * 0.3,
        maxLife: 0.7
      });
    }
  }

  syncSoundLabels() {
    const label = this.audio.muted ? 'SOUND: OFF' : 'SOUND: ON';
    this.menuButtons.find((b) => b.id === 'sound').label = label;
    this.pauseButtons.find((b) => b.id === 'sound').label = label;
  }

  getClickedButton(buttons, click) {
    if (!click) return null;
    return buttons.find(
      (btn) =>
        click.x >= btn.x &&
        click.x <= btn.x + btn.w &&
        click.y >= btn.y &&
        click.y <= btn.y + btn.h
    ) || null;
  }

  getHoveredButtonId(buttons) {
    const mx = this.input.mouse.x;
    const my = this.input.mouse.y;
    const hit = buttons.find(
      (btn) => mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h
    );
    return hit ? hit.id : null;
  }

  update(dt) {
    if (this.state === 'MENU') {
      const btn = this.getClickedButton(this.menuButtons, this.input.consumeClick());
      if (btn) {
        if (btn.id === 'continue') this.loadLevel(this.saveData.unlockedLevel || 0);
        if (btn.id === 'play') this.loadLevel(0);
        if (btn.id === 'level_select') this.state = 'LEVEL_SELECT';
        if (btn.id === 'sound') {
          this.audio.toggleMute();
          this.syncSoundLabels();
        }
      }
      if (this.input.wasPressed('Enter') || this.input.wasPressed('Space')) {
        this.loadLevel(0);
      }
      return;
    }

    if (this.state === 'LEVEL_SELECT') {
      const btn = this.getClickedButton(this.levelSelectButtons, this.input.consumeClick());
      if (btn) {
        if (btn.id === 'play_l1') this.loadLevel(0);
        if (btn.id === 'play_l2') this.loadLevel(1);
        if (btn.id === 'back') this.state = 'MENU';
      }
      if (this.input.wasPressed('Escape')) {
        this.state = 'MENU';
      }
      return;
    }

    if (this.state === 'PLAYING') {
      if (this.input.wasPressed('Escape') || this.input.wasPressed('KeyP')) {
        this.state = 'PAUSED';
        return;
      }

      this.elapsedTime += dt;

      this.player.update(dt, this.input, [...this.walls, ...this.obstacles], {
        width: this.canvas.width,
        height: this.canvas.height
      });

      // Silence footsteps when inside a designated hiding spot
      const inHidingSpot = this.hidingSpots.some(
        (s) =>
          this.player.x >= s.x &&
          this.player.x <= s.x + s.w &&
          this.player.y >= s.y &&
          this.player.y <= s.y + s.h
      );
      if (inHidingSpot) {
        this.player.noiseRadius = 0;
      }

      // Machine repair logic (hold E within interactRadius)
      const repairingInput = this.input.isDown('KeyE');
      this.player.isRepairing = false;
      for (const m of this.machines) {
        if (m.repaired) continue;
        const dist = Math.hypot(this.player.x - m.x, this.player.y - m.y);
        if (repairingInput && dist <= m.interactRadius && !this.player.isRepairing) {
          this.player.isRepairing = true;
          m.progress += dt;
          if (Math.random() < 0.12) {
            this.audio.playRepairTick();
          }
          if (Math.random() < 0.25) {
            this.spawnSparkParticles(m.x, m.y, '#fbbf24', 1);
          }
          if (m.progress >= m.repairTime) {
            m.currentStage += 1;
            if (m.currentStage >= m.stages) {
              m.progress = m.repairTime;
              m.repaired = true;
              this.score += 300;
              this.audio.playMachineRepaired();
              this.spawnSparkParticles(m.x, m.y, '#34d399', 16);
            } else {
              m.progress = 0;
              this.score += 150;
              this.audio.playStageComplete();
              this.spawnSparkParticles(m.x, m.y, '#38bdf8', 10);
            }
          }
        } else if (m.progress > 0) {
          m.progress = Math.max(0, m.progress - dt * 0.5);
        }
      }

      // Worker/drone patrol & detection
      const solidWalls = [...this.walls, ...this.obstacles];
      for (const d of this.drones) {
        d.update(dt, this.player, solidWalls);
        if (d.canDetectPlayer(this.player, dt, solidWalls)) {
          this.state = 'GAME_OVER';
          return;
        }
        if (d.alertLevel >= 0.35 && !this.alarm.active) {
          this.triggerAlarm(this.player.x, this.player.y);
        }
      }

      // Rotating security cameras (trigger alarm on detection)
      for (const c of this.cameras) {
        c.update(dt);
        if (c.canDetectPlayer(this.player, solidWalls)) {
          this.triggerAlarm(this.player.x, this.player.y);
        }
      }

      if (this.alarm.active) {
        this.alarm.timer -= dt;
        if (this.alarm.timer <= 0) {
          this.alarm.active = false;
        }
      }

      // Moving machinery & dangerous floors collision
      for (const m of this.movingMachinery) {
        m.update(dt);
        if (m.collidesWithPlayer(this.player)) {
          this.state = 'GAME_OVER';
          return;
        }
      }
      for (const h of this.hazardZones) {
        const closestX = Math.max(h.x, Math.min(this.player.x, h.x + h.w));
        const closestY = Math.max(h.y, Math.min(this.player.y, h.y + h.h));
        const dx = this.player.x - closestX;
        const dy = this.player.y - closestY;
        if (dx * dx + dy * dy < this.player.radius * this.player.radius) {
          this.state = 'GAME_OVER';
          return;
        }
      }

      // Update particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }

      // Check level completion
      if (this.machines.every((m) => m.repaired)) {
        this.score += 500;
        this.saveProgress(this.currentLevelIndex, this.score);
        if (this.currentLevelIndex + 1 < LEVELS.length) {
          this.state = 'LEVEL_COMPLETE';
        } else {
          this.state = 'VICTORY';
        }
      }
      return;
    }

    if (this.state === 'PAUSED') {
      const btn = this.getClickedButton(this.pauseButtons, this.input.consumeClick());
      if (btn) {
        if (btn.id === 'resume') this.state = 'PLAYING';
        if (btn.id === 'restart') this.loadLevel(this.currentLevelIndex);
        if (btn.id === 'sound') {
          this.audio.toggleMute();
          this.syncSoundLabels();
        }
        if (btn.id === 'menu') this.state = 'MENU';
      }
      if (this.input.wasPressed('Escape') || this.input.wasPressed('KeyP')) {
        this.state = 'PLAYING';
      } else if (this.input.wasPressed('KeyM')) {
        this.state = 'MENU';
      }
      return;
    }

    if (this.state === 'LEVEL_COMPLETE') {
      if (this.input.wasPressed('Enter') || this.input.wasPressed('Space')) {
        this.loadLevel(this.currentLevelIndex + 1);
      }
      return;
    }

    if (this.state === 'GAME_OVER') {
      if (this.input.wasPressed('KeyR') || this.input.wasPressed('Space')) {
        this.loadLevel(this.currentLevelIndex);
      } else if (this.input.wasPressed('KeyM')) {
        this.state = 'MENU';
      }
      return;
    }

    if (this.state === 'VICTORY') {
      if (this.input.wasPressed('Enter') || this.input.wasPressed('Space') || this.input.wasPressed('KeyM')) {
        this.state = 'MENU';
      }
    }
  }

  render() {
    if (this.state === 'MENU') {
      this.renderer.drawMainMenu(this.menuButtons, this.getHoveredButtonId(this.menuButtons));
      return;
    }
    if (this.state === 'LEVEL_SELECT') {
      this.renderer.drawLevelSelect(
        this.levelSelectButtons,
        this.getHoveredButtonId(this.levelSelectButtons)
      );
      return;
    }

    // Draw active level
    this.renderer.clear('#111622');
    this.renderer.drawFloorZones(this.floorZones);
    this.renderer.drawHidingSpots(this.hidingSpots, this.player);
    this.renderer.drawHazardZones(this.hazardZones);
    this.renderer.drawBlueprintGrid(40);
    this.renderer.drawWalls(this.walls);
    this.renderer.drawObstacles(this.obstacles);
    this.renderer.drawMovingMachinery(this.movingMachinery);
    this.renderer.drawMachines(this.machines, this.player);
    this.renderer.drawCameras(this.cameras);
    this.renderer.drawDrones(this.drones);
    this.renderer.drawPlayer(this.player);
    this.renderer.drawParticles(this.particles);
    this.renderer.drawAlarm(this.alarm);

    const repairedCount = this.machines.filter((m) => m.repaired).length;
    const maxAlert = this.drones.reduce((max, d) => Math.max(max, d.alertLevel), 0);
    const detectionStatus = this.alarm.active
      ? 'ALARM!'
      : maxAlert > 0.1
        ? 'SUSPICIOUS'
        : 'CLEAR';

    this.renderer.drawHUD(
      this.currentLevelIndex,
      LEVELS.length,
      LEVELS[this.currentLevelIndex].name,
      repairedCount,
      this.machines.length,
      this.player,
      this.machines,
      this.score,
      this.elapsedTime,
      detectionStatus
    );

    if (this.state === 'PAUSED') {
      this.renderer.drawPauseMenu(
        this.pauseButtons,
        this.getHoveredButtonId(this.pauseButtons)
      );
    } else if (this.state === 'LEVEL_COMPLETE') {
      this.renderer.drawOverlay(
        'LEVEL COMPLETE',
        `${LEVELS[this.currentLevelIndex].name} is back online.`,
        'Press [SPACE] or [ENTER] for Level 2',
        '#34d399'
      );
    } else if (this.state === 'GAME_OVER') {
      this.renderer.drawOverlay(
        'DETECTED!',
        'A security drone spotted or heard you.',
        'Press [R] or [SPACE] to Retry  |  Press [M] for Main Menu',
        '#ef4444'
      );
    } else if (this.state === 'VICTORY') {
      this.renderer.drawOverlay(
        'ALL SYSTEMS RESTORED',
        'You repaired both facilities without getting caught!',
        'Press [SPACE] or [M] to Return to Main Menu',
        '#34d399'
      );
    }
  }
}
