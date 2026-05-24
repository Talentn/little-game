/** Canvas-drawn animated London skylines & map */
export class LondonCanvas {
  constructor(canvas, mode = 'intro') {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mode = mode;
    this.t = 0;
    this.running = false;
    this.raf = null;
    this.busX = -120;
    this.boatX = 0;
    this.eyeAngle = 0;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = rect.width;
    this.h = rect.height;
  }

  setMode(mode) {
    this.mode = mode;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.resize();
    this.loop();
  }

  stop() {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
  }

  loop = () => {
    if (!this.running) return;
    this.t += 0.016;
    this.update();
    this.draw();
    this.raf = requestAnimationFrame(this.loop);
  };

  update() {
    this.busX += 1.2;
    if (this.busX > this.w + 150) this.busX = -150;
    this.boatX += 0.4;
    if (this.boatX > this.w + 80) this.boatX = -80;
    this.eyeAngle += 0.008;
  }

  drawSky(ctx, w, h, dusk = true) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    if (dusk) {
      g.addColorStop(0, '#0f0c29');
      g.addColorStop(0.35, '#302b63');
      g.addColorStop(0.65, '#6b4a6e');
      g.addColorStop(0.85, '#c06c84');
      g.addColorStop(1, '#f8b195');
    } else {
      g.addColorStop(0, '#1a2a4a');
      g.addColorStop(0.5, '#3d5a80');
      g.addColorStop(1, '#98c1d9');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255, 248, 220, 0.9)';
    ctx.beginPath();
    ctx.arc(w * 0.82, h * 0.12, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(15, 12, 41, 0.15)';
    ctx.beginPath();
    ctx.arc(w * 0.86, h * 0.1, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  drawThames(ctx, w, h, y) {
    const wave = Math.sin(this.t * 2) * 2;
    ctx.fillStyle = 'rgba(30, 60, 90, 0.85)';
    ctx.fillRect(0, y, w, h - y);
    ctx.strokeStyle = 'rgba(100, 180, 220, 0.3)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, y + 8 + wave);
      ctx.quadraticCurveTo(x + 15, y + 14 + wave, x + 30, y + 8 + wave);
      ctx.stroke();
    }
  }

  drawBigBen(ctx, x, baseY, scale = 1) {
    const s = scale;
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(s, s);

    ctx.fillStyle = '#3d3d4a';
    ctx.fillRect(-18, -120, 36, 120);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(-14, -115, 28, 8);
    ctx.fillRect(-14, -80, 28, 6);
    ctx.fillRect(-14, -45, 28, 6);

    const handAngle = this.t * 0.5;
    ctx.fillStyle = '#f5f0e1';
    ctx.beginPath();
    ctx.arc(0, -95, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2d2d3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -95);
    ctx.lineTo(Math.sin(handAngle) * 10, -95 - Math.cos(handAngle) * 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -95);
    ctx.lineTo(Math.sin(handAngle * 12) * 6, -95 - Math.cos(handAngle * 12) * 6);
    ctx.stroke();

    ctx.fillStyle = '#2d2d3a';
    ctx.beginPath();
    ctx.moveTo(-12, -120);
    ctx.lineTo(0, -155);
    ctx.lineTo(12, -120);
    ctx.fill();

    ctx.restore();
  }

  drawLondonEye(ctx, x, baseY, scale = 1) {
    const s = scale;
    const r = 45 * s;
    ctx.save();
    ctx.translate(x, baseY - r);

    ctx.strokeStyle = 'rgba(200, 220, 240, 0.9)';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = this.eyeAngle + (i * Math.PI * 2) / 12;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
      ctx.fillStyle = 'rgba(78, 205, 196, 0.8)';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 4 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(180, 200, 220, 0.7)';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(0, r);
    ctx.lineTo(0, r + 40 * s);
    ctx.stroke();

    ctx.restore();
  }

  drawTowerBridge(ctx, x, baseY, scale = 1) {
    const s = scale;
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(s, s);

    const lift = Math.sin(this.t * 0.8) * 8;
    ctx.fillStyle = '#2c5282';
    ctx.fillRect(-80, -30 - lift, 160, 30);
    ctx.fillStyle = '#3182ce';
    ctx.fillRect(-75, -28 - lift, 150, 4);

    ctx.fillStyle = '#4a5568';
    ctx.fillRect(-70, -90, 25, 60);
    ctx.fillRect(45, -90, 25, 60);
    ctx.fillStyle = '#3182ce';
    ctx.fillRect(-68, -88, 21, 6);
    ctx.fillRect(47, -88, 21, 6);

    ctx.strokeStyle = 'rgba(200, 200, 200, 0.5)';
    ctx.lineWidth = 1;
    for (let i = -60; i <= 60; i += 15) {
      ctx.beginPath();
      ctx.moveTo(i, -30 - lift);
      ctx.lineTo(i, -60);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawBus(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(0, 0, 90, 28);
    ctx.fillStyle = '#922b21';
    ctx.fillRect(0, 22, 90, 6);
    ctx.fillStyle = 'rgba(200, 230, 255, 0.7)';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(8 + i * 20, 6, 14, 12);
    }
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(18, 30, 7, 0, Math.PI * 2);
    ctx.arc(72, 30, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawBoat(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y + Math.sin(this.t * 3 + x * 0.01) * 2);
    ctx.fillStyle = '#8b4513';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(50, 0);
    ctx.lineTo(40, 12);
    ctx.lineTo(10, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(22, -18, 2, 18);
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.moveTo(24, -18);
    ctx.lineTo(24, -8);
    ctx.lineTo(38, -13);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawCitySilhouette(ctx, w, h, baseY) {
    const buildings = [
      { x: 0.02, w: 0.06, h: 0.15 },
      { x: 0.08, w: 0.04, h: 0.22 },
      { x: 0.12, w: 0.05, h: 0.12 },
      { x: 0.22, w: 0.03, h: 0.28 },
      { x: 0.55, w: 0.07, h: 0.18 },
      { x: 0.65, w: 0.05, h: 0.25 },
      { x: 0.72, w: 0.04, h: 0.14 },
      { x: 0.85, w: 0.08, h: 0.2 },
      { x: 0.92, w: 0.05, h: 0.16 },
    ];
    ctx.fillStyle = 'rgba(20, 18, 35, 0.85)';
    buildings.forEach(b => {
      const bx = b.x * w;
      const bh = b.h * h;
      ctx.fillRect(bx, baseY - bh, b.w * w, bh);
      for (let wy = baseY - bh + 10; wy < baseY - 5; wy += 14) {
        for (let wx = bx + 6; wx < bx + b.w * w - 6; wx += 10) {
          if (Math.sin(wx * wy) > 0) {
            ctx.fillStyle = `rgba(255, 220, 150, ${0.3 + Math.sin(this.t + wx) * 0.2})`;
            ctx.fillRect(wx, wy, 4, 6);
          }
        }
      }
      ctx.fillStyle = 'rgba(20, 18, 35, 0.85)';
    });
  }

  draw() {
    const { ctx, w, h, mode } = this;
    ctx.clearRect(0, 0, w, h);

    if (mode === 'intro') {
      this.drawSky(ctx, w, h, true);
      const baseY = h * 0.78;
      this.drawThames(ctx, w, h, baseY + 20);
      this.drawCitySilhouette(ctx, w, h, baseY);
      this.drawBigBen(ctx, w * 0.22, baseY, 1.2);
      this.drawLondonEye(ctx, w * 0.55, baseY, 1.1);
      this.drawTowerBridge(ctx, w * 0.78, baseY, 0.9);
      this.drawBus(ctx, this.busX, baseY - 5);
      this.drawBoat(ctx, this.boatX, baseY + 35);
      this.drawBoat(ctx, this.boatX + 200, baseY + 45);
    } else if (mode === 'map') {
      this.drawSky(ctx, w, h, false);
      const baseY = h * 0.72;
      this.drawThames(ctx, w, h, baseY + 10);
      this.drawCitySilhouette(ctx, w, h, baseY);
      this.drawBigBen(ctx, w * 0.15, baseY, 0.8);
      this.drawLondonEye(ctx, w * 0.35, baseY, 0.7);
      this.drawTowerBridge(ctx, w * 0.62, baseY, 0.65);
      this.drawBus(ctx, this.busX, baseY - 5);
    } else if (mode === 'puzzle') {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#1a1a2e');
      g.addColorStop(1, '#16213e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  }
}

export function drawMapPins(ctx, landmarks, unlocked, w, h, pulseT) {
  landmarks.forEach((lm, i) => {
    const x = lm.x * w;
    const y = lm.y * h;
    const isUnlocked = unlocked.includes(lm.id);
    const pulse = 1 + Math.sin(pulseT * 3 + i) * 0.15;

    const g = ctx.createRadialGradient(x, y, 0, x, y, 30 * pulse);
    g.addColorStop(0, isUnlocked ? `${lm.color}88` : 'rgba(100,100,100,0.3)');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 30 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isUnlocked ? lm.color : '#555';
    ctx.beginPath();
    ctx.arc(x, y - 8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 2);
    ctx.lineTo(x, y + 12);
    ctx.lineTo(x + 6, y - 2);
    ctx.fill();

    ctx.fillStyle = isUnlocked ? '#fff' : 'rgba(255,255,255,0.4)';
    ctx.font = '600 11px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(lm.name, x, y + 28);
  });
}
