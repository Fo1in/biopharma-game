/**
 * 音效系统 — Web Audio API 合成，零外部依赖
 */
class SoundFX {
    constructor() {
        this.enabled = true;
        this.ctx = null;
        this._initOnInteraction = () => {
            if (!this.ctx) {
                try {
                    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
                } catch (e) {
                    this.enabled = false;
                }
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
        };
        // 首次用户交互时初始化 AudioContext
        ['click', 'touchstart', 'keydown'].forEach(evt => {
            document.addEventListener(evt, this._initOnInteraction, { once: false });
        });
    }

    _ensure() {
        this._initOnInteraction();
        return this.ctx && this.ctx.state === 'running';
    }

    /**
     * 合成一个简单的音调
     * @param {number} freq - 频率 Hz
     * @param {number} duration - 时长 秒
     * @param {string} type - 波形 'sine'|'square'|'triangle'|'sawtooth'
     * @param {number} vol - 音量 0-1
     * @param {number} freqEnd - 结束频率（滑音效果）
     */
    _tone(freq, duration, type = 'sine', vol = 0.1, freqEnd = null) {
        if (!this._ensure()) return;
        const ctx = this.ctx;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        if (freqEnd) {
            osc.frequency.linearRampToValueAtTime(freqEnd, ctx.currentTime + duration);
        }
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + duration);
    }

    /** 点击关卡节点 */
    click() {
        this._tone(800, 0.08, 'sine', 0.08);
        setTimeout(() => this._tone(1000, 0.06, 'sine', 0.06), 50);
    }

    /** 解锁关卡 */
    unlock() {
        this._tone(523, 0.1, 'sine', 0.1);
        setTimeout(() => this._tone(659, 0.1, 'sine', 0.1), 100);
        setTimeout(() => this._tone(784, 0.15, 'sine', 0.12), 200);
    }

    /** 通关成功 */
    success() {
        const notes = [523, 659, 784, 1047];
        notes.forEach((f, i) => {
            setTimeout(() => this._tone(f, 0.2, 'sine', 0.1), i * 120);
        });
    }

    /** 失败 */
    fail() {
        this._tone(300, 0.15, 'triangle', 0.08, 200);
        setTimeout(() => this._tone(200, 0.25, 'triangle', 0.06, 150), 150);
    }

    /** BOSS 关特殊音效 */
    boss() {
        this._tone(200, 0.3, 'sawtooth', 0.04, 400);
        setTimeout(() => this._tone(300, 0.4, 'sawtooth', 0.05, 600), 300);
    }

    /** 抖动/被锁定提示 */
    shake() {
        this._tone(150, 0.12, 'square', 0.03);
    }

    /** 全部通关 */
    fanfare() {
        const melody = [523, 659, 784, 1047, 784, 1047, 1319];
        melody.forEach((f, i) => {
            setTimeout(() => this._tone(f, 0.3, 'sine', 0.1), i * 150);
        });
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
}

// 全局单例
const SFX = new SoundFX();
