/**
 * 新药研发大冒险 — 游戏逻辑
 * ============================================
 * 关卡解锁 · 进度存档 · 星级评定 · 弹窗 · 音效 · 粒子
 */

// ===== 粒子背景 =====
let particles = null;

// ===== 游戏数据 =====
const LEVELS = {
    1: {
        id: 1,
        name: '靶点发现',
        icon: '🔬',
        topic: '药物靶点识别与验证',
        desc: '掌握 GPCR、激酶、离子通道等靶点类型，以及 CRISPR/RNAi 验证方法',
        h5pFile: 'h5p-content/level-1-target-discovery.html',
        requiredScore: 60,
        stars: [60, 80, 100],
    },
    2: {
        id: 2,
        name: '先导化合物',
        icon: '🧪',
        topic: 'Hit → Lead → 优化',
        desc: '高通量筛选、片段筛选、虚拟筛选，以及 ADME 初步评估',
        h5pFile: 'h5p-content/level-2-lead-compound.html',
        requiredScore: 60,
        stars: [60, 80, 100],
    },
    3: {
        id: 3,
        name: '临床前研究',
        icon: '🐁',
        topic: '药效/药代/毒理',
        desc: '药效学 (PD)、药代动力学 (PK)、GLP 毒理学、IND 申报',
        h5pFile: 'h5p-content/level-3-preclinical.html',
        requiredScore: 60,
        stars: [60, 80, 100],
    },
    4: {
        id: 4,
        name: '临床试验',
        icon: '👥',
        topic: 'I/II/III 期设计',
        desc: 'I 期安全性、II 期剂量探索、III 期确认性试验、随机双盲设计',
        h5pFile: 'h5p-content/level-4-clinical-trials.html',
        requiredScore: 60,
        stars: [60, 80, 100],
    },
    5: {
        id: 5,
        name: '注册审批',
        icon: '📋',
        topic: 'NDA/BLA/MAA 申报',
        desc: 'CTD 格式、FDA/NMPA/EMA 审批路径、上市后 IV 期监测',
        h5pFile: 'h5p-content/level-5-regulatory.html',
        requiredScore: 60,
        stars: [60, 80, 100],
    },
    boss: {
        id: 'boss',
        name: 'BOSS 综合挑战',
        icon: '👑',
        topic: '全流程综合案例',
        desc: '给定真实药物案例，跨阶段综合问答。通关需要 ≥70 分',
        h5pFile: 'h5p-content/level-boss-final.html',
        requiredScore: 70,
        stars: [70, 85, 100],
    },
};

const STORAGE_KEY = 'biopharma-game-progress';
const MAX_STARS = 18; // 6关 × 3星

// ===== 游戏状态 =====
let gameState = {
    unlocked: [1],
    completed: {},
    attempts: {},        // { levelId: count }
    totalStars: 0,
    allCleared: false,
    introSeen: false,
    soundOn: true,
};

// ===== 存档 =====
function loadProgress() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            gameState = { ...gameState, ...parsed };
        }
    } catch (e) {
        console.warn('读取存档失败', e);
    }
}

function saveProgress() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    } catch (e) {
        console.warn('保存进度失败', e);
    }
}

function resetProgress() {
    if (!confirm('确定要重置所有进度吗？此操作不可恢复！')) return;
    gameState = {
        unlocked: [1],
        completed: {},
        attempts: {},
        totalStars: 0,
        allCleared: false,
        introSeen: gameState.introSeen,
        soundOn: gameState.soundOn,
    };
    saveProgress();
    refreshUI();
    SFX.shake();
}

// ===== 开场画面 =====
function startGame() {
    const intro = document.getElementById('intro-overlay');
    intro.classList.add('fade-out');
    SFX.success();
    gameState.introSeen = true;
    saveProgress();
    setTimeout(() => {
        intro.classList.remove('active', 'fade-out');
    }, 600);
}

// ===== 音效切换 =====
function toggleSound() {
    const on = SFX.toggle();
    gameState.soundOn = on;
    const btn = document.getElementById('btn-sound');
    btn.textContent = on ? '🔊' : '🔇';
    saveProgress();
}

