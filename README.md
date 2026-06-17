# 🧬 新药研发大冒险 — 生物制药通关游戏

基于 **H5P** 的互动教学通关游戏，面向大学生物制药相关课程。
独立网页，无需后端服务器，直接用浏览器打开即可。

---

## 🎮 游戏概览

```
🏁 起点 → 🔬靶点发现 → 🧪先导化合物 → 🐁临床前研究 → 👥临床试验 → 📋注册审批 → 👑BOSS综合挑战
```

- **6 个关卡**，逐关解锁，通关一关才能进入下一关
- **3 星评级**，根据每关得分自动评定 ⭐⭐⭐
- **进度存档** (localStorage)，刷新页面不丢失
- **BOSS 关** 需要全部 5 关通关后解锁

---

## 🚀 快速开始

### 1. 直接用浏览器打开

```bash
# 直接双击 index.html，或者用任意 HTTP 服务器：
cd biopharma-game
npx serve .        # Node.js
# 或者
python -m http.server 8080   # Python
```

然后浏览器访问 `http://localhost:3000` 或 `http://localhost:8080`

### 2. 试玩演示关卡

第 1 关（靶点发现）已内置演示测验，打开地图点击第 1 关节点即可体验：
- 答完 3 道题 → 点「提交答案」→ 分数自动传回地图 → 解锁下一关

---

## 🛠 用 Lumi 制作真正的 H5P 关卡内容

### 第一步：下载安装 Lumi

