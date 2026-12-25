// 安全区解析与居中优先布局工具（Canvas 2D，设计坐标 720x1560）
export const DESIGN_W = 720;
export const DESIGN_H = 1560;

const FALLBACK_FEED = { left: DESIGN_W * 0.14, top: DESIGN_H * 0.14, right: DESIGN_W * 0.86, bottom: DESIGN_H * 0.78 };
const FALLBACK_DETAIL = { left: DESIGN_W * 0.08, top: DESIGN_H * 0.12, right: DESIGN_W * 0.92, bottom: DESIGN_H * 0.92 };

function clampRect(r) {
  return {
    left: Math.max(0, Math.min(DESIGN_W, r.left)),
    top: Math.max(0, Math.min(DESIGN_H, r.top)),
    right: Math.max(0, Math.min(DESIGN_W, r.right)),
    bottom: Math.max(0, Math.min(DESIGN_H, r.bottom)),
  };
}

export function resolveSafeRegions(snapshot, scene, toDesign) {
  const fallback = scene === 'detail' ? FALLBACK_DETAIL : FALLBACK_FEED;
  if (!snapshot || !snapshot.safeArea) {
    return {
      safeArea: { ...fallback },
      avoidAreas: [],
      cx: DESIGN_W / 2,
    };
  }
  const sa = snapshot.safeArea;
  const tl = toDesign(sa.left, sa.top);
  const br = toDesign(sa.right, sa.bottom);
  const safeArea = clampRect({ left: tl.x, top: tl.y, right: br.x, bottom: br.y });
  const avoids = Array.isArray(snapshot.avoidAreas)
    ? snapshot.avoidAreas.map((a) => {
        const atl = toDesign(a.left, a.top);
        const abr = toDesign(a.right, a.bottom);
        return clampRect({ left: atl.x, top: atl.y, right: abr.x, bottom: abr.y });
      })
    : [];
  return { safeArea, avoidAreas: avoids, cx: DESIGN_W / 2 };
}

export function computeSafeBox(regions, scene) {
  const sa = regions.safeArea;
  const padX = scene === 'detail' ? 28 : 32;
  const left = Math.max(sa.left + padX, 24);
  const right = Math.min(sa.right - padX, DESIGN_W - 24);
  const symHalf = Math.max(220, Math.min(regions.cx - left, right - regions.cx));
  return {
    left: regions.cx - symHalf,
    right: regions.cx + symHalf,
    top: Math.max(sa.top + 16, 120),
    bottom: Math.min(sa.bottom - 16, DESIGN_H - 120),
  };
}

// 计算某纵向区间内以屏幕中轴对称的最大无遮挡宽带
export function computeCenteredBand(regions, yTop, yBottom, gap = 14) {
  let sL = regions.safeArea.left + gap;
  let sR = regions.safeArea.right - gap;
  const cx = regions.cx;

  for (const a of regions.avoidAreas) {
    const overlapsY = !(a.bottom + gap <= yTop || a.top - gap >= yBottom);
    if (!overlapsY) continue;
    if (a.right <= cx) {
      sL = Math.max(sL, a.right + gap);
    } else if (a.left >= cx) {
      sR = Math.min(sR, a.left - gap);
    } else {
      // 避让区跨越中轴：取剩余宽一侧但标记
      if (cx - a.left < a.right - cx) {
        sR = Math.min(sR, a.left - gap);
      } else {
        sL = Math.max(sL, a.right + gap);
      }
    }
  }
  const half = Math.max(0, Math.min(cx - sL, sR - cx));
  return {
    left: cx - half,
    right: cx + half,
    width: half * 2,
    cx,
    rawLeft: sL,
    rawRight: sR,
  };
}

// 居中优先交互按钮避让布局
export function placeCenteredHitbox(regions, opts) {
  const width = opts.width || 520;
  const height = Math.max(88, opts.height || 100);
  const hardMinWidth = opts.hardMinWidth || 200;
  const gap = opts.avoidGap ?? 14;
  const y = Math.max(regions.safeArea.top + 8, Math.min(regions.safeArea.bottom - height - 8, opts.preferredY));
  const band = computeCenteredBand(regions, y, y + height, gap);

  if (band.width >= width) {
    return { x: band.cx - width / 2, y, w: width, h: height, reason: 'fit', collided: false };
  }
  if (band.width >= hardMinWidth) {
    return { x: band.cx - band.width / 2, y, w: band.width, h: height, reason: 'narrowed', collided: false };
  }
  // 极端窄带兜底：原位居中保留 hardMinWidth 并标记
  const fallbackW = Math.min(width, Math.max(hardMinWidth, band.rawRight - band.rawLeft));
  const x = Math.max(band.rawLeft, Math.min(band.rawRight - fallbackW, band.cx - fallbackW / 2));
  return { x, y, w: fallbackW, h: height, reason: 'below-min-width', collided: band.width < hardMinWidth };
}

export function isPointInteractive(regions, p, pad = 4) {
  if (!p) return false;
  const sa = regions.safeArea;
  if (p.x < sa.left + pad || p.x > sa.right - pad || p.y < sa.top + pad || p.y > sa.bottom - pad) {
    return false;
  }
  for (const a of regions.avoidAreas) {
    if (p.x >= a.left - pad && p.x <= a.right + pad && p.y >= a.top - pad && p.y <= a.bottom + pad) {
      return false;
    }
  }
  return true;
}

// 中文无压扁自动折行与等比缩字绘制（禁止用 fillText maxWidth 压扁字形，避免标点出现在行首）
const NO_LINE_START = new Set([...'，。！？、：；）》」”’,.!?:;)]%']);

export function wrapLines(ctx, text, maxWidth) {
  const paragraphs = String(text || '').split('\n');
  const lines = [];
  for (const para of paragraphs) {
    if (!para) {
      lines.push('');
      continue;
    }
    let line = '';
    for (const ch of para) {
      const test = line + ch;
      if (line && ctx.measureText(test).width > maxWidth) {
        if (NO_LINE_START.has(ch) && line.length > 1) {
          const moved = line.slice(-1);
          lines.push(line.slice(0, -1));
          line = moved + ch;
        } else {
          lines.push(line);
          line = ch;
        }
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

export function drawFittedText(ctx, fontFamily, text, cx, cy, maxWidth, maxHeight, opts = {}) {
  const maxFont = opts.maxSize || 38;
  const minFont = opts.minSize || 24;
  const weight = opts.weight || '600';
  const color = opts.color || '#ffffff';
  const lineHeightRatio = opts.lineHeight || 1.35;
  const align = opts.align || 'center';

  let fontSize = maxFont;
  let lines = [String(text || '')];

  while (fontSize >= minFont) {
    ctx.font = `${weight} ${fontSize}px ${fontFamily}`;
    lines = wrapLines(ctx, text, maxWidth);
    const totalH = lines.length * fontSize * lineHeightRatio;
    if (totalH <= maxHeight || fontSize === minFont) break;
    fontSize -= 2;
  }

  ctx.fillStyle = color;
  ctx.font = `${weight} ${fontSize}px ${fontFamily}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';

  const lh = fontSize * lineHeightRatio;
  const startY = cy - ((lines.length - 1) * lh) / 2;
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], cx, startY + i * lh);
  }
  return { fontSize, lines };
}