// ===== UI 刷新 =====
function refreshUI() {
    ['1', '2', '3', '4', '5', 'boss'].forEach(key => {
        const node = document.getElementById(`node-${key}`);
        if (!node) return;

        const levelId = key === 'boss' ? 'boss' : parseInt(key);
        node.classList.remove('locked', 'unlocked', 'completed');

        if (gameState.completed[levelId]) {
            node.classList.add('completed');
        } else if (gameState.unlocked.includes(levelId)) {
            node.classList.add('unlocked');
        } else {
            node.classList.add('locked');
        }

        const starsEl = document.getElementById(`stars-${key}`);
        if (starsEl) {
            const data = gameState.completed[levelId];
            if (data) {
                starsEl.textContent = '⭐'.repeat(data.stars) + '☆'.repeat(3 - data.stars);
            } else {
                starsEl.textContent = '☆☆☆';
            }
        }
    });

    updatePaths();
    document.getElementById('total-stars').textContent = gameState.totalStars;
    const pct = Math.round((gameState.totalStars / MAX_STARS) * 100);
    document.getElementById('progress-pct').textContent = pct;
    document.getElementById('btn-sound').textContent = gameState.soundOn ? '🔊' : '🔇';
    document.getElementById('congrats-stars').textContent =
        `⭐ 总星数: ${gameState.totalStars}/${MAX_STARS}`;

    // 全部通关？
    const allIds = [1, 2, 3, 4, 5, 'boss'];
    if (allIds.every(id => gameState.completed[id]) && !gameState.allCleared) {
        gameState.allCleared = true;
        saveProgress();
        setTimeout(showCongrats, 600);
    }
}

function updatePaths() {
    const mapping = { 'path-1': 1, 'path-2': 2, 'path-3': 3, 'path-4': 4, 'path-5': 5, 'path-boss': 'boss' };
    Object.entries(mapping).forEach(([pathId, levelId]) => {
        const path = document.getElementById(pathId);
        if (!path) return;
        path.classList.remove('active', 'completed');
        if (gameState.completed[levelId]) {
            path.classList.add('completed');
        } else if (gameState.unlocked.includes(levelId)) {
            path.classList.add('active');
        }
    });
}

// ===== 关卡悬停提示 =====
function showTooltip(levelId, node) {
    const level = LEVELS[levelId];
    if (!level) return;
    const tip = document.getElementById('level-tooltip');
    const data = gameState.completed[levelId];

    document.getElementById('tooltip-icon').textContent = level.icon;
    document.getElementById('tooltip-name').textContent = level.name;
    document.getElementById('tooltip-topic').textContent = level.topic;

    const statusEl = document.getElementById('tooltip-status');
    if (data) {
        statusEl.innerHTML = `<span style="color:#00d4aa">✅ 已通关</span> ⭐${data.stars}/3 — 最高 ${data.score}%`;
    } else if (gameState.unlocked.includes(levelId)) {
        statusEl.innerHTML = '<span style="color:#ffc048">🔓 已解锁</span> — 点击挑战';
    } else {
        statusEl.innerHTML = '<span style="color:#888">🔒 未解锁</span> — 需要完成前置关卡';
    }

    const bestEl = document.getElementById('tooltip-best');
    bestEl.textContent = level.desc;
    if (gameState.attempts[levelId]) {
        bestEl.textContent += ` | 已尝试 ${gameState.attempts[levelId]} 次`;
    }

    tip.classList.add('visible');
    positionTooltip(node);
}

function hideTooltip() {
    document.getElementById('level-tooltip').classList.remove('visible');
}

function positionTooltip(node) {
    const tip = document.getElementById('level-tooltip');
    const map = document.getElementById('game-map');
    const nodeRect = node.getBoundingClientRect();
    const mapRect = map.getBoundingClientRect();

    let left = nodeRect.left - mapRect.left + nodeRect.width + 15;
    let top = nodeRect.top - mapRect.top - 40;

    // 保持在地图内
    if (left + 250 > mapRect.width) left = nodeRect.left - mapRect.left - 260;
    if (top < 5) top = 5;
    if (top + 150 > mapRect.height) top = mapRect.height - 155;

    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
}

// ===== 进入关卡 =====
let currentLevelId = null;
let scoreListenerActive = false;

function enterLevel(levelId) {
    const level = LEVELS[levelId];
    if (!level) return;

    if (!gameState.unlocked.includes(levelId)) {
        shakeNode(levelId);
        SFX.shake();
        return;
    }

    currentLevelId = levelId;
    gameState.attempts[levelId] = (gameState.attempts[levelId] || 0) + 1;

    document.getElementById('modal-title').textContent =
        `${level.icon} ${level.name} — ${level.topic}`;
    document.getElementById('h5p-frame').src = level.h5pFile;
    document.getElementById('modal-overlay').classList.add('active');

    if (levelId === 'boss') SFX.boss();
    else SFX.click();

    if (!scoreListenerActive) {
        scoreListenerActive = true;
        window.addEventListener('message', handleH5PMessage);
    }
}

function closeModal() {
    document.getElementById('modal-overlay').classList.remove('active');
    document.getElementById('h5p-frame').src = '';
    currentLevelId = null;
}

function shakeNode(levelId) {
    const node = document.getElementById(`node-${levelId}`);
    if (!node) return;
    node.style.animation = 'none';
    node.offsetHeight;
    node.style.animation = 'shake 0.5s ease';
    setTimeout(() => { node.style.animation = ''; }, 500);
}

