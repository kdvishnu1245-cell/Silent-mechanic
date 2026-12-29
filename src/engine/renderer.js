/**
 * Renderer handles all 2D canvas drawing for menus, levels, entities, and HUD.
 */
class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
  }

  clear(color = '#111622') {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  drawBlueprintGrid(spacing = 40) {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
    ctx.lineWidth = 1;

    for (let x = 0; x <= this.width; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }
    for (let y = 0; y <= this.height; y += spacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawFloorZones(zones) {
    if (!zones || zones.length === 0) return;
    const ctx = this.ctx;
    ctx.save();
    for (const z of zones) {
      if (z.type === 'concrete') {
        ctx.fillStyle = '#151c2c';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = '#253147';
        ctx.lineWidth = 2;
        ctx.strokeRect(z.x, z.y, z.w, z.h);
      } else if (z.type === 'walkway') {
        ctx.fillStyle = 'rgba(30, 41, 59, 0.75)';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(z.x, z.y, z.w, z.h);
        ctx.setLineDash([]);
      } else if (z.type === 'pad') {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(z.x, z.y, z.w, z.h);
      }
    }
    ctx.restore();
  }

  drawObstacles(obstacles) {
    if (!obstacles || obstacles.length === 0) return;
    const ctx = this.ctx;
    ctx.save();
    for (const o of obstacles) {
      if (o.type === 'crate') {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2;
        ctx.strokeRect(o.x, o.y, o.w, o.h);
        // Cross brace
        ctx.beginPath();
        ctx.moveTo(o.x, o.y);
        ctx.lineTo(o.x + o.w, o.y + o.h);
        ctx.stroke();
      } else if (o.type === 'workbench') {
        ctx.fillStyle = '#334155';
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.strokeRect(o.x, o.y, o.w, o.h);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(o.x + 6, o.y + 6, o.w - 12, 6);
      } else if (o.type === 'boiler') {
        ctx.fillStyle = '#3f2e21';
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2;
        ctx.strokeRect(o.x, o.y, o.w, o.h);
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.arc(o.x + o.w / 2, o.y + o.h / 2, Math.min(o.w, o.h) * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawWalls(walls) {
    const ctx = this.ctx;
    ctx.save();
    for (const w of walls) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(w.x, w.y, w.w, w.h);

      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.strokeRect(w.x, w.y, w.w, w.h);

      // Subtle hazard/rivet accent
      ctx.fillStyle = '#334155';
      ctx.fillRect(w.x + 4, w.y + 4, w.w - 8, 4);
    }
    ctx.restore();
  }

  drawMachines(machines, player) {
    const ctx = this.ctx;
    for (const m of machines) {
      ctx.save();
      const pulse = m.repaired ? 0 : (Math.sin(performance.now() * 0.006) * 0.5 + 0.5);

      // Machine base
      ctx.fillStyle = m.repaired ? '#064e3b' : '#3b1d1d';
      ctx.strokeStyle = m.repaired ? '#10b981' : `rgba(245, 158, 11, ${0.5 + pulse * 0.5})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(m.x - m.size / 2, m.y - m.size / 2, m.size, m.size, 6);
      ctx.fill();
      ctx.stroke();

      // Animated gear/core icon inside
      ctx.save();
      ctx.translate(m.x, m.y);
      const gearAngle = m.repaired
        ? performance.now() * 0.003
        : Math.sin(performance.now() * 0.01) * 0.12;
      ctx.rotate(gearAngle);
      ctx.fillStyle = m.repaired ? '#34d399' : '#f59e0b';
      for (let t = 0; t < 4; t++) {
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-m.size * 0.28, -2, m.size * 0.56, 4);
      }
      ctx.beginPath();
      ctx.arc(0, 0, m.size * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Repair progress bar + percentage
      if (!m.repaired && m.progress > 0) {
        const barW = 52;
        const barH = 7;
        const bx = m.x - barW / 2;
        const by = m.y - m.size / 2 - 16;
        const pct = Math.min(100, Math.round((m.progress / m.repairTime) * 100));
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(bx, by, barW, barH);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(bx, by, barW * (m.progress / m.repairTime), barH);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, by, barW, barH);

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 10px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        const stageText = m.stages > 1 ? `S${m.currentStage + 1}/${m.stages} ` : '';
        ctx.fillText(`${stageText}${pct}%`, m.x, by - 4);
      }

      // Interaction range ring & prompt when close enough
      if (!m.repaired && player) {
        const dist = Math.hypot(player.x - m.x, player.y - m.y);
        if (dist <= m.interactRadius) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.interactRadius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#e2e8f0';
          ctx.font = 'bold 11px Segoe UI, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('HOLD [E] TO REPAIR', m.x, m.y + m.size / 2 + 16);
        }
      }
      ctx.restore();
    }
  }

  drawHidingSpots(spots, player) {
    if (!spots || spots.length === 0) return;
    const ctx = this.ctx;
    ctx.save();
    for (const s of spots) {
      const inside =
        player &&
        player.x >= s.x &&
        player.x <= s.x + s.w &&
        player.y >= s.y &&
        player.y <= s.y + s.h;

      ctx.fillStyle = inside ? 'rgba(16, 185, 129, 0.22)' : 'rgba(15, 23, 42, 0.65)';
      ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.strokeStyle = inside ? '#34d399' : '#475569';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(s.x, s.y, s.w, s.h);
      ctx.setLineDash([]);

      ctx.fillStyle = inside ? '#34d399' : '#64748b';
      ctx.font = 'bold 9px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(inside ? 'HIDDEN' : 'COVER', s.x + s.w / 2, s.y + s.h / 2 + 3);
    }
    ctx.restore();
  }

  drawHazardZones(hazards) {
    if (!hazards || hazards.length === 0) return;
    const ctx = this.ctx;
    const pulse = 0.45 + Math.sin(performance.now() * 0.008) * 0.25;
    ctx.save();
    for (const h of hazards) {
      ctx.fillStyle = `rgba(239, 68, 68, ${pulse * 0.35})`;
      ctx.fillRect(h.x, h.y, h.w, h.h);
      ctx.strokeStyle = `rgba(239, 68, 68, ${0.6 + pulse * 0.4})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(h.x, h.y, h.w, h.h);
      ctx.setLineDash([]);

      ctx.fillStyle = '#fca5a5';
      ctx.font = 'bold 10px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`⚠ ${h.label || 'DANGER'}`, h.x + h.w / 2, h.y + h.h / 2 + 4);
    }
    ctx.restore();
  }

  drawMovingMachinery(machinery) {
    if (!machinery || machinery.length === 0) return;
    const ctx = this.ctx;
    ctx.save();
    for (const m of machinery) {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(m.x, m.y, m.w, m.h);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(m.x, m.y, m.w, m.h);

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 14px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠', m.x + m.w / 2, m.y + m.h / 2 + 5);
    }
    ctx.restore();
  }

  drawCameras(cameras) {
    if (!cameras || cameras.length === 0) return;
    const ctx = this.ctx;
    for (const c of cameras) {
      ctx.save();

      // Visible detection cone
      ctx.fillStyle = c.alerted ? 'rgba(239, 68, 68, 0.28)' : 'rgba(56, 189, 248, 0.14)';
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.arc(c.x, c.y, c.visionRange, c.angle - c.visionHalfAngle, c.angle + c.visionHalfAngle);
      ctx.closePath();
      ctx.fill();

      // Camera mount & lens
      ctx.translate(c.x, c.y);
      ctx.rotate(c.angle);
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = c.alerted ? '#ef4444' : '#38bdf8';
      ctx.fillRect(4, -3, 8, 6);

      ctx.restore();
    }
  }

  drawDrones(drones) {
    const ctx = this.ctx;
    for (const d of drones) {
      ctx.save();

      // Vision cone
      ctx.fillStyle = d.alerted ? 'rgba(239, 68, 68, 0.24)' : 'rgba(245, 158, 11, 0.14)';
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.arc(d.x, d.y, d.visionRange, d.angle - d.visionHalfAngle, d.angle + d.visionHalfAngle);
      ctx.closePath();
      ctx.fill();

      // Drone body
      ctx.translate(d.x, d.y);
      ctx.rotate(d.angle);
      ctx.fillStyle = d.alerted ? '#ef4444' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, d.radius, 0, Math.PI * 2);
      ctx.fill();

      // Direction visor
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(4, -5, 8, 10);

      ctx.restore();

      // Warning indicator when worker notices the mechanic
      if (d.alertLevel > 0) {
        ctx.save();
        const warnY = d.y - d.radius - 16;
        const pulse = 1 + Math.sin(performance.now() * 0.02) * 0.12;
        const warnColor = d.alertLevel > 0.6 ? '#ef4444' : '#f59e0b';

        // Exclamation badge
        ctx.translate(d.x, warnY);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = warnColor;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 13px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', 0, 1);

        // Suspicion bar below badge
        const barW = 28;
        const barH = 4;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-barW / 2, 12, barW, barH);
        ctx.fillStyle = warnColor;
        ctx.fillRect(-barW / 2, 12, barW * d.alertLevel, barH);
        ctx.restore();
      }
    }
  }

  drawPlayer(player) {
    const ctx = this.ctx;
    ctx.save();

    // Noise ring
    if (player.noiseRadius > 2) {
      ctx.strokeStyle = player.sneaking
        ? 'rgba(56, 189, 248, 0.25)'
        : 'rgba(248, 113, 113, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.noiseRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    // Subtle crouch scale when sneaking
    const scale = player.sneaking ? 0.88 : 1.0;
    ctx.scale(scale, scale);

    // Walking feet animation
    const stride = player.isMoving ? Math.sin(player.animTime) * 6 : 0;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(stride, -8, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.ellipse(-stride, 8, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mechanic overalls / torso
    ctx.fillStyle = player.sneaking ? '#0284c7' : '#2563eb';
    ctx.beginPath();
    ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Wrench in right hand (swings when repairing, sways when walking)
    const wrenchSwing = player.isRepairing
      ? Math.sin(performance.now() * 0.02) * 0.6
      : (player.isMoving ? Math.sin(player.animTime) * 0.18 : 0);
    ctx.save();
    ctx.translate(6, 10);
    ctx.rotate(wrenchSwing);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, -2, 13, 4);
    ctx.beginPath();
    ctx.arc(13, 0, 4, 0.5, Math.PI * 2 - 0.5);
    ctx.fill();
    ctx.restore();

    // Mechanic hard hat / cap
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(1, 0, player.radius * 0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Cap visor
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(5, -6, 7, 12);

    ctx.restore();
  }

  drawAlarm(alarm) {
    if (!alarm || !alarm.active) return;
    const ctx = this.ctx;
    const pulse = (Math.sin(performance.now() * 0.015) + 1) * 0.5;

    ctx.save();
    // Expanding pulse ring at alarm location
    ctx.strokeStyle = `rgba(239, 68, 68, ${0.35 + pulse * 0.45})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(alarm.x, alarm.y, 24 + pulse * 36, 0, Math.PI * 2);
    ctx.stroke();

    // Flashing alarm banner below HUD
    ctx.fillStyle = `rgba(220, 38, 38, ${0.45 + pulse * 0.35})`;
    ctx.fillRect(this.width / 2 - 140, 48, 280, 22);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`⚠ ALARM ACTIVE — WORKERS INVESTIGATING`, this.width / 2, 63);
    ctx.restore();
  }

  drawParticles(particles) {
    const ctx = this.ctx;
    ctx.save();
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawHUD(
    levelIndex,
    totalLevels,
    levelName,
    repairedCount,
    totalMachines,
    player,
    machines = [],
    score = 0,
    elapsedTime = 0,
    detectionStatus = 'CLEAR'
  ) {
    const ctx = this.ctx;
    ctx.save();

    // Top bar background
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(0, 0, this.width, 44);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 44);
    ctx.lineTo(this.width, 44);
    ctx.stroke();

    // Left: Level, Timer & Score
    const mins = Math.floor(elapsedTime / 60).toString().padStart(2, '0');
    const secs = Math.floor(elapsedTime % 60).toString().padStart(2, '0');
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`LVL ${levelIndex + 1}/${totalLevels}: ${levelName.toUpperCase()}`, 14, 17);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.fillText(`TIME ${mins}:${secs}  |  SCORE ${score}`, 14, 34);

    // Overall objective + completed/remaining + individual machine progress bars
    const centerX = this.width / 2;
    const remaining = totalMachines - repairedCount;
    ctx.fillStyle = remaining === 0 ? '#34d399' : '#fbbf24';
    ctx.font = 'bold 12px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`COMPLETED: ${repairedCount}  |  REMAINING: ${remaining}`, centerX, 15);

    if (machines.length > 0) {
      const slotW = 86;
      const gap = 8;
      const totalW = machines.length * slotW + (machines.length - 1) * gap;
      let startX = centerX - totalW / 2;

      for (let i = 0; i < machines.length; i++) {
        const m = machines[i];
        const pct = m.repaired ? 100 : Math.round((m.progress / m.repairTime) * 100);
        const label = m.label ? m.label.split(' ')[0].toUpperCase() : `M${i + 1}`;

        // Mini progress bar
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(startX, 22, slotW, 14);
        ctx.fillStyle = m.repaired ? '#10b981' : '#38bdf8';
        ctx.fillRect(startX, 22, slotW * (pct / 100), 14);
        ctx.strokeStyle = m.repaired ? '#34d399' : '#475569';
        ctx.lineWidth = 1;
        ctx.strokeRect(startX, 22, slotW, 14);

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 9px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${label} ${pct}%`, startX + slotW / 2, 32);

        startX += slotW + gap;
      }
    }

    // Right: Detection status & Stealth mode
    ctx.textAlign = 'right';
    ctx.fillStyle =
      detectionStatus === 'ALARM!'
        ? '#ef4444'
        : detectionStatus === 'SUSPICIOUS'
          ? '#f59e0b'
          : '#34d399';
    ctx.font = 'bold 12px Segoe UI, sans-serif';
    ctx.fillText(`STATUS: ${detectionStatus}`, this.width - 14, 17);

    ctx.fillStyle = player.sneaking ? '#38bdf8' : '#94a3b8';
    ctx.font = '11px Segoe UI, sans-serif';
    ctx.fillText(
      player.sneaking ? 'SILENT [SHIFT]' : 'NORMAL (SHIFT: SNEAK)',
      this.width - 14,
      34
    );

    ctx.restore();
  }

  drawButton(btn, hovered) {
    const ctx = this.ctx;
    ctx.fillStyle = hovered ? '#1e3a5f' : '#162032';
    ctx.strokeStyle = hovered ? '#38bdf8' : '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = hovered ? '#ffffff' : '#cbd5e1';
    ctx.font = 'bold 17px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 6);
  }

  drawMainMenu(buttons, hoveredButtonId) {
    const ctx = this.ctx;
    this.clear('#0b101b');
    this.drawBlueprintGrid(40);

    ctx.save();
    // Title
    ctx.textAlign = 'center';
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 52px Segoe UI, sans-serif';
    ctx.fillText('SILENT MECHANIC', this.width / 2, 165);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '16px Segoe UI, sans-serif';
    ctx.fillText('Repair the machinery. Stay unseen. Keep it quiet.', this.width / 2, 205);

    for (const btn of buttons) {
      this.drawButton(btn, btn.id === hoveredButtonId);
    }

    // Controls footer
    ctx.fillStyle = '#64748b';
    ctx.font = '13px Segoe UI, sans-serif';
    ctx.fillText(
      'Controls: WASD / Arrows to Move  |  Hold SHIFT to Sneak  |  Hold E to Repair  |  ESC to Pause',
      this.width / 2,
      this.height - 40
    );
    ctx.restore();
  }

  drawLevelSelect(buttons, hoveredButtonId) {
    const ctx = this.ctx;
    this.clear('#0b101b');
    this.drawBlueprintGrid(40);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 40px Segoe UI, sans-serif';
    ctx.fillText('SELECT LEVEL', this.width / 2, 150);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px Segoe UI, sans-serif';
    ctx.fillText('Choose a facility to infiltrate and repair.', this.width / 2, 188);

    for (const btn of buttons) {
      this.drawButton(btn, btn.id === hoveredButtonId);
    }
    ctx.restore();
  }

  drawPauseMenu(buttons, hoveredButtonId) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(9, 13, 22, 0.82)';
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 40px Segoe UI, sans-serif';
    ctx.fillText('PAUSED', this.width / 2, 155);

    for (const btn of buttons) {
      this.drawButton(btn, btn.id === hoveredButtonId);
    }
    ctx.restore();
  }

  drawOverlay(title, subtitle, promptText, accentColor = '#38bdf8') {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(9, 13, 22, 0.78)';
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.textAlign = 'center';
    ctx.fillStyle = accentColor;
    ctx.font = 'bold 42px Segoe UI, sans-serif';
    ctx.fillText(title, this.width / 2, this.height / 2 - 40);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '18px Segoe UI, sans-serif';
    ctx.fillText(subtitle, this.width / 2, this.height / 2 + 8);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px Segoe UI, sans-serif';
    ctx.fillText(promptText, this.width / 2, this.height / 2 + 56);
    ctx.restore();
  }
}
