/**
 * Rasterizes the visible viewport into a low-resolution color grid (one pixel per voxel) without
 * any screenshot library: it repaints what the DOM reports (backgrounds, gradients, borders, text
 * lines, same-origin images and canvases) into a tiny canvas. The result is approximate by design;
 * at one cube per ~14 CSS px only layout, color blocks and text lines need to read.
 */

export type PageSnapshot = {
  cols: number;
  rows: number;
  /** sRGB 0–1, three floats per cell, row-major from the top-left. */
  colors: Float32Array;
  /** 0–1 per cell: how many painted layers stack there (cards on panels on the page). */
  depth: Float32Array;
};

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "HEAD", "META", "LINK", "BR", "WBR"]);
const COLOR_RE = /rgba?\([^)]*\)/g;
const BUDGET_MS = 140;

type Rgba = { r: number; g: number; b: number; a: number };

export function parseColor(value: string | null | undefined): Rgba | null {
  if (!value) return null;
  const match = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)/.exec(value);
  if (!match) return null;
  let a = match[4] === undefined ? 1 : parseFloat(match[4]);
  if (match[4]?.endsWith("%")) a /= 100;
  const r = +match[1], g = +match[2], b = +match[3];
  if (![r, g, b, a].every(Number.isFinite)) return null;
  return { r, g, b, a };
}

function css({ r, g, b, a }: Rgba, alpha = 1) {
  return `rgba(${r},${g},${b},${a * alpha})`;
}

function radius(style: CSSStyleDeclaration, w: number, h: number) {
  const value = parseFloat(style.borderTopLeftRadius);
  return Number.isFinite(value) ? Math.min(value, w / 2, h / 2) : 0;
}

function sameOrigin(src: string) {
  if (!src || src.startsWith("data:") || src.startsWith("blob:")) return Boolean(src);
  try {
    return new URL(src, location.href).origin === location.origin;
  } catch {
    return false;
  }
}

function pageBackground(): Rgba {
  for (const element of [document.body, document.documentElement]) {
    const color = parseColor(getComputedStyle(element).backgroundColor);
    if (color && color.a > 0) return { ...color, a: 1 };
  }
  const token = getComputedStyle(document.documentElement).getPropertyValue("--background").trim();
  return parseColor(token) ?? { r: 11, g: 16, b: 34, a: 1 };
}

/**
 * @param cell CSS px per voxel.
 * @param exclude element (the transition overlay) that must not be captured.
 */
