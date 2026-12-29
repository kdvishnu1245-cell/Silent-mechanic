/**
 * Game entities: Player, PatrolDrone, Machine, and Particle.
 */

function segmentIntersectsRect(x1, y1, x2, y2, rect) {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;

  const p = [-dx, dx, -dy, dy];
  const q = [x1 - rect.x, rect.x + rect.w - x1, y1 - rect.y, rect.y + rect.h - y1];

  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return false;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) {
        if (t > t1) return false;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return false;
        if (t < t1) t1 = t;
      }
    }
  }
  return t0 <= t1;
}

function hasLineOfSight(x1, y1, x2, y2, blockers) {
  for (const b of blockers) {
    if (segmentIntersectsRect(x1, y1, x2, y2, b)) {
      return false;
    }
  }
  return true;
}

function resolveCircleWallCollision(entity, walls) {
  for (const w of walls) {
    const closestX = Math.max(w.x, Math.min(entity.x, w.x + w.w));
    const closestY = Math.max(w.y, Math.min(entity.y, w.y + w.h));
    const dx = entity.x - closestX;
    const dy = entity.y - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq < entity.radius * entity.radius) {
      const dist = Math.sqrt(distSq) || 0.001;
      const overlap = entity.radius - dist;
      entity.x += (dx / dist) * overlap;
      entity.y += (dy / dist) * overlap;
    }
  }
}

class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 14;
    this.angle = 0;
    this.normalSpeed = 200;
    this.sneakSpeed = 110;
    this.accel = 14;
    this.sneaking = false;
    this.isMoving = false;
    this.isRepairing = false;
    this.animTime = 0;
    this.noiseRadius = 0;
  }

  update(dt, input, walls, bounds) {
    let dx = 0;
    let dy = 0;

    if (input.isDown('KeyW') || input.isDown('ArrowUp')) dy -= 1;
    if (input.isDown('KeyS') || input.isDown('ArrowDown')) dy += 1;
    if (input.isDown('KeyA') || input.isDown('ArrowLeft')) dx -= 1;
    if (input.isDown('KeyD') || input.isDown('ArrowRight')) dx += 1;

    this.sneaking = input.isDown('ShiftLeft') || input.isDown('ShiftRight');
    const hasInput = dx !== 0 || dy !== 0;

    let targetVx = 0;
    let targetVy = 0;

    if (hasInput) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      const speed = this.sneaking ? this.sneakSpeed : this.normalSpeed;
      targetVx = dx * speed;
      targetVy = dy * speed;

      // Smoothly rotate toward movement direction
      const targetAngle = Math.atan2(dy, dx);
      let diff = targetAngle - this.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.angle += diff * Math.min(1, 14 * dt);
    }

    // Smooth acceleration & deceleration
    const blend = Math.min(1, this.accel * dt);
    this.vx += (targetVx - this.vx) * blend;
    this.vy += (targetVy - this.vy) * blend;

    const currentSpeed = Math.hypot(this.vx, this.vy);
    this.isMoving = currentSpeed > 8;

    if (this.isMoving) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.animTime += dt * (this.sneaking ? 7 : 12);
      this.noiseRadius = this.sneaking ? 32 : Math.min(85, (currentSpeed / this.normalSpeed) * 85);
    } else {
      this.vx = 0;
      this.vy = 0;
      this.noiseRadius = 0;
    }

    resolveCircleWallCollision(this, walls);

    // Keep inside arena bounds (accounting for 44px top HUD)
    this.x = Math.max(this.radius + 8, Math.min(bounds.width - this.radius - 8, this.x));
    this.y = Math.max(44 + this.radius + 8, Math.min(bounds.height - this.radius - 8, this.y));
  }
}

class Machine {
  constructor(x, y, repairTime = 2.0, stages = 1) {
    this.x = x;
    this.y = y;
    this.size = 34;
    this.interactRadius = 46;
    this.repairTime = repairTime;
    this.stages = stages;
    this.currentStage = 0;
    this.progress = 0;
    this.repaired = false;
  }
}

class PatrolDrone {
  constructor(waypoints, speed = 95, visionRange = 165) {
    this.waypoints = waypoints;
    this.currentWaypoint = 0;
    this.x = waypoints[0].x;
    this.y = waypoints[0].y;
    this.radius = 15;
    this.speed = speed;
    this.chaseSpeed = speed * 1.35;
    this.visionRange = visionRange;
    this.visionHalfAngle = Math.PI / 5; // 36 deg half-angle (72 deg cone)
    this.angle = 0;
    this.alerted = false;
    this.alertLevel = 0; // 0 to 1 suspicion meter
    this.state = 'PATROL'; // PATROL, INVESTIGATE, CHASE, RETURN
    this.suspiciousTarget = null;
    this.investigateTimer = 0;
  }

