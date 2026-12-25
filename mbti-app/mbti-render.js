// 共享 Canvas 2D 视觉绘制工具（全屏铺满背景 + 玻璃卡片 + 能量条 + 粒子）
// 仅使用标准 source-over 混合模式，不创建逐帧离屏画布，严格符合抖音小站移动端性能规范。
import { drawFittedText } from './safe-layout.js';
import { session } from './mbti-data.js';

const STARS = Array.from({ length: 42 }, (_, i) => ({
  x: ((i * 197 + 43) % 720),
  y: ((i * 313 + 91) % 1560),
  r: 1.2 + (i % 3) * 0.9,
  phase: i * 0.7,
}));

export function roundedRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function hitRect(p, r) {
  return Boolean(p && r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
}

// 全屏铺满深空宇宙渐变背景（setTransform 单位矩阵铺满 100% 物理画布，无黑边）
export function drawCosmicBackground(ctx, canvas, accentHex = '#8b7aff', isDetail = false) {
  const cw = canvas.width;
  const ch = canvas.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  const bg = ctx.createLinearGradient(0, 0, cw * 0.35, ch);
  if (isDetail) {
    bg.addColorStop(0, '#090b1a');
    bg.addColorStop(0.48, '#131633');
    bg.addColorStop(1, '#0b0e20');
  } else {
    bg.addColorStop(0, '#0b0e22');
    bg.addColorStop(0.5, '#181b3d');
    bg.addColorStop(1, '#0d1026');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, cw, ch);

  // 柔和氛围光晕（随时间微漂移）
  const t = session.time;
  const orb1X = cw * (0.22 + Math.sin(t * 0.35) * 0.06);
  const orb1Y = ch * (0.2 + Math.cos(t * 0.28) * 0.04);
  const orb1R = Math.max(cw, ch) * 0.46;
  const g1 = ctx.createRadialGradient(orb1X, orb1Y, 0, orb1X, orb1Y, orb1R);
  g1.addColorStop(0, hexToRgba(accentHex, 0.28));
  g1.addColorStop(0.55, hexToRgba(accentHex, 0.08));
  g1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, cw, ch);

  const orb2X = cw * (0.82 + Math.cos(t * 0.3) * 0.05);
  const orb2Y = ch * (0.76 + Math.sin(t * 0.25) * 0.04);
  const orb2R = Math.max(cw, ch) * 0.42;
  const g2 = ctx.createRadialGradient(orb2X, orb2Y, 0, orb2X, orb2Y, orb2R);
  g2.addColorStop(0, 'rgba(64, 214, 185, 0.20)');
  g2.addColorStop(0.55, 'rgba(64, 214, 185, 0.05)');
  g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, cw, ch);
}

