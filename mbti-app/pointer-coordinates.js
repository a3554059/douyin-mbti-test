// 统一使用标准 clientX/clientY 扣除 canvas.getBoundingClientRect() 换算归一化坐标
// 严禁读取非契约字段 event.canvasX/Y
export function pointerToCanvasUV(event, canvas) {
  if (!event || !canvas) return null;
  if (!Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) return null;
  const rect = canvas.getBoundingClientRect();
  if (!rect || !(rect.width > 0) || !(rect.height > 0)) return null;
  return {
    x: (event.clientX - rect.left) / rect.width,
    y: (event.clientY - rect.top) / rect.height,
  };
}
