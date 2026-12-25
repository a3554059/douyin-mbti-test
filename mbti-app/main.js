// 入口模块：统一管理生命周期、安全区、首屏 Ready、字体加载、云存档与 Feed/详情页场景切换
import { pointerToCanvasUV } from './pointer-coordinates.js';
import {
  DESIGN_W,
  DESIGN_H,
  resolveSafeRegions,
  computeSafeBox,
  computeCenteredBand,
  placeCenteredHitbox,
  isPointInteractive,
  drawFittedText,
} from './safe-layout.js';
import { createCloudProgress } from './cloud-progress.js';
import {
  getArchiveSnapshot,
  mergeArchiveRestore,
  stepVisuals,
} from './mbti-data.js';
import { createScene as createFeedScene } from './scenes/feed.js';

const ready = typeof dy !== 'undefined' && typeof dy.deferFeedReady === 'function'
  ? dy.deferFeedReady()
  : function () {};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('无法初始化 2D 渲染上下文');

let dpr = 1;
let scale = 1;
let ox = 0;
let oy = 0;
let visible = true;
let wantedScene = 'feed';
let activeScene = null;
let activeSceneName = null;
let safeSnapshot = null;
let safeSub = null;
let frameId = null;
let lastNow = performance.now();
let readySent = false;
let detailScene = null;
let detailLoading = null;

let fontFamily = 'sans-serif';

// 加载工程内置子集中文字体，避免移动端真机中文方框
function loadBundledFont() {
  const fontPath = 'fonts/NotoSansSC-Subset.ttf';
  try {
    if (typeof dy !== 'undefined' && typeof dy.loadFont === 'function') {
      const loaded = dy.loadFont(fontPath);
      if (loaded) {
        fontFamily = `${loaded}, sans-serif`;
        invalidate();
        return;
      }
    }
  } catch (_) {}

  if (typeof FontFace === 'function' && document.fonts) {
    const face = new FontFace('MBTIFont', `url(${fontPath})`);
    face.load().then(
      (f) => {
        document.fonts.add(f);
        fontFamily = 'MBTIFont, "PingFang SC", "Noto Sans CJK SC", sans-serif';
        invalidate();
      },
      () => {
        fontFamily = '"PingFang SC", "Noto Sans CJK SC", sans-serif';
      }
    );
  }
}

function applyCanvasSize() {
  dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  const nextW = Math.max(1, Math.round(window.innerWidth * dpr));
  const nextH = Math.max(1, Math.round(window.innerHeight * dpr));
  if (canvas.width !== nextW) canvas.width = nextW;
  if (canvas.height !== nextH) canvas.height = nextH;
  scale = Math.min(canvas.width / DESIGN_W, canvas.height / DESIGN_H);
  ox = (canvas.width - DESIGN_W * scale) / 2;
  oy = (canvas.height - DESIGN_H * scale) / 2;
}

function toDesign(lx, ly) {
  return {
    x: (lx * dpr - ox) / scale,
    y: (ly * dpr - oy) / scale,
  };
}

function pointerToDesign(e) {
  const uv = pointerToCanvasUV(e, canvas);
  if (!uv) return null;
  return {
    x: (uv.x * canvas.width - ox) / scale,
    y: (uv.y * canvas.height - oy) / scale,
  };
}

const cloud = createCloudProgress(getArchiveSnapshot, mergeArchiveRestore);

const app = {
  canvas,
  cloud,
  regions: null,
  box: null,
  get font() {
    return fontFamily;
  },
  applyDesignTransform(c) {
    c.setTransform(scale, 0, 0, scale, ox, oy);
  },
  centeredBand(yTop, yBottom, gap) {
    return computeCenteredBand(app.regions, yTop, yBottom, gap);
  },
  placeCenteredHitbox(opts) {
    return placeCenteredHitbox(app.regions, opts);
  },
  isPointInteractive(p, pad) {
    return isPointInteractive(app.regions, p, pad);
  },
  drawFittedText(c, text, cx, cy, maxW, maxH, opts) {
    return drawFittedText(c, fontFamily, text, cx, cy, maxW, maxH, opts);
  },
  vibrate() {
    try {
      if (typeof dy !== 'undefined' && typeof dy.vibrateShort === 'function') {
        dy.vibrateShort({});
      }
    } catch (_) {}
  },
  enterDetail() {
    if (typeof dy !== 'undefined' && typeof dy.enterDetail === 'function') {
      dy.enterDetail();
    }
  },
  invalidate,
};

function updateLayout() {
  applyCanvasSize();
  const sceneKey = activeSceneName || wantedScene || 'feed';
  app.regions = resolveSafeRegions(safeSnapshot, sceneKey, toDesign);
  app.box = computeSafeBox(app.regions, sceneKey);
  if (activeScene && typeof activeScene.onLayout === 'function') {
    activeScene.onLayout();
  }
}

