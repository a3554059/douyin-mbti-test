// Feed 推荐流场景（必须独立文件）：
// 严格遵守 Feed 交互规范：仅支持独立单击（禁止双击、连击、拖动、长按），所有交互控件 >= 88x88 且避开安全区/避让带，零弹窗。
import {
  QUESTIONS,
  FEED_QUICK_COUNT,
  session,
  answeredCount,
  firstUnansweredIndex,
  selectAnswer,
  resetFeedQuick,
  computeMBTI,
  spawnBurst,
} from '../mbti-data.js';
import {
  drawCosmicBackground,
  drawConstellationStars,
  drawGlassCard,
  drawPill,
  drawOptionButton,
  drawPrimaryButton,
  drawGhostButton,
  drawProgressBar,
  drawAxisBars,
  drawParticles,
  hitRect,
  hexToRgba,
} from '../mbti-render.js';

const TAP_SLOP = 22;
const TAP_TIME = 750;

export function createScene() {
  let app = null;
  let press = null; // { id, x, y, time, target }
  let pressedKey = null;
  let layout = null;

  function computeLayout() {
    if (!app || !app.box || !app.regions) return null;
    const box = app.box;
    const top = box.top;
    const bottom = box.bottom;
    const availH = Math.max(620, bottom - top);

    const headerY = top + 40;
    const titleY = top + 106;
    const progressY = top + 170;

    // 题目模式布局（所有按钮均用 placeCenteredHitbox 居中避让）
    const cardTop = top + 204;
    const cardH = Math.min(250, Math.max(190, Math.round(availH * 0.25)));
    const cardBand = app.centeredBand(cardTop, cardTop + cardH, 16);
    const cardW = Math.min(540, Math.max(320, cardBand.width));
    const cardRect = { x: cardBand.cx - cardW / 2, y: cardTop, w: cardW, h: cardH };

    const optH = 112;
    const optGap = 22;
    const optAY = cardTop + cardH + 28;
    const optBY = optAY + optH + optGap;

    const btnA = app.placeCenteredHitbox({
      width: 540,
      height: optH,
      hardMinWidth: 260,
      preferredY: optAY,
      avoidGap: 16,
    });
    const btnB = app.placeCenteredHitbox({
      width: 540,
      height: optH,
      hardMinWidth: 260,
      preferredY: optBY,
      avoidGap: 16,
    });

    const ctaY = Math.min(bottom - 104, btnB.y + btnB.h + 30);
    const btnDetailQuick = app.placeCenteredHitbox({
      width: 440,
      height: 92,
      hardMinWidth: 240,
      preferredY: ctaY,
      avoidGap: 16,
    });

    // 4题速测完成态（雏形结果卡 + 进入完整详情页大按钮）
    const resCardTop = top + 150;
    const resCardH = Math.min(470, Math.max(380, Math.round(availH * 0.48)));
    const resBand = app.centeredBand(resCardTop, resCardTop + resCardH, 16);
    const resCardW = Math.min(540, Math.max(320, resBand.width));
    const resCardRect = { x: resBand.cx - resCardW / 2, y: resCardTop, w: resCardW, h: resCardH };

    const btnUnlock = app.placeCenteredHitbox({
      width: 500,
      height: 102,
      hardMinWidth: 260,
      preferredY: resCardTop + resCardH + 26,
      avoidGap: 16,
    });
    const btnRetest = app.placeCenteredHitbox({
      width: 320,
      height: 88,
      hardMinWidth: 200,
      preferredY: btnUnlock.y + btnUnlock.h + 18,
      avoidGap: 16,
    });

    return {
      headerY,
      titleY,
      progressY,
      cardRect,
      btnA,
      btnB,
      btnDetailQuick,
      resCardRect,
      btnUnlock,
      btnRetest,
    };
  }

  function currentQuizIndex() {
    const idx = firstUnansweredIndex(FEED_QUICK_COUNT);
    return idx < FEED_QUICK_COUNT ? idx : FEED_QUICK_COUNT - 1;
  }

  function getHitTarget(p) {
    if (!layout) return null;
    const isDone = session.feedDone || answeredCount(FEED_QUICK_COUNT) >= FEED_QUICK_COUNT;
    if (isDone) {
      if (hitRect(p, layout.btnUnlock)) return 'unlock';
      if (hitRect(p, layout.btnRetest)) return 'retest';
      return null;
    }
    if (hitRect(p, layout.btnA)) return 'optA';
    if (hitRect(p, layout.btnB)) return 'optB';
    if (hitRect(p, layout.btnDetailQuick)) return 'unlock';
    return null;
  }

  function triggerTarget(target, p) {
    const isDone = session.feedDone || answeredCount(FEED_QUICK_COUNT) >= FEED_QUICK_COUNT;
    if (target === 'unlock') {
      app.vibrate();
      spawnBurst(p.x, p.y, '#ff5c8a');
      app.enterDetail();
      app.invalidate();
      return;
    }
    if (target === 'retest') {
      app.vibrate();
      resetFeedQuick();
      app.invalidate();
      return;
    }
    if (!isDone && (target === 'optA' || target === 'optB')) {
      const idx = currentQuizIndex();
      const q = QUESTIONS[idx];
      if (!q) return;
      const pole = target === 'optA' ? q.a.pole : q.b.pole;
      const preview = computeMBTI(FEED_QUICK_COUNT);
      selectAnswer(idx, pole);
      app.vibrate();
      spawnBurst(p.x, p.y, preview.profile.accent);
      app.invalidate();
    }
  }

  return {
    mount(hostApp) {
      app = hostApp;
      press = null;
      pressedKey = null;
      layout = computeLayout();
    },
    unmount() {
      app = null;
      press = null;
      pressedKey = null;
      layout = null;
    },
    onLayout() {
      press = null;
      pressedKey = null;
      layout = computeLayout();
    },
    update() {
      // 动效由 main.js 统一推进
    },
    onPointer(type, p, e) {
      if (!app || !layout) return;
      if (type === 'pointerdown') {
        if (!press || e.timeStamp - press.time > TAP_TIME) {
          const target = getHitTarget(p);
          press = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, target };
          pressedKey = target;
          if (pressedKey) app.invalidate();
        }
        return;
      }
      if (!press || e.pointerId !== press.id) return;
      const moved = Math.hypot(e.clientX - press.x, e.clientY - press.y) > TAP_SLOP;
      if (type === 'pointerup' && !moved && e.timeStamp - press.time <= TAP_TIME) {
        const upTarget = getHitTarget(p);
        const target = press.target && press.target === upTarget ? press.target : press.target;
        if (target) triggerTarget(target, p);
      }
      if (type === 'pointerup' || type === 'pointercancel' || moved) {
        const had = pressedKey !== null;
        press = null;
        pressedKey = null;
        if (had) app.invalidate();
      }
    },
    render(ctx) {
      if (!app) return;
      if (!layout) layout = computeLayout();
      const preview = computeMBTI(FEED_QUICK_COUNT);
      const accent = answeredCount(FEED_QUICK_COUNT) > 0 ? preview.profile.accent : '#8b7aff';

      // 1. 全屏宇宙渐变背景（无黑边）
      drawCosmicBackground(ctx, app.canvas, accent, false);
      app.applyDesignTransform(ctx);
      drawConstellationStars(ctx);

      if (!layout) return;
      const font = app.font;
      const isDone = session.feedDone || answeredCount(FEED_QUICK_COUNT) >= FEED_QUICK_COUNT;

      // 顶部标题与状态徽章（始终按自身 Y 区间对称居中）
      const headerBand = app.centeredBand(layout.headerY - 26, layout.titleY + 34, 16);
      drawPill(
        ctx,
        font,
        isDone ? '4题速测完成 · 雏形已生成' : '30秒直觉速测 · 点选项即测',
        headerBand.cx,
        layout.headerY,
        46,
        {
          fontSize: 24,
          fill: hexToRgba(accent, 0.24),
          stroke: hexToRgba(accent, 0.55),
          color: '#f5f2ff',
        }
      );

      app.drawFittedText(
        ctx,
        '测测你的隐藏 MBTI',
        headerBand.cx,
        layout.titleY,
        headerBand.width,
        58,
        { maxSize: 46, minSize: 32, weight: '800', color: '#ffffff' }
      );

      if (!isDone) {
        const idx = currentQuizIndex();
        const q = QUESTIONS[idx];
        const doneN = answeredCount(FEED_QUICK_COUNT);

        // 进度条
        const progBand = app.centeredBand(layout.progressY - 18, layout.progressY + 18, 16);
        const progW = Math.min(460, Math.max(260, progBand.width - 20));
        drawProgressBar(ctx, progBand.cx - progW / 2, layout.progressY - 7, progW, 14, (doneN + 0.35) / FEED_QUICK_COUNT, accent);

        // 卡片入场轻微上浮过渡
        const slideY = (1 - session.cardAnim) * 20;
        const c = layout.cardRect;

        ctx.save();
        ctx.translate(0, slideY);
        drawGlassCard(ctx, c.x, c.y, c.w, c.h, 30, {
          fill: 'rgba(255, 255, 255, 0.085)',
          stroke: hexToRgba(accent, 0.42),
          lineWidth: 2.2,
        });

        drawPill(ctx, font, `第 ${idx + 1} / ${FEED_QUICK_COUNT} 题 · ${q.tag}`, c.x + c.w / 2, c.y + 42, 40, {
          fontSize: 22,
          fill: 'rgba(255, 255, 255, 0.12)',
          stroke: 'rgba(255, 255, 255, 0.22)',
          color: '#d9d4ff',
        });

        app.drawFittedText(
          ctx,
          q.prompt,
          c.x + c.w / 2,
          c.y + c.h * 0.62,
          c.w - 52,
          c.h - 92,
          { maxSize: 34, minSize: 26, weight: '700', color: '#ffffff', lineHeight: 1.38 }
        );
        ctx.restore();

        // A / B 两个大选项卡片（单击即答）
        drawOptionButton(
          ctx,
          font,
          'A',
          q.a.label,
          layout.btnA,
          accent,
          pressedKey === 'optA',
          session.answers[idx] === q.a.pole
        );
        drawOptionButton(
          ctx,
          font,
          'B',
          q.b.label,
          layout.btnB,
          accent,
          pressedKey === 'optB',
          session.answers[idx] === q.b.pole
        );

        // 底部自绘进入详情页按钮（随时可进 12 题完整深度版）
        drawGhostButton(
          ctx,
          font,
          '进入完整 12 题深度报告 →',
          layout.btnDetailQuick,
          pressedKey === 'unlock'
        );
      } else {
        // 4 题速测完成：展示人格雏形预览卡 + 解锁完整 12 题主按钮
        const rc = layout.resCardRect;
        const p = preview.profile;

        drawGlassCard(ctx, rc.x, rc.y, rc.w, rc.h, 34, {
          fill: 'rgba(255, 255, 255, 0.09)',
          stroke: hexToRgba(p.accent, 0.65),
          lineWidth: 2.5,
        });

        drawPill(ctx, font, `初步倾向 · ${p.group}`, rc.x + rc.w / 2, rc.y + 46, 42, {
          fontSize: 23,
          fill: hexToRgba(p.accent, 0.25),
          stroke: hexToRgba(p.accent, 0.55),
          color: '#ffffff',
        });

        app.drawFittedText(
          ctx,
          `${p.code} · ${p.title}`,
          rc.x + rc.w / 2,
          rc.y + 114,
          rc.w - 40,
          64,
          { maxSize: 48, minSize: 34, weight: '800', color: p.accent }
        );

        app.drawFittedText(
          ctx,
          p.quote,
          rc.x + rc.w / 2,
          rc.y + 184,
          rc.w - 56,
          68,
          { maxSize: 27, minSize: 22, weight: '600', color: 'rgba(255,255,255,0.92)' }
        );

        // 四维能量预览条
        drawAxisBars(
          ctx,
          font,
          preview.dims,
          rc.x + 34,
          rc.y + 252,
          rc.w - 68,
          52,
          p.accent
        );

        // 主按钮：进入详情页继续完成剩下 8 题解锁完整报告
        drawPrimaryButton(
          ctx,
          font,
          '解锁完整 12 题深度报告',
          layout.btnUnlock,
          p.accent,
          pressedKey === 'unlock'
        );

        drawGhostButton(
          ctx,
          font,
          '重测 4 题速测',
          layout.btnRetest,
          pressedKey === 'retest'
        );
      }

      drawParticles(ctx);
    },
  };
}