export function snapshotViewport(cols: number, rows: number, cell: number, exclude?: Element | null): PageSnapshot {
  const color = document.createElement("canvas");
  color.width = cols;
  color.height = rows;
  const depthCanvas = document.createElement("canvas");
  depthCanvas.width = cols;
  depthCanvas.height = rows;
  const ctx = color.getContext("2d", { willReadFrequently: true });
  const dctx = depthCanvas.getContext("2d", { willReadFrequently: true });
  const empty = { cols, rows, colors: new Float32Array(cols * rows * 3).fill(.05), depth: new Float32Array(cols * rows) };
  if (!ctx || !dctx) return empty;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const scale = 1 / cell;
  const paint = (withImages: boolean) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = css(pageBackground());
    ctx.fillRect(0, 0, cols, rows);
    dctx.setTransform(1, 0, 0, 1, 0, 0);
    dctx.fillStyle = "#000";
    dctx.fillRect(0, 0, cols, rows);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    dctx.setTransform(scale, 0, 0, scale, 0, 0);

    const started = performance.now();
    const deferred: { element: Element; level: number }[] = [];
    const range = document.createRange();

    const visit = (element: Element, level: number, allowDefer: boolean) => {
      if (element === exclude || SKIP_TAGS.has(element.tagName)) return;
      const checkable = element as Element & { checkVisibility?: (options?: object) => boolean };
      if (checkable.checkVisibility && !checkable.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return;
      const style = getComputedStyle(element);
      if (style.display === "none") return;
      if (allowDefer && (style.position === "fixed" || style.position === "sticky")) {
        deferred.push({ element, level });
        return;
      }
      const rect = element.getBoundingClientRect();
      const onScreen = rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.bottom > 0 && rect.left < vw && rect.top < vh;
      let painted = false;
      if (onScreen) {
        const opacity = Math.max(0, Math.min(1, parseFloat(style.opacity) || 0));
        const r = radius(style, rect.width, rect.height);
        const background = parseColor(style.backgroundColor);
        if (background && background.a > .02) {
          ctx.fillStyle = css(background, opacity);
          ctx.beginPath();
          ctx.roundRect(rect.left, rect.top, rect.width, rect.height, r);
          ctx.fill();
          painted = background.a * opacity > .35;
        }
        if (style.backgroundImage.includes("gradient")) {
          const stops = (style.backgroundImage.match(COLOR_RE) ?? []).map(parseColor).filter((c): c is Rgba => Boolean(c));
          if (stops.length) {
            const gradient = ctx.createLinearGradient(rect.left, rect.top, rect.left + rect.width * .3, rect.bottom);
            stops.forEach((stop, i) => gradient.addColorStop(stops.length === 1 ? 0 : i / (stops.length - 1), css(stop, opacity)));
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.roundRect(rect.left, rect.top, rect.width, rect.height, r);
            ctx.fill();
            painted = painted || stops.some((stop) => stop.a * opacity > .35);
          }
        }
        const borderWidth = parseFloat(style.borderTopWidth);
        const border = parseColor(style.borderTopColor);
        if (borderWidth > 0 && border && border.a > .05 && style.borderTopStyle !== "none") {
          ctx.strokeStyle = css(border, opacity);
          ctx.lineWidth = Math.max(borderWidth, cell * .5);
          ctx.beginPath();
          ctx.roundRect(rect.left + borderWidth / 2, rect.top + borderWidth / 2, rect.width - borderWidth, rect.height - borderWidth, r);
          ctx.stroke();
        }
        if (withImages) {
          try {
            if (element instanceof HTMLImageElement && element.complete && element.naturalWidth && sameOrigin(element.currentSrc || element.src)) {
              ctx.globalAlpha = opacity;
              ctx.drawImage(element, rect.left, rect.top, rect.width, rect.height);
              painted = true;
            } else if (element instanceof HTMLCanvasElement && element.width && element.height) {
              ctx.globalAlpha = opacity;
              ctx.drawImage(element, rect.left, rect.top, rect.width, rect.height);
              painted = true;
            }
          } catch {
            // Unreadable source: the cells keep whatever is behind it.
          }
          ctx.globalAlpha = 1;
        }
        if (painted) {
          const shade = Math.min(255, 40 + level * 52);
          dctx.fillStyle = `rgb(${shade},${shade},${shade})`;
          dctx.fillRect(rect.left, rect.top, rect.width, rect.height);
        }
        if (performance.now() - started < BUDGET_MS) {
          const text = parseColor(style.color);
          if (text && text.a > .05) {
            for (const node of element.childNodes) {
              if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
              range.selectNodeContents(node);
              ctx.fillStyle = css(text, opacity * .9);
              for (const line of range.getClientRects()) {
                if (line.bottom < 0 || line.top > vh) continue;
                const h = line.height * .52;
                ctx.fillRect(line.left, line.top + (line.height - h) / 2, line.width, h);
              }
            }
          }
        }
      }
      if (element.tagName === "svg" || element.tagName === "IMG" || element.tagName === "CANVAS") return;
      const nextLevel = painted ? level + 1 : level;
      for (const child of element.children) visit(child, nextLevel, allowDefer);
    };

    for (const child of document.body.children) visit(child, 0, true);
    for (const { element, level } of deferred) visit(element, level + 1, false);
  };

  let pixels: Uint8ClampedArray;
  try {
    paint(true);
    pixels = ctx.getImageData(0, 0, cols, rows).data;
  } catch {
    // A canvas on the page was tainted: repaint without images and canvases.
    try {
      paint(false);
      pixels = ctx.getImageData(0, 0, cols, rows).data;
    } catch {
      return empty;
    }
  }
  const depthPixels = dctx.getImageData(0, 0, cols, rows).data;
  const colors = new Float32Array(cols * rows * 3);
  const depth = new Float32Array(cols * rows);
  for (let i = 0; i < cols * rows; i++) {
    colors[i * 3] = pixels[i * 4] / 255;
    colors[i * 3 + 1] = pixels[i * 4 + 1] / 255;
    colors[i * 3 + 2] = pixels[i * 4 + 2] / 255;
    depth[i] = depthPixels[i * 4] / 255;
  }
  return { cols, rows, colors, depth };
}