  update(dt, player = null, walls = []) {
    if (this.state === 'CHASE' && player) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 2) {
        this.angle = Math.atan2(dy, dx);
        this.x += (dx / dist) * this.chaseSpeed * dt;
        this.y += (dy / dist) * this.chaseSpeed * dt;
        resolveCircleWallCollision(this, walls);
      }
      if (!this.alerted && this.alertLevel <= 0) {
        this.state = 'RETURN';
      }
      return;
    }

    if (this.state === 'INVESTIGATE' && this.suspiciousTarget) {
      const dx = this.suspiciousTarget.x - this.x;
      const dy = this.suspiciousTarget.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 10) {
        this.angle = Math.atan2(dy, dx);
        this.x += (dx / dist) * (this.speed * 1.1) * dt;
        this.y += (dy / dist) * (this.speed * 1.1) * dt;
        resolveCircleWallCollision(this, walls);
      } else {
        this.investigateTimer -= dt;
        this.angle += dt * 1.8; // Look around
        if (this.investigateTimer <= 0) {
          this.suspiciousTarget = null;
          this.state = 'RETURN';
        }
      }
      return;
    }

    if (this.waypoints.length === 0) return;

    const target = this.waypoints[this.currentWaypoint];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 6) {
      if (this.state === 'RETURN') {
        this.state = 'PATROL';
      }
      if (this.waypoints.length > 1) {
        this.currentWaypoint = (this.currentWaypoint + 1) % this.waypoints.length;
      }
    } else {
      this.angle = Math.atan2(dy, dx);
      this.x += (dx / dist) * this.speed * dt;
      this.y += (dy / dist) * this.speed * dt;
      resolveCircleWallCollision(this, walls);
    }
  }

  canDetectPlayer(player, dt = 0.016, blockers = []) {
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);

    let noticed = false;

    // Direct contact or hearing noise
    if (dist <= this.radius + player.radius) {
      this.alerted = true;
      this.alertLevel = 1;
      return true;
    }
    if (player.noiseRadius > 0 && dist <= player.noiseRadius + 10) {
      noticed = true;
    }

    // Vision cone check (blocked by walls and obstacles)
    if (dist <= this.visionRange) {
      const angleToPlayer = Math.atan2(dy, dx);
      let diff = angleToPlayer - this.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) <= this.visionHalfAngle && hasLineOfSight(this.x, this.y, player.x, player.y, blockers)) {
        noticed = true;
      }
    }

    this.alerted = noticed;
    if (noticed) {
      this.alertLevel = Math.min(1, this.alertLevel + dt * 1.8);
      this.suspiciousTarget = { x: player.x, y: player.y };
      this.investigateTimer = 1.5;
      if (this.alertLevel >= 0.35) {
        this.state = 'CHASE';
      } else if (this.state !== 'CHASE') {
        this.state = 'INVESTIGATE';
      }
    } else {
      this.alertLevel = Math.max(0, this.alertLevel - dt * 0.8);
    }

    return dist <= this.radius + player.radius;
  }
}

class SecurityCamera {
  constructor(x, y, baseAngle = 0, sweepRange = Math.PI / 2, sweepSpeed = 1.2, visionRange = 170) {
    this.x = x;
    this.y = y;
    this.baseAngle = baseAngle;
    this.sweepRange = sweepRange;
    this.sweepSpeed = sweepSpeed;
    this.visionRange = visionRange;
    this.visionHalfAngle = Math.PI / 7;
    this.time = 0;
    this.angle = baseAngle;
    this.alerted = false;
  }

  update(dt) {
    this.time += dt;
    this.angle = this.baseAngle + Math.sin(this.time * this.sweepSpeed) * (this.sweepRange / 2);
  }

  canDetectPlayer(player, blockers = []) {
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= this.visionRange) {
      const angleToPlayer = Math.atan2(dy, dx);
      let diff = angleToPlayer - this.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) <= this.visionHalfAngle && hasLineOfSight(this.x, this.y, player.x, player.y, blockers)) {
        this.alerted = true;
        return true;
      }
    }

    this.alerted = false;
    return false;
  }
}

class MovingMachinery {
  constructor(x, y, w, h, endX, endY, speed = 80) {
    this.startX = x;
    this.startY = y;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.endX = endX;
    this.endY = endY;
    this.speed = speed;
    this.t = 0;
    this.dir = 1;
  }

  update(dt) {
    const totalDist = Math.hypot(this.endX - this.startX, this.endY - this.startY) || 1;
    this.t += (this.speed / totalDist) * dt * this.dir;
    if (this.t >= 1) {
      this.t = 1;
      this.dir = -1;
    } else if (this.t <= 0) {
      this.t = 0;
      this.dir = 1;
    }
    this.x = this.startX + (this.endX - this.startX) * this.t;
    this.y = this.startY + (this.endY - this.startY) * this.t;
  }

  collidesWithPlayer(player) {
    const closestX = Math.max(this.x, Math.min(player.x, this.x + this.w));
    const closestY = Math.max(this.y, Math.min(player.y, this.y + this.h));
    const dx = player.x - closestX;
    const dy = player.y - closestY;
    return dx * dx + dy * dy < player.radius * player.radius;
  }
}
