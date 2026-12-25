# 测测你的隐藏 MBTI（抖音小站互动内容）

按抖音小站 CLI（`douyin-interact-bridge-cli` v1.3.0 / SDK 3.0.0）竖屏 Canvas 2D 规范构建，零外链、离线可用、Feed 与详情页双场景拆分。

## 目录结构

- `mbti-app/`：抖音小站互动内容工程根目录（直接对它执行 `check` / `preview` / `pack` / `upload`）
  - `index.html`：入口（`<meta name="openplay-orientation" content="portrait">` + `douyin-interact-bridge-sdk.js`）
  - `openplay.json`：声明 `detailEntry: "scenes/detail.js"`、`deviceOrientation: "portrait"`、`feedOrientation: "portrait"`、`customDetailEntryButton: true`
  - `main.js`：统一生命周期（`dy.onLifecycleChange`）、安全区订阅（`dy.watchSafeArea`）、首屏 Ready（`dy.deferFeedReady`）、字体加载与场景切换
  - `scenes/feed.js`：Feed 推荐流场景（纯单击 4 题速测覆盖全部 4 维，生成初步人格雏形 + 自绘按钮调用 `dy.enterDetail()`）
  - `scenes/detail.js`：详情页场景（无缝承接 Feed 进度，完整 12 题测试 + 16 型深度解析 3 Tab 卡片 + `dy.loadArchive` / `dy.saveArchive` 云存档图鉴）
  - `mbti-data.js` / `mbti-render.js` / `safe-layout.js` / `pointer-coordinates.js` / `cloud-progress.js`
  - `fonts/NotoSansSC-Subset.ttf` + `OFL.txt`：内置精准中文字体子集（覆盖全部文案，防真机方框）
- `cover-mbti.png`：1080×1920 竖版封面（特意放在工程目录外，避免打进 Feed 主包）

## Muse 侧一键校验与上传步骤

在已授权抖音小站 CLI 的环境拉取本仓库后，直接运行：

```bash
# 1. 静态校验与转换
douyin-interact-bridge-cli check ./mbti-app --json

# 2. 双 DPR 无头模拟器自检（含 Feed 与详情冷启动）
douyin-interact-bridge-cli preview ./mbti-app --json --no-open --port 0 --selftest-browser auto --dpr both

# 3. 上传草稿（确认首屏截图与标题/封面后再发布）
douyin-interact-bridge-cli upload ./mbti-app --title "测测你的隐藏MBTI" --cover ./cover-mbti.png --json

# 4. 确认无误后打开发布页投稿（每个互动内容仅投稿一次，不可覆盖更新）
douyin-interact-bridge-cli publish ./mbti-app --json
```

> 提醒：投稿过审后，记得在 12 月 30 日前到首期扶持问卷填写**抖音号**（非 UID）与作品口令/作品 ID 申请 DOU+ 加热。