1. 访问 [https://lumi.education/](https://lumi.education/)
2. 点击 **Download** → 选择你的系统（Windows/macOS/Linux）
3. 安装后打开 Lumi

> Lumi 是免费的 H5P 桌面创作工具，不需要注册账号。

### 第二步：创建 H5P 互动内容

Lumi 启动后：

```
1. 点击左上角 「New」 → 选择 H5P 内容类型
2. 推荐用于通关游戏的内容类型：
   ├─ Question Set       → 选择题组（最适合做关卡测验）
   ├─ Drag and Drop      → 拖拽配对题
   ├─ Fill in the Blanks → 填空题
   ├─ Interactive Video  → 视频中嵌入问题
   ├─ Branching Scenario → 剧情选择分支
   ├─ Crossword          → 拼字游戏
   └─ Memory Game        → 记忆翻牌
3. 在编辑器中填入题目、选项、正确答案
4. 点击右上角 「Save」 保存为 .h5p 文件
```

### 第三步：导出为 HTML

```
1. 在 Lumi 中打开你的 .h5p 文件
2. 菜单 → File → Export → 「Export as HTML」
   （或者工具栏上的导出按钮）
3. 选择保存位置，得到一个 .html 文件
```

### 第四步：替换关卡文件

把导出的 HTML 文件改名后放到 `h5p-content/` 目录下：

| 关卡 | 目标文件 | 推荐 H5P 内容类型 |
|------|---------|-----------------|
| 第1关·靶点发现 | `level-1-target-discovery.html` | Question Set（选择题） |
| 第2关·先导化合物 | `level-2-lead-compound.html` | Drag and Drop（拖拽配对） |
| 第3关·临床前研究 | `level-3-preclinical.html` | Interactive Video（视频问答） |
| 第4关·临床试验 | `level-4-clinical-trials.html` | Branching Scenario（决策分支） |
| 第5关·注册审批 | `level-5-regulatory.html` | Fill in the Blanks（填空） |
| BOSS关·综合挑战 | `level-boss-final.html` | Question Set（综合测验） |

### ⚡ 关键：让 H5P 内容能传分数回游戏

H5P 导出为 HTML 后，默认**不会**主动发分数给父页面。你需要在导出的 HTML 中插入一段代码。

打开 Lumi 导出的 HTML 文件，找到 `</body>` 标签，在前面插入：

```html
<script>
// 监听 H5P 的 xAPI 事件，转发分数给游戏地图
window.addEventListener('load', function() {
    setTimeout(function() {
        if (window.H5P && window.H5P.externalDispatcher) {
            H5P.externalDispatcher.on('xAPI', function(event) {
                var score = event.data.statement;
                if (score.result && score.result.score) {
                    window.parent.postMessage({
                        type: 'h5p-score',
                        score: score.result.score.raw,
                        maxScore: score.result.score.max,
                    }, '*');
                }
            });
        }
    }, 1000);
});
</script>
```

> 更简单的方法：如果上述代码不生效，可以直接在 H5P 内容页面里加一个「提交」按钮，按钮点击时算分并调用 `window.parent.postMessage(...)`。参考 `level-1-target-discovery.html` 里的演示写法。

**验证分数传递**：
1. 打开浏览器 DevTools 控制台（F12）
2. 完成一个关卡测验
3. 控制台会打印 `[H5P Demo] 分数已发送: ...`
4. 游戏地图收到分数后自动关弹窗、显示星级、解锁下一关

---

## 🧬 各关卡教学内容建议

### 第1关 🔬 靶点发现
- **知识点**：药物靶点类型（GPCR、激酶、离子通道…）、靶点验证方法（CRISPR、RNAi、抗体等）、生物标志物
- **题目示例**：
  - 「以下哪个是 GPCR 超家族的特征？」（单选）
  - 「CRISPR-Cas9 验证靶点的优势是什么？」（多选）

### 第2关 🧪 先导化合物
- **知识点**：高通量筛选 (HTS)、片段筛选 (FBDD)、虚拟筛选、Hit→Lead 优化、ADME 初步评估
- **题目示例**：把化合物名称和筛选方法拖拽配对

### 第3关 🐁 临床前研究
- **知识点**：药效学 (PD)、药代动力学 (PK)、毒理学 (GLP)、动物模型选择、IND 申报资料
- **题目示例**：视频中展示动物实验流程，隐藏问题让学生回答

### 第4关 👥 临床试验
- **知识点**：I 期（安全性/剂量）、II 期（有效性/剂量范围）、III 期（确认性试验）、随机双盲设计、终点选择
- **题目示例**：Branching Scenario——「你作为 CMO，某 II 期试验数据不理想，下一步？」选项决定走不同分支

### 第5关 📋 注册审批
- **知识点**：NDA/BLA/MAA 申报流程、CTD 格式、FDA/NMPA/EMA 审批路径、上市后监测（IV 期）
- **题目示例**：CTD 五大模块填空

### BOSS 关 👑 综合挑战
- **知识点**：给定一个真实案例（如某个单抗药从发现到上市），设计跨阶段综合问题
- **题目示例**：全流程综合问答 + 案例分析

---

## 📁 项目结构

```
biopharma-game/
├── index.html              # 游戏主页（地图 + 状态栏）
├── css/
│   └── style.css           # 游戏主题样式（深色科技风）
├── js/
│   └── game.js             # 游戏逻辑（解锁/存档/评分/弹窗）
├── h5p-content/            # H5P 导出的关卡内容
│   ├── level-1-target-discovery.html   # ← 第1关（已有演示）
│   ├── level-2-lead-compound.html      # ← 等待 Lumi 制作
│   ├── level-3-preclinical.html        # ← 等待 Lumi 制作
│   ├── level-4-clinical-trials.html    # ← 等待 Lumi 制作
│   ├── level-5-regulatory.html         # ← 等待 Lumi 制作
│   └── level-boss-final.html           # ← 等待 Lumi 制作
└── README.md               # 本文件
```

---

## 🎨 自定义

### 修改关卡名称/图标

编辑 `js/game.js` 中的 `LEVELS` 对象：

```js
const LEVELS = {
    1: {
        id: 1,
        name: '你的关卡名',
        icon: '🧬',       // 换 emoji
        topic: '教学内容描述',
        h5pFile: 'h5p-content/your-file.html',
        requiredScore: 60,  // 及格线(%)
        stars: [60, 80, 100], // 1星/2星/3星 分数阈值
    },
    // ...
};
```

### 修改主题颜色

编辑 `css/style.css` 开头的 CSS 变量：

```css
:root {
    --primary: #00d4aa;        /* 主色调 */
    --bg: #0a0e27;             /* 背景色 */
    --surface: #131842;         /* 卡片色 */
    --gold: #ffc048;           /* 金色 */
    --danger: #ff4757;         /* 红色 */
}
```

### 增加关卡

1. 在 `js/game.js` 的 `LEVELS` 里添加新关卡数据
2. 在 `unlockOrder` 数组里加入新关卡 ID
3. 在 `index.html` 的地图里添加新节点 HTML + 连线 SVG path
4. 在 `css/style.css` 里设置新节点的位置

---

## 🔧 调试

浏览器控制台（F12）中可用：

```js
debugState()                // 查看当前游戏状态
simulateComplete(1, 90)     // 模拟完成第1关，得分90%
resetProgress()             // 重置全部进度
```

---

## 📚 参考资源

- [H5P 官方网站](https://h5p.org/)
- [Lumi 下载](https://lumi.education/)
- [Game Map 教程](https://eductive.ca/en/resource/game-map-by-h5p-connecting-h5p-activities-together-to-create-a-gamified-learning-experience-video-game-style/)
- [Branching Scenario 教程](https://it.muni.cz/en/cit-ff/articles/create-interactive-decision-based-stories-with-h5p-branching-scenario)
- [H5P 中文社区](https://h5p.org/documentation/for-authors/translations)
