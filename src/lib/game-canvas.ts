const MAX_BACKING_SIDE = 4096;

export function observeGameCanvas(canvas: HTMLCanvasElement, logicalWidth: number, logicalHeight: number) {
  let pixelWidth = logicalWidth;
  let pixelHeight = logicalHeight;
  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;

    const fit = Math.min(width / logicalWidth, height / logicalHeight);
    const scale = Math.min(fit * (window.devicePixelRatio || 1), MAX_BACKING_SIDE / Math.max(logicalWidth, logicalHeight));
    pixelWidth = Math.max(1, Math.round(logicalWidth * scale));
    pixelHeight = Math.max(1, Math.round(logicalHeight * scale));
  };

  const observer = new ResizeObserver(resize);
  observer.observe(canvas, {
    box: "devicePixelContentBoxSize" in ResizeObserverEntry.prototype ? "device-pixel-content-box" : "content-box",
  });
  window.addEventListener("resize", resize);
  resize();
  return {
    applySize() {
      // Resizing clears the bitmap, so apply it immediately before drawing.
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    },
    disconnect() {
      observer.disconnect();
      window.removeEventListener("resize", resize);
    },
  };
}
