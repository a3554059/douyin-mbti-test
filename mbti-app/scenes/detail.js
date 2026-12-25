// 详情页场景（必须独立文件）：
// 切到详情页才挂载，无缝承接 Feed 已答题目，完整 12 题测试 + 16 型深度解析卡片 + 云存档图鉴。
import {
  QUESTIONS,
  PROFILES,
  session,
  answeredCount,
  firstUnansweredIndex,
  selectAnswer,
  resetAllQuiz,
  computeMBTI,
  recordResultToArchive,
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
  roundedRectPath,
} from '../mbti-render.js';

const TOTAL = QUESTIONS.length;
const TABS = ['维度解析', '隐藏反差', '拍档图鉴'];

export function createScene() {
  let app = null;
  let pressedKey = null;
  let layout = null;
  let resultRecorded = false;

  function syncInitialDetailState() {
    const done = answeredCount(TOTAL);
    if (done >= TOTAL) {
      session.detailView = 'result';
      session.detailIndex = TOTAL - 1;
      if (!resultRecorded && app) {
        const res = computeMBTI(TOTAL);
        recordResultToArchive(res.code, app.cloud);
        resultRecorded = true;
      }
    } else {
      session.detailView = 'quiz';
      session.detailIndex = firstUnansweredIndex(TOTAL);
      resultRecorded = false;
    }
  }

  function computeLayout() {
    if (!app || !app.box || !app.regions) return null;
    const box = app.box;
    const top = box.top;
    const bottom = box.bottom;
    const availH = Math.max(760, bottom - top);

    // 答题模式布局
    const topBarY = top + 36;
    const progressY = top + 92;
    const cardTop = top + 132;
    const cardH = Math.min(280, Math.max(210, Math.round(availH * 0.24)));
    const cardBand = app.centeredBand(cardTop, cardTop + cardH, 16);
    const cardW = Math.min(580, Math.max(360, cardBand.width));
    const cardRect = { x: cardBand.cx - cardW / 2, y: cardTop, w: cardW, h: cardH };

    const optH = 124;
    const optAY = cardTop + cardH + 34;
    const optBY = optAY + optH + 24;

    const btnA = app.placeCenteredHitbox({
      width: 580,
      height: optH,
      hardMinWidth: 300,
      preferredY: optAY,
      avoidGap: 16,
    });
    const btnB = app.placeCenteredHitbox({
      width: 580,
      height: optH,
      hardMinWidth: 300,
      preferredY: optBY,
      avoidGap: 16,
    });

    const navY = Math.min(bottom - 102, btnB.y + btnB.h + 44);
    const navBand = app.centeredBand(navY, navY + 90, 16);
    const navBtnW = Math.min(250, Math.floor((navBand.width - 24) / 2));
    const btnPrev = { x: navBand.cx - navBtnW - 12, y: navY, w: navBtnW, h: 88 };
    const btnRestartQuiz = { x: navBand.cx + 12, y: navY, w: navBtnW, h: 88 };

    // 报告模式布局
    const heroTop = top + 20;
    const heroH = 264;
    const heroBand = app.centeredBand(heroTop, heroTop + heroH, 16);
    const heroW = Math.min(580, Math.max(360, heroBand.width));
    const heroRect = { x: heroBand.cx - heroW / 2, y: heroTop, w: heroW, h: heroH };

    const tabY = heroTop + heroH + 22;
    const tabH = 88;
    const tabBand = app.centeredBand(tabY, tabY + tabH, 16);
    const tabAreaW = Math.min(580, Math.max(360, tabBand.width));
    const tabGap = 12;
    const singleTabW = Math.floor((tabAreaW - tabGap * 2) / 3);
    const tabStartX = tabBand.cx - (singleTabW * 3 + tabGap * 2) / 2;
    const tabRects = TABS.map((_, i) => ({
      x: tabStartX + i * (singleTabW + tabGap),
      y: tabY,
      w: singleTabW,
      h: tabH,
    }));

    const panelTop = tabY + tabH + 20;
    const btnRetryH = 98;
    const btnRetryY = bottom - btnRetryH - 8;
    const panelH = Math.max(320, btnRetryY - panelTop - 22);
    const panelBand = app.centeredBand(panelTop, panelTop + panelH, 16);
    const panelW = Math.min(580, Math.max(360, panelBand.width));
    const panelRect = { x: panelBand.cx - panelW / 2, y: panelTop, w: panelW, h: panelH };

    const btnRetry = app.placeCenteredHitbox({
      width: 480,
      height: btnRetryH,
      hardMinWidth: 260,
      preferredY: btnRetryY,
      avoidGap: 16,
    });

    return {
      topBarY,
      progressY,
      cardRect,
      btnA,
      btnB,
      btnPrev,
      btnRestartQuiz,
      heroRect,
      tabRects,
      panelRect,
      btnRetry,
    };
  }

  function handleAnswer(pole, p) {
    const idx = session.detailIndex;
    const preview = computeMBTI(TOTAL);
    selectAnswer(idx, pole);
    app.vibrate();
    spawnBurst(p.x, p.y, preview.profile.accent);

    if (idx + 1 < TOTAL) {
      session.detailIndex = idx + 1;
    } else if (answeredCount(TOTAL) >= TOTAL) {
      session.detailView = 'revealing';
      session.revealTimer = 0;
      const finalRes = computeMBTI(TOTAL);
      recordResultToArchive(finalRes.code, app.cloud);
      resultRecorded = true;
    } else {
      session.detailIndex = firstUnansweredIndex(TOTAL);
    }
    app.invalidate();
  }

  return {
    prepareScene() {
      return Promise.resolve();
    },
    mount(hostApp) {
      app = hostApp;
      pressedKey = null;
      syncInitialDetailState();
      layout = computeLayout();
    },
    unmount() {
      app = null;
      pressedKey = null;
      layout = null;
    },
    onLayout() {
      pressedKey = null;
      layout = computeLayout();
    },
    update(dt) {
      if (session.detailView === 'revealing') {
        session.revealTimer += dt;
        if (session.revealTimer >= 0.72) {
          session.detailView = 'result';
          session.cardAnim = 0;
          if (app) app.vibrate();
        }
      }
    },
    onPointer(type, p) {
      if (!app || !layout) return;
      if (type === 'pointerdown') {
        if (session.detailView === 'quiz') {
          if (hitRect(p, layout.btnA)) {
            pressedKey = 'optA';
            const q = QUESTIONS[session.detailIndex];
            if (q) handleAnswer(q.a.pole, p);
            return;
          }
          if (hitRect(p, layout.btnB)) {
            pressedKey = 'optB';
            const q = QUESTIONS[session.detailIndex];
            if (q) handleAnswer(q.b.pole, p);
            return;
          }
          if (session.detailIndex > 0 && hitRect(p, layout.btnPrev)) {
            pressedKey = 'prev';
            app.vibrate();
            session.detailIndex = Math.max(0, session.detailIndex - 1);
            session.cardAnim = 0;
            app.invalidate();
            return;
          }
          if (hitRect(p, layout.btnRestartQuiz)) {
            pressedKey = 'restart';
            app.vibrate();
            resetAllQuiz();
            resultRecorded = false;
            app.invalidate();
            return;
          }
        } else if (session.detailView === 'result') {
          for (let i = 0; i < layout.tabRects.length; i++) {
            if (hitRect(p, layout.tabRects[i])) {
              pressedKey = 'tab' + i;
              if (session.resultTab !== i) {
                session.resultTab = i;
                session.cardAnim = 0;
                app.vibrate();
                app.invalidate();
              }
              return;
            }
          }
          if (hitRect(p, layout.btnRetry)) {
            pressedKey = 'retry';
            app.vibrate();
            resetAllQuiz();
            resultRecorded = false;
            app.invalidate();
            return;
          }
        }
      } else if (type === 'pointerup' || type === 'pointercancel') {
        if (pressedKey !== null) {
          pressedKey = null;
          app.invalidate();
        }
      }
    },
    render(ctx) {
      if (!app) return;
      if (!layout) layout = computeLayout();
      const res = computeMBTI(TOTAL);
      const accent = answeredCount(TOTAL) > 0 ? res.profile.accent : '#8b7aff';

      drawCosmicBackground(ctx, app.canvas, accent, true);
      app.applyDesignTransform(ctx);
      drawConstellationStars(ctx);

      if (!layout) return;
      const font = app.font;

      if (session.detailView === 'quiz') {
        renderQuiz(ctx, font, accent);
      } else if (session.detailView === 'revealing') {
        renderRevealing(ctx, font, accent);
      } else {
        renderResult(ctx, font, res);
      }

      drawParticles(ctx);
    },
  };

  function renderQuiz(ctx, font, accent) {
    const idx = Math.min(TOTAL - 1, Math.max(0, session.detailIndex));
    const q = QUESTIONS[idx];
    const doneN = answeredCount(TOTAL);

    const topBand = app.centeredBand(layout.topBarY - 26, layout.progressY + 24, 16);
    const unlockedCount = session.archive.unlocked.length;
    const topLabel = session.archive.lastCode
      ? `完整 12 题深度版 · 上次 ${session.archive.lastCode}（图鉴 ${unlockedCount}/16）`
      : '完整 12 题深度测试 · 进度已同步';

    drawPill(ctx, font, topLabel, topBand.cx, layout.topBarY, 44, {
      fontSize: 22,
      fill: hexToRgba(accent, 0.22),
      stroke: hexToRgba(accent, 0.5),
      color: '#f2eeff',
    });

    const progW = Math.min(540, Math.max(300, topBand.width - 16));
    drawProgressBar(ctx, topBand.cx - progW / 2, layout.progressY - 8, progW, 16, (doneN + 0.25) / TOTAL, accent);

    // 题目卡片
    const slideY = (1 - session.cardAnim) * 20;
    const c = layout.cardRect;
    ctx.save();
    ctx.translate(0, slideY);
    drawGlassCard(ctx, c.x, c.y, c.w, c.h, 32, {
      fill: 'rgba(255, 255, 255, 0.085)',
      stroke: hexToRgba(accent, 0.45),
      lineWidth: 2.2,
    });

    drawPill(ctx, font, `第 ${idx + 1} / ${TOTAL} 题 · ${q.tag}`, c.x + c.w / 2, c.y + 46, 42, {
      fontSize: 23,
      fill: 'rgba(255,255,255,0.12)',
      stroke: 'rgba(255,255,255,0.22)',
      color: '#e0dbff',
    });

    app.drawFittedText(
      ctx,
      q.prompt,
      c.x + c.w / 2,
      c.y + c.h * 0.62,
      c.w - 56,
      c.h - 100,
      { maxSize: 36, minSize: 26, weight: '700', color: '#ffffff', lineHeight: 1.4 }
    );
    ctx.restore();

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

    if (idx > 0) {
      drawGhostButton(ctx, font, '← 上一题', layout.btnPrev, pressedKey === 'prev');
    } else {
      ctx.save();
      ctx.globalAlpha = 0.4;
      drawGhostButton(ctx, font, '第 1 题', layout.btnPrev, false);
      ctx.restore();
    }
    drawGhostButton(ctx, font, '重新开始', layout.btnRestartQuiz, pressedKey === 'restart');
  }

  function renderRevealing(ctx, font, accent) {
    const box = app.box;
    const cx = (box.left + box.right) / 2;
    const cy = (box.top + box.bottom) / 2;
    const prog = Math.min(1, session.revealTimer / 0.72);

    // 旋转解码星环
    ctx.save();
    ctx.translate(cx, cy - 60);
    ctx.rotate(session.time * 4.5);
    ctx.lineWidth = 8;
    ctx.strokeStyle = hexToRgba(accent, 0.3);
    ctx.beginPath();
    ctx.arc(0, 0, 84, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = accent;
    ctx.beginPath();
    ctx.arc(0, 0, 84, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog);
    ctx.stroke();
    ctx.restore();

    app.drawFittedText(ctx, `${Math.round(prog * 100)}%`, cx, cy - 60, 140, 56, {
      maxSize: 40,
      minSize: 30,
      weight: '800',
      color: '#ffffff',
    });

    app.drawFittedText(ctx, '正在解码你的隐藏人格原型...', cx, cy + 70, 520, 52, {
      maxSize: 32,
      minSize: 26,
      weight: '600',
      color: '#dcd6ff',
    });
  }

  function renderResult(ctx, font, res) {
    const p = res.profile;
    const h = layout.heroRect;

    // 顶部主结果徽章卡
    drawGlassCard(ctx, h.x, h.y, h.w, h.h, 34, {
      fill: 'rgba(255, 255, 255, 0.09)',
      stroke: hexToRgba(p.accent, 0.68),
      lineWidth: 2.5,
    });

    drawPill(ctx, font, `${p.group} · 人群占比 ${p.rarity}`, h.x + h.w / 2, h.y + 42, 40, {
      fontSize: 22,
      fill: hexToRgba(p.accent, 0.25),
      stroke: hexToRgba(p.accent, 0.58),
      color: '#ffffff',
    });

    app.drawFittedText(ctx, p.code, h.x + h.w / 2, h.y + 114, h.w - 40, 74, {
      maxSize: 66,
      minSize: 48,
      weight: '900',
      color: p.accent,
    });

    app.drawFittedText(ctx, p.title, h.x + h.w / 2, h.y + 174, h.w - 40, 48, {
      maxSize: 38,
      minSize: 28,
      weight: '800',
      color: '#ffffff',
    });

    // 3 个核心标签横排
    const tagCount = p.tags.length;
    const tagSpacing = Math.min(168, (h.w - 48) / tagCount);
    const firstTagX = h.x + h.w / 2 - ((tagCount - 1) * tagSpacing) / 2;
    for (let i = 0; i < tagCount; i++) {
      drawPill(ctx, font, `#${p.tags[i]}`, firstTagX + i * tagSpacing, h.y + 228, 36, {
        fontSize: 21,
        minW: 112,
        padX: 16,
        fill: 'rgba(255,255,255,0.11)',
        stroke: 'rgba(255,255,255,0.22)',
        color: '#f3f0ff',
      });
    }

    // 三个单点切换 Tab
    for (let i = 0; i < layout.tabRects.length; i++) {
      const tr = layout.tabRects[i];
      const active = session.resultTab === i;
      roundedRectPath(ctx, tr.x, tr.y, tr.w, tr.h, 24);
      ctx.fillStyle = active ? hexToRgba(p.accent, 0.34) : 'rgba(255,255,255,0.075)';
      ctx.fill();
      ctx.lineWidth = active ? 2.5 : 1.5;
      ctx.strokeStyle = active ? p.accent : 'rgba(255,255,255,0.2)';
      ctx.stroke();

      app.drawFittedText(ctx, TABS[i], tr.x + tr.w / 2, tr.y + tr.h / 2 + 1, tr.w - 16, tr.h - 14, {
        maxSize: 27,
        minSize: 22,
        weight: active ? '800' : '600',
        color: active ? '#ffffff' : 'rgba(255,255,255,0.72)',
      });
    }

    // 内容解析面板
    const pn = layout.panelRect;
    drawGlassCard(ctx, pn.x, pn.y, pn.w, pn.h, 30, {
      fill: 'rgba(255, 255, 255, 0.075)',
      stroke: 'rgba(255, 255, 255, 0.16)',
      lineWidth: 2,
    });

    if (session.resultTab === 0) {
      // Tab 0：四维能量解析 + 扎心金句
      const barTop = pn.y + 56;
      const rowGap = Math.min(96, Math.max(64, Math.floor((pn.h - 175) / 4)));
      drawAxisBars(ctx, font, res.dims, pn.x + 34, barTop, pn.w - 68, rowGap, p.accent);

      const quoteY = pn.y + pn.h - 68;
      app.drawFittedText(ctx, p.quote, pn.x + pn.w / 2, quoteY, pn.w - 54, 86, {
        maxSize: 27,
        minSize: 22,
        weight: '700',
        color: p.accent,
      });
    } else if (session.resultTab === 1) {
      // Tab 1：表面人设 vs 隐藏反差 + 金句
      const padX = pn.x + 34;
      const contentW = pn.w - 68;
      const y1 = pn.y + 44;
      const y2 = pn.y + Math.round(pn.h * 0.44);
      const y3 = pn.y + pn.h - 58;

      drawPill(ctx, font, '表面人设', padX + 74, y1, 38, {
        fontSize: 22,
        minW: 136,
        fill: 'rgba(255,255,255,0.12)',
        stroke: 'rgba(255,255,255,0.24)',
      });
      app.drawFittedText(ctx, p.surface, padX, y1 + 78, contentW, 108, {
        maxSize: 28,
        minSize: 22,
        weight: '500',
        color: '#f2f4ff',
        align: 'left',
        lineHeight: 1.42,
      });

      drawPill(ctx, font, '隐藏反差', padX + 74, y2, 38, {
        fontSize: 22,
        minW: 136,
        fill: hexToRgba(p.accent, 0.28),
        stroke: hexToRgba(p.accent, 0.6),
      });
      app.drawFittedText(ctx, p.hidden, padX, y2 + 80, contentW, 114, {
        maxSize: 28,
        minSize: 22,
        weight: '600',
        color: '#ffffff',
        align: 'left',
        lineHeight: 1.42,
      });

      app.drawFittedText(ctx, p.quote, pn.x + pn.w / 2, y3, contentW, 74, {
        maxSize: 26,
        minSize: 22,
        weight: '700',
        color: p.accent,
      });
    } else {
      // Tab 2：天选拍档双卡 + 相处雷区 + 云存档 16 型图鉴进度
      const padX = pn.x + 34;
      const contentW = pn.w - 68;

      drawPill(ctx, font, '最佳天选拍档', padX + 94, pn.y + 44, 38, {
        fontSize: 22,
        minW: 176,
        fill: hexToRgba(p.accent, 0.26),
        stroke: hexToRgba(p.accent, 0.58),
      });

      const partners = [PROFILES[p.match[0]], PROFILES[p.match[1]]];
      const gap = 18;
      const tileW = Math.floor((contentW - gap) / 2);
      const tileY = pn.y + 82;
      const tileH = 112;
      for (let i = 0; i < partners.length; i++) {
        const m = partners[i];
        const tx = padX + i * (tileW + gap);
        drawGlassCard(ctx, tx, tileY, tileW, tileH, 24, {
          fill: hexToRgba(m.accent, 0.14),
          stroke: hexToRgba(m.accent, 0.55),
          lineWidth: 2,
        });
        app.drawFittedText(ctx, m.code, tx + tileW / 2, tileY + 38, tileW - 20, 42, {
          maxSize: 34,
          minSize: 26,
          weight: '800',
          color: m.accent,
        });
        app.drawFittedText(ctx, m.title, tx + tileW / 2, tileY + 80, tileW - 20, 34, {
          maxSize: 24,
          minSize: 20,
          weight: '600',
          color: '#ffffff',
        });
      }

      drawPill(ctx, font, '相处避雷指南', padX + 94, tileY + tileH + 46, 38, {
        fontSize: 22,
        minW: 176,
        fill: 'rgba(255, 92, 138, 0.24)',
        stroke: 'rgba(255, 92, 138, 0.55)',
      });
      app.drawFittedText(ctx, p.pitfall, padX, tileY + tileH + 124, contentW, 110, {
        maxSize: 28,
        minSize: 22,
        weight: '500',
        color: '#f2f4ff',
        align: 'left',
        lineHeight: 1.44,
      });

      const unlocked = session.archive.unlocked;
      const countText = `人格图鉴已解锁：${unlocked.length} / 16（累计测试 ${session.archive.testCount || 1} 次）`;
      app.drawFittedText(ctx, countText, pn.x + pn.w / 2, pn.y + pn.h - 46, contentW, 48, {
        maxSize: 24,
        minSize: 20,
        weight: '600',
        color: 'rgba(255,255,255,0.78)',
      });
    }

    drawPrimaryButton(ctx, font, '再测一次 · 探索其他原型', layout.btnRetry, p.accent, pressedKey === 'retry');
  }
}