export function drawConstellationStars(ctx) {
  const t = session.time;
  for (const s of STARS) {
    const alpha = 0.22 + 0.48 * (0.5 + 0.5 * Math.sin(t * 1.4 + s.phase));
    ctx.fillStyle = `rgba(225, 232, 255, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawGlassCard(ctx, x, y, w, h, r, opts = {}) {
  ctx.save();
  roundedRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = opts.fill || 'rgba(255, 255, 255, 0.08)';
  ctx.fill();
  ctx.lineWidth = opts.lineWidth || 2;
  ctx.strokeStyle = opts.stroke || 'rgba(255, 255, 255, 0.16)';
  ctx.stroke();
  ctx.restore();
}

export function drawPill(ctx, font, text, cx, cy, h, opts = {}) {
  const fontSize = opts.fontSize || 24;
  ctx.font = `600 ${fontSize}px ${font}`;
  const tw = ctx.measureText(text).width;
  const padX = opts.padX || 26;
  const w = Math.max(opts.minW || 110, tw + padX * 2);
  const x = cx - w / 2;
  const y = cy - h / 2;

  roundedRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = opts.fill || 'rgba(139, 122, 255, 0.22)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = opts.stroke || 'rgba(180, 168, 255, 0.45)';
  ctx.stroke();

  ctx.fillStyle = opts.color || '#efeaff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
  return { x, y, w, h };
}

export function drawOptionButton(ctx, font, badge, label, rect, accent, pressed, selected) {
  const pad = pressed ? 4 : 0;
  const x = rect.x + pad;
  const y = rect.y + pad;
  const w = rect.w - pad * 2;
  const h = rect.h - pad * 2;

  ctx.save();
  roundedRectPath(ctx, x, y, w, h, 28);
  if (selected) {
    ctx.fillStyle = hexToRgba(accent, 0.34);
  } else if (pressed) {
    ctx.fillStyle = hexToRgba(accent, 0.24);
  } else {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.095)';
  }
  ctx.fill();
  ctx.lineWidth = selected ? 3 : 2;
  ctx.strokeStyle = selected || pressed ? accent : 'rgba(255, 255, 255, 0.20)';
  ctx.stroke();

  // 左侧字母徽章 A / B
  const badgeR = 26;
  const badgeCx = x + 46;
  const badgeCy = y + h / 2;
  ctx.beginPath();
  ctx.arc(badgeCx, badgeCy, badgeR, 0, Math.PI * 2);
  ctx.fillStyle = selected ? accent : 'rgba(255, 255, 255, 0.14)';
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 28px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badge, badgeCx, badgeCy + 1);

  // 右侧文案（居中微左对齐区域内无压扁折行）
  const textLeft = x + 90;
  const textW = Math.max(120, w - 114);
  drawFittedText(ctx, font, label, textLeft, y + h / 2, textW, h - 22, {
    maxSize: 30,
    minSize: 24,
    weight: '600',
    color: '#ffffff',
    align: 'left',
    lineHeight: 1.32,
  });
  ctx.restore();
}

export function drawPrimaryButton(ctx, font, label, rect, accent, pressed) {
  const pad = pressed ? 4 : 0;
  const x = rect.x + pad;
  const y = rect.y + pad;
  const w = rect.w - pad * 2;
  const h = rect.h - pad * 2;

  ctx.save();
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, accent || '#fe2c55');
  grad.addColorStop(1, '#ff5c8a');
  roundedRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // 顶部高光线
  roundedRectPath(ctx, x + 2, y + 2, w - 4, h - 4, (h - 4) / 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.stroke();

  drawFittedText(ctx, font, label, x + w / 2, y + h / 2 + 1, w - 40, h - 18, {
    maxSize: 34,
    minSize: 24,
    weight: '700',
    color: '#ffffff',
    align: 'center',
  });
  ctx.restore();
}

export function drawGhostButton(ctx, font, label, rect, pressed) {
  const pad = pressed ? 3 : 0;
  const x = rect.x + pad;
  const y = rect.y + pad;
  const w = rect.w - pad * 2;
  const h = rect.h - pad * 2;

  ctx.save();
  roundedRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = pressed ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.08)';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
  ctx.stroke();

  drawFittedText(ctx, font, label, x + w / 2, y + h / 2 + 1, w - 32, h - 16, {
    maxSize: 28,
    minSize: 22,
    weight: '600',
    color: 'rgba(255, 255, 255, 0.92)',
    align: 'center',
  });
  ctx.restore();
}

export function drawProgressBar(ctx, x, y, w, h, ratio, accent) {
  const clamped = Math.max(0, Math.min(1, ratio));
  roundedRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.13)';
  ctx.fill();

  const fillW = Math.max(h, w * clamped);
  if (clamped > 0) {
    const grad = ctx.createLinearGradient(x, y, x + fillW, y);
    grad.addColorStop(0, accent || '#8b7aff');
    grad.addColorStop(1, '#5ce8c4');
    roundedRectPath(ctx, x, y, fillW, h, h / 2);
    ctx.fillStyle = grad;
    ctx.fill();
  }
}

export function drawAxisBars(ctx, font, dims, x, y, w, rowGap, accent) {
  for (let i = 0; i < dims.length; i++) {
    const d = dims[i];
    const ry = y + i * rowGap;
    const winLeft = d.winner === d.left;

    ctx.font = `600 24px ${font}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = winLeft ? '#ffffff' : 'rgba(255,255,255,0.52)';
    ctx.fillText(`${d.lName} ${d.lPct}%`, x, ry);

    ctx.textAlign = 'right';
    ctx.fillStyle = !winLeft ? '#ffffff' : 'rgba(255,255,255,0.52)';
    ctx.fillText(`${d.rPct}% ${d.rName}`, x + w, ry);

    const barY = ry + 20;
    const barH = 14;
    roundedRectPath(ctx, x, barY, w, barH, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fill();

    const fillW = Math.max(18, (w * d.winPct) / 100);
    const fillX = winLeft ? x : x + w - fillW;
    roundedRectPath(ctx, fillX, barY, fillW, barH, 7);
    ctx.fillStyle = accent || '#8b7aff';
    ctx.fill();
  }
}

export function drawParticles(ctx) {
  for (const pt of session.particles) {
    const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
    ctx.fillStyle = hexToRgba(pt.color, alpha);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size * alpha, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function hexToRgba(hex, alpha) {
  const clean = String(hex || '#8b7aff').replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0');
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
}
