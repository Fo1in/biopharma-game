/**
 * DNA/分子 粒子背景动画
 * Canvas-based, no external dependencies
 */
class ParticleBackground {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: -1000, y: -1000 };
        this.animId = null;
        this.maxParticles = 70;
        this.colors = [
            'rgba(0, 212, 170, 0.4)',   // primary
            'rgba(0, 180, 216, 0.35)',  // blue
            'rgba(120, 100, 255, 0.3)', // purple
            'rgba(255, 192, 72, 0.25)', // gold
        ];
        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
        });
        this.canvas.addEventListener('mouseleave', () => {
            this.mouse.x = -1000;
            this.mouse.y = -1000;
        });
        this.spawnParticles();
        this.animate();
    }

    resize() {
        const parent = this.canvas.parentElement;
        this.canvas.width = parent.offsetWidth;
        this.canvas.height = parent.offsetHeight;
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        // 调整粒子数量
        const area = this.width * this.height;
        this.maxParticles = Math.min(100, Math.max(30, Math.floor(area / 15000)));
        while (this.particles.length > this.maxParticles) this.particles.pop();
    }

    spawnParticles() {
        while (this.particles.length < this.maxParticles) {
            this.particles.push(this.createParticle());
        }
    }

    createParticle() {
        const type = Math.random() < 0.3 ? 'dna' : 'molecule';
        const baseSize = type === 'dna' ? 1.5 : 2.5;
        return {
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            size: baseSize * (0.6 + Math.random() * 1.4),
            alpha: 0.15 + Math.random() * 0.5,
            color: this.colors[Math.floor(Math.random() * this.colors.length)],
            type: type,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.02,
            pulse: Math.random() * Math.PI * 2,
            pulseSpeed: 0.01 + Math.random() * 0.03,
            links: [],  // DNA 段连接点
        };
    }

    animate() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.update();
        this.draw();
        this.animId = requestAnimationFrame(() => this.animate());
    }

    update() {
        // 维持粒子数
        while (this.particles.length < this.maxParticles) {
            this.particles.push(this.createParticle());
        }

        for (const p of this.particles) {
            // 运动
            p.x += p.vx;
            p.y += p.vy;
            p.rotation += p.rotSpeed;
            p.pulse += p.pulseSpeed;

            // 鼠标吸引
            const dx = this.mouse.x - p.x;
            const dy = this.mouse.y - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 150 && dist > 0) {
                const force = (150 - dist) / 150 * 0.03;
                p.vx += (dx / dist) * force;
                p.vy += (dy / dist) * force;
            }

            // 速度衰减
            p.vx *= 0.999;
            p.vy *= 0.999;

            // 边界回弹
            if (p.x < -20) p.x = this.width + 20;
            if (p.x > this.width + 20) p.x = -20;
            if (p.y < -20) p.y = this.height + 20;
            if (p.y > this.height + 20) p.y = -20;
        }

        // 计算粒子间连线（仅对附近粒子）
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const a = this.particles[i];
                const b = this.particles[j];
                const dx = a.x - b.x;
                const dy = a.y - b.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 100) {
                    a.links.push({ to: j, dist, alpha: 1 - dist / 100 });
                }
            }
        }
    }

    draw() {
        const ctx = this.ctx;

        // 绘制连线（先画线，再画点盖在上面）
        for (let i = 0; i < this.particles.length; i++) {
            const a = this.particles[i];
            for (const link of a.links) {
                const b = this.particles[link.to];
                if (!b) continue;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = a.color.replace(/[\d.]+\)$/, `${0.08 * link.alpha})`);
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }
            a.links = []; // 清空，下帧重算
        }

        // 绘制粒子
        for (const p of this.particles) {
            const pulseAlpha = p.alpha * (0.7 + 0.3 * Math.sin(p.pulse));
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);

            if (p.type === 'dna') {
                // DNA 双螺旋片段 — 两条平行短线
                ctx.fillStyle = p.color.replace(/[\d.]+\)$/, `${pulseAlpha})`);
                const s = p.size;
                ctx.fillRect(-s, -s * 0.3, s * 2, s * 0.25);
                ctx.fillRect(-s + s * 0.5, s * 0.15, s * 2, s * 0.25);
            } else {
                // 分子 — 小圆点
                ctx.beginPath();
                ctx.arc(0, 0, p.size, 0, Math.PI * 2);
                ctx.fillStyle = p.color.replace(/[\d.]+\)$/, `${pulseAlpha})`);
                ctx.fill();
                // 光晕
                ctx.beginPath();
                ctx.arc(0, 0, p.size * 1.8, 0, Math.PI * 2);
                ctx.fillStyle = p.color.replace(/[\d.]+\)$/, `${pulseAlpha * 0.2})`);
                ctx.fill();
            }
            ctx.restore();
        }
    }

    destroy() {
        if (this.animId) cancelAnimationFrame(this.animId);
    }
}