// ===== 接收 H5P 分数 =====
function handleH5PMessage(event) {
    let score = null;

    // xAPI 格式
    if (event.data && event.data.verb && event.data.verb.id) {
        const verbId = event.data.verb.id;
        if (verbId.includes('completed') || verbId.includes('answered') || verbId.includes('passed')) {
            const result = event.data.result;
            if (result && result.score) {
                score = Math.round((result.score.raw / result.score.max) * 100);
            }
        }
    }

    // 自定义消息
    if (event.data && event.data.type === 'h5p-score') {
        score = Math.round((event.data.score / event.data.maxScore) * 100);
    }
    if (event.data && event.data.type === 'h5p-result') {
        score = event.data.percentage;
    }

    if (score !== null && currentLevelId) {
        completeLevel(currentLevelId, score);
        closeModal();
    }
}

// ===== 完成关卡 =====
function completeLevel(levelId, score) {
    const level = LEVELS[levelId];
    if (!level) return;

    let stars = 0;
    for (const t of level.stars) {
        if (score >= t) stars++;
    }

    const passed = score >= level.requiredScore;

    // 保留最高分
    const prev = gameState.completed[levelId];
    if (!prev || score > prev.score) {
        gameState.completed[levelId] = {
            score, stars, passed,
            date: new Date().toISOString(),
        };
    }

    if (passed) {
        unlockNext(levelId);
    }

    gameState.totalStars = Object.values(gameState.completed)
        .reduce((sum, c) => sum + c.stars, 0);

    saveProgress();
    refreshUI();
    showResultToast(level, score, stars, passed);

    if (passed) {
        if (stars === 3) SFX.success();
        else SFX.unlock();
    } else {
        SFX.fail();
    }
}

function unlockNext(currentId) {
    const order = [1, 2, 3, 4, 5, 'boss'];
    const idx = order.indexOf(currentId);
    if (idx === -1 || idx >= order.length - 1) return;
    const nextId = order[idx + 1];
    if (!gameState.unlocked.includes(nextId)) {
        gameState.unlocked.push(nextId);
    }
}

// ===== 结果 Toast =====
function showResultToast(level, score, stars, passed) {
    const old = document.querySelector('.result-toast');
    if (old) old.remove();

    const toast = document.createElement('div');
    toast.className = 'result-toast';
    toast.innerHTML = `
        <div class="toast-icon">${passed ? '🎉' : '😞'}</div>
        <div class="toast-title">${level.name} — ${passed ? '通关成功!' : '未通过'}</div>
        <div class="toast-score">得分: ${score}%</div>
        <div class="toast-stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        <div class="toast-hint">${passed ? '下一关已解锁！' : '再试一次吧'}</div>
    `;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 400);
    }, 2200);
}

// ===== 通关庆祝 =====
function showCongrats() {
    document.getElementById('congrats-overlay').classList.add('active');
    SFX.fanfare();
}

function closeCongrats() {
    document.getElementById('congrats-overlay').classList.remove('active');
}

// ===== 键盘快捷键 =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (document.getElementById('congrats-overlay').classList.contains('active')) {
            closeCongrats();
        } else if (document.getElementById('modal-overlay').classList.contains('active')) {
            closeModal();
        }
    }
    // 数字键速入关卡
    const num = parseInt(e.key);
    if (num >= 1 && num <= 5 && !e.ctrlKey && !e.metaKey) {
        const activeOverlays = document.querySelector('.modal-overlay.active, .congrats-overlay.active, .intro-overlay.active');
        if (!activeOverlays) enterLevel(num);
    }
    if (e.key === '0' && !e.ctrlKey && !e.metaKey) {
        const activeOverlays = document.querySelector('.modal-overlay.active, .congrats-overlay.active, .intro-overlay.active');
        if (!activeOverlays) enterLevel('boss');
    }
});

// ===== 弹窗关闭 =====
document.getElementById('modal-overlay').addEventListener('click', function(e) {
    if (e.target === this) closeModal();
});

// ===== 关卡悬停事件 =====
document.querySelectorAll('.map-node.level').forEach(node => {
    node.addEventListener('mouseenter', function() {
        const id = this.getAttribute('id').replace('node-', '');
        const levelId = id === 'boss' ? 'boss' : parseInt(id);
        showTooltip(levelId, this);
    });
    node.addEventListener('mouseleave', hideTooltip);
});

// ===== 启动 =====
function init() {
    loadProgress();

    // 粒子背景
    const canvas = document.getElementById('particle-canvas');
    if (canvas) {
        particles = new ParticleBackground(canvas);
    }

    // 音效按钮状态
    document.getElementById('btn-sound').textContent = gameState.soundOn ? '🔊' : '🔇';

    // 是否显示开场
    if (!gameState.introSeen) {
        document.getElementById('intro-overlay').classList.add('active');
    }

    refreshUI();
}

init();

// ===== 调试工具 =====
window.simulateComplete = function(levelId, score) {
    completeLevel(levelId, score);
    closeModal();
};
window.resetProgress = resetProgress;
window.debugState = () => { console.log('Game State:', gameState); };