const feedScene = createFeedScene();

function ensureDetailScene() {
  if (detailScene) return Promise.resolve(detailScene);
  if (detailLoading) return detailLoading;
  detailLoading = import('./scenes/detail.js')
    .then((mod) => {
      detailScene = mod.createScene();
      if (typeof detailScene.prepareScene === 'function') {
        return Promise.resolve(detailScene.prepareScene()).then(() => detailScene);
      }
      return detailScene;
    })
    .catch((err) => {
      console.error('Detail scene load failed:', err);
      return null;
    })
    .finally(() => {
      detailLoading = null;
    });
  return detailLoading;
}

function mountScene(name, scene) {
  if (activeScene === scene && activeSceneName === name) {
    updateLayout();
    invalidate();
    return;
  }
  if (activeScene && typeof activeScene.unmount === 'function') {
    activeScene.unmount();
  }
  activeScene = scene;
  activeSceneName = name;
  updateLayout();
  if (activeScene && typeof activeScene.mount === 'function') {
    activeScene.mount(app);
  }
  invalidate();
}

function syncScene() {
  if (!visible) return;
  if (wantedScene === 'detail') {
    if (detailScene) {
      mountScene('detail', detailScene);
    } else {
      void ensureDetailScene().then((scene) => {
        if (scene && visible && wantedScene === 'detail') {
          mountScene('detail', scene);
        }
      });
    }
  } else {
    mountScene('feed', feedScene);
  }
}

function renderFrame() {
  if (!activeScene) return;
  activeScene.render(ctx);
}

function frame(now) {
  frameId = null;
  if (!visible || !activeScene) return;
  const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
  lastNow = now;
  stepVisuals(dt);
  if (typeof activeScene.update === 'function') {
    activeScene.update(dt);
  }
  renderFrame();

  if (!readySent) {
    readySent = true;
    ready();
    // Feed 首屏就绪后在后台预加载详情分包，不阻塞首帧
    if (wantedScene === 'feed') {
      setTimeout(() => { void ensureDetailScene(); }, 60);
    }
  }
  if (visible && frameId === null) {
    frameId = requestAnimationFrame(frame);
  }
}

function invalidate() {
  if (!visible || !activeScene) return;
  if (frameId === null) {
    lastNow = performance.now();
    frameId = requestAnimationFrame(frame);
  }
}

for (const evType of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) {
  canvas.addEventListener(evType, (e) => {
    if (!visible || !activeScene || typeof activeScene.onPointer !== 'function') return;
    const p = pointerToDesign(e);
    if (!p) return;
    activeScene.onPointer(evType, p, e);
  });
}

window.addEventListener('resize', () => {
  if (safeSub && !safeSub.supportsChanges && typeof dy !== 'undefined' && typeof dy.refreshSafeArea === 'function') {
    safeSnapshot = dy.refreshSafeArea();
  }
  updateLayout();
  invalidate();
});

if (typeof dy !== 'undefined' && typeof dy.watchSafeArea === 'function') {
  safeSub = dy.watchSafeArea((snap) => {
    safeSnapshot = snap;
    updateLayout();
    invalidate();
  });
}

function onLifecycle(state) {
  const type = state && state.type;
  if (type === 'hide') {
    visible = false;
    if (frameId !== null) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }
    if (activeScene && typeof activeScene.unmount === 'function') {
      // 保留场景实例，仅在切后台暂停绘制
    }
    return;
  }
  if (type === 'show') {
    visible = true;
    lastNow = performance.now();
    void cloud.start();
    syncScene();
    invalidate();
    return;
  }
  visible = state ? state.visible !== false : true;
  wantedScene = (state && state.scene) ? state.scene : 'feed';
  if (visible) {
    syncScene();
    invalidate();
  }
}

window.addEventListener('pagehide', (event) => {
  if (event && event.persisted) return;
  if (safeSub && typeof safeSub.unsubscribe === 'function') safeSub.unsubscribe();
  if (typeof dy !== 'undefined' && typeof dy.offLifecycleChange === 'function') {
    dy.offLifecycleChange(onLifecycle);
  }
});

// 启动流程：加载字体 -> 启动云存档读取 -> 绑定统一生命周期
loadBundledFont();
void cloud.start();

if (typeof dy !== 'undefined' && typeof dy.onLifecycleChange === 'function') {
  dy.onLifecycleChange(onLifecycle);
} else {
  wantedScene = 'feed';
  visible = true;
  syncScene();
}

// 同步绘制首帧并立即上报 Ready（保证首屏零黑屏）
if (activeScene && visible) {
  renderFrame();
  if (!readySent) {
    readySent = true;
    ready();
  }
  invalidate();
}
