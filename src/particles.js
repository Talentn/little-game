/** Particle systems — rain, fog, fireworks, confetti */
export class ParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.type = 'rain';
    this.running = false;
    this.raf = null;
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

  setType(type) {
    this.type = type;
    this.particles = [];
    this.init();
  }

  init() {
    const { w, h } = this;
    if (this.type === 'rain') {
      for (let i = 0; i < 120; i++) {
        this.particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          len: 8 + Math.random() * 14,
          speed: 4 + Math.random() * 8,
          opacity: 0.1 + Math.random() * 0.25,
        });
      }
    } else if (this.type === 'fog') {
      for (let i = 0; i < 8; i++) {
        this.particles.push({
          x: Math.random() * w,
          y: h * 0.5 + Math.random() * h * 0.4,
          r: 80 + Math.random() * 160,
          speed: 0.2 + Math.random() * 0.5,
          opacity: 0.04 + Math.random() * 0.06,
        });
      }
    } else if (this.type === 'stars') {
      for (let i = 0; i < 60; i++) {
        this.particles.push({
          x: Math.random() * w,
          y: Math.random() * h * 0.55,
          r: 0.5 + Math.random() * 1.5,
          twinkle: Math.random() * Math.PI * 2,
          speed: 0.02 + Math.random() * 0.04,
        });
      }
    }
  }

  burstFireworks(count = 5) {
    this.type = 'fireworks';
    this.particles = [];
    const colors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff6bd6', '#c9a227'];
    for (let b = 0; b < count; b++) {
      const cx = this.w * (0.15 + Math.random() * 0.7);
      const cy = this.h * (0.15 + Math.random() * 0.45);
      const color = colors[Math.floor(Math.random() * colors.length)];
      const delay = b * 400;
      for (let i = 0; i < 40; i++) {
        const angle = (Math.PI * 2 * i) / 40 + Math.random() * 0.2;
        const speed = 2 + Math.random() * 4;
        this.particles.push({
          x: cx, y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          life: 1,
          decay: 0.012 + Math.random() * 0.008,
          delay,
          size: 2 + Math.random() * 2,
        });
      }
    }
  }

  burstConfetti() {
    this.type = 'confetti';
    const colors = ['#e74c3c', '#c9a227', '#4ecdc4', '#9b59b6', '#ffb347', '#fff'];
    for (let i = 0; i < 150; i++) {
      this.particles.push({
        x: Math.random() * this.w,
        y: -20 - Math.random() * this.h * 0.3,
        vx: (Math.random() - 0.5) * 3,
        vy: 2 + Math.random() * 4,
        rot: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 10,
        w: 6 + Math.random() * 8,
        h: 4 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
      });
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.resize();
    this.tick();
  }

  stop() {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
  }

  tick = (time = 0) => {
    if (!this.running) return;
    this.update(time);
    this.draw();
    this.raf = requestAnimationFrame(this.tick);
  };

  update(time) {
    const { w, h, particles, type } = this;
    if (type === 'rain') {
      particles.forEach(p => {
        p.y += p.speed;
        p.x -= 0.5;
        if (p.y > h) { p.y = -20; p.x = Math.random() * w; }
      });
    } else if (type === 'fog') {
      particles.forEach(p => {
        p.x += p.speed;
        if (p.x > w + p.r) p.x = -p.r;
      });
    } else if (type === 'stars') {
      particles.forEach(p => {
        p.twinkle += p.speed;
      });
    } else if (type === 'fireworks') {
      particles.forEach(p => {
        if (p.delay > 0) { p.delay -= 16; return; }
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.life -= p.decay;
      });
      this.particles = particles.filter(p => p.life > 0);
    } else if (type === 'confetti') {
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.rot += p.rotSpeed;
        p.life -= 0.003;
      });
      this.particles = particles.filter(p => p.life > 0 && p.y < h + 50);
    }
  }

  draw() {
    const { ctx, w, h, particles, type } = this;
    ctx.clearRect(0, 0, w, h);

    if (type === 'fireworks' || type === 'confetti') {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0f0c29');
      g.addColorStop(0.5, '#302b63');
      g.addColorStop(1, '#24243e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    if (type === 'rain') {
      ctx.strokeStyle = 'rgba(200, 220, 255, 0.4)';
      particles.forEach(p => {
        ctx.globalAlpha = p.opacity;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 2, p.y + p.len);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
    } else if (type === 'fog') {
      particles.forEach(p => {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(220, 230, 245, ${p.opacity})`);
        g.addColorStop(1, 'rgba(220, 230, 245, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (type === 'stars') {
      particles.forEach(p => {
        const alpha = 0.3 + Math.sin(p.twinkle) * 0.5
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (type === 'fireworks' || type === 'confetti') {
      particles.forEach(p => {
        if (p.delay > 0) return;
        ctx.globalAlpha = Math.max(0, p.life);
        if (type === 'fireworks') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      });
      ctx.globalAlpha = 1;
    }
  }
}
